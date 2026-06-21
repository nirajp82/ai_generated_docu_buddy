# DocuBuddy Web Frontend

React 19 + TypeScript + Vite + Tailwind CSS v4 UI for DocuBuddy.

![Welcome screen](../docs/screenshots/01-welcome.png)

## Prerequisites

- Node.js 20+
- DocuBuddy API running at `http://localhost:5086` (see root [README.md](../README.md))

## Development

```powershell
cd web
npm install
npm run dev
```

Open `http://localhost:5173` — API requests to `/api/*` are proxied to port 5086.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |

## Key routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | `App.tsx` | Upload, workspace, settings |
| `/models` | `ModelsPage.tsx` | Free model comparison (new tab from header) |

## Main components

| Component | Role |
|-----------|------|
| `ResizableWorkspace` | Three-column layout, drag resize, collapsible panels |
| `UploadPanel` | File drop, browse, URL input |
| `SourcePanel` | Active document metadata + summary |
| `ChatPanel` | Source-aware chat with markdown |
| `InsightsPanel` | Document summary, conversation brief, FAQ |
| `Header` | Model selector, theme, settings |
| `SettingsModal` | OpenRouter API key configuration |

## Workspace layout

- **Collapse** — panel close icon in each column header (`PanelLeftClose` / `PanelRightClose` / `FoldHorizontal`)
- **Expand** — click collapsed rail (`PanelLeftOpen` / `PanelRightOpen` / `UnfoldHorizontal`)
- **Restore layout** — button above panels when any column is collapsed
- Layout persisted in `localStorage` (`docubuddy-column-widths`, `docubuddy-panel-collapsed`)

## Static docs

Tutorial served at `/docs/TUTORIAL.md` from `public/docs/`. Screenshots at `/docs/screenshots/`.

## Learn more

- [Root README](../README.md) — quick start and screenshots
- [docs/TUTORIAL.md](../docs/TUTORIAL.md) — full architecture guide
