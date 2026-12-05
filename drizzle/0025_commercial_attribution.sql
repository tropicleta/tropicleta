ALTER TABLE "visit_daily" ADD COLUMN "whatsapp_clicks" integer NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "acquisition" jsonb;
