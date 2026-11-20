"use client"

import { useOptimistic, useTransition } from "react"
import { toast } from "sonner"
import { CalendarCheck, Star } from "lucide-react"
import { setRsvp } from "@/app/actions/content"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Status = "going" | "interested" | null

/**
 * RSVP headline, counts, and Going/Interested toggle. Updates optimistically:
 * the server round-trip (action + route refresh) takes seconds in dev, and a
 * frozen control invites double-clicks. Clicking the active choice clears it.
 */
export function RsvpPanel({
  eventId,
  status,
  going,
  interested,
  open,
  closedLabel,
  children,
}: {
  eventId: string
  status: Status
  going: number
  interested: number
  open: boolean
  closedLabel: string
  children?: React.ReactNode
}) {
  const [optimistic, setOptimistic] = useOptimistic(status)
  const [, startTransition] = useTransition()

  // Move the viewer's own vote between the server counts.
  const delta = (s: Exclude<Status, null>) =>
    (optimistic === s ? 1 : 0) - (status === s ? 1 : 0)

  function choose(next: Status) {
    startTransition(async () => {
      setOptimistic(next)
      const result = await setRsvp(eventId, next)
      if ("error" in result) toast.error(result.error)
    })
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">
          {!open ? closedLabel : optimistic === "going" ? "You're going 🐧" : "Are you going?"}
        </p>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="text-data">{going + delta("going")}</span> going ·{" "}
          <span className="text-data">{interested + delta("interested")}</span> interested
        </p>
      </div>
      <div className="flex items-center gap-2">
        {open && (
          <ToggleGroup
            variant="outline"
            aria-label="Your RSVP"
            value={optimistic ? [optimistic] : []}
            onValueChange={(value) => choose((value[0] as Status | undefined) ?? null)}
          >
            <ToggleGroupItem value="going" aria-label="Going">
              <CalendarCheck data-icon="inline-start" />
              Going
            </ToggleGroupItem>
            <ToggleGroupItem value="interested" aria-label="Interested">
              <Star data-icon="inline-start" />
              Interested
            </ToggleGroupItem>
          </ToggleGroup>
        )}
        {children}
      </div>
    </section>
  )
}
