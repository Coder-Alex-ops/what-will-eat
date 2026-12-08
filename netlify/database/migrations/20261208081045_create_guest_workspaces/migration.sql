CREATE TABLE "guest_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"guest_id" text NOT NULL,
	"date_time" timestamp with time zone DEFAULT now() NOT NULL,
	"details" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guest_meals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"guest_id" text NOT NULL,
	"details" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guests" (
	"id" text PRIMARY KEY
);
--> statement-breakpoint
CREATE INDEX "guest_history_guest_date_idx" ON "guest_history" ("guest_id","date_time");--> statement-breakpoint
CREATE INDEX "guest_meals_guest_id_idx" ON "guest_meals" ("guest_id");--> statement-breakpoint
ALTER TABLE "guest_history" ADD CONSTRAINT "guest_history_guest_id_guests_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guests"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "guest_meals" ADD CONSTRAINT "guest_meals_guest_id_guests_id_fkey" FOREIGN KEY ("guest_id") REFERENCES "guests"("id") ON DELETE CASCADE;