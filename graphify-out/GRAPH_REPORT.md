# Graph Report - waddlr  (2026-11-20)

## Corpus Check
- 198 files · ~63,016 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .code-workspace 1, .ico 1)

## Summary
- 949 nodes · 3226 edges · 36 communities (27 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.88)
- Token cost: 80,234 input · 0 output

## Graph Freshness
- Built from commit: `c1cac134`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- events-manager.tsx
- auth/auth.ts
- cn
- Feed Post Components
- @supabase/supabase-js
- next
- permission.ts
- Product & Design Docs
- lucide-react
- schema/auth.ts
- shadcn components.json
- Runtime Dependencies
- organizations.ts
- Dev Dependencies
- TypeScript Config
- org.ts
- org.ts
- manage.ts
- Supabase Keepalive Workflow
- types/organization.ts
- sonner.tsx
- seed-demo.mjs
- Lanes
- npm Scripts
- profile-onboarding.ts
- types/profile.ts
- Supabase SSR Clients
- Drizzle Config
- Visual & Coding Conventions
- react
- permission.client.ts
- Graphify Rules
- PostCSS Config
- Auth Client

## God Nodes (most connected - your core abstractions)
1. `cn()` - 143 edges
2. `Button()` - 70 edges
3. `next` - 70 edges
4. `lucide-react` - 56 edges
5. `react` - 47 edges
6. `AnnouncementsManager()` - 39 edges
7. `Avatar()` - 26 edges
8. `AvatarFallback()` - 26 edges
9. `EventsManager()` - 25 edges
10. `Input()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `Lane G: QA + hardening (Nov 27–28)` --references--> `assertCan()`  [INFERRED]
  docs/BUILD_PLAN.md → lib/permission.ts
- `Lane B: Feed engagement (likes + comments + report)` --references--> `FeedPostModal()`  [INFERRED]
  docs/BUILD_PLAN.md → components/modals/FeedPostModal.tsx
- `Lane B: Feed engagement (likes + comments + report)` --references--> `addComment()`  [INFERRED]
  docs/BUILD_PLAN.md → components/modals/FeedPostModal.tsx
- `Brand Design Tokens (primary, sunbeam, sky, violet, charcoal, mist)` --semantically_similar_to--> `Shared Design Tokens (app/globals.css)`  [INFERRED] [semantically similar]
  .github/copilot-instructions.md → README.md
- `Waddlr Penguin App Icon` --conceptually_related_to--> `Brand Design Tokens (primary, sunbeam, sky, violet, charcoal, mist)`  [INFERRED]
  public/icons/waddlr-icon.svg → .github/copilot-instructions.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Server-side Auth and Permission Enforcement Flow** — readme_better_auth, readme_server_actions, readme_permission_system, readme_multi_tenancy, readme_drizzle_orm [EXTRACTED 1.00]
- **Brand Identity System** — _github_copilot_instructions_pico_the_penguin, _github_copilot_instructions_design_tokens, _github_copilot_instructions_apple_quiet_visual_direction, public_icons_waddlr_icon_penguin_logo [INFERRED 0.75]
- **Product Scope Boundaries (no chat, share undecided, backend-enforced roles)** — _github_copilot_instructions_no_member_chat, _github_copilot_instructions_share_open_decision, _github_copilot_instructions_rls_enforcement, readme_no_dm_chat, readme_share_open_question [INFERRED 0.85]

## Communities (36 total, 9 thin omitted)

### Community 0 - "events-manager.tsx"
Cohesion: 0.07
Nodes (52): EventPageRoute(), RsvpControl(), Status, DashboardNav(), DISCOVER_FILTERS, Profile, RANGE_ITEMS, SORT_ITEMS (+44 more)

### Community 1 - "auth/auth.ts"
Cohesion: 0.17
Nodes (9): GET, POST, GET, POST, auth, config, better-auth@^1.6.29, config (+1 more)

### Community 2 - "cn"
Cohesion: 0.06
Nodes (79): inter, RootLayout(), AuthenticatedOrgLayout(), instant, OrgLayout(), AppSidebar(), NavMain(), NavProjects() (+71 more)

### Community 3 - "Feed Post Components"
Cohesion: 0.06
Nodes (65): EventCard(), EventCardData, CommentComposer(), CommentComposerProps, FeedCommentsSidebar(), FeedCommentsSidebarProps, FeedPostActions(), FeedPostActionsProps (+57 more)

### Community 4 - "@supabase/supabase-js"
Cohesion: 0.22
Nodes (5): ALLOWED_TYPES, supabaseAdmin, supabaseStorage, @supabase/supabase-js@^2.112.3, @supabase/supabase-js

### Community 5 - "next"
Cohesion: 0.13
Nodes (42): DashboardLayout(), instant, DashboardPage(), DiscoverPage(), one(), OrgTile(), Params, Section() (+34 more)

### Community 6 - "permission.ts"
Cohesion: 0.22
Nodes (7): Lane G: QA + hardening (Nov 27–28), assertCan(), OrgAction, OrgRole, OrgRoleOrNone, PermissionError, PERMISSIONS

### Community 7 - "Product & Design Docs"
Cohesion: 0.08
Nodes (25): Brand Design Tokens (primary, sunbeam, sky, violet, charcoal, mist), CSS Helper Classes (surface-card, bg-gradient-brand, badge-sunbeam, etc.), Pico the Penguin (mascot), Superadmin / Officer / Member Roles, TanStack Router (file-based routes), The Feed (cross-org discovery), Waddlr Platform (Copilot context), Next.js Agent Rules (breaking-changes warning) (+17 more)

### Community 8 - "lucide-react"
Cohesion: 0.06
Nodes (48): completeOnboarding(), instant, OnboardingPage(), SignupPage(), AuthenticatedRedirect(), Page(), OnboardingForm(), AuthButtons() (+40 more)

### Community 9 - "schema/auth.ts"
Cohesion: 0.10
Nodes (21): announcement, account, accountRelations, session, sessionRelations, user, userRelations, userRoleEnum (+13 more)

### Community 10 - "shadcn components.json"
Cohesion: 0.08
Nodes (23): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+15 more)

### Community 11 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @base-ui/react@^1.7.0, class-variance-authority@^0.7.1, clsx@^2.1.1, cn@^0.5.2, date-fns@^4.4.0, drizzle-orm@^0.45.2, @hookform/resolvers@^5.9.0 (+21 more)

### Community 12 - "organizations.ts"
Cohesion: 0.20
Nodes (19): db, globalForDb, organizationMember, organization, organizationRelations, OrganizationRole, profile, profileRelations (+11 more)

### Community 13 - "Dev Dependencies"
Cohesion: 0.10
Nodes (26): eslintConfig, devDependencies, eslint@^9, eslint-config-next@^16.3.1, prettier@^3.9.6, prettier-plugin-tailwindcss@^0.8.1, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3 (+18 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 15 - "org.ts"
Cohesion: 0.19
Nodes (28): announcementFields, AnnouncementInput, assertEventInOrg(), assertOwnEventImage(), createAnnouncement(), createEvent(), deleteAnnouncement(), deleteEvent() (+20 more)

### Community 16 - "org.ts"
Cohesion: 0.15
Nodes (21): createOrganization(), invalidateMembers(), loadManagedMember(), orgFields, removeMember(), updateMemberRole(), updateOrganization(), organizationMembersTag() (+13 more)

### Community 17 - "manage.ts"
Cohesion: 0.06
Nodes (78): NewOrgPage(), AboutPage(), describe(), Fact, FactRow(), JOIN_POLICY, leadershipSummary(), VISIBILITY (+70 more)

### Community 18 - "Supabase Keepalive Workflow"
Cohesion: 0.17
Nodes (11): jobs, ping, name, on, schedule, workflow_dispatch, runs-on, steps (+3 more)

### Community 19 - "types/organization.ts"
Cohesion: 0.12
Nodes (13): AppSidebarProps, organizationMemberRelations, organizationJoinPolicyEnum, organizationRoleEnum, organizationVisibilityEnum, NewOrganizationMember, OrganizationMember, NewOrganization (+5 more)

### Community 21 - "seed-demo.mjs"
Cohesion: 0.16
Nodes (14): postgres@^3.4.9, postgres, announcements, at(), events, existingOrgMembers, header(), joinRequests (+6 more)

### Community 22 - "Lanes"
Cohesion: 0.15
Nodes (12): Goal, Ground rules (every agent), Lane A: RSVP + event pages (waddlr-8f, in progress), Lane C: Theme presets, Lane D: QR attendance, Lane E: Certificates, Lane F: Small MVP gaps, Lanes (+4 more)

### Community 23 - "npm Scripts"
Cohesion: 0.25
Nodes (8): scripts, build, db:seed, dev, format, lint, start, typecheck

### Community 24 - "profile-onboarding.ts"
Cohesion: 0.47
Nodes (5): CompleteOnboardingInput, saveProfile(), updateProfile(), profileTag(), getCachedProfile()

### Community 28 - "Drizzle Config"
Cohesion: 0.40
Nodes (4): dotenv@^17.4.2, drizzle-kit@^0.31.10, dotenv, drizzle-kit

### Community 33 - "react"
Cohesion: 0.09
Nodes (43): uploadAvatar(), SignupPage(), LoginForm(), SignupForm(), JOIN_POLICY, OrgForm(), OrgValues, VISIBILITY (+35 more)

### Community 36 - "permission.client.ts"
Cohesion: 0.22
Nodes (4): OrgAction, OrgRole, OrgRoleOrNone, PERMISSIONS

## Ambiguous Edges - Review These
- `TanStack Router (file-based routes)` → `Next.js 16 App Router + React 19`  [AMBIGUOUS]
  .github/copilot-instructions.md · relation: conceptually_related_to
- `Drizzle ORM Data Layer` → `Supabase Service Layer / Repository Pattern`  [AMBIGUOUS]
  .github/copilot-instructions.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `{ useSession, signIn, signOut }`, `Coding Conventions (PascalCase, lucide-react, shadcn/ui first, Inter font)`, `graphify-out Knowledge Graph`, `Graphify Usage Rules`, `CSS Helper Classes (surface-card, bg-gradient-brand, badge-sunbeam, etc.)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 233 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `lucide-react` to `events-manager.tsx`, `react`, `cn`, `Feed Post Components`, `@supabase/supabase-js`, `next`, `auth/auth.ts`, `Runtime Dependencies`, `organizations.ts`, `Dev Dependencies`, `org.ts`, `org.ts`, `manage.ts`, `profile-onboarding.ts`, `Supabase SSR Clients`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **What connects `{ useSession, signIn, signOut }`, `Coding Conventions (PascalCase, lucide-react, shadcn/ui first, Inter font)`, `graphify-out Knowledge Graph` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `events-manager.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06553128470936691 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `events-manager.tsx`, `react`, `Feed Post Components`, `next`, `lucide-react`, `manage.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.0598019801980198 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `TanStack Router (file-based routes)` and `Next.js 16 App Router + React 19`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Drizzle ORM Data Layer` and `Supabase Service Layer / Repository Pattern`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._