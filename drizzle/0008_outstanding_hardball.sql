CREATE TYPE "public"."payment_email_status" AS ENUM('pending', 'sending', 'sent', 'failed');--> statement-breakpoint
CREATE TYPE "public"."payment_email_type" AS ENUM('reservation_deposit', 'pickup_ready');--> statement-breakpoint
CREATE TABLE "payment_email_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"checkout_id" uuid NOT NULL,
	"payment_attempt_id" uuid,
	"event_key" text NOT NULL,
	"email_type" "payment_email_type" NOT NULL,
	"recipient_email" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" "payment_email_status" DEFAULT 'pending' NOT NULL,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_until" timestamp with time zone,
	"resend_email_id" text,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	CONSTRAINT "payment_email_outbox_attempt_nonnegative" CHECK ("payment_email_outbox"."attempt_count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "payment_email_outbox" ADD CONSTRAINT "payment_email_outbox_checkout_store_fk" FOREIGN KEY ("store_id","checkout_id") REFERENCES "public"."checkouts"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_email_outbox" ADD CONSTRAINT "payment_email_outbox_attempt_fk" FOREIGN KEY ("payment_attempt_id") REFERENCES "public"."payment_attempts"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "payment_email_outbox_event_key_unique" ON "payment_email_outbox" USING btree ("event_key");--> statement-breakpoint
CREATE INDEX "payment_email_outbox_dispatch_idx" ON "payment_email_outbox" USING btree ("status","next_attempt_at");