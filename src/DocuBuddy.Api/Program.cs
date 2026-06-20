using System.Threading.RateLimiting;
using DocuBuddy.Api.Configuration;
using DocuBuddy.Api.Controllers;
using DocuBuddy.Api.Health;
using DocuBuddy.Api.Middleware;
using DocuBuddy.Api.Models;
using DocuBuddy.Api.Services;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddJsonFile(
    OpenRouterConfigStore.FileName,
    optional: true,
    reloadOnChange: true);

builder.Services.Configure<OpenRouterOptions>(
    builder.Configuration.GetSection(OpenRouterOptions.SectionName));
builder.Services.AddSingleton<IValidateOptions<OpenRouterOptions>, OpenRouterOptionsValidator>();

builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = ApiConstants.MaxUploadBytes;
});

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

builder.Services.AddHealthChecks()
    .AddCheck<OpenRouterHealthCheck>("openrouter", tags: ["ai", "ready"]);

builder.Services.AddSingleton<IDocumentStore, InMemoryDocumentStore>();
builder.Services.AddSingleton<OpenRouterRuntimeConfig>();
builder.Services.AddSingleton<OpenRouterHealthState>();
builder.Services.AddSingleton<IOpenRouterConfigStore, OpenRouterConfigStore>();
builder.Services.AddSingleton<IOpenRouterService, OpenRouterService>();
builder.Services.AddScoped<IDocumentParserService, DocumentParserService>();
builder.Services.AddHostedService<OpenRouterStartupValidator>();

builder.Services.AddHttpClient("OpenRouter", client =>
{
    client.Timeout = TimeSpan.FromMinutes(3);
}).AddStandardResilienceHandler(options =>
{
    options.Retry.MaxRetryAttempts = 3;
    options.Retry.Delay = TimeSpan.FromSeconds(1);
    options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(90);
    options.TotalRequestTimeout.Timeout = TimeSpan.FromMinutes(3);
    options.CircuitBreaker.SamplingDuration = TimeSpan.FromMinutes(3);
});

builder.Services.AddHttpClient("DocuBuddyFetcher", client =>
{
    client.Timeout = TimeSpan.FromSeconds(30);
}).AddStandardResilienceHandler(options =>
{
    options.AttemptTimeout.Timeout = TimeSpan.FromSeconds(20);
    options.CircuitBreaker.SamplingDuration = TimeSpan.FromSeconds(60);
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("ai", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "anon",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 30,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 2
            }));
    options.AddPolicy("upload", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "anon",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 20,
                Window = TimeSpan.FromMinutes(1)
            }));
});

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "http://localhost:5174",
                "http://127.0.0.1:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseExceptionHandling();
app.UseSecurityHeaders();
app.UseRequestLogging();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();
else
    app.UseHttpsRedirection();

app.UseCors();
app.UseRateLimiter();

app.MapHealthChecks("/health");
app.MapDocumentEndpoints();
app.MapChatEndpoints();
app.MapSettingsEndpoints();
app.MapConfigTemplateEndpoints();

app.Run();
