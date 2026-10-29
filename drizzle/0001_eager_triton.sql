CREATE TYPE "public"."listing_category" AS ENUM('vegetables', 'tubers', 'grains', 'fruits', 'fertilizer', 'other');--> statement-breakpoint
ALTER TABLE "listings" ADD COLUMN "category" "listing_category" DEFAULT 'other' NOT NULL;--> statement-breakpoint
CREATE INDEX "listings_category_idx" ON "listings" USING btree ("category");