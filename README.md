# DocuBuddy

**Enterprise document intelligence** — upload PDFs, DOCX, text files, or public URLs. Get AI-powered summaries, chat with **ChatBuddy** about your source, and generate conversation summaries or FAQs.

> *Where Enterprise Meets Edgy*

## Stack

| Layer | Technology |
|-------|------------|
| Backend | ASP.NET Core 9 (C#) |
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| AI | [OpenRouter.ai](https://openrouter.ai) (free models supported) |

## Features

- **Multi-format ingestion** — PDF, DOCX, TXT, MD, CSV, JSON, XML, HTML, and public URLs
- **Document summary** — structured executive summary with key points
- **ChatBuddy** — source-aware Q&A grounded in your document
- **Chat summary** — briefing of everything discussed so far
- **FAQ generation** — auto-generated Q&A from document + chat context
- **OpenRouter integration** — use any free model (Gemini Flash, Llama, Mistral, etc.)

## Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [OpenRouter API key](https://openrouter.ai/keys) (free tier available)

## Quick Start

### 1. Start the API

```bash
cd src/DocuBuddy.Api
dotnet run
```

API runs at `http://localhost:5086`

### 2. Start the frontend

```bash
cd web
npm install
npm run dev
```

Open `http://localhost:5173`

### 3. Configure OpenRouter

1. Click the **Settings** gear icon
2. Paste your OpenRouter API key (`sk-or-v1-...`)
3. Select a free model (Gemini 2.0 Flash recommended)
4. Save

Alternatively, set the key in `src/DocuBuddy.Api/appsettings.Development.json`:

```json
{
  "OpenRouter": {
    "ApiKey": "sk-or-v1-your-key-here"
  }
}
```

## Usage

1. **Upload** a PDF/DOCX/text file, or paste a **public URL**
2. Click **Doc Summary** to generate an AI summary
3. Ask **ChatBuddy** questions about the content
4. Generate **Chat Summary** or **FAQ** from your conversation

## Project Structure

```
DocuBuddy/
├── src/DocuBuddy.Api/          # ASP.NET Core Web API
│   ├── Controllers/            # Minimal API endpoints
│   ├── Services/               # Document parsing, OpenRouter AI
│   └── Models/                 # DTOs and domain models
├── web/                        # React frontend
│   └── src/
│       ├── components/         # UI components
│       └── api/                # API client
└── DocuBuddy.sln
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/documents/upload` | Upload a file |
| POST | `/api/documents/url` | Ingest a public URL |
| GET | `/api/documents/{id}` | Get session details |
| POST | `/api/documents/{id}/summary` | Generate document summary |
| POST | `/api/chat` | Send a ChatBuddy message |
| POST | `/api/chat/summary` | Summarize chat conversation |
| POST | `/api/chat/faq` | Generate FAQ |
| POST | `/api/settings/api-key` | Configure API key at runtime |

## Supported File Types

| Extension | Format |
|-----------|--------|
| `.pdf` | PDF documents |
| `.docx` | Word documents |
| `.txt`, `.md`, `.csv`, `.json`, `.xml`, `.html`, `.log`, `.rtf` | Text-based files |
| URL | Public web pages |

## License

MIT
