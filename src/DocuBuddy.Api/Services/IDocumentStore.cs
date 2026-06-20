using DocuBuddy.Api.Models;

namespace DocuBuddy.Api.Services;

public interface IDocumentStore
{
    DocumentSession Create(DocumentSession session);
    DocumentSession? Get(Guid id);
    bool Update(DocumentSession session);
    IReadOnlyList<DocumentSession> List();
    void Delete(Guid id);
}
