import { Suspense } from "react"

import { AppSidebar } from "@/components/layout/sidebar/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { requireManager } from "@/lib/queries/manage"
import {
  getOrganizationBySlug,
  getUserOrganizations,
  getViewerRole,
} from "@/lib/queries"
import { isOfficerOrAbove } from "@/lib/permission"
import { notFound, redirect } from "next/navigation"
export const instant = false
export default function OrgLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense
      fallback={<div className="min-h-screen animate-pulse bg-background" />}
    >
      <AuthenticatedOrgLayout params={params}>
        {children}
      </AuthenticatedOrgLayout>
    </Suspense>
  )
}

async function AuthenticatedOrgLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const { viewer, org, role } = await requireManager(slug)
  const userOrgs = await getUserOrganizations(viewer.id)

  return (
    <SidebarProvider>
      <AppSidebar
        userOrgs={userOrgs}
        activeSlug={slug}
        role={role}
        user={{
          name: viewer.name,
          email: viewer.email,
          avatar: viewer.image ?? "",
        }}
      />

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />

            <Separator orientation="vertical" className="h-4" />

            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>{org.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <main className="flex-1 p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
