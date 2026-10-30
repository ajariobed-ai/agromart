CREATE TYPE "public"."checkout_payment_plan" AS ENUM('full', 'deposit');--> statement-breakpoint
CREATE TYPE "public"."payment_attempt_purpose" AS ENUM('full', 'deposit', 'balance');--> statement-breakpoint
CREATE TYPE "public"."payment_attempt_status" AS ENUM('pending', 'paid', 'failed');--> statement-breakpoint
CREATE TYPE "public"."payment_refund_status" AS ENUM('pending', 'processing', 'succeeded', 'failed');--> statement-breakpoint
ALTER TYPE "public"."order_pickup_status" ADD VALUE 'expired';--> statement-breakpoint
ALTER TYPE "public"."reservation_status" ADD VALUE 'completed';--> statement-breakpoint
ALTER TYPE "public"."reservation_status" ADD VALUE 'expired';--> statement-breakpoint
ALTER TYPE "public"."reservation_status" ADD VALUE 'partially_expired';--> statement-breakpoint
CREATE TABLE "payment_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"checkout_id" uuid NOT NULL,
	"reference" text NOT NULL,
	"purpose" "payment_attempt_purpose" NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"status" "payment_attempt_status" DEFAULT 'pending' NOT NULL,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_attempts_amount_positive" CHECK ("payment_attempts"."amount_kobo" > 0)
);
--> statement-breakpoint
CREATE TABLE "payment_refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"checkout_id" uuid NOT NULL,
	"order_id" uuid,
	"source_reference" text NOT NULL,
	"refund_reference" text NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"status" "payment_refund_status" DEFAULT 'pending' NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_refunds_amount_positive" CHECK ("payment_refunds"."amount_kobo" > 0)
);
--> statement-breakpoint
ALTER TABLE "checkouts" ADD COLUMN "payment_plan" "checkout_payment_plan" DEFAULT 'full' NOT NULL;--> statement-breakpoint
ALTER TABLE "checkouts" ADD COLUMN "deposit_amount_kobo" bigint;--> statement-breakpoint
ALTER TABLE "checkouts" ADD COLUMN "balance_paid_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "deposit_share_kobo" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "payment_attempts" ADD CONSTRAINT "payment_attempts_checkout_store_fk" FOREIGN KEY ("store_id","checkout_id") REFERENCES "public"."checkouts"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_refunds" ADD CONSTRAINT "payment_refunds_checkout_store_fk" FOREIGN KEY ("store_id","checkout_id") REFERENCES "public"."checkouts"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_refunds" ADD CONSTRAINT "payment_refunds_order_store_fk" FOREIGN KEY ("store_id","order_id") REFERENCES "public"."orders"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "payment_attempts_reference_unique" ON "payment_attempts" USING btree ("reference");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_attempts_single_pending_checkout_idx" ON "payment_attempts" USING btree ("checkout_id") WHERE "payment_attempts"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "payment_attempts_checkout_purpose_idx" ON "payment_attempts" USING btree ("checkout_id","purpose");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_refunds_reference_unique" ON "payment_refunds" USING btree ("refund_reference");--> statement-breakpoint
CREATE INDEX "payment_refunds_checkout_idx" ON "payment_refunds" USING btree ("checkout_id");--> statement-breakpoint
CREATE INDEX "reservations_expiry_idx" ON "reservations" USING btree ("status","expires_at");--> statement-breakpoint
ALTER TABLE "checkouts" ADD CONSTRAINT "checkouts_deposit_range" CHECK ("checkouts"."deposit_amount_kobo" is null or ("checkouts"."deposit_amount_kobo" > 0 and "checkouts"."deposit_amount_kobo" < "checkouts"."amount_kobo" + "checkouts"."fee_kobo"));--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_deposit_share_range" CHECK ("orders"."deposit_share_kobo" >= 0 and "orders"."deposit_share_kobo" <= "orders"."amount_kobo");