import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import { notFound } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/get-session"
import { OrgTabs } from "@/components/ui/org-tabs"
import { JoinOrManageButton } from "@/components/ui/join-manage-button"
import { AvatarPlaceholder } from "@/components/ui/avatar-placeholder"
import { getOrganizationBySlug, getViewerRole } from "@/lib/queries"
import { hasPendingJoinRequest } from "@/lib/queries/manage"
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { initials } from "@/lib/utils"
import {
  canViewOrgContent,
  isOfficerOrAbove,
  isMember as isOrgMember,
} from "@/lib/permission"
async function OrgLayoutContent({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const [org, user] = await Promise.all([
    getOrganizationBySlug(slug),
    getCurrentUser(),
  ])
  if (!org) notFound()
  const viewerRole = await getViewerRole(org.id, user?.id)
  const hasPendingRequest =
    !!user && !viewerRole && (await hasPendingJoinRequest(org.id, user.id))

  const canManage = isOfficerOrAbove(viewerRole)
  const isMember = isOrgMember(viewerRole)
  const previewMembers = canViewOrgContent(org.visibility, viewerRole)
    ? org.previewMembers
    : []

  return (
    <div className="flex w-full flex-col">
      {/* Banner */}

      {/* Organization header */}
      {org.headerUrl ? (
        <div className="relative h-28 w-full">
          <Image
            loading="eager"
            src={org.headerUrl}
            alt={org.name}
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="h-28 w-full bg-accent" />
      )}
      <div className="container mx-auto px-4 pb-4 md:px-6">
        <div className="-mt-6 flex items-end justify-between">
          {/* Organization logo */}
          <Avatar className="size-18 border-4 border-background">
            {org.logoUrl && <AvatarImage src={org.logoUrl} alt={org.name} />}
            <AvatarFallback className="text-lg font-semibold text-primary">
              {initials(org.name)}
            </AvatarFallback>
          </Avatar>

          {/* Join / Manage / Leave */}
          <div className="z-10 mt-4">
            <JoinOrManageButton
              orgId={org.id}
              slug={org.slug}
              hasPendingRequest={hasPendingRequest}
              canManage={canManage}
              isMember={isMember}
              joinPolicy={org.joinPolicy}
            />
          </div>
        </div>
        {/* Organization name */}
        <div className="mt-2.5 flex items-center gap-2">
          <h1 className="text-[15px] font-medium text-foreground">
            {org.name}
          </h1>

          <Badge variant="secondary">
            {org.visibility === "public"
              ? "Public"
              : org.visibility === "unlisted"
                ? "Unlisted"
                : "Private"}
          </Badge>
        </div>
        {/* Description */}
        <p className="mt-1 text-sm text-muted-foreground">{org.description}</p>
        {/* Members */}
        <div className="mt-2.5 flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {previewMembers.map((member) => (
              <div
                key={member.id}
                className="relative size-6 overflow-hidden rounded-full border-2 border-background"
              >
                {member.avatarUrl ? (
                  <Image
                    src={member.avatarUrl}
                    alt={member.displayName ?? "Member"}
                    fill
                    sizes="24px"
                    className="object-cover"
                  />
                ) : (
                  <AvatarPlaceholder name={member.displayName ?? "Member"} />
                )}
              </div>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {org.memberCount} {org.memberCount === 1 ? "member" : "members"}
          </span>
        </div>
      </div>

      {/* Organization tabs */}
      <div className="w-full border-y">
        <div className="container mx-auto px-4 md:px-6">
          <OrgTabs slug={org.slug} />
        </div>
      </div>

      {/* Page content */}
      <div className="container mx-auto px-4 py-4 md:px-6">{children}</div>
    </div>
  )
}

// The header needs the session (Join/Manage, member preview), so the whole
// layout streams inside the boundary; pages keep their own nested Suspense.
export default function OrgLayout(props: React.ComponentProps<typeof OrgLayoutContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrgLayoutContent {...props} />
    </Suspense>
  )
}
