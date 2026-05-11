# Sentiment Social Intelligence (Frontend)

React + Vite frontend for a social sentiment monitoring dashboard. It consumes an external backend API for authentication, posts, alerts, stats, and sentiment trend data.

## Requirements

- Node.js 18+ (recommended 20+)
- npm

## Run locally

Install dependencies:

```bash
npm install
```

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Backend integration

- **API contract**: `docs/api-contract.md`
- **Env config**: copy `.env.example` to `.env.local` and set:
  - `VITE_API_BASE_URL` (optional): base URL where the backend serves `/api/`
  - `VITE_WS_URL` (optional): URL where the backend serves the realtime WebSocket
