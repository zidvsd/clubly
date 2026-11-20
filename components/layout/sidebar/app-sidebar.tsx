"use client"
import type React from "react"
import {
  LayoutDashboard,
  Megaphone,
  CalendarDays,
  Users,
  UserPlus,
  Settings,
} from "lucide-react"
import { NavMain } from "./nav-main"
import { NavUser } from "./nav-user"
import { OrgSwitcher } from "./team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import type { UserOrganization } from "@/lib/types/organization"
import type { OrganizationRole } from "@/lib/db/schema/organization"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  userOrgs: UserOrganization[]
  activeSlug: string
  role: OrganizationRole
  user: {
    name: string
    email: string
    avatar: string
  }
}

export function AppSidebar({
  userOrgs,
  activeSlug,
  role,
  user,
  ...props
}: AppSidebarProps) {
  const activeOrg =
    userOrgs.find((o) => o.organization.slug === activeSlug) ?? userOrgs[0]

  const base = `/org/${activeSlug}/manage`
  const navMain = [
    { title: "Overview", url: base, icon: LayoutDashboard, exact: true },
    { title: "Announcements", url: `${base}/announcements`, icon: Megaphone },
    { title: "Events", url: `${base}/events`, icon: CalendarDays },
    { title: "Members", url: `${base}/members`, icon: Users },
    { title: "Join Requests", url: `${base}/requests`, icon: UserPlus },
    ...(role === "organization_admin"
      ? [{ title: "Settings", url: `${base}/settings`, icon: Settings }]
      : []),
  ]

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <OrgSwitcher userOrgs={userOrgs} activeOrg={activeOrg} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
