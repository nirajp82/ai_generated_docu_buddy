using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using DocuBuddy.Api.Configuration;
using DocuBuddy.Api.Models;
using Microsoft.Extensions.Options;

namespace DocuBuddy.Api.Services;

public record OpenRouterKeyValidationResult(bool IsValid, string Message);

public interface IOpenRouterService
{
    void SetRuntimeApiKey(string? apiKey);
    void SetRuntimeModel(string? model);
    string? GetEffectiveApiKey();
    string GetEffectiveModel();
    bool HasApiKey { get; }
    Task<OpenRouterKeyValidationResult> ValidateApiKeyAsync(CancellationToken ct = default);
    Task<string> ChatAsync(IEnumerable<(string Role, string Content)> messages, CancellationToken ct = default);
    Task<string> SummarizeDocumentAsync(DocumentSession session, CancellationToken ct = default);
    Task<string> SummarizeChatAsync(DocumentSession session, CancellationToken ct = default);
    Task<string> GenerateFaqAsync(DocumentSession session, CancellationToken ct = default);
    Task<string> AnswerQuestionAsync(DocumentSession session, string question, CancellationToken ct = default);
}

public class OpenRouterService : IOpenRouterService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly OpenRouterOptions _options;
    private readonly OpenRouterRuntimeConfig _runtime;

    public OpenRouterService(
        IHttpClientFactory httpClientFactory,
        IOptions<OpenRouterOptions> options,
        OpenRouterRuntimeConfig runtime)
    {
        _httpClientFactory = httpClientFactory;
        _options = options.Value;
        _runtime = runtime;
    }

    public void SetRuntimeApiKey(string? apiKey) => _runtime.ApiKey = apiKey?.Trim();
    public void SetRuntimeModel(string? model) => _runtime.Model = model?.Trim();

    public string? GetEffectiveApiKey()
    {
        var key = _runtime.ApiKey ?? _options.ApiKey;
        return string.IsNullOrWhiteSpace(key) ? null : key.Trim();
    }

    public string GetEffectiveModel() =>
        OpenRouterModels.NormalizeModel(_runtime.Model ?? _options.Model);

    public bool HasApiKey => !string.IsNullOrWhiteSpace(GetEffectiveApiKey());

    public async Task<OpenRouterKeyValidationResult> ValidateApiKeyAsync(CancellationToken ct = default)
    {
        var apiKey = GetEffectiveApiKey();
        if (string.IsNullOrWhiteSpace(apiKey))
            return new OpenRouterKeyValidationResult(false, "OpenRouter API key is not configured.");

        var client = _httpClientFactory.CreateClient("OpenRouter");
        using var request = new HttpRequestMessage(HttpMethod.Get, $"{_options.BaseUrl.TrimEnd('/')}/auth/key");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Headers.Add("HTTP-Referer", _options.SiteUrl);
        request.Headers.Add("X-Title", _options.SiteName);

        using var response = await client.SendAsync(request, ct);
        var body = await response.Content.ReadAsStringAsync(ct);

        if (response.IsSuccessStatusCode)
            return new OpenRouterKeyValidationResult(true, "OpenRouter API key is valid and connected.");

        if (response.StatusCode == System.Net.HttpStatusCode.Unauthorized)
            return new OpenRouterKeyValidationResult(false, "OpenRouter API key is invalid or expired. Check your key at openrouter.ai/keys.");

        return new OpenRouterKeyValidationResult(false, $"OpenRouter validation failed ({(int)response.StatusCode}): {body}");
    }

    public Task<string> SummarizeDocumentAsync(DocumentSession session, CancellationToken ct = default)
    {
        var context = BuildDocumentContext(session);
        var messages = new List<(string, string)>
        {
            ("system", """
                You are DocuBuddy, an enterprise document intelligence assistant.
                Produce a clear, professional summary of the source document.
                Structure your response with:
                1. **Executive Summary** (2-3 sentences)
                2. **Key Points** (bullet list)
                3. **Important Details** (if applicable)
                4. **Conclusion / Takeaways**
                Use markdown formatting. Be concise but thorough.
                """),
            ("user", $"Summarize the following document titled \"{session.Title}\":\n\n{context}")
        };
        return ChatAsync(messages, ct);
    }

    public Task<string> AnswerQuestionAsync(DocumentSession session, string question, CancellationToken ct = default)
    {
        var context = BuildDocumentContext(session);
        var history = session.Messages
            .TakeLast(12)
            .Select(m => (m.Role, m.Content));

        var messages = new List<(string, string)>
        {
            ("system", $"""
                You are ChatBuddy, an intelligent assistant that answers questions strictly based on the provided source document.
                Rules:
                - Answer only from the source material. If the answer is not in the document, say so clearly.
                - Be precise, professional, and helpful.
                - Cite relevant sections when possible.
                - Use markdown for formatting when helpful.

                SOURCE DOCUMENT ({session.Title}):
                {context}
                """)
        };

        foreach (var (role, content) in history)
            messages.Add((role, content));

        messages.Add(("user", question));
        return ChatAsync(messages, ct);
    }

    public Task<string> SummarizeChatAsync(DocumentSession session, CancellationToken ct = default)
    {
        if (session.Messages.Count == 0)
            return Task.FromResult("No conversation to summarize yet. Start chatting with ChatBuddy first.");

        var transcript = string.Join("\n\n", session.Messages.Select(m => $"**{m.Role.ToUpperInvariant()}**: {m.Content}"));

        var messages = new List<(string, string)>
        {
            ("system", """
                You are DocuBuddy. Summarize the conversation below into a professional briefing.
                Include:
                - **Discussion Overview**
                - **Topics Covered**
                - **Key Insights & Answers**
                - **Open Questions** (if any)
                Use markdown formatting.
                """),
            ("user", $"Document context: \"{session.Title}\"\n\nConversation:\n{transcript}")
        };
        return ChatAsync(messages, ct);
    }

    public Task<string> GenerateFaqAsync(DocumentSession session, CancellationToken ct = default)
    {
        var context = BuildDocumentContext(session);
        var transcript = session.Messages.Count > 0
            ? string.Join("\n\n", session.Messages.Select(m => $"{m.Role}: {m.Content}"))
            : string.Empty;

        var messages = new List<(string, string)>
        {
            ("system", """
                You are DocuBuddy. Generate a FAQ (Frequently Asked Questions) based on the source document and any chat discussion.
                Format as markdown with clear Q&A pairs. Include 5-10 relevant questions.
                Each answer should be concise but complete.
                """),
            ("user", $"""
                Document: "{session.Title}"
                
                Source content:
                {context}
                
                {(string.IsNullOrWhiteSpace(transcript) ? "" : $"Chat discussion:\n{transcript}")}
                """)
        };
        return ChatAsync(messages, ct);
    }

    public async Task<string> ChatAsync(IEnumerable<(string Role, string Content)> messages, CancellationToken ct = default)
    {
        var apiKey = GetEffectiveApiKey();
        if (string.IsNullOrWhiteSpace(apiKey))
            throw new InvalidOperationException(
                "OpenRouter API key is not configured. Add it to openrouter.local.json or appsettings.Development.json, or use Settings in the web app.");

        var model = GetEffectiveModel();
        var client = _httpClientFactory.CreateClient("OpenRouter");

        var payload = new OpenRouterChatRequest
        {
            Model = model,
            Messages = messages.Select(m => new OpenRouterMessage { Role = m.Role, Content = m.Content }).ToList()
        };

        using var request = new HttpRequestMessage(HttpMethod.Post, $"{_options.BaseUrl.TrimEnd('/')}/chat/completions");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Headers.Add("HTTP-Referer", _options.SiteUrl);
        request.Headers.Add("X-Title", _options.SiteName);
        request.Content = new StringContent(
            JsonSerializer.Serialize(payload, JsonContext.Default.OpenRouterChatRequest),
            Encoding.UTF8,
            "application/json");

        using var response = await client.SendAsync(request, ct);
        var body = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
            throw new InvalidOperationException($"OpenRouter API error ({(int)response.StatusCode}): {body}");

        var result = JsonSerializer.Deserialize(body, JsonContext.Default.OpenRouterChatResponse);
        var choice = result?.Choices?.FirstOrDefault()?.Message;
        var content = choice?.Content;

        if (string.IsNullOrWhiteSpace(content) && !string.IsNullOrWhiteSpace(choice?.Reasoning))
            content = choice.Reasoning;

        if (string.IsNullOrWhiteSpace(content))
            throw new InvalidOperationException("OpenRouter returned an empty response.");

        return content.Trim();
    }

    private string BuildDocumentContext(DocumentSession session)
    {
        var content = session.Content;
        if (content.Length <= _options.MaxContextChars)
            return content;

        return content[.._options.MaxContextChars] +
               $"\n\n[Document truncated — showing first {_options.MaxContextChars:N0} of {content.Length:N0} characters]";
    }
}

[JsonSerializable(typeof(OpenRouterChatRequest))]
[JsonSerializable(typeof(OpenRouterChatResponse))]
internal partial class JsonContext : JsonSerializerContext;

internal class OpenRouterChatRequest
{
    [JsonPropertyName("model")]
    public string Model { get; set; } = string.Empty;

    [JsonPropertyName("messages")]
    public List<OpenRouterMessage> Messages { get; set; } = [];
}

internal class OpenRouterMessage
{
    [JsonPropertyName("role")]
    public string Role { get; set; } = string.Empty;

    [JsonPropertyName("content")]
    public string Content { get; set; } = string.Empty;

    [JsonPropertyName("reasoning")]
    public string? Reasoning { get; set; }
}

internal class OpenRouterChatResponse
{
    [JsonPropertyName("choices")]
    public List<OpenRouterChoice>? Choices { get; set; }
}

internal class OpenRouterChoice
{
    [JsonPropertyName("message")]
    public OpenRouterMessage? Message { get; set; }
}
