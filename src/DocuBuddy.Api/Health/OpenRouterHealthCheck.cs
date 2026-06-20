using DocuBuddy.Api.Services;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace DocuBuddy.Api.Health;

public class OpenRouterHealthCheck(IOpenRouterService openRouter) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        if (!openRouter.HasApiKey)
        {
            return HealthCheckResult.Degraded(
                "OpenRouter API key is not configured.",
                data: new Dictionary<string, object> { ["configured"] = false });
        }

        var result = await openRouter.ValidateApiKeyAsync(cancellationToken);
        return result.IsValid
            ? HealthCheckResult.Healthy(result.Message)
            : HealthCheckResult.Unhealthy(result.Message);
    }
}
