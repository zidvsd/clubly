"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function OrgTabs({ slug }: { slug: string }) {
  const pathname = usePathname()
  const base = `/org/${slug}`
  const tabs = [
    { label: "Feed", href: base, exact: true },
    { label: "Members", href: `${base}/members`, exact: false },
    { label: "About", href: `${base}/about`, exact: false },
  ]

  return (
    <nav aria-label="Organization sections" className="-mb-px flex gap-6">
      {tabs.map((tab) => {
        const active = tab.exact
          ? pathname === tab.href
          : pathname === tab.href || pathname.startsWith(`${tab.href}/`)

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative rounded-sm py-3 text-sm outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-primary transition-opacity duration-150",
                active ? "opacity-100" : "opacity-0"
              )}
            />
          </Link>
        )
      })}
    </nav>
  )
}
