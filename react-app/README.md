# React HN

React port of the Angular HN client: Vite, React 18, TypeScript, React Router, TanStack Query and `vite-plugin-pwa` (Workbox).

Requires Node 22.

| Command | What it does |
| --- | --- |
| `npm ci` | Install dependencies |
| `npm run dev` | Dev server on http://localhost:5173 (no service worker) |
| `npm run typecheck` | Type-check app, tests and config |
| `npm run lint` | ESLint |
| `npm test` | Vitest + React Testing Library |
| `npm run build` | Production build to `dist/` (hosted by Firebase, see `../firebase.json`) |
| `npm run preview` | Serve `dist/` with the service worker |
| `npm run e2e` | Playwright against a build that talks to the mock API in `e2e/mock-api.mjs` |

Before the first e2e run: `npx playwright install chromium`.

## Data sources

- Feeds and items: `https://node-hnapi.herokuapp.com` (`VITE_HN_API_URL`)
- Users: `https://api.hnpwa.com/v0` (`VITE_HN_USER_API_URL`), because node-hnapi's `/user` endpoint returns 404

## Offline

The service worker precaches the app shell and serves API responses stale-while-revalidate from the `hn-api` cache (300 entries, 7 days), so feeds, items and users you have already opened load offline.
