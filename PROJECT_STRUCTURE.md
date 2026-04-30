# Project Structure

## Table of Contents
1. [Directory Overview](#directory-overview)
2. [Frontend Structure](#frontend-structure)
3. [Backend Structure](#backend-structure)
4. [Configuration Files](#configuration-files)
5. [Database & ORM](#database--orm)
6. [Testing & Quality](#testing--quality)
7. [Key File Descriptions](#key-file-descriptions)

---

## Directory Overview

```
Personal_finance_manager/
├── app/                        # Next.js application (frontend)
├── backend/                    # Python backend services
├── components/                 # Reusable React components
├── contexts/                   # Context API providers
├── db/                         # Database configuration
├── drizzle/                    # Database migrations
├── frontend/                   # Frontend utilities (legacy)
├── lib/                        # Shared utility functions
├── public/                     # Static assets
├── python-service/             # Alternative Python service
├── Configuration Files         # Project configuration
└── Documentation Files         # README and guides
```

---

## Frontend Structure

### `/app` - Next.js Application Root

```
app/
├── layout.tsx                  # Root layout component
├── page.tsx                    # Home page
├── globals.css                 # Global styles
│
├── api/                        # API routes
│   ├── ai/                     # AI/ML endpoints
│   ├── cron/                   # Scheduled job handlers
│   ├── currency/               # Currency conversion endpoints
│   ├── ocr/                    # Document processing endpoints
│   ├── predictions/            # Prediction engine endpoints
│   ├── test/                   # Testing endpoints
│   └── transactions/           # Transaction management endpoints
│
└── dashboard/                  # Dashboard routes
    ├── layout.tsx              # Dashboard layout
    ├── page.tsx                # Dashboard home
    ├── accounts/               # Account management pages
    ├── ai-assistant/           # AI assistant feature
    ├── categories/             # Category management
    ├── comparison/             # Financial comparison tools
    ├── currency/               # Currency management
    ├── goals/                  # Financial goals tracking
    ├── history/                # Transaction history
    ├── imports/                # Data import interface
    ├── investments/            # Investment portfolio
    ├── loading-indicators-demo/ # UI loading states demo
    ├── seed/                   # Seed data utilities
    ├── settings/               # User settings
    ├── sources/                # Data source management
    ├── support/                # Help and support
    └── transactions/           # Transaction management
```

### `/components` - React Components

```
components/
├── global-top-nav.tsx          # Top navigation bar
├── sidebar.tsx                 # Sidebar navigation
├── examples/                   # Example components for reference
├── features/                   # Feature-specific components
│   ├── TransactionList/        # Transaction list component
│   ├── AccountManager/         # Account management component
│   ├── BudgetTracker/          # Budget tracking component
│   ├── AIAssistant/            # AI assistant component
│   ├── CurrencyConverter/       # Currency conversion
│   ├── ImportWizard/           # Data import interface
│   └── DashboardMetrics/       # Key metrics display
│
└── ui/                         # Base UI components
    ├── button.tsx              # Button component
    ├── card.tsx                # Card component
    ├── modal.tsx               # Modal dialog
    ├── form.tsx                # Form wrapper
    ├── input.tsx               # Input field
    ├── table.tsx               # Data table
    ├── chart.tsx               # Chart component
    ├── badge.tsx               # Badge/tag component
    ├── dropdown.tsx            # Dropdown menu
    ├── tabs.tsx                # Tab component
    └── spinner.tsx             # Loading spinner
```

### `/contexts` - State Management

```
contexts/
├── balance-visibility-context.tsx      # Toggle balance visibility
├── currency-context.tsx                # Currency selection context
├── global-loading-context.tsx          # Global loading state
└── sidebar-visibility-context.tsx      # Sidebar state
```

**Usage Pattern:**
```tsx
// Wrap app in provider
<CurrencyProvider>
  <GlobalLoadingProvider>
    <App />
  </GlobalLoadingProvider>
</CurrencyProvider>

// Use in components
const { currency, setCurrency } = useCurrency();
```

---

## Backend Structure

### `/backend` - Python Services

```
backend/
├── main.py                     # Application entry point
├── requirements.txt            # Python dependencies
│
├── layers/                     # 8-layer data processing architecture
│   ├── __init__.py
│   ├── l0_intake.py           # Layer 0: Data ingestion
│   ├── l1_registry.py         # Layer 1: Source tracking
│   ├── l2_cleaning.py         # Layer 2: Data cleaning
│   ├── l3_schema.py           # Layer 3: Schema validation
│   ├── l4_normalize.py        # Layer 4: Normalization
│   ├── l5_categorize.py       # Layer 5: Categorization
│   ├── l6_compare.py          # Layer 6: Data comparison
│   ├── l7_audit.py            # Layer 7: Audit trail
│   └── l8_ai.py               # Layer 8: AI/ML processing
│
├── models/                     # Trained ML models
│   ├── categorizer.pkl        # Transaction categorizer
│   ├── predictor.pkl          # Spending predictor
│   └── anomaly_detector.pkl   # Anomaly detection model
│
├── workers/                    # Background job workers
│   ├── transaction_processor.py # Process transactions
│   ├── report_generator.py     # Generate reports
│   ├── forecast_engine.py      # Generate forecasts
│   └── sync_worker.py          # Sync external data
│
└── data/                       # Data and training files
    ├── training_labels.csv     # Labeled training data
    └── exchange_rates.json     # Cached exchange rates
```

#### Layer Architecture Explanation

| Layer | File | Purpose | Input | Output |
|-------|------|---------|-------|--------|
| L0 | l0_intake.py | Ingest raw data | Raw transactions | Parsed data |
| L1 | l1_registry.py | Track sources | Parsed data | Versioned data |
| L2 | l2_cleaning.py | Clean/validate | Raw data | Clean data |
| L3 | l3_schema.py | Validate schema | Clean data | Schema-valid data |
| L4 | l4_normalize.py | Standardize units | Schema data | Normalized data |
| L5 | l5_categorize.py | Auto-categorize | Normalized data | Categorized data |
| L6 | l6_compare.py | Compare sources | Multiple sources | Reconciled data |
| L7 | l7_audit.py | Create audit log | Processed data | Audit record |
| L8 | l8_ai.py | ML analysis | Processed data | Predictions/insights |

---

## Configuration Files

### Root Configuration

```
├── package.json               # Node.js dependencies and scripts
├── tsconfig.json              # TypeScript configuration
├── next.config.ts             # Next.js configuration
├── drizzle.config.ts          # Drizzle ORM configuration
├── eslint.config.mjs          # ESLint rules
├── postcss.config.mjs         # PostCSS plugins
├── postcss.config.mjs         # Tailwind CSS configuration
├── .env.local                 # Local environment variables (git ignored)
├── .env.example               # Example environment variables
├── .gitignore                 # Git ignore rules
└── vercel.json                # Vercel deployment config
```

### Backend Configuration

```
backend/
├── .env                       # Backend environment variables
├── .env.example               # Example configuration
├── requirements.txt           # Python package dependencies
└── requirements-dev.txt       # Development dependencies
```

---

## Database & ORM

### `/db` - Database Configuration

```
db/
├── schema.ts                  # Drizzle ORM schema definitions
├── index.ts                   # Database client setup
└── reset.ts                   # Database reset utility
```

### `/drizzle` - Migrations

```
drizzle/
├── 0000_motionless_madrox.sql        # Initial schema
├── 0001_absent_northstar.sql         # Add users table
├── 0002_loud_sleepwalker.sql         # Add transactions table
├── 0003_breezy_sage.sql              # Add categories table
├── 0004_chemical_spot.sql            # Add budgets table
├── 0005_rapid_vin_gonzales.sql       # Add investments table
├── 0006_calm_talos.sql               # Add audit logs
├── 0007_salty_prima.sql              # Add indexes
├── 0008_public_misty_knight.sql      # Add security policies
├── 0009_regular_random.sql           # Add views
├── 0010_short_galactus.sql           # Add triggers
├── 0011_left_killraven.sql           # Performance optimization
│
meta/                                 # Drizzle metadata
├── _journal.json              # Migration journal
└── 0001_snapshot.json         # Schema snapshot
```

**Key Schema Tables:**

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE,
  name VARCHAR,
  created_at TIMESTAMP
);

-- Accounts
CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  name VARCHAR,
  type ENUM('bank', 'credit', 'investment', 'cash'),
  balance DECIMAL(15,2),
  currency VARCHAR(3)
);

-- Transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  account_id UUID REFERENCES accounts,
  amount DECIMAL(15,2),
  category_id UUID REFERENCES categories,
  description VARCHAR,
  date TIMESTAMP,
  type ENUM('income', 'expense', 'transfer')
);

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  name VARCHAR,
  color VARCHAR,
  icon VARCHAR
);

-- Budgets
CREATE TABLE budgets (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users,
  category_id UUID REFERENCES categories,
  amount DECIMAL(15,2),
  period ENUM('monthly', 'quarterly', 'yearly')
);
```

---

## Library Functions

### `/lib` - Utility Functions

```
lib/
├── api-error-handler.ts       # API error handling
├── auth-helpers.ts            # Authentication utilities
├── constants.ts               # Application constants
├── currency.ts                # Currency conversion logic
├── error-handler.ts           # Error handling utilities
├── error-recovery-config.ts   # Recovery configurations
├── error-recovery.ts          # Error recovery strategies
├── exchange.ts                # Exchange rate functions
├── format.ts                  # Data formatting utilities
├── import-engine.ts           # Transaction import engine
├── utils.ts                   # General utilities
│
├── actions/                   # Server actions (Next.js)
│   ├── user.ts               # User-related actions
│   ├── transaction.ts        # Transaction actions
│   ├── account.ts            # Account actions
│   └── ...
│
├── data/                      # Data fetchers
│   ├── transactions.ts       # Fetch transactions
│   ├── accounts.ts           # Fetch accounts
│   └── ...
│
└── hooks/                     # Custom React hooks
    ├── useTransaction.ts     # Transaction management hook
    ├── useAccount.ts         # Account management hook
    ├── useCurrency.ts        # Currency hook
    ├── useLoading.ts         # Loading state hook
    └── ...
```

---

## Static Assets

### `/public` - Static Files

```
public/
├── screenshots/               # Project screenshots
│   ├── dashboard.png
│   ├── transactions.png
│   └── analytics.png
│
└── assets/                    # Static assets
    ├── icons/                 # SVG icons
    ├── images/                # Images
    └── fonts/                 # Custom fonts
```

---

## Testing & Quality

### Test Files Structure

```
test-connection.js            # Database connection test
test-db.ts                    # Database integration tests
test_dataset_a.csv            # Test data set A
test_dataset_b.csv            # Test data set B
```

### Output Files (Generated)

```
build_output.txt              # Build process output
build_output_utf8.txt         # UTF-8 encoded build output
lint_output.txt               # Linting results
lint_output_utf8.txt          # UTF-8 encoded lint results
tsc_output.txt                # TypeScript compilation output
```

---

## Key File Descriptions

### Root Level Files

| File | Purpose | Description |
|------|---------|-------------|
| `package.json` | Dependencies | Node.js packages and npm scripts |
| `tsconfig.json` | TypeScript | TS compiler options |
| `next.config.ts` | Next.js Config | Framework configuration |
| `drizzle.config.ts` | Database | Drizzle ORM settings |
| `eslint.config.mjs` | Code Quality | Linting rules |
| `postcss.config.mjs` | CSS Processing | PostCSS plugins |
| `vercel.json` | Deployment | Vercel deployment config |
| `supabase-schema.sql` | Database | SQL schema definition |
| `proxy.ts` | API Proxy | API request proxy config |
| `components.json` | UI Framework | Component library config |

### Documentation Files

| File | Purpose |
|------|----------|
| `SYSTEM.md` | System architecture |
| `SETUP_AND_EXECUTION_GUIDE.md` | Installation and setup |
| `PROJECT_STRUCTURE.md` | This file |
| `FINANCE_ANALYZER_README.md` | AI features documentation |
| `FILES_CREATED.md` | List of created files |
| `EXECUTION_SUMMARY.md` | Execution results |
| `README.md` | Project overview |

---

## File Naming Conventions

### Frontend
- **Components**: PascalCase (`UserProfile.tsx`, `TransactionList.tsx`)
- **Hooks**: camelCase with `use` prefix (`useTransaction.ts`, `useLoading.ts`)
- **Utils**: camelCase (`currency.ts`, `format.ts`)
- **API Routes**: kebab-case in paths (`/api/get-transactions`)

### Backend
- **Modules**: snake_case (`l0_intake.py`, `data_cleaner.py`)
- **Classes**: PascalCase (`TransactionProcessor`, `DataValidator`)
- **Functions**: snake_case (`process_transaction()`, `validate_data()`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`, `API_TIMEOUT`)

### Database
- **Tables**: snake_case plural (`users`, `transactions`, `categories`)
- **Columns**: snake_case (`user_id`, `created_at`, `is_active`)
- **Indexes**: `idx_table_column` (`idx_users_email`, `idx_transactions_date`)
- **Migrations**: `NNNN_description.sql` (`0001_create_users.sql`)

---

## Import Path Aliases

```json
{
  "baseUrl": ".",
  "paths": {
    "@/*": ["./*"],
    "@/components/*": ["components/*"],
    "@/lib/*": ["lib/*"],
    "@/contexts/*": ["contexts/*"],
    "@/db/*": ["db/*"]
  }
}
```

**Usage:**
```tsx
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/format';
import { useCurrency } from '@/contexts/currency-context';
```

---

## Quick Navigation

- 🎨 **UI Components**: `/components/ui/`
- 🔧 **Utilities**: `/lib/`
- 🗄️ **Database**: `/db/` and `/drizzle/`
- 🔌 **APIs**: `/app/api/`
- 📊 **Backend Processing**: `/backend/layers/`
- 🎯 **Features**: `/components/features/`
- 📚 **React Hooks**: `/lib/hooks/`
- 🌍 **Context**: `/contexts/`
