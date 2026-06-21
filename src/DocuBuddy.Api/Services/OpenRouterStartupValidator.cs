using DocuBuddy.Api.Configuration;
using DocuBuddy.Api.Models;

namespace DocuBuddy.Api.Services;

public class OpenRouterStartupValidator(
    IServiceProvider services,
    ILogger<OpenRouterStartupValidator> logger) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        using var scope = services.CreateScope();
        var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var openRouter = scope.ServiceProvider.GetRequiredService<IOpenRouterService>();
        var healthState = scope.ServiceProvider.GetRequiredService<OpenRouterHealthState>();
        var configStore = scope.ServiceProvider.GetRequiredService<IOpenRouterConfigStore>();

        healthState.ConfigFilePath = configStore.ConfigFilePath;

        var configuredModel = configuration[$"{OpenRouterOptions.SectionName}:Model"];
        if (OpenRouterModels.IsDeprecated(configuredModel) && configStore.ConfigFileExists())
        {
            var storedApiKey = configuration[$"{OpenRouterOptions.SectionName}:ApiKey"] ?? string.Empty;
            if (!string.IsNullOrWhiteSpace(storedApiKey))
            {
                await configStore.SaveAsync(storedApiKey, OpenRouterModels.DefaultModel, cancellationToken);
                openRouter.SetRuntimeModel(OpenRouterModels.DefaultModel);
                logger.LogWarning(
                    "Deprecated model {OldModel} replaced with {NewModel} in {ConfigFile}",
                    configuredModel,
                    OpenRouterModels.DefaultModel,
                    configStore.ConfigFileName);
            }
        }

        var apiKey = configuration[$"{OpenRouterOptions.SectionName}:ApiKey"];

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            healthState.HasApiKey = false;
            healthState.IsKeyValid = false;
            healthState.KeySource = null;
            healthState.ValidationMessage =
                $"OpenRouter API key is NOT configured. Add your key to '{configStore.ConfigFileName}' " +
                $"(recommended) or appsettings.Development.json under OpenRouter:ApiKey, " +
                "or set it in the DocuBuddy Settings UI.";

            logger.LogWarning(
                "OpenRouter API key missing. Create {ConfigFile} with {{ \"OpenRouter\": {{ \"ApiKey\": \"sk-or-v1-...\" }} }} " +
                "or use Settings in the web app.",
                configStore.ConfigFilePath);

            return;
        }

        healthState.HasApiKey = true;
        healthState.KeySource = configStore.ConfigFileExists() ? configStore.ConfigFileName : "appsettings";

        try
        {
            var result = await openRouter.ValidateApiKeyAsync(cancellationToken);
            healthState.IsKeyValid = result.IsValid;
            healthState.ValidationMessage = result.Message;
            healthState.LastValidatedAt = DateTime.UtcNow;

            if (result.IsValid)
            {
                logger.LogInformation(
                    "OpenRouter API key validated successfully (source: {Source}, model: {Model})",
                    healthState.KeySource,
                    configuration[$"{OpenRouterOptions.SectionName}:Model"]);
            }
            else
            {
                logger.LogError("OpenRouter API key validation failed: {Message}", result.Message);
            }
        }
        catch (Exception ex)
        {
            healthState.IsKeyValid = false;
            healthState.ValidationMessage = $"Could not validate OpenRouter key: {ex.Message}";
            logger.LogError(ex, "OpenRouter startup validation error");
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
