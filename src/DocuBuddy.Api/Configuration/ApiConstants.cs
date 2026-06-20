namespace DocuBuddy.Api.Configuration;

public static class ApiConstants
{
    public const long MaxUploadBytes = 25 * 1024 * 1024;
    public const int MaxStoredChars = 120_000;
    public const int MaxAiContextChars = 28_000;
    public const int MaxChatHistoryMessages = 12;
    public const int MaxUrlLength = 2048;

    public static readonly HashSet<string> AllowedExtensions =
    [
        ".pdf", ".docx", ".txt", ".md", ".csv", ".json", ".xml", ".html", ".htm", ".log", ".rtf"
    ];
}
