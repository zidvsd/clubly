# Graph Report - waddlr  (2026-11-20)

## Corpus Check
- 186 files · ~50,904 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .code-workspace 1, .ico 1)

## Summary
- 895 nodes · 3020 edges · 44 communities (34 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 15 edges (avg confidence: 0.87)
- Token cost: 80,234 input · 0 output

## Graph Freshness
- Built from commit: `6cf148f5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- events-manager.tsx
- getServerSession
- nav-user.tsx
- Feed Post Components
- @supabase/supabase-js
- next
- permission.ts
- Product & Design Docs
- lucide-react
- schema/auth.ts
- shadcn components.json
- Runtime Dependencies
- manage.ts
- Dev Dependencies
- TypeScript Config
- org.ts
- organizations.ts
- [slug]/members/page.tsx
- Supabase Keepalive Workflow
- cn
- Root Layout & Theme
- pg@^8.23.0
- sidebar.tsx
- npm Scripts
- [slug]/page.tsx
- ESLint Config
- Slug Validation
- Supabase SSR Clients
- Drizzle Config
- manage/layout.tsx
- alert-dialog.tsx
- Visual & Coding Conventions
- profile-editor.tsx
- events.ts
- input-group.tsx
- permission.client.ts
- Skeleton
- @base-ui/react
- shadcn@^4.18.0
- Graphify Rules
- PostCSS Config
- Auth Client

## God Nodes (most connected - your core abstractions)
1. `cn()` - 141 edges
2. `Button()` - 72 edges
3. `next` - 68 edges
4. `lucide-react` - 53 edges
5. `react` - 44 edges
6. `AnnouncementsManager()` - 33 edges
7. `EventsManager()` - 25 edges
8. `Input()` - 24 edges
9. `MembersTable()` - 23 edges
10. `drizzle-orm` - 23 edges

## Surprising Connections (you probably didn't know these)
- `Brand Design Tokens (primary, sunbeam, sky, violet, charcoal, mist)` --semantically_similar_to--> `Shared Design Tokens (app/globals.css)`  [INFERRED] [semantically similar]
  .github/copilot-instructions.md → README.md
- `Waddlr Penguin App Icon` --conceptually_related_to--> `Brand Design Tokens (primary, sunbeam, sky, violet, charcoal, mist)`  [INFERRED]
  public/icons/waddlr-icon.svg → .github/copilot-instructions.md
- `Waddlr Penguin App Icon` --conceptually_related_to--> `Pico the Penguin (mascot)`  [INFERRED]
  public/icons/waddlr-icon.svg → .github/copilot-instructions.md
- `Superadmin / Officer / Member Roles` --semantically_similar_to--> `Org Roles (organization_admin, officer, member)`  [INFERRED] [semantically similar]
  .github/copilot-instructions.md → README.md
- `The Feed (cross-org discovery)` --semantically_similar_to--> `Cross-org Feed (discovery surface)`  [INFERRED] [semantically similar]
  .github/copilot-instructions.md → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Server-side Auth and Permission Enforcement Flow** — readme_better_auth, readme_server_actions, readme_permission_system, readme_multi_tenancy, readme_drizzle_orm [EXTRACTED 1.00]
- **Brand Identity System** — _github_copilot_instructions_pico_the_penguin, _github_copilot_instructions_design_tokens, _github_copilot_instructions_apple_quiet_visual_direction, public_icons_waddlr_icon_penguin_logo [INFERRED 0.75]
- **Product Scope Boundaries (no chat, share undecided, backend-enforced roles)** — _github_copilot_instructions_no_member_chat, _github_copilot_instructions_share_open_decision, _github_copilot_instructions_rls_enforcement, readme_no_dm_chat, readme_share_open_question [INFERRED 0.85]

## Communities (44 total, 10 thin omitted)

### Community 0 - "events-manager.tsx"
Cohesion: 0.08
Nodes (43): AuthenticatedDashboard(), DashboardLayout(), DashboardSkeleton(), ManageEventsPage(), ManageMembersPage(), FeedPostHeader(), FeedPostHeaderProps, DashboardNav() (+35 more)

### Community 1 - "getServerSession"
Cohesion: 0.15
Nodes (20): completeOnboarding(), ALLOWED_TYPES, uploadAvatar(), OnboardingForm(), OnboardingView(), AvatarPicker(), handleFileSelect(), Field() (+12 more)

### Community 2 - "nav-user.tsx"
Cohesion: 0.15
Nodes (29): NavMain(), NavProjects(), NavUser(), OrgSwitcher(), Avatar(), AvatarFallback(), AvatarImage(), AvatarPlaceholder() (+21 more)

### Community 3 - "Feed Post Components"
Cohesion: 0.07
Nodes (44): EventCardData, CommentComposer(), CommentComposerProps, FeedCommentsSidebar(), FeedCommentsSidebarProps, FeedPostActions(), FeedPostActionsProps, AnnouncementDetailsCard() (+36 more)

### Community 4 - "@supabase/supabase-js"
Cohesion: 0.33
Nodes (3): supabaseStorage, @supabase/supabase-js@^2.112.3, @supabase/supabase-js

### Community 5 - "next"
Cohesion: 0.13
Nodes (40): DashboardLayout(), instant, DashboardPage(), DiscoverPage(), one(), OrgTile(), Params, Section() (+32 more)

### Community 6 - "permission.ts"
Cohesion: 0.25
Nodes (6): assertCan(), OrgAction, OrgRole, OrgRoleOrNone, PermissionError, PERMISSIONS

### Community 7 - "Product & Design Docs"
Cohesion: 0.05
Nodes (34): Brand Design Tokens (primary, sunbeam, sky, violet, charcoal, mist), CSS Helper Classes (surface-card, bg-gradient-brand, badge-sunbeam, etc.), Pico the Penguin (mascot), Superadmin / Officer / Member Roles, TanStack Router (file-based routes), The Feed (cross-org discovery), Waddlr Platform (Copilot context), Next.js Agent Rules (breaking-changes warning) (+26 more)

### Community 8 - "lucide-react"
Cohesion: 0.08
Nodes (31): SignupPage(), SignupPage(), AuthenticatedRedirect(), Page(), AuthButtons(), Nav(), FloatingCard(), LogoMark() (+23 more)

### Community 9 - "schema/auth.ts"
Cohesion: 0.07
Nodes (34): AppSidebarProps, announcement, account, accountRelations, session, sessionRelations, user, userRelations (+26 more)

### Community 10 - "shadcn components.json"
Cohesion: 0.08
Nodes (23): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+15 more)

### Community 11 - "Runtime Dependencies"
Cohesion: 0.08
Nodes (26): dependencies, @base-ui/react@^1.7.0, clsx@^2.1.1, cn@^0.5.2, date-fns@^4.4.0, drizzle-orm@^0.45.2, @hookform/resolvers@^5.9.0, lucide-react@^1.31.0 (+18 more)

### Community 12 - "manage.ts"
Cohesion: 0.17
Nodes (17): CompleteOnboardingInput, saveProfile(), updateProfile(), getCurrentUser(), db, globalForDb, OrganizationRole, profile (+9 more)

### Community 13 - "Dev Dependencies"
Cohesion: 0.13
Nodes (21): devDependencies, prettier@^3.9.6, prettier-plugin-tailwindcss@^0.8.1, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^20, @types/react@^19.2.18, @types/react-dom@^19.2.4 (+13 more)

### Community 14 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 15 - "org.ts"
Cohesion: 0.19
Nodes (29): announcementFields, AnnouncementInput, createAnnouncement(), createEvent(), deleteAnnouncement(), deleteEvent(), eventFields, EventInput (+21 more)

### Community 16 - "organizations.ts"
Cohesion: 0.19
Nodes (14): getCachedRecentAnnouncementsForUser(), cacheTags, organizationAnnouncementsTag(), organizationMembersTag(), organizationSlugTag(), organizationTag(), userAnnouncementsTag(), userOrganizationsTag() (+6 more)

### Community 17 - "[slug]/members/page.tsx"
Cohesion: 0.09
Nodes (60): NewOrgPage(), AboutPage(), describe(), Fact, FactRow(), JOIN_POLICY, leadershipSummary(), VISIBILITY (+52 more)

### Community 18 - "Supabase Keepalive Workflow"
Cohesion: 0.17
Nodes (11): jobs, ping, name, on, schedule, workflow_dispatch, runs-on, steps (+3 more)

### Community 19 - "cn"
Cohesion: 0.12
Nodes (23): AvatarBadge(), AvatarGroup(), AvatarGroupCount(), BreadcrumbEllipsis(), BreadcrumbLink(), CardFooter(), DropdownMenuCheckboxItem(), DropdownMenuRadioItem() (+15 more)

### Community 20 - "Root Layout & Theme"
Cohesion: 0.17
Nodes (11): inter, RootLayout(), isTypingTarget(), ThemeHotkey(), onKeyDown(), ThemeProvider(), TooltipProvider(), next-themes@^0.4.6 (+3 more)

### Community 22 - "sidebar.tsx"
Cohesion: 0.13
Nodes (20): AppSidebar(), SidebarContent(), SidebarContext, SidebarContextProps, SidebarFooter(), SidebarGroupAction(), SidebarGroupContent(), SidebarHeader() (+12 more)

### Community 23 - "npm Scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, format, lint, start, typecheck

### Community 24 - "[slug]/page.tsx"
Cohesion: 0.15
Nodes (18): OrgLayout(), Org, OrgFeedLoader(), OrgPage(), OrgPageProps, CardSkeleton(), OrgFeedSkeleton(), OrgTabs() (+10 more)

### Community 25 - "ESLint Config"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@^16.3.1, eslint, eslint-config-next

### Community 26 - "Slug Validation"
Cohesion: 0.47
Nodes (5): RESERVED_SLUGS, SlugValidationResult, toSlug(), toValidatedSlug(), validateSlug()

### Community 28 - "Drizzle Config"
Cohesion: 0.40
Nodes (4): dotenv@^17.4.2, drizzle-kit@^0.31.10, dotenv, drizzle-kit

### Community 29 - "manage/layout.tsx"
Cohesion: 0.26
Nodes (13): AuthenticatedOrgLayout(), instant, OrgLayout(), Breadcrumb(), BreadcrumbItem(), BreadcrumbList(), BreadcrumbPage(), BreadcrumbSeparator() (+5 more)

### Community 30 - "alert-dialog.tsx"
Cohesion: 0.32
Nodes (12): ConfirmButton(), AlertDialog(), AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader() (+4 more)

### Community 33 - "profile-editor.tsx"
Cohesion: 0.32
Nodes (12): Profile, ProfileEditor(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay() (+4 more)

### Community 34 - "events.ts"
Cohesion: 0.24
Nodes (8): getRecentAnnouncementsForUser(), organizationEventsTag(), userUpcomingEventsTag(), getCachedUpcomingEventsForUser(), getUpcomingEventsForUser(), UserEvent, getNotifications(), Notification

### Community 35 - "input-group.tsx"
Cohesion: 0.28
Nodes (8): InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupText(), InputGroupTextarea(), class-variance-authority@^0.7.1, class-variance-authority

### Community 36 - "permission.client.ts"
Cohesion: 0.22
Nodes (4): OrgAction, OrgRole, OrgRoleOrNone, PERMISSIONS

### Community 37 - "Skeleton"
Cohesion: 0.60
Nodes (4): PeopleSkeleton(), RowSkeleton(), SidebarMenuSkeleton(), Skeleton()

## Ambiguous Edges - Review These
- `TanStack Router (file-based routes)` → `Next.js 16 App Router + React 19`  [AMBIGUOUS]
  .github/copilot-instructions.md · relation: conceptually_related_to
- `Drizzle ORM Data Layer` → `Supabase Service Layer / Repository Pattern`  [AMBIGUOUS]
  .github/copilot-instructions.md · relation: conceptually_related_to

## Knowledge Gaps
- **9 isolated node(s):** `{ useSession, signIn, signOut }`, `Coding Conventions (PascalCase, lucide-react, shadcn/ui first, Inter font)`, `graphify-out Knowledge Graph`, `Graphify Usage Rules`, `CSS Helper Classes (surface-card, bg-gradient-brand, badge-sunbeam, etc.)` (+4 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 212 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `events-manager.tsx`, `getServerSession`, `nav-user.tsx`, `Feed Post Components`, `@supabase/supabase-js`, `events.ts`, `Product & Design Docs`, `lucide-react`, `Runtime Dependencies`, `manage.ts`, `Dev Dependencies`, `org.ts`, `organizations.ts`, `[slug]/members/page.tsx`, `Root Layout & Theme`, `[slug]/page.tsx`, `Supabase SSR Clients`, `manage/layout.tsx`?**
  _High betweenness centrality (0.167) - this node is a cross-community bridge._
- **What connects `{ useSession, signIn, signOut }`, `Coding Conventions (PascalCase, lucide-react, shadcn/ui first, Inter font)`, `graphify-out Knowledge Graph` to the rest of the system?**
  _9 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `events-manager.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08395989974937343 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `events-manager.tsx`, `profile-editor.tsx`, `nav-user.tsx`, `Feed Post Components`, `input-group.tsx`, `next`, `Skeleton`, `lucide-react`, `[slug]/members/page.tsx`, `Root Layout & Theme`, `sidebar.tsx`, `manage/layout.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `getServerSession` be split into smaller, more focused modules?**
  _Cohesion score 0.14814814814814814 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `TanStack Router (file-based routes)` and `Next.js 16 App Router + React 19`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Drizzle ORM Data Layer` and `Supabase Service Layer / Repository Pattern`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._