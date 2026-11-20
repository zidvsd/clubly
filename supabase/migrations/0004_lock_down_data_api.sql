-- All table access goes through Drizzle (postgres role) or the service-role
-- client, both of which bypass RLS. The Data API (anon / authenticated, reachable
-- with the public publishable key) must not see any of these tables — in
-- particular account (password hashes, OAuth tokens) and session (session tokens).
--
-- RLS on with no policies = deny-all for anon/authenticated. Grants are revoked
-- as well so the tables are not reachable through PostgREST at all.
-- If a table is ever exposed to the client SDK, grant it explicitly and add
-- policies scoped to the access model.

ALTER TABLE "public"."user" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."session" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."account" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."verification" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."profile" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."organization" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."organization_member" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."organization_join_request" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."announcement" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."event" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON ALL TABLES IN SCHEMA "public" FROM anon, authenticated;--> statement-breakpoint
REVOKE ALL ON ALL SEQUENCES IN SCHEMA "public" FROM anon, authenticated;--> statement-breakpoint
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA "public" REVOKE ALL ON TABLES FROM anon, authenticated;--> statement-breakpoint
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA "public" REVOKE ALL ON SEQUENCES FROM anon, authenticated;
