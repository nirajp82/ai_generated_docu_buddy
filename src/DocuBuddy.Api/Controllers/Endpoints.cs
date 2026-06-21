using DocuBuddy.Api.Configuration;
using DocuBuddy.Api.Models;
using DocuBuddy.Api.Services;
using Microsoft.AspNetCore.RateLimiting;

namespace DocuBuddy.Api.Controllers;

public static class DocumentEndpoints
{
    public static void MapDocumentEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/documents").WithTags("Documents");

        group.MapGet("/", (IDocumentStore store) =>
        {
            var sessions = store.List().Select(MapSession).ToList();
            return Results.Ok(sessions);
        });

        group.MapGet("/{id:guid}", (Guid id, IDocumentStore store) =>
        {
            var session = store.Get(id);
            return session is null ? Results.NotFound() : Results.Ok(MapSession(session));
        });

        group.MapPost("/upload", async (
            IFormFile file,
            IDocumentParserService parser,
            IDocumentStore store,
            CancellationToken ct) =>
        {
            if (file.Length == 0)
                return Results.BadRequest(new { error = "File is empty." });

            if (file.Length > ApiConstants.MaxUploadBytes)
                return Results.BadRequest(new { error = "File exceeds 25 MB limit." });

            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!ApiConstants.AllowedExtensions.Contains(extension))
                return Results.BadRequest(new { error = $"File type '{extension}' is not supported." });

            try
            {
                var (title, content) = await parser.ParseFileAsync(file, ct);
                if (string.IsNullOrWhiteSpace(content))
                    return Results.BadRequest(new { error = "Could not extract text from the file." });

                var session = CreateSession(title, GetSourceType(file.FileName), null, content);
                store.Create(session);

                return Results.Ok(new UploadResponse(
                    session.Id, session.Title, session.SourceType,
                    session.CharacterCount, session.IsTruncated));
            }
            catch (Exception ex)
            {
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .DisableAntiforgery()
        .RequireRateLimiting("upload");

        group.MapPost("/url", async (
            UrlIngestRequest request,
            IDocumentParserService parser,
            IDocumentStore store,
            CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(request.Url))
                return Results.BadRequest(new { error = "URL is required." });

            if (request.Url.Length > ApiConstants.MaxUrlLength)
                return Results.BadRequest(new { error = "URL is too long." });

            try
            {
                var (title, content) = await parser.ParseUrlAsync(request.Url.Trim(), ct);
                if (string.IsNullOrWhiteSpace(content))
                    return Results.BadRequest(new { error = "Could not extract content from the URL." });

                var session = CreateSession(title, "url", request.Url.Trim(), content);
                store.Create(session);

                return Results.Ok(new UploadResponse(
                    session.Id, session.Title, session.SourceType,
                    session.CharacterCount, session.IsTruncated));
            }
            catch (Exception ex)
            {
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .RequireRateLimiting("upload");

        group.MapPost("/{id:guid}/summary", async (
            Guid id,
            IDocumentStore store,
            IOpenRouterService ai,
            CancellationToken ct) =>
        {
            var session = store.Get(id);
            if (session is null) return Results.NotFound();

            try
            {
                var summary = await ai.SummarizeDocumentAsync(session, ct);
                session.Summary = summary;
                store.Update(session);
                return Results.Ok(new GeneratedContentResponse(summary, "summary"));
            }
            catch (Exception ex)
            {
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .RequireRateLimiting("ai");

        group.MapDelete("/{id:guid}", (Guid id, IDocumentStore store) =>
        {
            if (store.Get(id) is null) return Results.NotFound();
            store.Delete(id);
            return Results.NoContent();
        });
    }

    private static DocumentSession CreateSession(string title, string sourceType, string? url, string content)
    {
        var isTruncated = content.Length > ApiConstants.MaxStoredChars;
        var stored = isTruncated ? content[..ApiConstants.MaxStoredChars] : content;
        return new DocumentSession
        {
            Title = string.IsNullOrWhiteSpace(title) ? "Untitled Document" : title,
            SourceType = sourceType,
            SourceUrl = url,
            Content = stored,
            IsTruncated = isTruncated,
            CharacterCount = content.Length
        };
    }

    private static string GetSourceType(string fileName)
    {
        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        return ext switch
        {
            ".pdf" => "pdf",
            ".docx" => "docx",
            ".doc" => "doc",
            ".txt" => "text",
            ".md" => "markdown",
            _ => "file"
        };
    }

    internal static DocumentSessionResponse MapSession(DocumentSession s) => new(
        s.Id, s.Title, s.SourceType, s.SourceUrl, s.CharacterCount, s.IsTruncated,
        s.Summary, s.CreatedAt,
        s.Messages.Select(m => new ChatMessageResponse(m.Id, m.Role, m.Content, m.Timestamp)).ToList());
}

public static class ChatEndpoints
{
    public static void MapChatEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/chat").WithTags("Chat");

        group.MapPost("/", async (
            ChatRequest request,
            IDocumentStore store,
            IOpenRouterService ai,
            CancellationToken ct) =>
        {
            var session = store.Get(request.SessionId);
            if (session is null) return Results.NotFound();

            if (string.IsNullOrWhiteSpace(request.Message))
                return Results.BadRequest(new { error = "Message is required." });

            var userMsg = new ChatMessage { Role = "user", Content = request.Message.Trim() };
            session.Messages.Add(userMsg);

            try
            {
                var answer = await ai.AnswerQuestionAsync(session, request.Message.Trim(), ct);
                var assistantMsg = new ChatMessage { Role = "assistant", Content = answer };
                session.Messages.Add(assistantMsg);
                store.Update(session);

                return Results.Ok(new ChatResponse(
                    assistantMsg.Id, assistantMsg.Role, assistantMsg.Content, assistantMsg.Timestamp));
            }
            catch (Exception ex)
            {
                session.Messages.Remove(userMsg);
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .RequireRateLimiting("ai");

        group.MapPost("/summary", async (
            SessionActionRequest request,
            IDocumentStore store,
            IOpenRouterService ai,
            CancellationToken ct) =>
        {
            var session = store.Get(request.SessionId);
            if (session is null) return Results.NotFound();

            try
            {
                var summary = await ai.SummarizeChatAsync(session, ct);
                return Results.Ok(new GeneratedContentResponse(summary, "chat-summary"));
            }
            catch (Exception ex)
            {
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .RequireRateLimiting("ai");

        group.MapPost("/faq", async (
            SessionActionRequest request,
            IDocumentStore store,
            IOpenRouterService ai,
            CancellationToken ct) =>
        {
            var session = store.Get(request.SessionId);
            if (session is null) return Results.NotFound();

            try
            {
                var faq = await ai.GenerateFaqAsync(session, ct);
                return Results.Ok(new GeneratedContentResponse(faq, "faq"));
            }
            catch (Exception ex)
            {
                return Results.BadRequest(new { error = ex.Message });
            }
        })
        .RequireRateLimiting("ai");
    }
}
public static class SettingsEndpoints
{
    public static void MapSettingsEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/settings").WithTags("Settings");

        group.MapGet("/health", (IOpenRouterService ai, OpenRouterHealthState state, IOpenRouterConfigStore store) =>
            Results.Ok(BuildHealthResponse(ai, state, store)));

        group.MapGet("/", (IOpenRouterService ai, OpenRouterHealthState state, IOpenRouterConfigStore store) =>
            Results.Ok(BuildSettingsResponse(ai, state, store)));

        group.MapGet("/models", () =>
            Results.Ok(OpenRouterModels.FreeModels.Select(m => new ModelInfoResponse(m.Id, m.Label, m.Category))));

        group.MapPost("/api-key", async (
            ApiKeyRequest request,
            IOpenRouterService ai,
            IOpenRouterConfigStore configStore,
            OpenRouterHealthState healthState,
            CancellationToken ct) =>
        {
            var apiKey = request.ApiKey?.Trim();
            if (string.IsNullOrWhiteSpace(apiKey))
            {
                apiKey = ai.GetEffectiveApiKey();
                if (string.IsNullOrWhiteSpace(apiKey))
                {
                    return Results.BadRequest(new
                    {
                        error = $"OpenRouter API key is required. Add it to '{configStore.ConfigFileName}' or enter it here."
                    });
                }
            }

            var model = string.IsNullOrWhiteSpace(request.Model) ? ai.GetEffectiveModel() : request.Model.Trim();

            if (!OpenRouterModels.IsAllowed(model))
            {
                return Results.BadRequest(new
                {
                    error = $"Model '{model}' is not supported. Choose a model from the dropdown or /models page."
                });
            }

            await configStore.SaveAsync(apiKey, model, ct);

            ai.SetRuntimeApiKey(apiKey);
            ai.SetRuntimeModel(model);

            healthState.HasApiKey = true;
            healthState.KeySource = configStore.ConfigFileName;
            healthState.ConfigFilePath = configStore.ConfigFilePath;

            var validation = await ai.ValidateApiKeyAsync(ct);
            healthState.IsKeyValid = validation.IsValid;
            healthState.ValidationMessage = validation.Message;
            healthState.LastValidatedAt = DateTime.UtcNow;

            if (!validation.IsValid)
            {
                return Results.BadRequest(new SaveSettingsResponse(true, false, validation.Message));
            }

            return Results.Ok(new SaveSettingsResponse(true, true, validation.Message));
        });

        group.MapPost("/model", async (
            ModelOnlyRequest request,
            IOpenRouterService ai,
            IOpenRouterConfigStore configStore,
            OpenRouterHealthState healthState,
            CancellationToken ct) =>
        {
            var apiKey = ai.GetEffectiveApiKey();
            if (string.IsNullOrWhiteSpace(apiKey))
            {
                return Results.BadRequest(new { error = "Configure your OpenRouter API key first." });
            }

            var model = OpenRouterModels.NormalizeModel(request.Model);
            if (!OpenRouterModels.IsAllowed(model))
            {
                return Results.BadRequest(new { error = "Invalid model selected." });
            }

            await configStore.SaveAsync(apiKey, model, ct);
            ai.SetRuntimeModel(model);

            healthState.HasApiKey = true;
            healthState.KeySource = configStore.ConfigFileName;
            healthState.ConfigFilePath = configStore.ConfigFilePath;

            return Results.Ok(new SaveSettingsResponse(true, healthState.IsKeyValid, $"Model set to {model}"));
        });
    }

    private static HealthResponse BuildHealthResponse(
        IOpenRouterService ai, OpenRouterHealthState state, IOpenRouterConfigStore store) =>
        new(
            Status: "healthy",
            Version: "1.0.0",
            HasApiKey: ai.HasApiKey,
            IsKeyValid: state.IsKeyValid,
            Message: state.ValidationMessage ?? GetDefaultMessage(ai, state, store),
            KeySource: state.KeySource,
            ConfigFileName: store.ConfigFileName,
            ConfiguredModel: ai.GetEffectiveModel(),
            MaskedApiKey: MaskKey(ai.GetEffectiveApiKey()));

    private static SettingsResponse BuildSettingsResponse(
        IOpenRouterService ai, OpenRouterHealthState state, IOpenRouterConfigStore store) =>
        new(
            HasApiKey: ai.HasApiKey,
            IsKeyValid: state.IsKeyValid,
            Message: state.ValidationMessage ?? GetDefaultMessage(ai, state, store),
            KeySource: state.KeySource,
            ConfigFileName: store.ConfigFileName,
            Model: ai.GetEffectiveModel(),
            MaskedApiKey: MaskKey(ai.GetEffectiveApiKey()));

    private static string GetDefaultMessage(IOpenRouterService ai, OpenRouterHealthState state, IOpenRouterConfigStore store)
    {
        if (!ai.HasApiKey)
        {
            return $"OpenRouter API key is NOT configured. Add your key to '{store.ConfigFileName}' " +
                   "in the API project folder, or set OpenRouter:ApiKey in appsettings.Development.json.";
        }

        return state.IsKeyValid
            ? "OpenRouter is connected and ready."
            : "OpenRouter API key is configured but has not been validated yet.";
    }

    private static string? MaskKey(string? apiKey)
    {
        if (string.IsNullOrWhiteSpace(apiKey)) return null;
        if (apiKey.Length <= 8) return "****";
        return $"{apiKey[..7]}...{apiKey[^4..]}";
    }
}
