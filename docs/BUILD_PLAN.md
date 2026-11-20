# Waddlr build plan: pilot-ready by Nov 30, 2026

For Claude agents building Waddlr in parallel. Read all of this before you
touch code. The owner decided this scope on 2026-11-20. Don't re-open it;
raise conflicts with the owner instead.

## Goal

Two or three real student orgs can run on Waddlr by **Nov 30, 2026**:

- officers post events and announcements;
- members RSVP, like and comment, and check in at events with a QR code;
- attendees get a certificate;
- each org picks a theme preset.

## Ground rules (every agent)

1. **Graph first.** Run `graphify query "<question>"` before grepping or
   reading source, and `graphify update .` after changing code (see CLAUDE.md).
2. **Claim files before editing.** Other sessions are working in parallel.
   Run `ListAgents`, then message the owner of any file outside your lane.
   Keep someone else's file unedited until they confirm.
3. **Permissions live in `lib/permission.ts`.** Every mutating server action
   calls `assertCan(...)`. RLS is deny-all (migration 0004) and the app reaches
   the database only through Drizzle, so the server-side check is the only
   gate. Never rely on hiding a button.
4. **One migration per lane**, numbered in claim order. Run
   `ls supabase/migrations` and claim the next number by messaging the other
   agents before you generate it.
5. **Design system:** read the token section in
   `.github/copilot-instructions.md`.
   - Colors come from the logo: indigo `primary`, amber `sunbeam` /
     `sunbeam-ink`, and ink-tinted neutrals.
   - The font is Inter.
   - No gradients, glow blobs, uppercase kicker labels, or raw Tailwind
     palette colors.
   - Events use `sunbeam`; announcements use `primary`.
   - The owner chose this over the Notion plan's violet/sky and Fraunces
     direction. The Notion brand section is stale.
6. **shadcn first.** Use the components in `components/ui`. Buttons that
   render a `Link` need `render={<Link/>}` plus `nativeButton={false}`. Don't
   nest a `Link` and a `Button`.
7. **Ponytail.** Build the smallest working version. Every lane below lists
   what to skip; don't build it "for later".
8. **Done means verified.**
   - `npx tsc --noEmit` passes.
   - The flow works in the browser at desktop and 390px mobile width, in
     light and dark mode.
   - Empty, loading and error states exist.
   - `ESLint` is currently broken (TypeScript 7 is incompatible with
     typescript-eslint). Don't count it, and don't "fix" it by downgrading
     TypeScript.

## Where things stand (Nov 20)

| Area                                                          | State                                                                    |
| ------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Auth (Better Auth, email + Google), onboarding                | Done                                                                     |
| Orgs: create, settings, visibility, join policy, join requests | Done                                                                     |
| Roles: `organization_admin` / `officer` / `member`            | Done; no officer titles yet                                              |
| Events (draft or published), announcements, manage pages      | Done                                                                     |
| Org portal (feed, members, about), discover, dashboard        | Done                                                                     |
| Profile, notifications (derived from activity)                | Just built; needs a QA pass                                              |
| Event RSVP + event images + announcement→event link           | **In progress: session waddlr-8f**                                       |
| Feed likes / comments / share                                 | UI only (`components/feed/*`); nothing is saved                          |
| `reported` flag on posts and comments                         | Missing                                                                  |
| QR attendance                                                 | Missing; advertised on the landing page                                  |
| Certificates                                                  | Missing; advertised on the landing page                                  |
| Per-org theme presets                                         | Missing; advertised on the landing page (`landing-page/themes.tsx` has the four presets) |
| Superadmin org verification                                   | `/admin` is a stub; `user.role` enum has `superadmin`                    |
| Pico mascot                                                   | No art yet; the logo penguin is the only asset                           |

## Lanes

Each lane is one agent and owns the files listed for it. Its acceptance
check is what "done" means.

### Lane A: RSVP + event pages (waddlr-8f, in progress)

Files: `lib/db/schema/event_rsvp.ts`, `app/actions/rsvp.ts`,
`lib/queries/events.ts`, `lib/queries/manage.ts`, `components/manage/*`,
`components/modals/*`, and `app/(app)/org/[slug]/events/[id]/page.tsx`.

Acceptance: a member RSVPs from the event page, then un-RSVPs. The officer
sees the going count and the list in manage. A past event can't take new
RSVPs.

### Lane B: Feed engagement (likes + comments + report)

Files: `lib/db/schema/engagement.ts` (new), `app/actions/engagement.ts` (new),
`lib/queries/engagement.ts` (new), and the wiring in `components/feed/*` and
`components/modals/FeedPostModal.tsx`. Coordinate `FeedPostModal` with
lane A first; lane A owns `components/modals/*` until it finishes.

Build:

- Tables:
  - `post_like (post_type, post_id, user_id)`, with the primary key on all three.
  - `post_comment (id, post_type, post_id, user_id, body, created_at, reported_at, hidden_at)`.
  - `post_type` is an enum: `announcement` or `event`.
- Add `reported_at` to `announcement` and `event`. This is the plan's
  day-one moderation flag; the UI is just a "Report" menu item.
- Actions:
  - `toggleLike`, `addComment`, `deleteOwnComment` and `reportPost`.
  - Only someone who can see the post can like it or comment on it: they
    must be a member, or the org must be public. Put that check in
    `lib/permission.ts`.
  - Cap comment bodies at 1,000 characters.
- UI: optimistic like count with `useOptimistic`, a comment list, and the
  comment composer. These components already exist; connect them.
- Share: a copy-link button (`navigator.clipboard`) only. What "share" means
  is still undecided, so don't build reposting.

Skipped: notifications for likes and comments, comment threading, edit
history, and a moderation dashboard. A superadmin can query `reported_at`
directly until volume justifies a dashboard.

Acceptance:

- Like and unlike persist across reloads; comment and delete-own work.
- A non-member can't comment on a private org's post. Test this through the
  server action, not the UI.

### Lane C: Theme presets

Files: `lib/db/schema/organization.ts` (add a column), the org settings form
(`components/manage/org-form.tsx`; coordinate with lane A), the org layout
`app/(app)/org/[slug]/layout.tsx`, and an `@layer` block in
`app/globals.css`.

Build:

- An `organization.theme` enum with `default`, `minimal`, `tech`, `vivid`
  and `academic`, mapping to the presets in `landing-page/themes.tsx`.
- Each preset is a `[data-org-theme="…"]` block in `globals.css` that
  overrides only `--primary`, `--primary-foreground`, `--ring`, `--accent`
  and the org header background.
- The org layout sets `data-org-theme` on its wrapper.
- The settings page gets a radio group with a small swatch per preset.

Skipped: custom hex colors, custom fonts, layout variants. Every preset
must pass 4.5:1 contrast for `primary-foreground` on `primary`. Check with
the contrast script approach used on 2026-11-20 (OKLCH to sRGB, WCAG ratio).

Acceptance:

- Switching the preset changes the org portal's accent colors, and only the
  portal's. The dashboard and app chrome keep the default.
- All five presets work in light and dark mode.

### Lane D: QR attendance

Starts after lane A merges, because it needs the event page.

Files: `lib/db/schema/event_attendance.ts` (new),
`app/actions/attendance.ts` (new),
`app/(app)/org/[slug]/events/[id]/check-in/page.tsx` (new), and a
"Check-in" tab or section on the manage event view.

Build:

- Table: `event_attendance (event_id, user_id, checked_in_at, checked_in_by)`,
  with the primary key on `event_id` + `user_id`.
- Add `checkin_code` to `event`: a random 10-character code, rotated on
  demand.
- Officer view: a full-screen QR of
  `/org/<slug>/events/<id>/check-in?code=<code>` to show on a projector or
  phone, plus a live count and a list. Add one dependency, `qrcode`, to
  render the QR to SVG. That's the only new dependency allowed in this lane.
- Member flow:
  1. They scan the QR with their phone camera, and the URL opens.
  2. If they're not logged in, they log in.
  3. The server action checks: they're a member (or the event is public),
     the code matches, and the time is between 2 hours before the start and
     the end time (or the start time + 6 hours if there's no end).
  4. It records attendance idempotently.
  5. Show a success screen; this is a Pico moment.
- Manual fallback: an officer can mark someone present from the list.

Skipped: geofencing, in-app scanning, rotating codes on a timer. Rotating
on demand covers screenshots being shared around.

Acceptance:

- Scanning twice records once.
- A wrong code, an expired window, and a non-member each get a clear error
  that says how to fix it.

### Lane E: Certificates

Starts after lane D merges, because it needs attendance.

Files: `app/(app)/org/[slug]/events/[id]/certificate/page.tsx` (new), plus
print styles in that page.

Build:

- A print-ready HTML certificate: org logo, attendee name, event title,
  date, and a verification line with the event ID plus a short hash.
- Only someone who attended can open their own certificate, and an officer
  can open anyone's.
- A "Download PDF" button that calls `window.print()`, with an A4 landscape
  `@page` rule.

Skipped: PDF libraries, bulk generation, custom templates, a public
verification page. Add verification when an org asks for it.

Acceptance: an attendee prints a one-page landscape PDF from Chrome and
Safari, and a non-attendee gets a 404.

### Lane F: Small MVP gaps

One agent, in any order. Each is a single day or less.

1. **Officer titles:** a free-text `organization_member.title` column (for
   President, VP, PIO and so on), editable in manage → members and shown in
   member lists. Don't make it an enum.
2. **Superadmin verification:** an `organization.verified_at` column, and
   `/admin` listing orgs with Verify / Unverify for `user.role = superadmin`
   only. Show a verified badge on the org header and cards.
3. **Pico:** reuse `public/icons/waddlr-icon.svg` in the onboarding header,
   the first-run dashboard empty state, the join-success toast and the QR
   check-in success screen. Keep Pico out of tables and manage pages. Real
   poses can replace the icon once the owner provides art; don't generate
   mascot art.
4. **Landing page truth pass:** once lanes C–E land, replace the hero's
   placeholder image and made-up stats ("+248 this week", "94% check-in
   rate") with real screenshots and real copy. Until then, leave the claims
   in place (the owner's decision).

### Lane G: QA + hardening (Nov 27–28)

Run `/impeccable audit`, then `/impeccable polish`, on every route, and
`/security-review` on the diff since Nov 20. Specifically check:

- Every new action calls `assertCan`.
- A non-member can't read a private org's posts, comments, RSVPs or
  attendance, through server actions or direct URLs.
- The mobile 390px layout works on the event page, check-in and the
  certificate.

## Timeline

| Dates      | Work                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Nov 20–22  | A (RSVP) finishes. B (engagement), C (themes) and F1–F2 start in parallel.                       |
| Nov 23–25  | D (QR attendance) after A merges. B and C finish. F3 (Pico).                                     |
| Nov 25–26  | E (certificates) after D merges.                                                                 |
| Nov 27–28  | G: QA, security review, apply all migrations to the real database, seed one pilot org end to end. |
| Nov 29–30  | Buffer + F4 landing truth pass. Invite pilot orgs.                                               |

**If you fall behind, cut in this order:** F2 (verification), then E
(certificates move to the first week of December), then F1 (titles). Never
cut B or D. Those are the pilot.

## Open decisions (ask the owner; don't invent an answer)

- What "share" means beyond copying a link.
- Whether RLS policies should be written now (the plan asks for
  database-level enforcement) or stay deny-all with server-side checks
  (today's approach).
- The product name is Waddlr everywhere in the UI, but `package.json` still
  says "clubly". Rename it?
