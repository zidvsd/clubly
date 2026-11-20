import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import Link from "next/link"
import { redirect } from "next/navigation"
import { format, formatDistanceToNow, isToday, isTomorrow } from "date-fns"
import {
  Bell,
  CalendarClock,
  CircleCheck,
  CircleX,
  Megaphone,
  UserPlus,
  type LucideIcon,
} from "lucide-react"
import { getServerSession } from "@/lib/auth/get-session"
import { getNotifications, type Notification } from "@/lib/queries/notifications"
import { cn } from "@/lib/utils"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

async function NotificationsPageContent() {
  const session = await getServerSession()
  if (!session) redirect("/login")
  const items = await getNotifications(session.user.id)

  const attention = items.filter((n) => n.kind === "pending_requests")
  const upcoming = items
    .filter((n) => n.kind === "event_soon")
    .sort((a, b) => a.at.getTime() - b.at.getTime())
  const recent = items
    .filter((n) => n.kind === "announcement" || n.kind === "request_reviewed")
    .sort((a, b) => b.at.getTime() - a.at.getTime())

  return (
    <div className="container mx-auto flex max-w-2xl flex-col gap-10 px-4 py-8 md:px-6">
      <header>
        <h1 className="text-2xl font-medium">Notifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          What changed across your orgs in the last 30 days.
        </p>
      </header>

      {items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Bell />
            </EmptyMedia>
            <EmptyTitle>All quiet</EmptyTitle>
            <EmptyDescription>
              Announcements, upcoming events, and join request updates from your
              orgs will land here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <Group title="Needs your attention" items={attention} />
          <Group title="Coming up this week" items={upcoming} />
          <Group title="Recent" items={recent} />
        </>
      )}
    </div>
  )
}

function Group({ title, items }: { title: string; items: Notification[] }) {
  if (items.length === 0) return null
  return (
    <section>
      <h2 className="mb-2 text-sm font-medium text-muted-foreground">{title}</h2>
      <ul className="flex flex-col divide-y divide-border">
        {items.map((n, i) => (
          <li key={`${n.kind}-${n.slug}-${i}`}>
            <Row n={n} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Row({ n }: { n: Notification }) {
  const { icon: Icon, tone, href, title, detail, time } = describe(n)
  return (
    <Link
      href={href}
      className="outline-none focus-visible:ring-3 focus-visible:ring-ring/50 -mx-3 flex items-start gap-3 rounded-xl px-3 py-3.5 transition-colors hover:bg-muted/50"
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          tone
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-foreground">{title}</p>
        {detail && (
          <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{detail}</p>
        )}
      </div>
      <time
        dateTime={n.at.toISOString()}
        className="text-data shrink-0 pt-0.5 text-xs text-muted-foreground"
      >
        {time}
      </time>
    </Link>
  )
}

function describe(n: Notification): {
  icon: LucideIcon
  tone: string
  href: string
  title: React.ReactNode
  detail?: string
  time: string
} {
  const ago = formatDistanceToNow(n.at, { addSuffix: true })
  const org = <span className="font-medium">{n.orgName}</span>

  switch (n.kind) {
    case "pending_requests":
      return {
        icon: UserPlus,
        tone: "bg-primary text-primary-foreground",
        href: `/org/${n.slug}/manage/requests`,
        title: (
          <>
            {n.count} {n.count === 1 ? "person wants" : "people want"} to join {org}
          </>
        ),
        detail: "Review their requests",
        time: ago,
      }
    case "request_reviewed":
      return {
        icon: n.approved ? CircleCheck : CircleX,
        tone: n.approved ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
        href: `/org/${n.slug}`,
        title: n.approved ? (
          <>You&apos;re in! {org} approved your request</>
        ) : (
          <>{org} didn&apos;t approve your request this time</>
        ),
        time: ago,
      }
    case "announcement":
      return {
        icon: Megaphone,
        tone: "bg-muted text-foreground",
        href: `/org/${n.slug}`,
        title: (
          <>
            {org} · {n.title}
          </>
        ),
        detail: n.body,
        time: ago,
      }
    case "event_soon":
      return {
        icon: CalendarClock,
        tone: "bg-secondary text-secondary-foreground",
        href: `/org/${n.slug}`,
        title: (
          <>
            {n.title} <span className="text-muted-foreground">by</span> {org}
          </>
        ),
        detail: n.location ?? undefined,
        time: isToday(n.at)
          ? `Today ${format(n.at, "h:mm a")}`
          : isTomorrow(n.at)
            ? `Tomorrow ${format(n.at, "h:mm a")}`
            : format(n.at, "EEE h:mm a"),
      }
  }
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function NotificationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NotificationsPageContent />
    </Suspense>
  )
}
