CREATE TYPE "public"."payout_request_status" AS ENUM('requested', 'processing', 'paid', 'failed', 'rejected');--> statement-breakpoint
CREATE TABLE "farmer_earnings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"seller_id" text NOT NULL,
	"order_id" uuid NOT NULL,
	"checkout_id" uuid,
	"gross_kobo" bigint NOT NULL,
	"commission_kobo" bigint NOT NULL,
	"net_kobo" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "farmer_earnings_gross_positive" CHECK ("farmer_earnings"."gross_kobo" > 0),
	CONSTRAINT "farmer_earnings_commission_nonnegative" CHECK ("farmer_earnings"."commission_kobo" >= 0),
	CONSTRAINT "farmer_earnings_net_nonnegative" CHECK ("farmer_earnings"."net_kobo" >= 0),
	CONSTRAINT "farmer_earnings_balances" CHECK ("farmer_earnings"."gross_kobo" = "farmer_earnings"."commission_kobo" + "farmer_earnings"."net_kobo")
);
--> statement-breakpoint
CREATE TABLE "payout_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"seller_id" text NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"status" "payout_request_status" DEFAULT 'requested' NOT NULL,
	"transfer_reference" text NOT NULL,
	"paystack_transfer_code" text,
	"failure_reason" text,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "payout_requests_amount_positive" CHECK ("payout_requests"."amount_kobo" > 0)
);
--> statement-breakpoint
ALTER TABLE "seller_payout_accounts" ALTER COLUMN "paystack_subaccount_code" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "available_payout_kobo" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "seller_payout_accounts" ADD COLUMN "paystack_recipient_code" text;--> statement-breakpoint
ALTER TABLE "farmer_earnings" ADD CONSTRAINT "farmer_earnings_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farmer_earnings" ADD CONSTRAINT "farmer_earnings_seller_store_fk" FOREIGN KEY ("store_id","seller_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farmer_earnings" ADD CONSTRAINT "farmer_earnings_order_store_fk" FOREIGN KEY ("store_id","order_id") REFERENCES "public"."orders"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "farmer_earnings" ADD CONSTRAINT "farmer_earnings_checkout_store_fk" FOREIGN KEY ("store_id","checkout_id") REFERENCES "public"."checkouts"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_requests" ADD CONSTRAINT "payout_requests_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_requests" ADD CONSTRAINT "payout_requests_seller_store_fk" FOREIGN KEY ("store_id","seller_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "farmer_earnings_order_unique" ON "farmer_earnings" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "farmer_earnings_seller_store_idx" ON "farmer_earnings" USING btree ("store_id","seller_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payout_requests_transfer_reference_unique" ON "payout_requests" USING btree ("transfer_reference");--> statement-breakpoint
CREATE INDEX "payout_requests_seller_store_idx" ON "payout_requests" USING btree ("store_id","seller_id");--> statement-breakpoint
CREATE INDEX "payout_requests_status_idx" ON "payout_requests" USING btree ("status");--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_available_payout_nonnegative" CHECK ("profiles"."available_payout_kobo" >= 0);