# DocuBuddy — Beginner's Tutorial

> **Who is this for?** You know a little JavaScript or C#, but want to understand *how DocuBuddy works end-to-end* — from uploading a PDF in the browser to getting an AI answer back from OpenRouter.

![DocuBuddy welcome screen](../screenshots/01-welcome.png)

---

## Summary (30-second version)

DocuBuddy is a **two-part application**:

| Part | Technology | Role |
|------|------------|------|
| **Frontend (Web)** | React + TypeScript | Upload files, chat, insights, model selection |
| **Backend (API)** | ASP.NET Core (C#) | Parses documents, stores sessions, calls OpenRouter |

**Flow in one sentence:** You upload a document → the API extracts text → you ask a question → the API sends your question + document text to OpenRouter → the AI responds → you see markdown in ChatBuddy.

---

## The UI at a glance

### Welcome screen (no document loaded)

Upload by drag-and-drop, **Browse files**, or paste a URL. If no API key is configured, a setup guide appears above the upload panel.

![Welcome screen](../screenshots/01-welcome.png)

### Three-panel workspace (document loaded)

| Column | What you do |
|--------|-------------|
| **Source** | See title, type, character count, optional summary; remove source with trash icon in header |
| **ChatBuddy** | Source-aware Q&A with markdown rendering |
| **Insights** | Pick Document Summary, Conversation Brief, or FAQ |

Drag vertical **grip handles** to resize. Use **panel close icons** in each header to collapse. **Restore layout** appears above the panels when any column is hidden.

![Full workspace](../screenshots/02-workspace.png)

![Collapsed panels](../screenshots/03-collapsed-panels.png)

### Settings & models

![Settings modal](../screenshots/04-settings.png)

![Model comparison page](../screenshots/05-model-comparison.png)

Default free model: `openai/gpt-oss-120b:free` (configurable in Settings or `openrouter.local.json`).

---

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Browser["Your Browser (React)"]
        UI[DocuBuddy UI]
        Upload[Upload / URL]
        Chat[ChatBuddy]
        Insights[Insights Panel]
        Workspace[Resizable Workspace]
    end

    subgraph API["Backend (ASP.NET Core)"]
        Endpoints[REST Endpoints]
        Parser[Document Parser]
        Store[(In-Memory Sessions)]
        OpenRouterSvc[OpenRouter Service]
    end

    subgraph External["External"]
        OR[OpenRouter.ai]
        Web[Public URLs]
    end

    UI --> Upload
    UI --> Chat
    UI --> Insights
    Upload -->|POST /api/documents/*| Endpoints
    Chat -->|POST /api/chat| Endpoints
    Insights -->|POST summary / faq| Endpoints

    Endpoints --> Parser
    Endpoints --> Store
    Endpoints --> OpenRouterSvc
    Parser --> Web
    OpenRouterSvc --> OR
    OR --> OpenRouterSvc
    OpenRouterSvc --> Endpoints
    Endpoints --> UI
```

---

## What happens when you upload a PDF?

```mermaid
sequenceDiagram
    actor User
    participant Browser as React
    participant API as DocuBuddy API
    participant Parser as Document Parser
    participant PdfPig as PdfPig
    participant Store as Session Store

    User->>Browser: Drop report.pdf
    Browser->>API: POST /api/documents/upload
    API->>Parser: ParseFileAsync
    Parser->>PdfPig: Read pages as text
    PdfPig-->>Parser: Raw text
    Parser-->>API: title + content
    API->>Store: Create DocumentSession
    API-->>Browser: session JSON
    Browser->>User: Show 3-panel workspace
```

### PDF parsing (plain English)

1. **PdfPig** (`UglyToad.PdfPig`) opens the PDF and reads embedded text per page.
2. This is **not OCR** — scanned image PDFs may return little or no text.
3. Content is normalized and capped (large docs may be truncated for storage and AI context).

**Other formats:**

- **DOCX** → Open XML paragraph text
- **TXT/MD/…** → UTF-8 read
- **URL** → HTTP fetch + HTML stripped to body text

---

## What happens when you ask ChatBuddy?

```mermaid
sequenceDiagram
    actor User
    participant Browser as React
    participant API as API
    participant Store as Session Store
    participant AI as OpenRouter Service
    participant OR as OpenRouter.ai

    User->>Browser: "What are the main risks?"
    Browser->>API: POST /api/chat
    API->>Store: Load session + history
    API->>AI: Build prompt with document + question
    AI->>OR: POST /v1/chat/completions
    OR-->>AI: Markdown answer
    API->>Store: Save assistant message
    API-->>Browser: Response JSON
    Browser->>User: Render in ChatBuddy
```

### Source-aware AI

The API **includes document text in the system prompt** each time. The model is instructed to answer from that source only — like handing a colleague the report and asking a question.

---

## Insights flow

```mermaid
flowchart LR
    A[Document Summary] --> B[POST /api/documents/id/summary]
    C[Conversation Brief] --> D[POST /api/chat/summary]
    E[FAQ Generator] --> F[POST /api/chat/faq]
    B --> G[OpenRouter]
    D --> G
    F --> G
    G --> H[Markdown in Insights panel]
```

---

## OpenRouter

[OpenRouter](https://openrouter.ai) is a single API for many models. DocuBuddy uses the OpenAI-compatible chat format:

```json
{
  "model": "openai/gpt-oss-120b:free",
  "messages": [
    { "role": "system", "content": "You are ChatBuddy… SOURCE DOCUMENT: …" },
    { "role": "user", "content": "What is the conclusion?" }
  ]
}
```

Get a key at [openrouter.ai/keys](https://openrouter.ai/keys).

---

## Project folder structure

```
DocuBuddy/
├── docs/
│   ├── TUTORIAL.md           ← You are here
│   ├── ENTERPRISE.md
│   └── screenshots/
├── src/DocuBuddy.Api/
│   ├── Controllers/
│   ├── Services/
│   ├── openrouter.local.json.example
│   └── Program.cs
├── web/
│   └── src/
│       ├── components/       # ResizableWorkspace, ChatPanel, …
│       ├── api/client.ts
│       └── App.tsx
└── start.bat
```

---

## Frontend ↔ backend in development

Vite proxies `/api/*` to the backend:

```
Browser:  http://localhost:5173/api/chat
              ↓ proxy
API:      http://localhost:5086/api/chat
```

---

## Configuration

**Do not commit your API key.**

Copy `src/DocuBuddy.Api/openrouter.local.json.example` → `openrouter.local.json`:

```json
{
  "OpenRouter": {
    "ApiKey": "sk-or-v1-your-key-here",
    "Model": "openai/gpt-oss-120b:free"
  }
}
```

On startup the API validates the key. You can also save via **Settings** in the UI.

---

## Running the app

**Terminal 1 — API:**

```powershell
cd src/DocuBuddy.Api
dotnet run
```

**Terminal 2 — Web:**

```powershell
cd web
npm install
npm run dev
```

Open `http://localhost:5173`

---

## API cheat sheet

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/documents/upload` | Upload file |
| POST | `/api/documents/url` | Fetch URL |
| GET | `/api/documents/{id}` | Get session |
| DELETE | `/api/documents/{id}` | Delete session |
| POST | `/api/documents/{id}/summary` | Document summary |
| POST | `/api/chat` | ChatBuddy message |
| POST | `/api/chat/summary` | Conversation brief |
| POST | `/api/chat/faq` | FAQ |
| GET | `/api/settings/health` | Health + key status |
| GET | `/api/settings/models` | Supported models |
| POST | `/api/settings/api-key` | Save key + model |
| POST | `/api/settings/model` | Change model only |

---

## Data model

```mermaid
erDiagram
    DocumentSession ||--o{ ChatMessage : contains
    DocumentSession {
        guid Id
        string Title
        string SourceType
        string Content
        string Summary
    }
    ChatMessage {
        guid Id
        string Role
        string Content
    }
```

Sessions are **in-memory** — restarting the API clears them.

---

## Common questions

**Where does the AI run?**  
On OpenRouter's servers. Your document text is sent in each AI request.

**Why is my PDF empty?**  
Likely a scanned PDF without embedded text — OCR is not included yet.

**Long documents?**  
Stored up to ~120K characters; AI prompts use a smaller window with truncation notices.

**Paid models?**  
Enter a custom model ID in Settings if OpenRouter supports it.

---

## Next steps

1. Configure `openrouter.local.json`
2. Upload a short PDF and ask ChatBuddy three questions
3. Read `DocumentParserService.cs` and `OpenRouterService.cs`
4. Read `web/src/api/client.ts` for HTTP calls
5. Try collapsible panels and model comparison at `/models`

---

*DocuBuddy — Enterprise document intelligence · ASP.NET Core & React*
