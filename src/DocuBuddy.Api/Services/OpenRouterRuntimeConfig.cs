namespace DocuBuddy.Api.Services;

public class OpenRouterRuntimeConfig
{
    private readonly object _lock = new();
    private string? _apiKey;
    private string? _model;

    public string? ApiKey
    {
        get { lock (_lock) return _apiKey; }
        set { lock (_lock) _apiKey = value; }
    }

    public string? Model
    {
        get { lock (_lock) return _model; }
        set { lock (_lock) _model = value; }
    }
}
