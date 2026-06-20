# DocuBuddy — Beginner's Tutorial

> **Who is this for?** You know a little JavaScript or C#, but want to understand *how DocuBuddy works end-to-end* — from uploading a PDF in the browser to getting an AI answer back from OpenRouter.

---

## Summary (30-second version)

DocuBuddy is a **two-part application**:

| Part | Technology | Role |
|------|------------|------|
| **Frontend (Web)** | React + TypeScript | What you see in the browser — upload files, chat, view summaries |
| **Backend (API)** | ASP.NET Core (C#) | Reads documents, stores sessions, talks to OpenRouter AI |

**Flow in one sentence:** You upload a document → the API extracts text → you ask a question → the API sends your question + document text to OpenRouter → OpenRouter's AI responds → you see the answer in ChatBuddy.

---

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Browser["🌐 Your Browser (React App)"]
        UI[DocuBuddy UI]
        Upload[Upload / URL Input]
        Chat[ChatBuddy Panel]
        Settings[Settings & Model Guide]
    end

    subgraph API["⚙️ Backend API (ASP.NET Core)"]
        Endpoints[REST API Endpoints]
        Parser[Document Parser]
        Store[(In-Memory Session Store)]
        OpenRouterSvc[OpenRouter Service]
    end

    subgraph External["☁️ External Services"]
        OR[OpenRouter.ai]
        Web[Public Web Pages]
    end

    UI --> Upload
    UI --> Chat
    UI --> Settings
    Upload -->|HTTP POST /api/documents/upload| Endpoints
    Chat -->|HTTP POST /api/chat| Endpoints
    Settings -->|HTTP POST /api/settings/api-key| Endpoints

    Endpoints --> Parser
    Endpoints --> Store
    Endpoints --> OpenRouterSvc

    Parser -->|Fetch HTML| Web
    OpenRouterSvc -->|Chat Completions API| OR
    OR -->|AI Response JSON| OpenRouterSvc
    OpenRouterSvc --> Endpoints
    Endpoints -->|JSON Response| UI
```

---

## What Happens When You Upload a PDF?

This is the most common path. Follow the diagram step by step.

```mermaid
sequenceDiagram
    actor User
    participant Browser as React Frontend
    participant API as DocuBuddy API
    participant Parser as Document Parser
    participant PdfPig as PdfPig Library
    participant Store as Session Store

    User->>Browser: Drag & drop report.pdf
    Browser->>API: POST /api/documents/upload (multipart file)
    API->>Parser: ParseFileAsync(file)
    Parser->>PdfPig: Open PDF stream, read each page
    PdfPig-->>Parser: Raw text from all pages
    Parser->>Parser: Normalize (trim lines, clean whitespace)
    Parser-->>API: title + content string
    API->>Store: Create DocumentSession (id, content, metadata)
    Store-->>API: Session saved
    API-->>Browser: { sessionId, title, characterCount }
    Browser->>API: GET /api/documents/{id}
    API-->>Browser: Full session (ready for chat)
    Browser->>User: Show 3-panel workspace
```

### How PDF parsing works (plain English)

1. **PdfPig** is a C# library (`UglyToad.PdfPig`) that opens the PDF binary file.
2. It loops through **each page** and extracts visible text characters.
3. The text is **not** OCR (it won't read scanned images well) — it reads text embedded in the PDF.
4. Lines are cleaned up and stored in memory as one big string (up to 120,000 characters).

**Other formats:**
- **DOCX** → `DocumentFormat.OpenXml` reads Word paragraph text
- **TXT/MD** → read as UTF-8 text
- **URL** → `HttpClient` downloads HTML → `HtmlAgilityPack` strips tags/scripts and extracts body text

---

## What Happens When You Ask ChatBuddy a Question?

```mermaid
sequenceDiagram
    actor User
    participant Browser as React Frontend
    participant API as DocuBuddy API
    participant Store as Session Store
    participant AI as OpenRouter Service
    participant OR as OpenRouter.ai

    User->>Browser: "What are the main risks in this report?"
    Browser->>API: POST /api/chat { sessionId, message }
    API->>Store: Get session by ID
    Store-->>API: Session with document content + chat history
    API->>Store: Add user message to history
    API->>AI: AnswerQuestionAsync(session, question)

    Note over AI: Builds prompt with:<br/>1. System instructions<br/>2. Full document text (truncated if huge)<br/>3. Recent chat history<br/>4. User question

    AI->>OR: POST /v1/chat/completions
    Note over OR: Model e.g. gemini-2.0-flash-exp:free<br/>processes the prompt
    OR-->>AI: { choices: [{ message: { content: "..." } }] }
    AI-->>API: Answer text (markdown)
    API->>Store: Save assistant message
    API-->>Browser: Chat response JSON
    Browser->>User: Display answer in ChatBuddy panel
```

### Key concept: **Source-aware AI**

ChatBuddy doesn't "know" your document by magic. The API **copies the document text into the AI prompt** every time you ask a question. The AI is instructed to answer **only from that text**.

Think of it like giving a colleague a printed report and saying: *"Read this, then answer my question."*

---

## Document Summary & FAQ Flow

```mermaid
flowchart LR
    A[User clicks Doc Summary] --> B[POST /api/documents/id/summary]
    B --> C[OpenRouter: Summarize prompt + document]
    C --> D[Markdown summary returned]
    D --> E[Shown in AI Insights panel]

    F[User clicks Generate FAQ] --> G[POST /api/chat/faq]
    G --> H[OpenRouter: Document + chat history]
    H --> I[FAQ markdown returned]
```

---

## OpenRouter — What Is It?

[OpenRouter](https://openrouter.ai) is a **gateway to many AI models** through one API.

Instead of signing up with Google, OpenAI, Meta separately, you:
1. Get **one API key** from OpenRouter
2. Pick a **model name** (e.g. `google/gemini-2.0-flash-exp:free`)
3. Send the same JSON format OpenAI uses

DocuBuddy sends requests like:

```json
{
  "model": "google/gemini-2.0-flash-exp:free",
  "messages": [
    { "role": "system", "content": "You are ChatBuddy... SOURCE DOCUMENT: ..." },
    { "role": "user", "content": "What is the conclusion?" }
  ]
}
```

OpenRouter returns:

```json
{
  "choices": [
    { "message": { "content": "Based on the document, the conclusion is..." } }
  ]
}
```

---

## Project Folder Structure

```
DocuBuddy/
├── docs/
│   └── TUTORIAL.md          ← You are here
├── src/
│   └── DocuBuddy.Api/       ← C# Backend
│       ├── Controllers/     ← API routes (upload, chat, settings)
│       ├── Services/        ← Business logic (parse, AI, storage)
│       ├── Models/          ← Data shapes (sessions, messages)
│       ├── Middleware/      ← Cross-cutting (errors, logging, security)
│       ├── Configuration/   ← Settings & model lists
│       ├── openrouter.local.json.example  ← API key template (copy this!)
│       └── Program.cs       ← App startup & wiring
├── web/                     ← React Frontend
│   └── src/
│       ├── components/      ← UI pieces (Chat, Upload, Header...)
│       ├── api/client.ts    ← Calls to backend API
│       ├── data/modelGuide.ts ← Free model comparison data
│       └── App.tsx          ← Main app layout
└── start.bat                ← Launch both servers (Windows)
```

---

## How Frontend Talks to Backend

During development, Vite **proxies** `/api/*` requests to the backend:

```
Browser: http://localhost:5173/api/chat
         ↓ (Vite proxy)
API:     http://localhost:5086/api/chat
```

This avoids CORS issues while coding locally.

---

## Configuration: OpenRouter API Key

**Never commit your API key to GitHub.**

Create this file (copy from the template):

```
src/DocuBuddy.Api/openrouter.local.json
```

```json
{
  "OpenRouter": {
    "ApiKey": "sk-or-v1-your-key-here",
    "Model": "google/gemini-2.0-flash-exp:free"
  }
}
```

On startup, the API:
1. Loads this file
2. Validates the key against OpenRouter (`GET /auth/key`)
3. Reports status to the frontend health endpoint

You can also set the key via **Settings** in the web UI — it saves to the same file.

---

## Running the Application

**Terminal 1 — API:**
```bash
cd src/DocuBuddy.Api
dotnet run
```
→ Runs at `http://localhost:5086`

**Terminal 2 — Web:**
```bash
cd web
npm install
npm run dev
```
→ Runs at `http://localhost:5173`

Or double-click `start.bat` on Windows.

---

## API Endpoints Cheat Sheet

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/documents/upload` | Upload PDF, DOCX, TXT, etc. |
| `POST` | `/api/documents/url` | Fetch a public web page |
| `GET` | `/api/documents/{id}` | Get session + chat history |
| `POST` | `/api/documents/{id}/summary` | AI document summary |
| `POST` | `/api/chat` | Ask ChatBuddy a question |
| `POST` | `/api/chat/summary` | Summarize the conversation |
| `POST` | `/api/chat/faq` | Generate FAQ |
| `GET` | `/api/settings/health` | API + OpenRouter status |
| `POST` | `/api/settings/api-key` | Save & validate API key |

---

## Data Model (What Gets Stored)

```mermaid
erDiagram
    DocumentSession ||--o{ ChatMessage : contains
    DocumentSession {
        guid Id
        string Title
        string SourceType
        string Content
        string Summary
        datetime CreatedAt
    }
    ChatMessage {
        guid Id
        string Role
        string Content
        datetime Timestamp
    }
```

Sessions live **in memory** — restarting the API clears them. (Enterprise deployments would use a database.)

---

## Technology Choices — Why These?

| Choice | Reason |
|--------|--------|
| **ASP.NET Core** | Your C# expertise; fast, production-grade API |
| **React + Vite** | Modern UI; hot reload; TypeScript safety |
| **Tailwind CSS** | Utility-first styling; professional look without Bootstrap bloat |
| **PdfPig** | Pure C# PDF text extraction; no native dependencies |
| **OpenRouter** | One API key; access to many free models |
| **In-memory store** | Simple for learning; swap for SQL/Redis later |

---

## Common Beginner Questions

**Q: Where does the AI "live"?**  
A: On OpenRouter's servers. DocuBuddy sends text to them and gets text back. Your document content is included in each request.

**Q: Is my document sent to the internet?**  
A: Yes — to OpenRouter's API when you summarize or chat. Use documents you're allowed to share with third-party AI services.

**Q: Why did my PDF return empty text?**  
A: Scanned PDFs (images of pages) need OCR. DocuBuddy extracts embedded text only.

**Q: What if the document is very long?**  
A: Content is stored up to 120K chars. AI prompts use the first ~28K chars with a truncation notice.

**Q: Can I use a paid model?**  
A: Yes — enter any OpenRouter model ID in Settings → Custom model.

---

## Next Steps for Learning

1. Set up your OpenRouter key (see template above)
2. Upload a short PDF and ask ChatBuddy 3 questions
3. Read `DocumentParserService.cs` — see PDF extraction
4. Read `OpenRouterService.cs` — see how prompts are built
5. Read `web/src/api/client.ts` — see frontend HTTP calls
6. Try changing the system prompt in `OpenRouterService.cs` and observe different AI behavior

---

*Built with DocuBuddy — Where Enterprise Meets Edgy*
