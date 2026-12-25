# Fenix

Fenix is an AI-assisted personal finance manager for tracking multi-currency transactions, planning budgets, monitoring investments, scanning receipts and understanding spending patterns.

## Features

- Transaction, account, category and history management
- Budget goals and financial comparison views
- Investment portfolio tracking
- Multi-currency support and currency conversion workflows
- OCR receipt and document processing
- AI assistant, predictions and transaction categorisation workflows
- Data import, source management and audit-oriented processing layers
- Authentication and protected dashboard routes

## Architecture

Fenix combines a Next.js product application with database and Python services:

- **Frontend and API:** Next.js, React and TypeScript
- **Database:** PostgreSQL through Supabase, modelled with Drizzle ORM
- **Authentication:** Clerk
- **Visualisation:** Recharts dashboards and financial summaries
- **AI and OCR:** Google Generative AI and Tesseract.js integrations
- **Data services:** Python/FastAPI services for ingestion, cleaning, schema handling, normalisation, categorisation, comparison, audit and AI processing

The detailed design is documented in [`SYSTEM.md`](SYSTEM.md), and the repository layout is described in [`PROJECT_STRUCTURE.md`](PROJECT_STRUCTURE.md).

## Tech stack

TypeScript, React, Next.js, Tailwind CSS, shadcn/ui, Radix UI, Supabase, PostgreSQL, Drizzle ORM, Clerk, Recharts, Zod, Python and FastAPI.

## Local setup

Install the Node dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example`, then add the required Supabase, Clerk and AI-service values. Never commit real credentials.

Install the Python backend dependencies:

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

Run the development server:

```bash
npm run dev
```

Useful checks:

```bash
npm run lint
npm run build
```

Database commands are available through Drizzle:

```bash
npm run db:generate
npm run db:migrate
npm run db:studio
```

## Project status

Fenix is an actively developed product project. Screenshots and a public demo link will be added when the hosted version is ready to share.
