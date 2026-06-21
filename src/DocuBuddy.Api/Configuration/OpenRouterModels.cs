namespace DocuBuddy.Api.Configuration;

public static class OpenRouterModels
{
    public record ModelInfo(string Id, string Label, string Category);

    public const string DefaultModel = "openai/gpt-oss-120b:free";

    private static readonly HashSet<string> DeprecatedModels =
    [
        "google/gemini-2.0-flash-exp:free",
    ];

    private static readonly string[] FallbackChain =
    [
        DefaultModel,
        "openrouter/free",
        "meta-llama/llama-3.3-70b-instruct:free",
        "google/gemma-3-12b-it:free",
    ];

    public static IReadOnlyList<ModelInfo> FreeModels { get; } =
    [
        new(DefaultModel, "GPT-OSS 120B (Free) ★ Recommended", "Flagship"),
        new("openrouter/free", "OpenRouter Free Router (Auto)", "OpenRouter"),
        new("meta-llama/llama-3.3-70b-instruct:free", "Llama 3.3 70B (Free)", "Flagship"),
        new("openai/gpt-oss-20b:free", "GPT-OSS 20B (Free)", "Flagship"),
        new("arcee-ai/trinity-large-preview:free", "Trinity Large Preview (Free)", "Flagship"),
        new("google/gemma-3-12b-it:free", "Gemma 3 12B (Free)", "Google"),
        new("google/gemma-2-9b-it:free", "Gemma 2 9B (Free)", "Google"),
        new("meta-llama/llama-3.2-3b-instruct:free", "Llama 3.2 3B (Free)", "Meta"),
        new("mistralai/mistral-7b-instruct:free", "Mistral 7B (Free)", "Mistral"),
        new("mistralai/mistral-small-3.1-24b-instruct:free", "Mistral Small 3.1 24B (Free)", "Mistral"),
        new("qwen/qwen-2-7b-instruct:free", "Qwen 2 7B (Free)", "Qwen"),
        new("qwen/qwen3-4b:free", "Qwen3 4B (Free)", "Qwen"),
        new("qwen/qwen3-coder:free", "Qwen3 Coder (Free)", "Qwen"),
        new("deepseek/deepseek-r1:free", "DeepSeek R1 (Free)", "DeepSeek"),
        new("deepseek/deepseek-r1-distill-llama-70b:free", "DeepSeek R1 Distill 70B (Free)", "DeepSeek"),
        new("nvidia/nemotron-3-nemo-12b-v2:free", "NVIDIA Nemotron 3 12B (Free)", "NVIDIA"),
    ];

    public static bool IsAllowed(string? model) =>
        !string.IsNullOrWhiteSpace(model) &&
        FreeModels.Any(m => m.Id == model.Trim());

    public static bool IsDeprecated(string? model) =>
        !string.IsNullOrWhiteSpace(model) && DeprecatedModels.Contains(model.Trim());

    public static string NormalizeModel(string? model)
    {
        if (string.IsNullOrWhiteSpace(model) || IsDeprecated(model) || !IsAllowed(model))
            return DefaultModel;
        return model.Trim();
    }

    public static IReadOnlyList<string> GetTryOrder(string? primary)
    {
        var normalized = NormalizeModel(primary);
        var list = new List<string> { normalized };
        foreach (var fb in FallbackChain)
        {
            if (!list.Contains(fb))
                list.Add(fb);
        }
        return list;
    }
}
