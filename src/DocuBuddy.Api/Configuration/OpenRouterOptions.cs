namespace DocuBuddy.Api.Configuration;

public class OpenRouterOptions
{
    public const string SectionName = "OpenRouter";

    public string ApiKey { get; set; } = string.Empty;
    public string BaseUrl { get; set; } = "https://openrouter.ai/api/v1";
    public string Model { get; set; } = "google/gemini-2.0-flash-exp:free";
    public string SiteUrl { get; set; } = "http://localhost:5173";
    public string SiteName { get; set; } = "DocuBuddy";
    public int MaxContextChars { get; set; } = 28000;
}
