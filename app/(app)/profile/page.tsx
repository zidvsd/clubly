import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import Link from "next/link"
import { redirect } from "next/navigation"
import { format } from "date-fns"
import { ChevronRight, GraduationCap, Plus } from "lucide-react"
import { getServerSession } from "@/lib/auth/get-session"
import { getProfile, getUserOrganizations } from "@/lib/queries"
import { isOfficerOrAbove } from "@/lib/permission"
import { initials } from "@/lib/utils"
import { ProfileEditor } from "@/components/profile/profile-editor"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"

const ROLE_LABEL = {
  organization_admin: "Admin",
  officer: "Officer",
  member: "Member",
} as const

async function ProfilePageContent() {
  const session = await getServerSession()
  if (!session) redirect("/login")
  const [profile, orgs] = await Promise.all([
    getProfile(),
    getUserOrganizations(session.user.id),
  ])
  if (!profile) redirect("/onboarding")

  const schoolLine = [
    profile.school,
    profile.graduationYear && `Class of ${profile.graduationYear}`,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <div className="container mx-auto flex max-w-2xl flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <Avatar className="size-20">
            {profile.avatarUrl && (
              <AvatarImage src={profile.avatarUrl} alt={profile.displayName} />
            )}
            <AvatarFallback className="text-xl">
              {initials(profile.displayName)}
            </AvatarFallback>
          </Avatar>
          <ProfileEditor profile={profile} />
        </div>

        <div>
          <h1 className="text-2xl font-medium text-balance">{profile.displayName}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {profile.username && <>@{profile.username}</>}
            {profile.pronouns && <> · {profile.pronouns}</>}
          </p>
        </div>

        {profile.bio && (
          <p className="max-w-prose text-[15px] leading-relaxed whitespace-pre-line">
            {profile.bio}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {schoolLine && (
            <span className="flex items-center gap-1.5">
              <GraduationCap className="size-4" />
              {schoolLine}
            </span>
          )}
          <span>Joined Waddlr {format(profile.createdAt, "MMMM yyyy")}</span>
        </div>
      </header>

      <Separator />

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">
            Organizations
            {orgs.length > 0 && <span className="text-data ml-1.5">{orgs.length}</span>}
          </h2>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/org/new" />}>
            <Plus data-icon="inline-start" />
            Start one
          </Button>
        </div>

        {orgs.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Not in any orgs yet</EmptyTitle>
              <EmptyDescription>
                Find a club, org, or council that fits you.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" nativeButton={false} render={<Link href="/discover?tab=orgs" />}>
                Browse organizations
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {orgs.map(({ organization: org, role }) => (
              <li key={org.id}>
                <Link
                  href={isOfficerOrAbove(role) ? `/org/${org.slug}/manage` : `/org/${org.slug}`}
                  className="-mx-3 flex items-center gap-3 rounded-xl px-3 py-3 outline-none transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Avatar className="size-10 rounded-xl after:rounded-xl">
                    {org.logoUrl && <AvatarImage src={org.logoUrl} alt="" className="rounded-xl" />}
                    <AvatarFallback className="rounded-xl">{initials(org.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{org.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-data">{org.memberCount}</span>{" "}
                      {org.memberCount === 1 ? "member" : "members"}
                    </p>
                  </div>
                  <Badge variant={role === "member" ? "secondary" : "default"}>
                    {ROLE_LABEL[role]}
                  </Badge>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfilePageContent />
    </Suspense>
  )
}
