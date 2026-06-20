namespace DocuBuddy.Api.Models;

public record UrlIngestRequest(string Url);

public record ChatRequest(Guid SessionId, string Message);

public record SessionActionRequest(Guid SessionId);

public record ApiKeyRequest(string ApiKey, string? Model);
