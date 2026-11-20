# Waddlr — Copilot Instructions

This file gives GitHub Copilot repo-wide context. Keep it up to date as decisions change — stale instructions are worse than none.

## What this is

Waddlr (previously prototyped as "Clubly"/"CampusOS") is a multi-tenant student
organization management and community platform for Philippine college and senior
high school orgs. It replaces the Facebook + Messenger + Google Forms + Excel
stack most orgs currently duct-tape together.

Two core users:

- **Students** — discover orgs, keep track of events/announcements, browse a
  cross-org "Feed" instead of being buried in group chats.
- **Officers** — run one org dashboard instead of five disconnected tools.

Mascot: **Pico the Penguin** 🐧 — friendly, student-first, community-driven.
"Waddlr" leans into the penguin/waddle theme; keep copy warm and casual, never
corporate.

## Tech stack

- **Frontend:** TanStack Router (file-based routes via `createFileRoute`),
  React, TypeScript, Tailwind CSS v4, shadcn/ui, `lucide-react` icons.
  > Note: earlier planning docs referenced Next.js Server Components/Actions.
  > If the app has since fully committed to TanStack Router, treat this file
  > as the source of truth and remove this note. If both exist, say so here
  > explicitly so Copilot doesn't mix routing paradigms in generated code.
- **Backend/data:** Supabase (Postgres + Auth + Storage), accessed through a
  service-layer / repository-pattern — avoid scattering raw Supabase calls
  directly inside components.
- **Styling:** tokens defined in `globals.css` (see below). Don't hardcode
  hex colors in components — reach for the token or the helper class.
- **Deployment:** Vercel.
- **Font:** Inter, everywhere. No separate display serif is in use right now.

## Roles & multi-tenancy — read before touching auth/org code

- **Superadmin** — platform-level, not tied to a single org. Approves/verifies
  orgs, manages platform-wide settings.
- **Admin/Officer** — scoped per-organization via an `org_members`-style join
  table (`user_id`, `org_id`, `role`). An account can be Admin of one org and
  plain Member of another simultaneously. Officers **also** retain full
  Member-level access — never gate the Feed or member views behind
  "officer-only" logic that excludes officers browsing as members.
- **Member** — default role once someone joins an org. Can browse their org's
  content, RSVP to events, browse the cross-org **Feed**, like/comment/share,
  and maintain a basic profile.

**Enforce roles in server actions, not just in UI conditionals.** The app
queries Postgres through Drizzle over a direct connection, which bypasses
Supabase RLS, so the security boundary is the server: every mutation in
`app/actions/` calls `requireOrgPermission()` (`lib/permission.ts`) and looks
up a row's real `organization_id` from the DB instead of trusting a
client-supplied one. Keep `DATABASE_URL` server-only. Frontend role checks are
a UX nicety, not a security boundary.

**Explicit non-goal: no member-to-member chat.** Don't suggest or scaffold
DMs/messaging between members, even when adjacent code (comments, the Feed)
makes it look like a natural next step. This is a deliberate scope cut, not
a gap to fill.

## The Feed

The cross-org discovery surface — a for-you-page of public posts from other
orgs, available to both Members and Officers. Engagement is shallow by design:
like, comment, share. No algorithmic rabbit hole, no chat layer. This is the
product's main differentiator from "Excel with a UI" — don't quietly scope it
down to a plain "browse organizations" directory.

**Open decision — don't assume an implementation:** what "share" does
(external link vs. repost to own activity vs. both) isn't finalized. If
generating share-related code, flag the ambiguity rather than picking one
silently.

## Design tokens (`globals.css`)

Every color comes from the penguin logo. Neutrals are tinted toward the
indigo hue (278), so don't mix in Tailwind's raw `gray-*`, `zinc-*` or `slate-*`.

| Token                         | Role                                                                     |
| ----------------------------- | ------------------------------------------------------------------------ |
| `primary` (indigo, the tile)  | primary actions, links, selected/current state, focus. Not decoration.   |
| `sunbeam` (amber, the beak)   | the one warm accent: events, admin role, "new". Fills only.              |
| `sunbeam-ink`                 | amber for text/icons; plain `sunbeam` fails contrast on light surfaces  |
| `accent`                      | hover/selected wash (a whisper of indigo)                                |
| `success` / `warning` / `info` / `destructive` | status vocabulary, each with a `-foreground` pair       |

Category colors are fixed: **announcements use `primary`, events use
`sunbeam`**. Roles: admin uses `sunbeam-ink`, officer uses `primary`, member
uses `muted-foreground`.

Don'ts: no gradient text, gradient buttons or gradient borders; no blurred
glow blobs; no uppercase tracked-out labels above headings. Emphasis comes
from size, weight, or a solid `text-primary`.

Helper classes already defined — use these instead of re-deriving them:

- `.section-padding` / `.section-padding-sm` — marketing-page vertical rhythm only
- `.surface-card` — raised card (offset shadow, no border)
- `.surface-glass` — sticky header that content scrolls under; nowhere else
- `.text-data` — tabular numerals for counts, dates, codes

The `shadow-*` scale is redefined as ink-tinted offset shadows, and
`ease-out-quart` / `ease-out-expo` are available as easing utilities.

Exception: per-organization **theme previews** (the org's own custom colors)
intentionally use literal hex values, since they represent a user's choice,
not app chrome. Don't "fix" those into brand tokens.

## Coding conventions

- PascalCase function components. Colocate small, tightly-coupled
  subcomponents in the same file (as in the landing page sections); split
  into `components/` once something is reused across routes.
- Prefer Tailwind utilities built on the tokens above over inline styles or
  arbitrary hex values.
- Icons: `lucide-react` only, sized `h-4 w-4` / `h-5 w-5` consistent with
  existing usage.
- Reach for a shadcn/ui primitive before hand-rolling a component that
  already exists in the library.
- Favor restraint over motion — no floating/bouncing animations, no
  gratuitous fades. The visual direction is Apple-quiet with a Wix-style
  single pop of color, not a motion-heavy landing page.

## Things not to do

- Don't reintroduce Facebook/Messenger/Google Forms/Excel-style patterns as
  "integrations" without discussion — replacing them is the whole point.
- Don't add member-to-member chat or direct messaging.
- Don't put role/permission checks only on the frontend — every server action checks `requireOrgPermission()`.
- Don't invent a "share" implementation without flagging the open decision above.
