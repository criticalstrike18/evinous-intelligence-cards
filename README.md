# Evinous Intelligence Cards

**Live demo:** https://evinous-cards.pages.dev

Evinous is a distributed content intelligence system that tracks **510 cataloged sources** across AI, Software, Startups, and Entertainment, strips out noise, clusters related coverage, and compiles the top stories into dual-mode cards (a fast **Quick Read** plus a deep analytical **dossier**).

> **Frontend only:** This repository is the **web viewer and edge API proxy** for Evinous. The scraping workers, orchestrator, AI pipeline, edge services, and benchmarks live in three companion repositories linked directly below.
>
> **Status:** The backend fleet is currently stopped. The live demo stays online using 5 static sample cards (stamped onto today's and yesterday's 7:00 PM IST cycle labels), `/api/runs` returns `[]` (no data accumulates), and the preview proxy returns `503`.

---

## System Architecture

![Evinous 7-Phase Content Intelligence Pipeline](./assets/evinous-architecture.svg)

GitHub displays the diagram above as a single image, so click any component card below to open its repository (or the live demo):

<p align="center">
  <a href="https://github.com/criticalstrike18/scraper-micro"><img src="./assets/arch-workers.svg" width="49%" alt="scraper-micro — Phase 1 edge scraping workers" /></a>
  <a href="https://github.com/criticalstrike18/manger-ampere"><img src="./assets/arch-orchestrator.svg" width="49%" alt="manger-ampere — Phases 2-7 orchestrator and AI engine" /></a>
  <br />
  <a href="https://github.com/criticalstrike18/evinous-core"><img src="./assets/arch-core.svg" width="49%" alt="evinous-core — Edge services, harness and benchmarks" /></a>
  <a href="https://evinous-cards.pages.dev"><img src="./assets/arch-frontend.svg" width="49%" alt="evinous-intelligence-cards — Live demo web viewer" /></a>
</p>

### How the whole system works

1. **Collect on tiny servers (`scraper-micro`).** Four OCI AMD Micro workers (1 GB RAM each) pull Reddit, RSS/Substack, Bluesky, and Hacker News without headless browsers, staying inside `GOMEMLIMIT=750MiB` with ETag/HTTP 304 caching, disk spooling, and OTA updates over gRPC.
2. **Coordinate and filter (`manger-ampere`).** One ARM64 Ampere instance runs PostgreSQL 16 + `pgvector` as both database and task queue (`FOR UPDATE OF q SKIP LOCKED`), removing the need for Redis or Kafka. Phase 4 triage (Jev System One with Cloudflare Workers AI Clef fallback) scores relevance and drops stale/low-signal items.
3. **Cluster and synthesize (`manger-ampere` + `evinous-core`).** Articles become 3,072-dimensional vectors (`gemini-embedding-2`) grouped by 3-tier non-transitive radial similarity (`>= 0.85` direct, `>= 0.77` + 2 entities, `>= 0.74` + 1 entity). Gemini Flash compresses threads (~70% fewer tokens) before Pro/Opus models assemble the final Quick Read and deep dossier. In the logged Entertainment benchmark (142 targets), **5,504 raw items** narrowed to **686 active 48h items** and **5 top dossiers** (`$0.03` Jev batch cost; `BGE-reranker` blocked `29/29` viral noise comments).
4. **Serve as a fast web app (`evinous-intelligence-cards`, this repo).** Synthesized JSON runs render here on Cloudflare Pages with optional D1/KV persistence and `localStorage` fallback.

### Repositories at a glance

| Component | Repository | What it owns |
| :--- | :--- | :--- |
| Edge scraping fleet | [`criticalstrike18/scraper-micro`](https://github.com/criticalstrike18/scraper-micro) | Phase 1 zero-browser Go workers (1 GB RAM, gRPC streaming, disk spool, OTA) |
| Orchestrator & AI engine | [`criticalstrike18/manger-ampere`](https://github.com/criticalstrike18/manger-ampere) | Phases 2–7: PostgreSQL queue, Jev triage, `pgvector` clustering, enrichment, synthesis |
| Services, harness & benchmarks | [`criticalstrike18/evinous-core`](https://github.com/criticalstrike18/evinous-core) | `twitter-service`, `x_scraper`, `routex-agent`, monitor UI, source catalogs, anonymized benchmarks |
| Web viewer *(this repo)* | [`criticalstrike18/evinous-intelligence-cards`](https://github.com/criticalstrike18/evinous-intelligence-cards) | React + Cloudflare Pages UI, edge API proxy, D1/KV run archive ([live](https://evinous-cards.pages.dev)) |

---

## What this frontend does

- **Live Desk (`/`)** — pulls the current unpublished cards from the Manager Ampere preview feed and groups them into the active **7:00 PM IST** cycle. Search (`/` or `Ctrl/Cmd+K`), filter by category, open a centered spotlight, or open the full dossier.
- **Run Archive (`/runs`)** — stores every uploaded pipeline run, switches between runs, and lets you tag runs with labels. Upload a run as JSON (file or paste).
- **Two reading modes per card** — a quick read and a deep analytical dossier, rendered from the same record.
- **Offline-first** — the browser keeps runs in `localStorage`; cloud sync to Cloudflare D1 (or KV) is optional.
- **Responsive + themed** — mobile swipe navigation, keyboard arrows, dark/light mode.

---

## How the frontend works

```
                 ┌──────────────────────────────┐
                 │  Manager Ampere preview API  │  (live, optional)
                 └──────────────┬───────────────┘
                                │  GET /cards/preview
                    ┌───────────▼───────────┐
   Browser  ──────► │  /api/v1/cards/preview │  Cloudflare Pages Function
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │   LiveDeskPage (/)    │
                    │  sanitize → filter    │
                    │  → cycle bucket       │
                    └───────────┬───────────┘
                                │ if the feed is down
                    ┌───────────▼───────────┐
                    │  seed_cards fallback  │
                    └───────────────────────┘

   Upload JSON ──► UploadModal ──► saveRun()
                                     ├─ localStorage  (always)
                                     └─ POST /api/runs ──► D1 (optional) / KV
```

### 1. Live Desk

`src/pages/LiveDeskPage.tsx` calls `fetchAmperePreviewCards()` (`src/lib/ampereApi.ts`), which requests:

```
GET {VITE_AMPERE_API_URL}/cards/preview?limit=200
```

`VITE_AMPERE_API_URL` defaults to `/api/v1`, which hits the server-side proxy. The proxy adds the upstream token from server environment variables; the browser never sees it. If the optional `VITE_AMPERE_AUTH_TOKEN` is set, it is sent as a bearer token.

If the call succeeds, cards are normalized with `sanitizeCards()` and grouped by cycle. If it fails (including when the proxy is unconfigured) or returns nothing, the page shows a preview notice and falls back to the five cards in `src/data/seed_cards.ts`, split across today's and yesterday's cycle.

### 2. The 7:00 PM IST cycle

`src/lib/dateUtils.ts` implements the boundary:

- A card created **at or after 19:00 IST** belongs to **the next day's** cycle.
- A card created **before 19:00 IST** belongs to **the same day's** cycle.

So the "cycle key" for a card is `YYYY-MM-DD` of the day whose 7:00 PM IST cutoff starts that window. The desk defaults to the current key and lets you step back through previous cycles.

### 3. Normalization

Raw pipeline JSON is inconsistent by design, so `src/lib/database.ts` resolves fields defensively:

- Headline: `mode_1_quick_read.headline` → `canonical_headline` → `mode_2.headline` → `headline`.
- Takeaways: first non-empty of `key_takeaways` / `executive_takeaways` / `takeaways` at quick-read, dossier, or root level.
- Metrics: `heat_score` → `frontend_serving_metrics.cultural_heat_score` → `mode_1.cultural_heat_score`.
- Category: explicit `category` → title-cased `archetype` → `General`.

Everything is then written back into a normalized `IntelligenceCard` (`src/types/card.ts`) so components never have to guess.

### 4. Archive and persistence

`src/lib/database.ts`:

1. `fetchAllRuns()` tries `GET {VITE_RUNS_API_URL || '/api/runs'}`. If it returns a non-empty array, that wins.
2. Otherwise it falls back to `localStorage['evinous_intelligence_runs_v1']`.
3. `saveRun()` always writes `localStorage`, then fires a `POST /api/runs` (fire-and-forget) so the app keeps working offline.
4. If no runs exist at all, `App.tsx` seeds a baseline run from `seed_cards.ts`.

`sortRunsLatestFirst()` orders by the number in the run name (`Run 11` before `Run 10`), then by upload time.

---

## Data model

```ts
interface IntelligenceCard {
  story_id: string;
  rank?: number;
  category?: string;
  archetype?: string;
  canonical_headline?: string;
  lead_author?: string;
  lead_url?: string;
  heat_score?: number;
  interest_pct?: number;
  total_cluster_items?: number;
  total_cluster_comments?: number;
  frontend_serving_metrics?: { cultural_heat_score?: number; audience_interest_pct?: number; consensus_delta?: string; lifecycle_horizon?: string };
  mode_1_quick_read?: { headline?: string; key_takeaways?: string[]; consensus_delta?: string; ... };
  mode_2_deep_analytical_dossier?: {
    headline?: string;
    key_takeaways?: string[];
    perspective_triad?: { trade_anchor?: string[]; expert_insider?: string[]; public_practitioner?: string[] };
    core_analytical_triad?: { thesis?: string; antithesis?: string; synthesis?: string };
    strategic_context?: string;
    downstream_impact?: string;
    section_1_narrative_hook?: string;
    section_2_industry_calculus?: string;
    section_3_ground_floor_sentiment?: string;
    section_4_bottom_line?: string | string[];
    section_4_signals_to_watch?: { tag?: string; text?: string }[];
  };
  [key: string]: unknown;
}
```

A **run** is `{ id, run_name, uploaded_at, card_count, categories, cards, source_filename?, notes?, labels? }`.

---

## Stack

| Layer | Choice |
| :--- | :--- |
| Runtime / package manager | [Bun](https://bun.sh) |
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 |
| Primitives | Radix UI (`dialog`, `dropdown-menu`, `scroll-area`, `separator`, `tabs`, `tooltip`) |
| Motion | `motion` (Framer Motion) |
| Icons | Lucide React |
| Hosting | Cloudflare Pages + Pages Functions |
| Storage | Cloudflare D1 (SQLite), optional KV, browser `localStorage` |

---

## Getting started

```bash
bun install
bun dev          # http://localhost:5173
bun run build    # tsc -b && vite build → dist/
bun run lint     # oxlint
```

The app runs with no configuration: it uses the seed cards and `localStorage`.

### Configuration

Create `.env` from `.env.example`.

**Client (compiled into the bundle — never put secrets here):**

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `VITE_AMPERE_API_URL` | `/api/v1` | Live preview base URL (same-origin Pages Function proxy by default). |
| `VITE_AMPERE_AUTH_TOKEN` | empty | Optional bearer token for a private, directly-reached API. **Leave empty in a public deployment.** |
| `VITE_AMPERE_TARGET_URL` | empty | Dev-server proxy target for `/api/v1` when set; no proxy when unset. |
| `VITE_RUNS_API_URL` | `/api/runs` | Run storage endpoint. |

**Server (Cloudflare Pages environment variables — set in project settings):**

| Variable | Purpose |
| :--- | :--- |
| `AMPERE_API_URL` | Upstream preview base URL used by the proxy function. |
| `AMPERE_AUTH_TOKEN` | Upstream bearer token, server-side only. |
| `PREVIEW_ACCESS_TOKEN` | Optional caller token required by the preview proxy. |
| `RUNS_ADMIN_TOKEN` | Required for `POST`/`PATCH`/`DELETE /api/runs`. Writes are disabled when unset. |
| `ALLOWED_ORIGIN` | Optional comma-separated cross-origin allowlist (same-origin needs nothing). |
| `DB` | D1 binding (table `intelligence_runs`). |
| `RUNS_KV` | Optional KV binding (`all_runs` key). |

The live preview proxy is **disabled by default** and returns `503` unless both `AMPERE_API_URL` and `AMPERE_AUTH_TOKEN` are configured. No tokens or hosts have built-in defaults.

> **Security:** `VITE_*` values are public (they are compiled into the JS bundle). Keep `AMPERE_AUTH_TOKEN` and `RUNS_ADMIN_TOKEN` server-side only. Write routes and the preview proxy fail closed and only allow cross-origin calls from `ALLOWED_ORIGIN`.

---

## Cloud persistence (optional)

### D1

```bash
wrangler d1 create evinous-intelligence-db
wrangler d1 execute evinous-intelligence-db --file=./d1-schema.sql
```

Put the returned `database_id` in `wrangler.toml`:

```toml
name = "intelligence-cards-web"
pages_build_output_dir = "dist"
compatibility_date = "2024-09-22"

[[d1_databases]]
binding = "DB"
database_name = "evinous-intelligence-db"
database_id = "<your-database-id>"
```

Schema:

```sql
CREATE TABLE IF NOT EXISTS intelligence_runs (
  id TEXT PRIMARY KEY,
  run_name TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  card_count INTEGER NOT NULL DEFAULT 0,
  categories TEXT NOT NULL DEFAULT '[]',
  cards TEXT NOT NULL DEFAULT '[]',
  source_filename TEXT,
  notes TEXT,
  labels TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS idx_runs_uploaded_at ON intelligence_runs(uploaded_at DESC);
```

> The checked-in `d1-schema.sql` predates run labels. If you created your database from it, add the column: `ALTER TABLE intelligence_runs ADD COLUMN labels TEXT NOT NULL DEFAULT '[]';`

### KV (optional)

Bind a namespace as `RUNS_KV`. The API mirrors the full run list under the `all_runs` key.

### No database?

Everything still works: `localStorage` is the source of truth and `POST /api/runs` silently fails.

---

## API

| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/runs` | List runs, latest first. D1 → KV → `[]`. |
| `POST` | `/api/runs` | Upsert a run (idempotent on `id`). |
| `PATCH` | `/api/runs` | Update `labels` / `run_name` / `notes` by `id`. |
| `GET` | `/api/runs/:id` | Fetch one run. |
| `DELETE` | `/api/runs/:id` | Delete a run (D1 + KV). |
| `PATCH` | `/api/runs/:id` | Update a run by path id. |
| `GET` | `/api/v1/cards/preview` | Proxy to the live preview feed (`limit`, `vertical`). |

Write routes require `Authorization: Bearer <RUNS_ADMIN_TOKEN>` and return `403` when `RUNS_ADMIN_TOKEN` is not configured. The preview proxy returns `503` until its upstream env vars are set and optionally requires `PREVIEW_ACCESS_TOKEN`.

---

## Deploying to Cloudflare Pages

**Git integration:** connect the repo, build command `bun install && bun run build`, output `dist`.

**CLI:**

```bash
bun run build
npx wrangler pages deploy dist --project-name=evinous-cards
```

`public/_redirects` (`/* /index.html 200`) handles SPA routing; `public/_headers` sets `X-Frame-Options`, `nosniff`, referrer and permissions policies.

---

## Project layout

```
functions/api/
  runs.ts                     # list / upsert / patch runs
  runs/[id].ts                # get / patch / delete one run
  v1/cards/preview.ts         # live preview proxy
src/
  pages/LiveDeskPage.tsx      # "/" live cycle desk
  pages/RunsArchivePage.tsx   # "/runs" archive
  components/                 # cards, spotlight, dossier modal, upload, filters
  lib/ampereApi.ts            # live feed client
  lib/database.ts             # normalization, localStorage, run sync
  lib/dateUtils.ts            # 7:00 PM IST cycle math
  data/seed_cards.ts          # 5-card offline fallback
  types/card.ts               # IntelligenceCard / RunRecord types
d1-schema.sql                 # D1 table
supabase-schema.sql           # legacy / unused
wrangler.toml                 # Pages + D1 config
```

---

## Benchmarks

This frontend repository does **not** ship raw benchmarks or eval scripts. Anonymized Evinous reranker, Jev cost, and LLM synthesis comparisons live in [`criticalstrike18/evinous-core`](https://github.com/criticalstrike18/evinous-core).

For the separate Sotto voice-dictation benchmarks and public 30-clip eval dataset, see [`criticalstrike18/sotto`](https://github.com/criticalstrike18/sotto) and [`criticalstrike18/sotto-evals`](https://github.com/criticalstrike18/sotto-evals).

---

## Status and license

See the repository history and README for the security model. Live-preview and run-write endpoints fail closed and are configured only through server-side environment variables.

License: [MIT](./LICENSE).
