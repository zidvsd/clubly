import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import Link from "next/link"
import { format } from "date-fns"
import { ArrowRight, Compass, Users } from "lucide-react"
import { getServerSession } from "@/lib/auth/get-session"
import { getUserOrganizations } from "@/lib/queries"
import {
  discoverAnnouncements,
  discoverEvents,
  discoverOrganizations,
} from "@/lib/queries/discover"
import type { OrganizationCard } from "@/lib/types/organization"
import { initials } from "@/lib/utils"
import { EventCard } from "@/components/cards/EventCard"
import { AnnouncementCard } from "@/components/cards/AnnouncementCard"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

type Params = Record<string, string | string[] | undefined>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ""

async function DiscoverPageContent({
  searchParams,
}: {
  searchParams: Promise<Params>
}) {
  const sp = await searchParams
  const q = one(sp.q).trim().slice(0, 100)
  const tab = (["orgs", "events", "announcements"] as const).find((t) => t === one(sp.tab)) ?? "all"
  const sort = one(sp.sort) === "members" ? "members" : "newest"
  const range = (["week", "month"] as const).find((r) => r === one(sp.range)) ?? "all"
  const full = tab !== "all"

  const session = await getServerSession()
  const [orgs, events, announcements, mine] = await Promise.all([
    tab === "all" || tab === "orgs" ? discoverOrganizations(q, sort, full ? 60 : 6) : [],
    tab === "all" || tab === "events" ? discoverEvents(q, range, full ? 60 : 6) : [],
    tab === "all" || tab === "announcements" ? discoverAnnouncements(q, full ? 40 : 4) : [],
    session ? getUserOrganizations(session.user.id) : [],
  ])
  const joined = new Set(mine.map((m) => m.organization.id))
  const nothing = orgs.length + events.length + announcements.length === 0

  // Keep q (and other filters) when jumping from a section to its tab.
  const tabHref = (t: string) => {
    const p = new URLSearchParams()
    if (q) p.set("q", q)
    p.set("tab", t)
    return `/discover?${p}`
  }

  return (
    <div className="container mx-auto flex flex-col gap-12 px-4 py-8 md:px-6">
      <header>
        <h1 className="text-2xl font-medium text-balance">
          {q ? <>Results for &ldquo;{q}&rdquo;</> : "Find your people"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {q
            ? "Searching public organizations, their events, and announcements."
            : "Public orgs on campus, what they're planning, and what they're saying."}
        </p>
      </header>

      {nothing ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Compass />
            </EmptyMedia>
            <EmptyTitle>{q ? "No matches" : "Nothing to discover yet"}</EmptyTitle>
            <EmptyDescription>
              {q
                ? "Try a shorter search, or check a different tab."
                : "When orgs go public, they'll show up here. Why not start one?"}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={q ? "/discover" : "/org/new"} />}
            >
              {q ? "Clear search" : "Start an organization"}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          {orgs.length > 0 && (
            <Section title="Organizations" more={full ? undefined : tabHref("orgs")}>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {orgs.map((org) => (
                  <OrgTile key={org.id} org={org} joined={joined.has(org.id)} />
                ))}
              </div>
            </Section>
          )}

          {events.length > 0 && (
            <Section
              title={range === "week" ? "Happening this week" : "Upcoming events"}
              more={full ? undefined : tabHref("events")}
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </Section>
          )}

          {announcements.length > 0 && (
            <Section title="Latest announcements" more={full ? undefined : tabHref("announcements")}>
              <div className="flex flex-col gap-8">
                {announcements.map((a, i) => (
                  <AnnouncementCard
                    key={a.id}
                    announcement={a}
                    isSameDate={
                      i > 0 &&
                      format(announcements[i - 1].createdAt, "yyyy-MM-dd") ===
                        format(a.createdAt, "yyyy-MM-dd")
                    }
                  />
                ))}
              </div>
            </Section>
          )}
        </>
      )}
    </div>
  )
}

function Section({
  title,
  more,
  children,
}: {
  title: string
  more?: string
  children: React.ReactNode
}) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
        {more && (
          <Link
            href={more}
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            See all
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

function OrgTile({ org, joined }: { org: OrganizationCard; joined: boolean }) {
  return (
    <Link
      href={`/org/${org.slug}`}
      className="group outline-none focus-visible:ring-3 focus-visible:ring-ring/50 flex gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
    >
      {/* Avatar falls back to initials when the logo fails to load. */}
      <Avatar className="size-12 rounded-xl after:rounded-xl">
        {org.logoUrl && <AvatarImage src={org.logoUrl} alt="" className="rounded-xl" />}
        <AvatarFallback className="rounded-xl bg-primary/10 text-sm font-semibold text-primary">
          {initials(org.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium group-hover:underline group-hover:underline-offset-4">
            {org.name}
          </p>
          {joined && <Badge variant="secondary">Joined</Badge>}
        </div>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
          {org.description || "No description yet."}
        </p>
        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="size-3.5" />
          <span className="text-data">{org.memberCount}</span>
          {org.memberCount === 1 ? "member" : "members"}
        </p>
      </div>
    </Link>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function DiscoverPage(props: React.ComponentProps<typeof DiscoverPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DiscoverPageContent {...props} />
    </Suspense>
  )
}
