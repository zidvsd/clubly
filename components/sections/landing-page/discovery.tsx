import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

const ORGS = [
  {
    name: "Computer Society",
    tag: "Tech · 1,248 members",
    color: "oklch(0.46 0.18 278)",
  },
  {
    name: "Engineering Club",
    tag: "Engineering · 812 members",
    color: "oklch(0.55 0.12 230)",
  },
  {
    name: "Photography Club",
    tag: "Arts · 486 members",
    color: "oklch(0.72 0.15 60)",
  },
  {
    name: "Robotics Club",
    tag: "Tech · 340 members",
    color: "oklch(0.55 0.12 165)",
  },
  {
    name: "Debate League",
    tag: "Humanities · 220 members",
    color: "oklch(0.55 0.17 15)",
  },
  {
    name: "Student Council",
    tag: "Governance · 96 members",
    color: "oklch(0.3 0.03 278)",
  },
] as const

export function Discovery() {
  return (
    <section id="discover" className="section-padding mx-auto max-w-7xl px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            Find organizations on your campus.
          </h2>
        </div>
        <a
          href="#discover"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          Browse all
          <ArrowRight className="size-4" />
        </a>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ORGS.map((org) => (
          <div
            key={org.name}
            className="group overflow-hidden rounded-3xl border border-border bg-card transition-shadow duration-200 hover:shadow-md"
          >
            <div className="h-24" style={{ background: org.color }} />
            <div className="relative px-6 pb-6">
              <div
                className="relative -mt-8 mb-4 flex size-16 items-center justify-center rounded-2xl border-4 border-card text-lg font-bold text-white shadow-sm"
                style={{ background: org.color }}
              >
                {org.name[0]}
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {org.name}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{org.tag}</p>
              <Button className="mt-4 w-full rounded-full border border-border bg-card py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                Visit portal
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
