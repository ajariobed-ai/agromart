ALTER TYPE "public"."payment_mode" ADD VALUE 'paystack_test';--> statement-breakpoint
ALTER TABLE "checkouts" ADD COLUMN "paystack_reference" text;--> statement-breakpoint
CREATE UNIQUE INDEX "checkouts_paystack_reference_unique" ON "checkouts" USING btree ("paystack_reference");