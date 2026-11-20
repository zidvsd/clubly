import { Suspense } from "react"
import { notFound } from "next/navigation"
import {
  getOrgAnnouncements,
  getOrgEvents,
  getOrgMembers,
  getOrganizationBySlug,
  getViewerRole,
} from "@/lib/queries"
import { LockIcon } from "lucide-react"
import { getServerSession } from "@/lib/auth/get-session"
import { canViewOrgContent } from "@/lib/permission"
import { OrgFeed } from "@/components/OrgFeed"
import { OrgFeedSkeleton } from "@/components/skeletons/org-feed-skeleton"

type Org = NonNullable<Awaited<ReturnType<typeof getOrganizationBySlug>>>

type OrgPageProps = {
  params: Promise<{ slug: string }>
}

async function OrgPageContent({ params }: OrgPageProps) {
  const { slug } = await params

  const org = await getOrganizationBySlug(slug) // deduped with layout via cache()
  if (!org) notFound()

  return (
    <Suspense fallback={<OrgFeedSkeleton />}>
      <OrgFeedLoader org={org} />
    </Suspense>
  )
}

async function OrgFeedLoader({ org }: { org: Org }) {
  const session = await getServerSession()
  const role = await getViewerRole(org.id, session?.user.id)

  if (!canViewOrgContent(org.visibility, role)) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <LockIcon className="size-6 text-muted-foreground" />
        <p className="text-sm font-medium">Members only</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Join {org.name} to see its posts and events.
        </p>
      </div>
    )
  }

  const [announcements, events, members] = await Promise.all([
    getOrgAnnouncements(org.id, { limit: 20 }),
    getOrgEvents(org.id, { limit: 20 }),
    getOrgMembers(org.id, { limit: 20 }),
  ])

  return (
    <OrgFeed
      org={org}
      announcements={announcements}
      events={events}
      members={members}
      userId={session?.user.id}
    />
  )
}

// params/searchParams are runtime data: await them inside the boundary.
export default function OrgPage(props: React.ComponentProps<typeof OrgPageContent>) {
  return (
    <Suspense fallback={<OrgFeedSkeleton />}>
      <OrgPageContent {...props} />
    </Suspense>
  )
}
