# Fenix

Fenix is an AI-assisted personal finance manager for tracking multi-currency transactions, planning budgets, monitoring investments, importing receipts/statements and understanding spending patterns.

## Try the sample-data demo

The public `/demo` route works without Clerk, a database or AI credentials. It uses clearly labelled fictional transactions and local browser state only: search and filter transactions, add a sample transaction, and see income, spending, savings-rate, budget and goal calculations update. Nothing entered in the demo is saved.

After starting the app locally, open:

```text
http://localhost:3000/demo
```

## Screenshots

| Dashboard | Finance views |
| --- | --- |
| ![Fenix dashboard screenshot](public/screenshots/1.png) | ![Fenix finance screenshot](public/screenshots/2.png) |
| ![Fenix analytics screenshot](public/screenshots/3.png) | ![Fenix account screenshot](public/screenshots/4.png) |

More screenshots are available in [`public/screenshots`](public/screenshots).

## Features

- Transaction, account, category, source and history management
- Budget goals, comparisons and financial dashboards
- Investment account, holding and transaction tracking
- Multi-currency accounts and exchange-rate conversion workflows
- Receipt/screenshot extraction with merchant normalisation, categorisation, duplicate checks, confidence routing and PII redaction
- Optional Gemini-backed assistant, comparison, normalisation, OCR assistance and prediction routes
- Python/FastAPI data-processing services with intake, registry, cleaning, schema, normalisation, categorisation, comparison, audit and AI layers
- Clerk authentication and protected dashboard routes when Clerk is configured
- Loading, empty, error and not-found states for the main web journey

Fenix does **not** currently provide direct bank syncing. Accounts are added manually or populated through import workflows.

## Architecture

```text
Browser
  ├─ Public landing page and /demo sample-data experience
  └─ Clerk-protected dashboard
        ↓
Next.js App Router + Server Actions/API routes
  ├─ Drizzle ORM → PostgreSQL (commonly hosted by Supabase)
  ├─ Optional Gemini API for AI/OCR assistance
  ├─ Exchange-rate providers with fallback
  └─ Python/FastAPI services for heavier data processing
```

- **Frontend and API:** Next.js, React and TypeScript
- **Database:** PostgreSQL modelled with Drizzle ORM; the schema and migrations live in `db/` and `drizzle/`
- **Authentication:** Clerk
- **Visualisation:** Recharts dashboards and financial summaries
- **AI and OCR:** optional Google Gemini routes plus client/import-engine logic and Tesseract.js dependency
- **Data services:** Python/FastAPI services in `backend/` and `python-service/`

The detailed design is documented in [`SYSTEM.md`](SYSTEM.md), and the repository layout is described in [`PROJECT_STRUCTURE.md`](PROJECT_STRUCTURE.md).

## Tech stack

TypeScript, React, Next.js, Tailwind CSS, shadcn/ui, Radix UI, PostgreSQL, Drizzle ORM, Clerk, Recharts, Zod, Python, FastAPI, pandas and scikit-learn.

## Local setup

Install dependencies from the lockfile:

```bash
npm ci
```

Run the public demo without credentials:

```bash
npm run dev
```

Then open `http://localhost:3000/demo`.

For account-backed features, copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` for authentication
- `DATABASE_URL` for PostgreSQL persistence
- `GOOGLE_GEMINI_API_KEY` only for AI-backed routes
- `EXCHANGE_RATE_API_KEY` optionally for the primary exchange-rate provider
- `CRON_SECRET` only for the recurring-transactions cron endpoint

Never commit real credentials.

Apply database migrations after configuring `DATABASE_URL`:

```bash
npm run db:migrate
```

Optional Python backend setup:

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate
pip install -r requirements.txt
cd ..
```

The Python requirements are heavy because they include OCR and machine-learning packages; they are not required for the Next.js sample-data demo.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

The test suite covers core finance summaries, category totals, budget/goal progress, forecasting, currency formatting, merchant normalisation/categorisation, import confidence routing, duplicate detection and PII redaction.

## Project status and limitations

- The sample-data demo is the fastest way to evaluate the product without services or credentials.
- Persistent dashboard data requires Clerk plus PostgreSQL.
- AI routes return a clear `503` response when `GOOGLE_GEMINI_API_KEY` is absent.
- Exchange conversion attempts the configured provider first and then a public fallback; if both are unavailable, the current helper returns a neutral rate, so production use should surface stale/unavailable-rate state more explicitly.
- A hosted public demo still needs deployment configuration and, for the full dashboard, production Clerk/database/AI credentials.
