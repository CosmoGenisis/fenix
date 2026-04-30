-- ============================================
-- Full schema for Personal Finance Manager
-- Run this in Supabase SQL Editor
-- ============================================

-- Enums
CREATE TYPE "public"."account_type" AS ENUM('CURRENT', 'SAVINGS', 'CASH', 'INVESTMENT');
CREATE TYPE "public"."transaction_type" AS ENUM('INCOME', 'EXPENSE', 'TRANSFER');
CREATE TYPE "public"."recurrence_frequency" AS ENUM('MONTHLY', 'YEARLY', 'WEEKLY', 'DAILY');
CREATE TYPE "public"."asset_type" AS ENUM('STOCK', 'CRYPTO');
CREATE TYPE "public"."investment_transaction_type" AS ENUM('BUY', 'SELL');
CREATE TYPE "public"."import_type" AS ENUM('CSV', 'IMAGE');

-- Tables
CREATE TABLE "accounts" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "type" "account_type" NOT NULL,
    "balance" numeric(19, 4) DEFAULT '0' NOT NULL,
    "color" text NOT NULL,
    "currency" text DEFAULT 'USD' NOT NULL,
    "card_image" text,
    "clerk_user_id" text NOT NULL
);

CREATE TABLE "account_currencies" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "account_id" uuid NOT NULL,
    "currency" text NOT NULL,
    "balance" numeric(19, 4) DEFAULT '0' NOT NULL,
    "clerk_user_id" text NOT NULL
);

CREATE TABLE "categories" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "icon" text NOT NULL,
    "clerk_user_id" text NOT NULL
);

CREATE TABLE "sources" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "name" text NOT NULL,
    "icon" text NOT NULL,
    "clerk_user_id" text NOT NULL
);

CREATE TABLE "transactions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "amount" numeric(19, 4) NOT NULL,
    "description" text NOT NULL,
    "date" timestamp DEFAULT now() NOT NULL,
    "account_id" uuid NOT NULL,
    "to_account_id" uuid,
    "category_id" uuid,
    "type" "transaction_type" NOT NULL,
    "currency" text DEFAULT 'USD' NOT NULL,
    "source_id" uuid,
    "is_recurrent" boolean DEFAULT false NOT NULL,
    "recurrence_frequency" "recurrence_frequency",
    "parent_recurring_transaction_id" uuid,
    "receipt_image" text,
    "clerk_user_id" text NOT NULL
);

CREATE TABLE "goals" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "title" text NOT NULL,
    "description" text,
    "target_amount" numeric(19, 4) NOT NULL,
    "current_amount" numeric(19, 4) DEFAULT '0' NOT NULL,
    "currency" text DEFAULT 'USD' NOT NULL,
    "target_date" timestamp,
    "account_id" uuid,
    "icon" text DEFAULT 'Target' NOT NULL,
    "color" text DEFAULT '#8B5CF6' NOT NULL,
    "clerk_user_id" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "holdings" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "account_id" uuid NOT NULL,
    "symbol" text NOT NULL,
    "asset_type" "asset_type" NOT NULL,
    "quantity" numeric(19, 8) DEFAULT '0' NOT NULL,
    "average_purchase_price" numeric(19, 4) DEFAULT '0' NOT NULL,
    "current_price" numeric(19, 4) DEFAULT '0' NOT NULL,
    "currency" text DEFAULT 'USD' NOT NULL,
    "clerk_user_id" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "investment_transactions" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "account_id" uuid NOT NULL,
    "holding_id" uuid,
    "type" "investment_transaction_type" NOT NULL,
    "symbol" text NOT NULL,
    "quantity" numeric(19, 8) NOT NULL,
    "price" numeric(19, 4) NOT NULL,
    "date" timestamp DEFAULT now() NOT NULL,
    "currency" text DEFAULT 'USD' NOT NULL,
    "clerk_user_id" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "users" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "clerk_user_id" text NOT NULL,
    "email" text NOT NULL,
    "name" text,
    "avatar" text,
    "base_currency" text DEFAULT 'USD' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    CONSTRAINT "users_clerk_user_id_unique" UNIQUE("clerk_user_id"),
    CONSTRAINT "users_email_unique" UNIQUE("email")
);

CREATE TABLE "imports" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "file_name" text NOT NULL,
    "file_type" "import_type" NOT NULL,
    "total_transactions" numeric(10, 0) DEFAULT '0' NOT NULL,
    "successful_transactions" numeric(10, 0) DEFAULT '0' NOT NULL,
    "failed_transactions" numeric(10, 0) DEFAULT '0' NOT NULL,
    "imported_at" timestamp DEFAULT now() NOT NULL,
    "clerk_user_id" text NOT NULL
);

CREATE TABLE "reminders" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "title" text NOT NULL,
    "description" text,
    "email" text,
    "notify_at" timestamp NOT NULL,
    "clerk_user_id" text NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
);

-- Foreign Keys
ALTER TABLE "account_currencies" ADD CONSTRAINT "account_currencies_account_id_accounts_id_fk"
    FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade;

ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_id_accounts_id_fk"
    FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade;

ALTER TABLE "transactions" ADD CONSTRAINT "transactions_to_account_id_accounts_id_fk"
    FOREIGN KEY ("to_account_id") REFERENCES "public"."accounts"("id") ON DELETE set null;

ALTER TABLE "transactions" ADD CONSTRAINT "transactions_category_id_categories_id_fk"
    FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null;

ALTER TABLE "transactions" ADD CONSTRAINT "transactions_source_id_sources_id_fk"
    FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE set null;

ALTER TABLE "goals" ADD CONSTRAINT "goals_account_id_accounts_id_fk"
    FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null;

ALTER TABLE "holdings" ADD CONSTRAINT "holdings_account_id_accounts_id_fk"
    FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade;

ALTER TABLE "investment_transactions" ADD CONSTRAINT "investment_transactions_account_id_accounts_id_fk"
    FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE cascade;

ALTER TABLE "investment_transactions" ADD CONSTRAINT "investment_transactions_holding_id_holdings_id_fk"
    FOREIGN KEY ("holding_id") REFERENCES "public"."holdings"("id") ON DELETE set null;

-- ============================================
-- Fenix Import Engine — Schema Additions
-- ============================================

CREATE TYPE "public"."transaction_status" AS ENUM('completed', 'pending', 'failed', 'refund');

-- Add import engine columns to transactions
ALTER TABLE "transactions" ADD COLUMN "source_app" VARCHAR(50);
ALTER TABLE "transactions" ADD COLUMN "import_batch_id" UUID;
ALTER TABLE "transactions" ADD COLUMN "raw_text" TEXT;
ALTER TABLE "transactions" ADD COLUMN "confidence_score" DECIMAL(3,2);
ALTER TABLE "transactions" ADD COLUMN "screenshot_type" VARCHAR(50);
ALTER TABLE "transactions" ADD COLUMN "needs_review" BOOLEAN DEFAULT FALSE;
ALTER TABLE "transactions" ADD COLUMN "import_status" "transaction_status" DEFAULT 'completed';
ALTER TABLE "transactions" ADD COLUMN "is_duplicate" BOOLEAN DEFAULT FALSE;

-- Import sessions (one per upload batch)
CREATE TABLE "import_sessions" (
  "id"                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "clerk_user_id"     TEXT NOT NULL,
  "uploaded_at"       TIMESTAMP DEFAULT NOW(),
  "screenshot_type"   VARCHAR(50),
  "source_app"        VARCHAR(50),
  "total_found"       INTEGER DEFAULT 0,
  "total_imported"    INTEGER DEFAULT 0,
  "total_skipped"     INTEGER DEFAULT 0,
  "total_duplicates"  INTEGER DEFAULT 0,
  "user_confirmed_at" TIMESTAMP,
  "undone_at"         TIMESTAMP,
  "raw_image_hash"    VARCHAR(64)
);

-- User corrections for learning
CREATE TABLE "user_corrections" (
  "id"                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "clerk_user_id"       TEXT NOT NULL,
  "raw_text"            TEXT,
  "corrected_merchant"  VARCHAR(100),
  "corrected_category"  VARCHAR(50),
  "corrected_type"      VARCHAR(20),
  "created_at"          TIMESTAMP DEFAULT NOW()
);
