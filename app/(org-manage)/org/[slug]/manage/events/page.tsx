import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import { getManageEvents, requireManager } from "@/lib/queries/manage"
import { EventsManager } from "@/components/manage/events-manager"

async function ManageEventsPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org } = await requireManager(slug)
  const events = await getManageEvents(org.id)
  return <EventsManager orgId={org.id} slug={slug} events={events} />
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ManageEventsPage(props: React.ComponentProps<typeof ManageEventsPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManageEventsPageContent {...props} />
    </Suspense>
  )
}
