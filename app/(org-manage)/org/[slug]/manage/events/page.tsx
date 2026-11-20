import { getManageEvents, requireManager } from "@/lib/queries/manage"
import { EventsManager } from "@/components/manage/events-manager"

export default async function ManageEventsPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org } = await requireManager(slug)
  const events = await getManageEvents(org.id)
  return <EventsManager orgId={org.id} slug={slug} events={events} />
}
