# Evinous Intelligence Cards Web Viewer

Modern, aesthetic React 19 + Bun web application for reviewing, comparing, and validating synthesized intelligence cards across multiple pipeline runs.

## Features
- **Multi-Run Dossier Management**: Switch between test runs, inspect run history, delete old runs, and record new runs via JSON file upload or raw JSON pasting.
- **Categorization & Filtering**: Filter cards by category/archetype (e.g., Box Office Performance, TV Streaming Releases, Anime Seasonal Releases, Streaming Platform Changes, Movie Releases) or search instantly by title/author.
- **Centered Spotlight Card View**: Click any card to center it in full focus with swipe gestures (mouse drag / mobile touch), keyboard arrow navigation (`←` `→` `Esc`), and on-screen left/right controls.
- **Deep Analysis Dossier Modal**: One-click preview of full analytical dossiers featuring:
  - Cultural heat scores and consensus metrics
  - Executive takeaways
  - **Triad Perspectives**: Trade Anchor, Expert Opinion, and Public Discourse
  - Strategic Context & Downstream Impact
- **Theme Support**: Seamless Dark mode & Light mode toggle with clean monochromatic aesthetics.
- **Cloud Database + Offline Local-first**:
  - Connects to Supabase (`intelligence_runs` table) using standard environment variables.
  - Automatically falls back to offline/local-first persistence if Supabase credentials are not provided.
- **Cloudflare Ready**: Includes SPA routing `_redirects` and edge security `_headers` for single-command deploy via Cloudflare Pages.

## Tech Stack
- **Runtime & Package Manager**: [Bun](https://bun.sh)
- **Framework**: [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- **Bundler**: [Vite 6+](https://vitejs.dev)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com)
- **Motion & Swipe Physics**: [Framer Motion / motion](https://motion.dev)
- **Icons**: [Lucide React](https://lucide.dev)
- **Cloud Database**: [Supabase JS](https://supabase.com)

## Getting Started

### 1. Install dependencies
```bash
bun install
```

### 2. Start development server
```bash
bun dev
```

### 3. Build for Production (Cloudflare Pages)
```bash
bun run build
```
The output directory will be `dist/`.

### 4. Supabase Setup (Optional)
If you want multi-device cloud synchronization:
1. Create a project at [supabase.com](https://supabase.com).
2. Run the SQL statements in `supabase-schema.sql` in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
If omitted, the app will run locally with full persistence.

## Cloudflare Deployment
### Option A: Cloudflare Pages via GitHub
Connect your GitHub repository to Cloudflare Pages:
- **Build command**: `cd apps/intelligence-cards-web && bun install && bun run build`
- **Build output directory**: `apps/intelligence-cards-web/dist`

### Option B: Direct Wrangler CLI
```bash
bun run build
npx wrangler pages deploy dist --project-name=evinous-cards
```
