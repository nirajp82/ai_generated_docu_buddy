using Microsoft.Extensions.Options;

namespace DocuBuddy.Api.Configuration;

public class OpenRouterOptionsValidator : IValidateOptions<OpenRouterOptions>
{
    public ValidateOptionsResult Validate(string? name, OpenRouterOptions options)
    {
        var failures = new List<string>();

        if (string.IsNullOrWhiteSpace(options.BaseUrl))
            failures.Add("OpenRouter:BaseUrl is required.");
        else if (!Uri.TryCreate(options.BaseUrl, UriKind.Absolute, out _))
            failures.Add("OpenRouter:BaseUrl must be a valid URL.");

        if (string.IsNullOrWhiteSpace(options.Model))
            failures.Add("OpenRouter:Model is required.");

        if (options.MaxContextChars is < 1000 or > 500_000)
            failures.Add("OpenRouter:MaxContextChars must be between 1,000 and 500,000.");

        return failures.Count > 0
            ? ValidateOptionsResult.Fail(failures)
            : ValidateOptionsResult.Success;
    }
}
