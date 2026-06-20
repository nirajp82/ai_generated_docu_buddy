using System.Text.Json;
using System.Text.Json.Nodes;
using DocuBuddy.Api.Configuration;
using Microsoft.Extensions.Options;

namespace DocuBuddy.Api.Services;

public interface IOpenRouterConfigStore
{
    string ConfigFilePath { get; }
    string ConfigFileName { get; }
    Task SaveAsync(string apiKey, string? model, CancellationToken ct = default);
    bool ConfigFileExists();
}

public class OpenRouterConfigStore(IWebHostEnvironment env, IOptionsMonitor<OpenRouterOptions> options) : IOpenRouterConfigStore
{
    public const string FileName = "openrouter.local.json";

    public string ConfigFileName => FileName;
    public string ConfigFilePath => Path.Combine(env.ContentRootPath, FileName);

    public bool ConfigFileExists() => File.Exists(ConfigFilePath);

    public async Task SaveAsync(string apiKey, string? model, CancellationToken ct = default)
    {
        JsonObject root;
        if (File.Exists(ConfigFilePath))
        {
            var existing = await File.ReadAllTextAsync(ConfigFilePath, ct);
            root = JsonNode.Parse(existing)?.AsObject() ?? new JsonObject();
        }
        else
        {
            root = new JsonObject();
        }

        var section = root[OpenRouterOptions.SectionName]?.AsObject() ?? new JsonObject();
        section["ApiKey"] = apiKey;
        if (!string.IsNullOrWhiteSpace(model))
            section["Model"] = model;
        else if (section["Model"] is null)
            section["Model"] = options.CurrentValue.Model;

        root[OpenRouterOptions.SectionName] = section;

        var json = root.ToJsonString(new JsonSerializerOptions { WriteIndented = true });
        await File.WriteAllTextAsync(ConfigFilePath, json, ct);
    }
}
