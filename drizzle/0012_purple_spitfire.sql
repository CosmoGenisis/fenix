CREATE TYPE "public"."transaction_status" AS ENUM('completed', 'pending', 'failed', 'refund');--> statement-breakpoint
CREATE TABLE "import_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" text NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	"screenshot_type" text,
	"source_app" text,
	"total_found" integer DEFAULT 0 NOT NULL,
	"total_imported" integer DEFAULT 0 NOT NULL,
	"total_skipped" integer DEFAULT 0 NOT NULL,
	"total_duplicates" integer DEFAULT 0 NOT NULL,
	"user_confirmed_at" timestamp,
	"undone_at" timestamp,
	"raw_image_hash" text
);
--> statement-breakpoint
CREATE TABLE "user_corrections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" text NOT NULL,
	"raw_text" text,
	"corrected_merchant" text,
	"corrected_category" text,
	"corrected_type" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "source_app" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "import_batch_id" uuid;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "raw_text" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "confidence_score" numeric(3, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "screenshot_type" text;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "needs_review" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "import_status" "transaction_status" DEFAULT 'completed';--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "is_duplicate" boolean DEFAULT false;