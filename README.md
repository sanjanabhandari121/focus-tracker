# Focus — a minimal focus session tracker

Track focus sessions and see clean, meaningful analytics about your
productivity — no trees, coins, or gamification, just the numbers.

Built with:

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** for styling, with a white/green palette and dark mode
- **Convex** as the realtime backend (schema + queries/mutations)
- **Recharts** for the analytics charts

## Features

- **Focus session** — start, pause, resume, end; optional title, tag, and notes
- **History** — search, filter by tag and date range, edit or delete any session
- **Dashboard** — today / week / month / lifetime totals, current & longest
  streak, average session length, total sessions
- **Charts** — daily/weekly/monthly trend, focus by tag (pie), most
  productive day of week, most productive hour of day, and a GitHub-style
  calendar heatmap of the last 12 months

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Convex

This project needs a Convex deployment. Convex will create one for you (a
free account, no credit card) and generate the `convex/_generated` folder
that the app imports from.

```bash
npx convex dev
```

The first run will:

1. Ask you to log in / create a free Convex account.
2. Ask you to create or select a project.
3. Push `convex/schema.ts` and `convex/sessions.ts` to your deployment.
4. Print a deployment URL and usually write it to `.env.local` automatically
   as `NEXT_PUBLIC_CONVEX_URL`.

Leave this command running in its own terminal tab — it keeps your backend
in sync with any changes you make under `convex/`.

If `.env.local` wasn't created automatically, copy the example file and
paste the URL in yourself:

```bash
cp .env.local.example .env.local
# then edit .env.local and set NEXT_PUBLIC_CONVEX_URL
```

### 3. Run the app

In a second terminal tab:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/                     Next.js App Router pages, layout, providers, global CSS
components/
  ui/                    Reusable primitives (Button, Card, Modal, Badge, Tabs)
  session/               Focus session timer + tag selector
  history/               Session list, search/filter bar, edit modal
  dashboard/             Stats cards + every chart
  Nav.tsx                Top navigation / view switcher
  ThemeToggle.tsx         Light/dark toggle
convex/
  schema.ts              Database schema for the `sessions` table
  sessions.ts             Queries + mutations (start/pause/resume/end/list/edit/delete)
lib/
  types.ts               Shared TypeScript types
  constants.ts            Tag definitions + colors
  utils.ts                Formatting helpers (duration, clock, dates)
  analytics.ts             All analytics/aggregation logic used by the dashboard
```

## Notes on the data model

Each session is one row in the `sessions` table with:

- `title` (optional), `tag`, `notes` (optional)
- `status`: `"active" | "paused" | "completed"`
- `startedAt`, `currentPauseStart`, `totalPausedMs` — used to compute elapsed
  time correctly across pauses
- `endedAt`, `duration` (seconds) — set once the session is completed
- `createdAt`

Only one session can be active or paused at a time; analytics only consider
`completed` sessions.
