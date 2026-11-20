import type { ReactNode } from "react"
import Logo from "@/components/ui/logo"

export function LogoMark() {
  return <Logo size={32} className="rounded-lg" />
}

export function FloatingCard({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`surface-card absolute px-4 py-3 ${className}`}>
      {children}
    </div>
  )
}
