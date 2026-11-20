import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import { getOrgAnnouncements } from "@/lib/queries"
import { getManageEvents, requireManager } from "@/lib/queries/manage"
import { can } from "@/lib/permission"
import { AnnouncementsManager } from "@/components/manage/announcements-manager"

async function ManageAnnouncementsPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org, role } = await requireManager(slug)
  // ponytail: first 100 only; add pagination when an org outgrows it
  const [announcements, events] = await Promise.all([
    getOrgAnnouncements(org.id, { limit: 100 }),
    getManageEvents(org.id),
  ])
  return (
    <AnnouncementsManager
      orgId={org.id}
      announcements={announcements}
      canDelete={can(role, "announcement:delete")}
      slug={slug}
      events={events.filter((e) => e.status !== "cancelled")}
    />
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ManageAnnouncementsPage(props: React.ComponentProps<typeof ManageAnnouncementsPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManageAnnouncementsPageContent {...props} />
    </Suspense>
  )
}
