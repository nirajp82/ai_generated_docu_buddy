using System.Collections.Concurrent;
using DocuBuddy.Api.Models;

namespace DocuBuddy.Api.Services;

public class InMemoryDocumentStore : IDocumentStore
{
    private readonly ConcurrentDictionary<Guid, DocumentSession> _sessions = new();

    public DocumentSession Create(DocumentSession session)
    {
        _sessions[session.Id] = session;
        return session;
    }

    public DocumentSession? Get(Guid id) =>
        _sessions.TryGetValue(id, out var session) ? session : null;

    public bool Update(DocumentSession session)
    {
        _sessions[session.Id] = session;
        return true;
    }

    public IReadOnlyList<DocumentSession> List() =>
        _sessions.Values.OrderByDescending(s => s.CreatedAt).ToList();

    public void Delete(Guid id) => _sessions.TryRemove(id, out _);
}
