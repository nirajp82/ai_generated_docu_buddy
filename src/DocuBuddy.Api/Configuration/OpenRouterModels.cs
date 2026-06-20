namespace DocuBuddy.Api.Configuration;

public static class OpenRouterModels
{
    public record ModelInfo(string Id, string Label, string Category);

    public static IReadOnlyList<ModelInfo> FreeModels { get; } =
    [
        // Recommended for DocuBuddy (summaries, Q&A, FAQ)
        new("google/gemini-2.0-flash-exp:free", "Gemini 2.0 Flash (Free) ★ Recommended", "Google"),

        // Flagship free models
        new("openai/gpt-oss-120b:free", "GPT-OSS 120B (Free)", "Flagship"),
        new("openai/gpt-oss-20b:free", "GPT-OSS 20B (Free)", "Flagship"),
        new("meta-llama/llama-3.3-70b-instruct:free", "Llama 3.3 70B (Free)", "Flagship"),
        new("arcee-ai/trinity-large-preview:free", "Trinity Large Preview (Free)", "Flagship"),

        // Google
        new("google/gemma-2-9b-it:free", "Gemma 2 9B (Free)", "Google"),
        new("google/gemma-3-12b-it:free", "Gemma 3 12B (Free)", "Google"),

        // Meta / Llama
        new("meta-llama/llama-3.2-3b-instruct:free", "Llama 3.2 3B (Free)", "Meta"),
        new("meta-llama/llama-3.2-11b-vision-instruct:free", "Llama 3.2 11B Vision (Free)", "Meta"),

        // Mistral
        new("mistralai/mistral-7b-instruct:free", "Mistral 7B (Free)", "Mistral"),
        new("mistralai/mistral-small-3.1-24b-instruct:free", "Mistral Small 3.1 24B (Free)", "Mistral"),

        // Qwen
        new("qwen/qwen-2-7b-instruct:free", "Qwen 2 7B (Free)", "Qwen"),
        new("qwen/qwen3-4b:free", "Qwen3 4B (Free)", "Qwen"),
        new("qwen/qwen3-coder:free", "Qwen3 Coder (Free)", "Qwen"),

        // DeepSeek
        new("deepseek/deepseek-r1:free", "DeepSeek R1 (Free)", "DeepSeek"),
        new("deepseek/deepseek-r1-distill-llama-70b:free", "DeepSeek R1 Distill 70B (Free)", "DeepSeek"),

        // NVIDIA
        new("nvidia/nemotron-3-nemo-12b-v2:free", "NVIDIA Nemotron 3 12B (Free)", "NVIDIA"),

        // OpenRouter
        new("openrouter/free", "OpenRouter Free Router (Auto)", "OpenRouter"),
    ];
}
