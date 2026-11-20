import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import { getPendingJoinRequests, requireManager } from "@/lib/queries/manage"
import { RequestsList } from "@/components/manage/requests-list"

async function ManageRequestsPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org } = await requireManager(slug)
  const requests = await getPendingJoinRequests(org.id)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Join requests</h1>
        <p className="text-sm text-muted-foreground">
          {org.joinPolicy === "approval_required"
            ? "Oldest first. Approving adds them as a member."
            : "Your org doesn't require approval right now, so new requests won't come in."}
        </p>
      </div>
      <RequestsList requests={requests} />
    </div>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ManageRequestsPage(props: React.ComponentProps<typeof ManageRequestsPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManageRequestsPageContent {...props} />
    </Suspense>
  )
}
