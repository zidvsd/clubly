import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import { getManageMembers, requireManager } from "@/lib/queries/manage"
import { can } from "@/lib/permission"
import { MembersTable } from "@/components/manage/members-table"

async function ManageMembersPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org, role } = await requireManager(slug)
  const members = await getManageMembers(org.id)
  const canManage = can(role, "org:manage_members")

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Members</h1>
        <p className="text-sm text-muted-foreground">
          {members.length} {members.length === 1 ? "member" : "members"}
          {!canManage && " · Only admins can change roles or remove members."}
        </p>
      </div>
      <MembersTable members={members} ownerId={org.ownerId} canManage={canManage} />
    </div>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ManageMembersPage(props: React.ComponentProps<typeof ManageMembersPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManageMembersPageContent {...props} />
    </Suspense>
  )
}
