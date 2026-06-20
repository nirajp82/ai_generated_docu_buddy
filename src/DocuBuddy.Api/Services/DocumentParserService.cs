using System.Text;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using HtmlAgilityPack;
using UglyToad.PdfPig;

namespace DocuBuddy.Api.Services;

public interface IDocumentParserService
{
    Task<(string Title, string Content)> ParseFileAsync(IFormFile file, CancellationToken ct = default);
    Task<(string Title, string Content)> ParseUrlAsync(string url, CancellationToken ct = default);
}

public class DocumentParserService(IHttpClientFactory httpClientFactory) : IDocumentParserService
{
    private static readonly HashSet<string> TextExtensions =
        [".txt", ".md", ".csv", ".json", ".xml", ".html", ".htm", ".log", ".rtf"];

    public async Task<(string Title, string Content)> ParseFileAsync(IFormFile file, CancellationToken ct = default)
    {
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        var title = Path.GetFileNameWithoutExtension(file.FileName);

        await using var stream = file.OpenReadStream();

        var content = extension switch
        {
            ".pdf" => ExtractPdfText(stream),
            ".docx" => ExtractDocxText(stream),
            ".doc" => throw new InvalidOperationException("Legacy .doc files are not supported. Please save as .docx or PDF."),
            _ when TextExtensions.Contains(extension) => await ReadTextStreamAsync(stream, ct),
            _ => throw new InvalidOperationException($"Unsupported file type: {extension}")
        };

        return (title, NormalizeContent(content));
    }

    public async Task<(string Title, string Content)> ParseUrlAsync(string url, CancellationToken ct = default)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri))
            throw new InvalidOperationException("Invalid URL format.");

        var client = httpClientFactory.CreateClient("DocuBuddyFetcher");
        client.DefaultRequestHeaders.UserAgent.ParseAdd("DocuBuddy/1.0 (+https://docubuddy.local)");

        using var response = await client.GetAsync(uri, ct);
        response.EnsureSuccessStatusCode();

        var html = await response.Content.ReadAsStringAsync(ct);
        var doc = new HtmlDocument();
        doc.LoadHtml(html);

        var nodes = doc.DocumentNode.SelectNodes("//script|//style|//nav|//footer|//header|//noscript");
        if (nodes is not null)
        {
            foreach (var node in nodes)
                node.Remove();
        }

        var title = doc.DocumentNode.SelectSingleNode("//title")?.InnerText?.Trim()
                    ?? uri.Host;

        var body = doc.DocumentNode.SelectSingleNode("//body") ?? doc.DocumentNode;
        var text = HtmlEntity.DeEntitize(body.InnerText);

        return (title, NormalizeContent(text));
    }

    private static string ExtractPdfText(Stream stream)
    {
        using var document = PdfDocument.Open(stream);
        var sb = new StringBuilder();

        foreach (var page in document.GetPages())
            sb.AppendLine(page.Text);

        return sb.ToString();
    }

    private static string ExtractDocxText(Stream stream)
    {
        using var doc = WordprocessingDocument.Open(stream, false);
        var body = doc.MainDocumentPart?.Document?.Body;
        if (body is null) return string.Empty;

        var sb = new StringBuilder();
        foreach (var para in body.Elements<Paragraph>())
        {
            var text = string.Concat(para.Descendants<Text>().Select(t => t.Text));
            if (!string.IsNullOrWhiteSpace(text))
                sb.AppendLine(text);
        }

        return sb.ToString();
    }

    private static async Task<string> ReadTextStreamAsync(Stream stream, CancellationToken ct)
    {
        using var reader = new StreamReader(stream, Encoding.UTF8, detectEncodingFromByteOrderMarks: true);
        return await reader.ReadToEndAsync(ct);
    }

    private static string NormalizeContent(string content)
    {
        if (string.IsNullOrWhiteSpace(content)) return string.Empty;

        var lines = content
            .Replace("\r\n", "\n")
            .Split('\n')
            .Select(l => l.Trim())
            .Where(l => l.Length > 0);

        return string.Join("\n", lines);
    }
}
