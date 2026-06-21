namespace DocuBuddy.Api.Models;

public record DocumentSessionResponse(
    Guid Id,
    string Title,
    string SourceType,
    string? SourceUrl,
    int CharacterCount,
    bool IsTruncated,
    string? Summary,
    DateTime CreatedAt,
    IReadOnlyList<ChatMessageResponse> Messages);

public record ChatMessageResponse(Guid Id, string Role, string Content, DateTime Timestamp);

public record UploadResponse(Guid SessionId, string Title, string SourceType, int CharacterCount, bool IsTruncated);

public record ChatResponse(Guid Id, string Role, string Content, DateTime Timestamp);

public record GeneratedContentResponse(string Content, string Type);

public record HealthResponse(
    string Status,
    string Version,
    bool HasApiKey,
    bool IsKeyValid,
    string? Message,
    string? KeySource,
    string ConfigFileName,
    string? ConfiguredModel,
    string? MaskedApiKey);

public record SettingsResponse(
    bool HasApiKey,
    bool IsKeyValid,
    string? Message,
    string? KeySource,
    string ConfigFileName,
    string Model,
    string? MaskedApiKey);

public record ModelInfoResponse(string Id, string Label, string Category);

public record SaveSettingsResponse(bool Configured, bool IsKeyValid, string Message);

public record ModelOnlyRequest(string Model);
