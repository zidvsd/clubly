"use client"

import {
  Building2,
  User,
  Calendar,
  LogOut,
  Megaphone,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { authClient } from "@/lib/auth/auth-client"
import { initials } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Profile = {
  displayName: string | null
  avatarUrl: string | null
}

const navItems: {
  label: string
  href: string
  icon: LucideIcon
}[] = [
  {
    label: "Profile",
    href: "/profile",
    icon: User,
  },
  {
    label: "Organizations",
    href: "/discover?tab=orgs",
    icon: Building2,
  },
  {
    label: "Events",
    href: "/discover?tab=events",
    icon: Calendar,
  },
  {
    label: "Announcements",
    href: "/discover?tab=announcements",
    icon: Megaphone,
  },
]

export function DropdownMenuAvatar({ profile }: { profile: Profile | null }) {
  const router = useRouter()
  const name = profile?.displayName ?? "Your account"

  async function handleLogout() {
    try {
      await authClient.signOut()
      toast.success("Logged out")
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Couldn't log out. Check your connection and try again.")
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Open account menu"
          >
            <Avatar>
              <AvatarImage src={profile?.avatarUrl ?? undefined} alt="" />
              <AvatarFallback className="bg-accent text-xs font-medium text-accent-foreground">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
          </Button>
        }
      />

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate font-medium text-foreground">
            {name}
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <DropdownMenuItem
                key={item.href}
                render={<Link href={item.href} />}
              >
                <Icon />
                {item.label}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut />
            Log out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
