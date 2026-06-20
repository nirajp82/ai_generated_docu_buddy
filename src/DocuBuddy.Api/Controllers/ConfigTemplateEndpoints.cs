using DocuBuddy.Api.Services;

namespace DocuBuddy.Api.Controllers;

public static class ConfigTemplateEndpoints
{
    public static void MapConfigTemplateEndpoints(this WebApplication app)
    {
        app.MapGet("/api/settings/config-template", (IOpenRouterConfigStore store, IOpenRouterService ai) =>
        {
            const string template = """
                {
                  "OpenRouter": {
                    "ApiKey": "sk-or-v1-PASTE-YOUR-KEY-HERE",
                    "Model": "google/gemini-2.0-flash-exp:free"
                  }
                }
                """;

            return Results.Ok(new
            {
                fileName = store.ConfigFileName,
                relativePath = $"src/DocuBuddy.Api/{store.ConfigFileName}",
                absolutePath = store.ConfigFilePath,
                template,
                exampleFile = $"{store.ConfigFileName}.example",
                getKeyUrl = "https://openrouter.ai/keys",
                instructions = new[]
                {
                    $"Copy {store.ConfigFileName}.example to {store.ConfigFileName} in the API project folder.",
                    "Replace sk-or-v1-PASTE-YOUR-KEY-HERE with your key from https://openrouter.ai/keys",
                    "Restart the API (dotnet run) or save via Settings in the web app.",
                    "NEVER commit openrouter.local.json to Git — it is listed in .gitignore."
                },
                currentModel = ai.GetEffectiveModel(),
                hasApiKey = ai.HasApiKey
            });
        });
    }
}
