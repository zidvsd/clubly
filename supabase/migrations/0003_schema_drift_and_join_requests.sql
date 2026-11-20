CREATE TYPE "public"."join_request_status" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "organization_join_request" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"organization_id" text NOT NULL,
	"status" "join_request_status" DEFAULT 'pending' NOT NULL,
	"message" text,
	"reviewed_by_id" text,
	"reviewed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "organization_join_request" ADD CONSTRAINT "organization_join_request_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_join_request" ADD CONSTRAINT "organization_join_request_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organization_join_request" ADD CONSTRAINT "organization_join_request_reviewed_by_id_user_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organization_join_request_userId_idx" ON "organization_join_request" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "organization_join_request_org_status_created_at_idx" ON "organization_join_request" USING btree ("organization_id","status","created_at");--> statement-breakpoint
CREATE INDEX "organization_join_request_reviewedById_idx" ON "organization_join_request" USING btree ("reviewed_by_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organization_join_request_user_org_pending_unique" ON "organization_join_request" USING btree ("user_id","organization_id") WHERE "organization_join_request"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "announcement_event_id_idx" ON "announcement" USING btree ("event_id");--> statement-breakpoint
CREATE INDEX "announcement_created_by_idx" ON "announcement" USING btree ("created_by");--> statement-breakpoint
CREATE INDEX "event_created_by_idx" ON "event" USING btree ("created_by");