# LineWatch Frontend

React (Vite) frontend for LineWatch, talking to the [linewatch-backend](../linewatch-backend) Express/MongoDB API.

## Stack

- **Vite + React 18** — no CRA, fast dev server
- **React Router v6** — client-side routing, mirrors the old prototype's
  site-shell (marketing pages) vs app-shell (product) split
- **Axios** — API calls, with a request interceptor that attaches the JWT
- **Google Maps JavaScript API** — live incident map (loaded directly via
  script tag, no wrapper library, using your own API key)
- Design system (colors, fonts, all component styles) ported verbatim from
  the original single-file prototype into `src/index.css`

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Notes |
|---|---|
| `VITE_API_URL` | Backend API base, e.g. `http://localhost:5000/api` |
| `VITE_API_ORIGIN` | Backend origin (no `/api`) — used to resolve uploaded photo URLs |
| `VITE_GOOGLE_MAPS_API_KEY` | From Google Cloud Console — enable "Maps JavaScript API" on the key. Without it, the System Map page shows a friendly error but the rest of the app works fine |

Make sure the backend is running and seeded first (`npm run seed` in the
backend repo), then:

```bash
npm run dev
```

Opens on `http://localhost:5173`. Log in with one of the seeded demo
accounts (see backend README) or register your own.

## Structure

```
src/
  api/            thin axios wrappers, one file per backend resource
  context/        AuthContext (session/JWT), ToastContext
  components/     shared UI: ReportCard, CategoryGrid, charts, ChatAssistant…
  components/layout/   SiteLayout, AppLayout (header/sidebar/tabbar), route guards
  pages/site/     marketing pages (home, about, FAQ, emergency, login)
  pages/app/      rider-facing product pages (feed, report, map, track, …)
  pages/admin/    staff-only pages (dashboard, manage reports, analytics, …)
  utils/          formatting helpers, Google Maps loader, shared constants
```

## AI features

- **Report page → "Chat with the assistant"**: a conversational flow
  (`ChatAssistant.jsx`) that calls `POST /api/ai/chat` each turn. Once the
  backend decides it has enough detail, it returns a `draft` — the UI shows
  a "Use this" card that pre-fills the manual form so you can still review
  before submitting (nothing is auto-submitted).
- **Report page → "✨ Suggest category"**: calls
  `POST /api/ai/suggest-category` on your typed description and pre-selects
  a category, with a note showing the AI's reasoning. You can always
  override it by clicking a different category.

Both degrade gracefully — if the backend has no `ANTHROPIC_API_KEY`
configured, these calls return a 503 and the UI just shows a toast; the
rest of the app is unaffected.

## Map / GPS notes

- The map fetches the public feed, keeps reports that have GPS
  coordinates, and plots them as colored markers (color = category).
  Reports without GPS (typed location only) are listed separately below.
- "Reports near me" uses the browser's Geolocation API + the backend's
  `/api/reports/nearby` (MongoDB `$near` geospatial query).
- Marker colors are read from the same CSS custom properties as the rest
  of the UI (`resolveCssColor` in `MapView.jsx`), so category colors never
  drift out of sync between the map and the rest of the app.

## What changed from the old single-file prototype

- The header's old Rider/Staff **role-switch toggle is gone**. Roles are
  now real, server-enforced values on real accounts — a client-side toggle
  would just desync from what the API actually allows. Log in with a
  different account (or register a staff one) to see that view.
- The stylized SVG "system map" is replaced by a real Google Map, since we
  now have real GPS coordinates to plot instead of guessing station names
  from text.
- Duplicate detection now happens server-side against MongoDB (geospatial
  `$near` + a text-similarity score), not in the browser.
