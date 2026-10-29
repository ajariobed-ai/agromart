CREATE TYPE "public"."listing_status" AS ENUM('active', 'sold', 'removed');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('pending', 'paid', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."report_status" AS ENUM('open', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('farmer', 'staff', 'owner');--> statement-breakpoint
CREATE TABLE "listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"seller_id" text NOT NULL,
	"title" text NOT NULL,
	"quantity_text" text NOT NULL,
	"price_kobo" bigint NOT NULL,
	"state" text NOT NULL,
	"photo_url" text,
	"status" "listing_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listings_store_id_id_seller_id_unique" UNIQUE("store_id","id","seller_id"),
	CONSTRAINT "listings_price_kobo_positive" CHECK ("listings"."price_kobo" > 0)
);
--> statement-breakpoint
CREATE TABLE "order_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"reporter_id" text NOT NULL,
	"note" text NOT NULL,
	"status" "report_status" DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"listing_id" uuid NOT NULL,
	"buyer_id" text NOT NULL,
	"seller_id" text NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"fee_kobo" bigint NOT NULL,
	"status" "order_status" DEFAULT 'pending' NOT NULL,
	"paystack_reference" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "orders_store_id_id_unique" UNIQUE("store_id","id"),
	CONSTRAINT "orders_amount_kobo_positive" CHECK ("orders"."amount_kobo" > 0),
	CONSTRAINT "orders_fee_kobo_nonnegative" CHECK ("orders"."fee_kobo" >= 0),
	CONSTRAINT "orders_fee_not_over_amount" CHECK ("orders"."fee_kobo" <= "orders"."amount_kobo")
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"store_id" uuid NOT NULL,
	"role" "user_role" DEFAULT 'farmer' NOT NULL,
	"full_name" text NOT NULL,
	"phone" text,
	"state" text NOT NULL,
	"email" text NOT NULL,
	"language" text DEFAULT 'en' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profiles_store_id_id_unique" UNIQUE("store_id","id"),
	CONSTRAINT "profiles_language_check" CHECK ("profiles"."language" in ('en', 'pcm'))
);
--> statement-breakpoint
CREATE TABLE "seller_payout_accounts" (
	"seller_id" text PRIMARY KEY NOT NULL,
	"store_id" uuid NOT NULL,
	"paystack_subaccount_code" text NOT NULL,
	"bank_name" text NOT NULL,
	"account_last4" text NOT NULL,
	CONSTRAINT "seller_payout_accounts_last4_check" CHECK ("seller_payout_accounts"."account_last4" ~ '^[0-9]{4}$')
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"store_id" uuid PRIMARY KEY NOT NULL,
	"platform_fee_percent" smallint DEFAULT 10 NOT NULL,
	CONSTRAINT "settings_platform_fee_percent_check" CHECK ("settings"."platform_fee_percent" between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "stores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_store_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_seller_store_fk" FOREIGN KEY ("store_id","seller_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_reports" ADD CONSTRAINT "order_reports_store_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_reports" ADD CONSTRAINT "order_reports_order_store_fk" FOREIGN KEY ("store_id","order_id") REFERENCES "public"."orders"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_reports" ADD CONSTRAINT "order_reports_reporter_store_fk" FOREIGN KEY ("store_id","reporter_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_store_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_listing_store_seller_fk" FOREIGN KEY ("store_id","listing_id","seller_id") REFERENCES "public"."listings"("store_id","id","seller_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyer_store_fk" FOREIGN KEY ("store_id","buyer_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seller_payout_accounts" ADD CONSTRAINT "seller_payout_accounts_seller_store_fk" FOREIGN KEY ("store_id","seller_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_store_id_stores_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listings_store_id_idx" ON "listings" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "listings_status_idx" ON "listings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "listings_seller_id_idx" ON "listings" USING btree ("seller_id");--> statement-breakpoint
CREATE INDEX "order_reports_store_id_idx" ON "order_reports" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "order_reports_status_idx" ON "order_reports" USING btree ("status");--> statement-breakpoint
CREATE INDEX "order_reports_reporter_id_idx" ON "order_reports" USING btree ("reporter_id");--> statement-breakpoint
CREATE UNIQUE INDEX "orders_paystack_reference_unique" ON "orders" USING btree ("paystack_reference");--> statement-breakpoint
CREATE INDEX "orders_store_id_idx" ON "orders" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");--> statement-breakpoint
CREATE INDEX "orders_seller_id_idx" ON "orders" USING btree ("seller_id");--> statement-breakpoint
CREATE INDEX "profiles_store_id_idx" ON "profiles" USING btree ("store_id");--> statement-breakpoint
CREATE UNIQUE INDEX "seller_payout_accounts_subaccount_unique" ON "seller_payout_accounts" USING btree ("paystack_subaccount_code");--> statement-breakpoint
CREATE INDEX "seller_payout_accounts_store_id_idx" ON "seller_payout_accounts" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "seller_payout_accounts_seller_id_idx" ON "seller_payout_accounts" USING btree ("seller_id");