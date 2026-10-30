CREATE TYPE "public"."checkout_status" AS ENUM('pending', 'paid', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."payment_mode" AS ENUM('demo');--> statement-breakpoint
CREATE TYPE "public"."reservation_status" AS ENUM('confirmed', 'cancelled');--> statement-breakpoint
CREATE TABLE "checkouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"buyer_id" text NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"fee_kobo" bigint NOT NULL,
	"status" "checkout_status" DEFAULT 'pending' NOT NULL,
	"payment_mode" "payment_mode" DEFAULT 'demo' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "checkouts_store_id_id_unique" UNIQUE("store_id","id"),
	CONSTRAINT "checkouts_amount_positive" CHECK ("checkouts"."amount_kobo" > 0),
	CONSTRAINT "checkouts_fee_nonnegative" CHECK ("checkouts"."fee_kobo" >= 0),
	CONSTRAINT "checkouts_fee_not_over_amount" CHECK ("checkouts"."fee_kobo" <= "checkouts"."amount_kobo")
);
--> statement-breakpoint
CREATE TABLE "reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"store_id" uuid NOT NULL,
	"checkout_id" uuid NOT NULL,
	"buyer_id" text NOT NULL,
	"status" "reservation_status" DEFAULT 'confirmed' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "unit" text DEFAULT 'item' NOT NULL;--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "available_quantity" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "is_demo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "price_source_url" text;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "checkout_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "quantity" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "unit_price_kobo" bigint;--> statement-breakpoint
UPDATE "orders" SET "unit_price_kobo" = "amount_kobo";--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "unit_price_kobo" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "checkouts" ADD CONSTRAINT "checkouts_store_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "checkouts" ADD CONSTRAINT "checkouts_buyer_store_fk" FOREIGN KEY ("store_id","buyer_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_checkout_store_fk" FOREIGN KEY ("store_id","checkout_id") REFERENCES "public"."checkouts"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_buyer_store_fk" FOREIGN KEY ("store_id","buyer_id") REFERENCES "public"."profiles"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "checkouts_store_id_idx" ON "checkouts" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "checkouts_buyer_id_idx" ON "checkouts" USING btree ("buyer_id");--> statement-breakpoint
CREATE INDEX "checkouts_status_idx" ON "checkouts" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "reservations_checkout_unique" ON "reservations" USING btree ("checkout_id");--> statement-breakpoint
CREATE INDEX "reservations_store_id_idx" ON "reservations" USING btree ("store_id");--> statement-breakpoint
CREATE INDEX "reservations_buyer_id_idx" ON "reservations" USING btree ("buyer_id");--> statement-breakpoint
CREATE INDEX "reservations_status_idx" ON "reservations" USING btree ("status");--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_checkout_store_fk" FOREIGN KEY ("store_id","checkout_id") REFERENCES "public"."checkouts"("store_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "orders_checkout_id_idx" ON "orders" USING btree ("checkout_id");--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_available_quantity_nonnegative" CHECK ("listings"."available_quantity" >= 0);--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_unit_not_empty" CHECK (length(trim("listings"."unit")) > 0);--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_quantity_positive" CHECK ("orders"."quantity" > 0);--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_unit_price_positive" CHECK ("orders"."unit_price_kobo" > 0);
