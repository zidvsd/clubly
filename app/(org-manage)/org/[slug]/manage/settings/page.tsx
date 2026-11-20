import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import { redirect } from "next/navigation"
import { requireManager } from "@/lib/queries/manage"
import { can } from "@/lib/permission"
import { OrgForm } from "@/components/manage/org-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

async function ManageSettingsPageContent({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { org, role } = await requireManager(slug)
  if (!can(role, "org:edit_settings")) redirect(`/org/${slug}/manage`)

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Settings</CardTitle>
        <CardDescription>How your org shows up and who can join.</CardDescription>
      </CardHeader>
      <CardContent>
        <OrgForm
          orgId={org.id}
          initial={{
            name: org.name,
            description: org.description,
            visibility: org.visibility,
            joinPolicy: org.joinPolicy,
          }}
        />
      </CardContent>
    </Card>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function ManageSettingsPage(props: React.ComponentProps<typeof ManageSettingsPageContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ManageSettingsPageContent {...props} />
    </Suspense>
  )
}
