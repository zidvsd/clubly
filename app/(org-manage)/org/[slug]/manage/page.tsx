import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import Link from "next/link"
import { getManageStats, requireManager } from "@/lib/queries/manage"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

async function ManageOverviewPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org } = await requireManager(slug)
  const stats = await getManageStats(org.id)
  const base = `/org/${slug}/manage`

  const cards = [
    { label: "Members", value: stats.members, href: `${base}/members` },
    { label: "Pending requests", value: stats.pendingRequests, href: `${base}/requests` },
    { label: "Upcoming events", value: stats.upcomingEvents, href: `${base}/events` },
    { label: "Announcements", value: stats.announcements, href: `${base}/announcements` },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">{org.name}</h1>
          <p className="text-sm text-muted-foreground">Here&apos;s how your org is doing.</p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href={`/org/${slug}`} />}>
          View as member
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardHeader>
              <CardDescription>{c.label}</CardDescription>
              <CardTitle className="text-data text-3xl">{c.value}</CardTitle>
              <CardAction>
                <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={c.href} />}>
                  Open
                </Button>
              </CardAction>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ManageOverviewPage(props: React.ComponentProps<typeof ManageOverviewPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManageOverviewPageContent {...props} />
    </Suspense>
  )
}
