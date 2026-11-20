import { getOrgAnnouncements } from "@/lib/queries"
import { getManageEvents, requireManager } from "@/lib/queries/manage"
import { can } from "@/lib/permission"
import { AnnouncementsManager } from "@/components/manage/announcements-manager"

export default async function ManageAnnouncementsPage({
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
