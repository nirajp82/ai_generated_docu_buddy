# DocuBuddy

**Understand any document in seconds** — upload PDFs, DOCX, text files, or public URLs. Summarize with AI, chat with **ChatBuddy** (source-aware Q&A), and generate conversation briefs or FAQs.

![DocuBuddy welcome screen — upload a document or paste a URL](docs/screenshots/01-welcome.png)

## What it does

DocuBuddy is a **three-panel workspace** for document intelligence:

| Panel | Purpose |
|-------|---------|
| **Source** | View uploaded file metadata, character count, and auto-generated document summary |
| **ChatBuddy** | Ask questions grounded in your document — answers cite the source content |
| **Insights** | One-click **Document Summary**, **Conversation Brief**, or **FAQ Generator** |

The backend extracts text from your file, stores a session in memory, and sends prompts to [OpenRouter.ai](https://openrouter.ai) using the model you select in the header.

## How it works

```mermaid
flowchart LR
    A[Upload PDF / URL] --> B[API extracts text]
    B --> C[Session stored]
    C --> D[ChatBuddy / Insights]
    D --> E[OpenRouter AI]
    E --> F[Markdown response in UI]
```

### 1. Upload or fetch a document

Drag and drop a file, browse, or paste a public URL. Supported formats: PDF, DOCX, TXT, MD, CSV, JSON, XML, HTML, and more.

![Welcome screen with upload panel](docs/screenshots/01-welcome.png)

### 2. Work in the resizable workspace

After upload, three columns appear. Drag the grips between panels to resize. Use the panel header icons to collapse columns and **Restore layout** when you want everything back.

![Three-panel workspace with Source, ChatBuddy, and Insights](docs/screenshots/02-workspace.png)

![Collapsed Source and Insights panels — ChatBuddy expanded](docs/screenshots/03-collapsed-panels.png)

### 3. Configure OpenRouter

Add your API key once via **Settings** (gear icon) or `openrouter.local.json`. Pick a free model from the header dropdown; open **Compare models** for a full comparison page.

![Settings modal — API key and model configuration](docs/screenshots/04-settings.png)

![Model comparison page — free OpenRouter models](docs/screenshots/05-model-comparison.png)

### 4. Chat and generate insights

- **ChatBuddy** — ask anything about the document; responses render as markdown (tables, lists, code).
- **Insights** — choose one action card; results appear in the panel below.

---

## Features

- **Multi-format ingestion** — PDF, DOCX, TXT, MD, CSV, JSON, XML, HTML, RTF, LOG, and public URLs
- **Source-aware ChatBuddy** — answers grounded in uploaded content
- **AI Insights** — document summary, conversation brief, FAQ generator
- **Model selector** — switch free OpenRouter models from the header; compare models in a dedicated tab
- **Collapsible workspace** — hide/show panels, restore default layout
- **Dark / light / system theme**
- **Enterprise API** — rate limiting, health checks, structured logging, security headers ([details](docs/ENTERPRISE.md))

## Stack

| Layer | Technology |
|-------|------------|
| Backend | ASP.NET Core 9 (C#) |
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| AI | [OpenRouter.ai](https://openrouter.ai) (free models supported) |

## Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [OpenRouter API key](https://openrouter.ai/keys) (free tier available)

## Quick start

### 1. Start the API

```powershell
cd src/DocuBuddy.Api
dotnet run
```

API: `http://localhost:5086`

### 2. Start the frontend

```powershell
cd web
npm install
npm run dev
```

Open `http://localhost:5173`

### 3. Configure OpenRouter

Copy the example config and add your key:

```powershell
cd src/DocuBuddy.Api
copy openrouter.local.json.example openrouter.local.json
```

Edit `openrouter.local.json`:

```json
{
  "OpenRouter": {
    "ApiKey": "sk-or-v1-your-key-here",
    "Model": "openai/gpt-oss-120b:free"
  }
}
```

Or use **Settings** in the web UI — the key is validated against OpenRouter and saved to the same file.

**Windows shortcut:** double-click `start.bat` to launch both servers.

## Usage walkthrough

1. **Upload** a PDF/DOCX/text file or paste a **public URL**
2. Review **Source** metadata and optional document summary
3. Ask **ChatBuddy** questions about the content
4. Run **Insights** actions (summary, conversation brief, FAQ)
5. Switch **models** from the header if you want to compare quality or speed

## Project structure

```
DocuBuddy/
├── docs/
│   ├── screenshots/          # UI screenshots (see capture script below)
│   ├── TUTORIAL.md           # Beginner's end-to-end guide
│   ├── ENTERPRISE.md         # Backend hardening notes
│   └── scripts/
│       └── capture-screenshots.mjs
├── src/DocuBuddy.Api/        # ASP.NET Core Web API
│   ├── Controllers/          # REST endpoints
│   ├── Services/             # Parsing, OpenRouter, session store
│   └── openrouter.local.json # Your API key (gitignored)
├── web/                      # React frontend
│   └── src/components/       # Chat, Upload, Workspace, Insights…
└── DocuBuddy.sln
```

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload a file |
| POST | `/api/documents/url` | Ingest a public URL |
| GET | `/api/documents/{id}` | Get session details |
| DELETE | `/api/documents/{id}` | Remove session |
| POST | `/api/documents/{id}/summary` | Generate document summary |
| POST | `/api/chat` | Send a ChatBuddy message |
| POST | `/api/chat/summary` | Summarize chat conversation |
| POST | `/api/chat/faq` | Generate FAQ |
| GET | `/api/settings/health` | API + OpenRouter status |
| GET | `/api/settings/models` | List supported free models |
| POST | `/api/settings/api-key` | Save API key + model |
| POST | `/api/settings/model` | Change active model |
| GET | `/health` | ASP.NET health check |

## Supported file types

| Extension | Format |
|-----------|--------|
| `.pdf` | PDF (embedded text; not OCR for scans) |
| `.docx` | Word documents |
| `.txt`, `.md`, `.csv`, `.json`, `.xml`, `.html`, `.htm`, `.log`, `.rtf` | Text-based files |
| URL | Public web pages (HTML stripped to text) |

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/TUTORIAL.md](docs/TUTORIAL.md) | Architecture, sequence diagrams, configuration, FAQ |
| [docs/ENTERPRISE.md](docs/ENTERPRISE.md) | Production hardening on the API |
| [web/README.md](web/README.md) | Frontend development notes |

### Refreshing screenshots

With the API and web dev servers running:

```powershell
npm install --no-save playwright
npx playwright install chromium
$env:DOCUBUDDY_SAMPLE_PDF="C:\path\to\sample.pdf"
node docs/scripts/capture-screenshots.mjs
```

Images are written to `docs/screenshots/` and `web/public/docs/screenshots/` (served at `/docs/screenshots/` in dev).

## License

MIT
