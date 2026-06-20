namespace DocuBuddy.Api.Models;

public class OpenRouterHealthState
{
    public bool HasApiKey { get; set; }
    public bool IsKeyValid { get; set; }
    public string? ValidationMessage { get; set; }
    public string? KeySource { get; set; }
    public string ConfigFilePath { get; set; } = string.Empty;
    public DateTime? LastValidatedAt { get; set; }
}
