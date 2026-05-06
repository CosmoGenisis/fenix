# Fenix

A smart, multi-currency personal finance manager with OCR receipt scanning, investment tracking, and AI-assisted budgeting.

## Overview

- Next.js frontend with Supabase/PostgreSQL integration
- Python FastAPI backend for advanced data ingestion and normalization
- OCR, AI insights, and transaction categorization workflows
- Drizzle ORM migrations and seed tooling for database setup

## Local setup

1. Install Node dependencies

```bash
npm install
```

2. Create `.env.local` from `.env.example`

```bash
copy .env.example .env.local
```

3. Install backend Python dependencies

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cd ..
```

4. Run development server

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Notes

- The current repository is configured for Vercel deployment via `netlify.json`.
- Example environment files were added for root and backend configuration.
- Use `npm run lint` and `npm run lint:fix` to check and fix code issues.
