# Personal Finance Manager - System Architecture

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

**Personal Finance Manager** is a comprehensive financial management application that helps users track transactions, manage budgets, analyze spending patterns, and make informed financial decisions. The system combines a modern web frontend with a robust backend architecture to provide real-time financial insights and AI-powered recommendations.

### Key Features
- 💳 **Transaction Management**: Track income and expenses across multiple accounts
- 📊 **Financial Analytics**: Analyze spending patterns and trends
- 🤖 **AI Assistant**: Get intelligent financial recommendations
- 💱 **Multi-Currency Support**: Handle multiple currencies with real-time exchange rates
- 📈 **Investment Tracking**: Monitor investment portfolios
- 🎯 **Budget Planning**: Set and track financial goals
- 📄 **Document Processing**: OCR and automated transaction import
- 🔄 **Data Synchronization**: Seamless sync across multiple data sources

---

## Technology Stack

### Frontend
- **Framework**: Next.js 14+ (React)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + PostCSS
- **State Management**: Context API + React Hooks
- **UI Components**: Custom component library
- **Database ORM**: Drizzle ORM (Type-safe)
- **Authentication**: NextAuth.js (Supabase integration)

### Backend
- **Python Service**: FastAPI/Flask-based microservice
- **Database**: PostgreSQL (via Supabase)
- **Data Processing Layers**: 8-layer architecture (L0-L8)
- **AI/ML**: TensorFlow, scikit-learn
- **Task Scheduling**: Cron jobs for recurring tasks
- **OCR**: Document intelligence for receipt processing
- **API**: RESTful endpoints

### Infrastructure
- **Deployment**: Vercel (Frontend), AWS/Azure (Backend)
- **Database**: Supabase (PostgreSQL managed)
- **Currency API**: Real-time exchange rate provider
- **Storage**: Cloud-based file storage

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
│                  API Gateway Layer                        │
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
- **`/dashboard/budgets`**: Budget creation and tracking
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
- **`/api/transactions`**: CRUD operations for transactions
- **`/api/accounts`**: Account management endpoints
- **`/api/categories`**: Category operations
- **`/api/predictions`**: AI-generated predictions
- **`/api/currency`**: Exchange rate and currency data
- **`/api/ocr`**: Document processing endpoints
- **`/api/ai`**: AI assistant endpoints
- **`/api/cron`**: Scheduled job handlers
- **`/api/test`**: Test utilities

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
- **Tags**: Custom transaction tags
- **Budgets**: Budget definitions and tracking
- **Goals**: Financial goals and milestones
- **Investments**: Investment holdings and performance
- **Exchange Rates**: Currency conversion rates (cached)
- **Reports**: Generated financial reports
- **Audit Logs**: System audit trail

---

## Data Flow

### Transaction Processing Flow

```
1. Data Input
   ├─ Manual Entry (User form)
   ├─ Automated Import (Bank/CSV)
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

### Authentication Flow
- **Method**: OAuth 2.0 with NextAuth.js
- **Provider**: Supabase Auth
- **Session**: JWT tokens with refresh mechanism
- **MFA**: Optional multi-factor authentication

### Authorization
- **Role-Based Access Control (RBAC)**:
  - Admin: Full system access
  - User: Personal data access
  - Viewer: Read-only access (for shared reports)

### Data Security
- **Encryption**: TLS for data in transit
- **Database**: Row-level security (RLS) policies
- **API**: Rate limiting and input validation
- **Sensitive Data**: Hashed passwords, encrypted tokens
- **Audit Logging**: All data modifications tracked

---

## API Structure

### RESTful Endpoints

#### Transactions API
```
GET    /api/transactions              - List all transactions
GET    /api/transactions/[id]         - Get transaction details
POST   /api/transactions              - Create transaction
PUT    /api/transactions/[id]         - Update transaction
DELETE /api/transactions/[id]         - Delete transaction
POST   /api/transactions/import       - Bulk import
```

#### Accounts API
```
GET    /api/accounts                  - List all accounts
GET    /api/accounts/[id]             - Get account details
POST   /api/accounts                  - Create account
PUT    /api/accounts/[id]             - Update account
DELETE /api/accounts/[id]             - Delete account
```

#### AI/Analysis API
```
GET    /api/predictions               - Get predictions
GET    /api/ai/recommendations        - Get AI recommendations
POST   /api/ai/analyze                - Analyze financial data
```

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Database Design

### Entity Relationship Overview

```
Users
  ├─ Has Many: Accounts
  ├─ Has Many: Transactions
  ├─ Has Many: Categories (Custom)
  ├─ Has Many: Budgets
  └─ Has Many: Goals

Accounts
  ├─ Belongs To: Users
  ├─ Has Many: Transactions
  └─ Has Many: Investments

Transactions
  ├─ Belongs To: Accounts
  ├─ Belongs To: Categories
  └─ Has Many: Tags

Budgets
  ├─ Belongs To: Users
  ├─ Belongs To: Categories
  └─ Has Many: Budget Items

Investments
  ├─ Belongs To: Accounts
  └─ Has Many: Investment Holdings
```

### Performance Considerations
- Indexed columns: `user_id`, `account_id`, `category_id`, `created_at`
- Partitioned tables: Transactions (by date)
- Materialized views: Common analytics queries
- Connection pooling: Optimized database connections

---

## Monitoring & Logging

### System Monitoring
- **Performance Metrics**: Response times, database queries
- **Error Tracking**: Application errors and stack traces
- **User Analytics**: Feature usage and user behavior
- **Health Checks**: Service availability and uptime

### Logging Levels
- **ERROR**: Critical issues requiring attention
- **WARN**: Potential issues or deprecated usage
- **INFO**: General operational information
- **DEBUG**: Detailed debugging information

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
