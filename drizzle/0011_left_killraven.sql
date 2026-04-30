CREATE TYPE "public"."import_type" AS ENUM('CSV', 'IMAGE');--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"email" text,
	"notify_at" timestamp NOT NULL,
	"clerk_user_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_parent_recurring_transaction_id_transactions_id_fk";
