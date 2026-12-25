# Fenix — System Architecture

> Implementation note: this document describes the code currently in the repository. The public `/demo` route uses labelled sample data and needs no credentials. Account-backed dashboard data requires Clerk and PostgreSQL; Gemini-backed routes are optional.

## Table of Contents
1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Core Components](#core-components)
5. [Data Flow](#data-flow)
6. [Security & Authentication](#security--authentication)
7. [API Structure](#api-structure)
8. [Database Design](#database-design)

---

## Overview

**Personal Finance Manager** is a comprehensive financial management application that helps users track transactions, manage budgets, analyze spending patterns, and make informed financial decisions. The system combines a modern web frontend with a robust backend architecture to provide financial summaries and optional AI-assisted recommendations.

### Key Features
- 💳 **Transaction Management**: Track income and expenses across multiple accounts
- 📊 **Financial Analytics**: Analyze spending patterns and trends
- 🤖 **AI Assistant**: Get intelligent financial recommendations
- 💱 **Multi-Currency Support**: Handle multiple currencies with exchange-rate conversion when a provider is available
- 📈 **Investment Tracking**: Monitor investment portfolios
- 🎯 **Budget Planning**: Set and track financial goals
- 📄 **Document Processing**: OCR and automated transaction import
- 🔄 **Data Imports**: Manual accounts plus statement, receipt and screenshot import workflows

---

## Technology Stack

### Frontend
- **Framework**: Next.js 16 (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + PostCSS
- **State Management**: Context API + React Hooks
- **UI Components**: Custom component library
- **Database ORM**: Drizzle ORM (Type-safe)
- **Authentication**: Clerk

### Backend
- **Python Services**: FastAPI services in `backend/` and `python-service/`
- **Database**: PostgreSQL (via Supabase)
- **Data Processing Layers**: L0-L8 pipeline modules
- **AI/ML**: Optional Gemini API routes; scikit-learn in the Python categorisation/comparison layers
- **Task Scheduling**: Cron jobs for recurring tasks
- **OCR**: Document intelligence for receipt processing
- **API**: RESTful endpoints

### Infrastructure
- **Deployment**: Next.js deployment configuration is present (`vercel.json`); Python service hosting must be configured separately
- **Database**: Supabase (PostgreSQL managed)
- **Currency API**: Configured exchange-rate provider with a public fallback
- **Storage**: PostgreSQL for persistent finance records; uploaded files are processed by import routes

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Client Layer                         │
│  (Next.js Frontend - Browser/Mobile)                     │
└────────────────────┬────────────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────────────┐
│               Server Actions / API Routes                  │
│  (Next.js API Routes)                                    │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
   ┌────▼──┐  ┌─────▼────┐  ┌───▼────┐
   │Auth   │  │Business  │  │External│
   │API    │  │Logic API │  │Services│
   └────┬──┘  └─────┬────┘  └───┬────┘
        │           │           │
┌───────▼───────────▼───────────▼────────────────────────┐
│               Backend Services Layer                    │
│  (Python Microservices)                                │
├──────────────────────────────────────────────────────┤
│ • Data Processing Layers (L0-L8)                       │
│ • AI/ML Analysis Engine                                │
│ • Transaction Categorization                           │
│ • Forecasting & Predictions                            │
│ • Report Generation                                    │
└────────┬──────────────────────────────────────────────┘
         │
┌────────▼──────────────────────────────────────────────┐
│              Data Layer (PostgreSQL)                   │
│  ├─ Users & Accounts                                   │
│  ├─ Transactions                                       │
│  ├─ Categories & Tags                                  │
│  ├─ Budgets & Goals                                    │
│  ├─ Investment Portfolios                              │
│  ├─ Exchange Rates                                     │
│  └─ Analytics & Reports                                │
└────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Frontend Application (Next.js)

#### Page Routes
- **`/dashboard`**: Main dashboard with overview and key metrics
- **`/dashboard/transactions`**: Transaction list and detail view
- **`/dashboard/accounts`**: Account management
- **`/dashboard/categories`**: Category management
- **`/dashboard/goals`**: Budget goals and progress tracking
- **`/dashboard/investments`**: Investment portfolio management
- **`/dashboard/goals`**: Financial goals tracking
- **`/dashboard/ai-assistant`**: AI-powered financial advisor
- **`/dashboard/currency`**: Currency conversion and management
- **`/dashboard/imports`**: Data import from various sources
- **`/dashboard/comparison`**: Financial metrics comparison
- **`/dashboard/history`**: Transaction history and timeline
- **`/dashboard/settings`**: User preferences and configuration
- **`/dashboard/support`**: Help and support resources

#### Component Structure
- **Global Components**: Navigation, sidebar, layout wrappers
- **Feature Components**: Modular, reusable components per feature
- **UI Components**: Buttons, cards, modals, forms, etc.
- **Context Providers**: Global state management

#### API Routes
- **Server Actions**: Account, transaction, category, goal, investment, import and settings mutations
- **`/api/transactions/recent`**: Recent transactions for the signed-in user
- **`/api/currency/exchange`**: Exchange-rate lookup and conversion
- **`/api/predictions`**: Optional Gemini-backed predictions
- **`/api/ai/chat`**: Optional Gemini-backed assistant
- **`/api/ocr`**: Screenshot/receipt extraction and import confidence routing
- **`/api/ai/compare` and `/api/ai/normalize`**: Optional Gemini-backed comparison and normalisation
- **`/api/cron/process-recurring`**: Recurring-transaction handler protected by `CRON_SECRET`
- **`/api/test`**: Development test utilities; do not expose seed/test behaviour as a production feature

### 2. Backend Services (Python)

#### Data Processing Layers (L0-L8)

| Layer | Name | Purpose |
|-------|------|----------|
| L0 | Intake | Data ingestion and validation |
| L1 | Registry | Data source tracking and versioning |
| L2 | Cleaning | Data quality and normalization |
| L3 | Schema | Data structure validation |
| L4 | Normalize | Unit and format standardization |
| L5 | Categorize | Automatic classification |
| L6 | Compare | Cross-source data reconciliation |
| L7 | Audit | Data integrity and compliance |
| L8 | AI | Machine learning and predictions |

### 3. Database Schema (Drizzle ORM)

#### Core Tables
- **Users**: User accounts and authentication
- **Accounts**: Bank accounts, credit cards, wallets
- **Transactions**: Individual financial transactions
- **Categories**: Transaction categories and subcategories
- **Sources**: Income/expense sources
- **Goals**: Savings and budget goals
- **Goals**: Financial goals and milestones
- **Holdings and Investment Transactions**: Portfolio positions and activity
- **Imports and Import Sessions**: Import batches, sessions and user corrections
- **Reminders**: User reminders
- **Account Currencies**: Currency balances associated with accounts

---

## Data Flow

### Transaction Processing Flow

```
1. Data Input
   ├─ Manual Entry (User form)
   ├─ File Import (CSV/statement)
   ├─ OCR Processing (Receipt/Document)
   └─ API Integration (Third-party)

2. Intake Layer (L0)
   └─ Raw data validation and parsing

3. Cleaning Layer (L2)
   ├─ Remove duplicates
   ├─ Fix formatting
   └─ Handle missing data

4. Categorization Layer (L5)
   ├─ AI-powered classification
   ├─ Pattern matching
   └─ User feedback learning

5. Normalization Layer (L4)
   ├─ Currency conversion
   ├─ Unit standardization
   └─ Date/time normalization

6. Storage
   └─ PostgreSQL database

7. Analysis & Reports
   ├─ Generate statistics
   ├─ Create forecasts
   └─ Trigger alerts

8. UI Presentation
   └─ Display to user dashboard
```

---

## Security & Authentication

### Authentication
- **Provider**: Clerk for account-backed routes
- **Public routes**: Landing page, `/demo`, sign-in and sign-up
- **Demo-only mode**: If Clerk server configuration is absent, account-backed pages redirect to `/demo` and account APIs return `503`
- **Cron**: `/api/cron/process-recurring` validates `CRON_SECRET`

### Authorisation
- Finance records are scoped by the signed-in Clerk user ID in server actions and data queries.
- There is no implemented admin/viewer RBAC model in the current code.

### Data Security
- Secrets are read from environment variables and must not be committed.
- Import text is passed through PII redaction helpers before AI-assisted processing where that flow applies.
- AI routes return `503` when `GOOGLE_GEMINI_API_KEY` is absent.
- Database row-level security, central audit logging and production rate limiting are not claimed as implemented; they remain deployment/hardening work.

---

## API Structure

Most dashboard mutations use Next.js Server Actions rather than a public REST CRUD API. Route handlers currently include:

```text
GET  /api/transactions/recent
GET  /api/currency/exchange
POST /api/currency/exchange
POST /api/ocr
POST /api/ai/chat
POST /api/ai/compare
POST /api/ai/normalize
POST /api/predictions
GET  /api/cron/process-recurring
POST /api/cron/process-recurring
```

AI-backed routes require authentication through the proxy and return `503` when Gemini is not configured.

---

## Database Design

### Entity Relationship Overview

```text
Users (Clerk identity mirrored for preferences)
  ├─ Accounts ── Account Currencies
  ├─ Transactions ── Categories / Sources / Accounts
  ├─ Goals
  ├─ Holdings ── Investment Transactions
  ├─ Imports / Import Sessions / User Corrections
  └─ Reminders
```

The authoritative schema is `db/schema.ts`; migrations are in `drizzle/`.

### Performance Considerations
- Database access uses a pooled `postgres` client through Drizzle.
- Dashboard queries group transactions in SQL before currency conversion.
- Additional indexes, partitioning, materialized views and production monitoring should be added from measured query patterns rather than assumed.

---

## Future Enhancements

- 🔐 Advanced fraud detection
- 📱 Mobile native apps (iOS/Android)
- 🤝 Social features (splitting expenses)
- 💰 Investment portfolio optimization
- 📊 Advanced tax planning tools
- 🌍 Enhanced multi-currency support
- 🔔 Intelligent notifications
- 📈 Real-time stock market integration
