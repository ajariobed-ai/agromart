CREATE TYPE "public"."order_pickup_status" AS ENUM('not_applicable', 'awaiting_pickup', 'picked_up');--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "pickup_status" "order_pickup_status" DEFAULT 'not_applicable' NOT NULL;--> statement-breakpoint
CREATE INDEX "orders_pickup_queue_idx" ON "orders" USING btree ("store_id","seller_id","pickup_status");