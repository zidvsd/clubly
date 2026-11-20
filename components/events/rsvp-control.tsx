"use client"

import { CalendarCheck, Star } from "lucide-react"
import { setRsvp } from "@/app/actions/content"
import { useAction } from "@/components/manage/use-action"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type Status = "going" | "interested"

/** Going / Interested toggle. Clicking the active choice clears the RSVP. */
export function RsvpControl({
  eventId,
  status,
}: {
  eventId: string
  status: Status | null
}) {
  const [pending, execute] = useAction()

  return (
    <ToggleGroup
      variant="outline"
      aria-label="Your RSVP"
      value={status ? [status] : []}
      disabled={pending}
      onValueChange={(value) => {
        const next = (value[0] as Status | undefined) ?? null
        execute(() => setRsvp(eventId, next), {
          success:
            next === "going"
              ? "You're going! See you there 🐧"
              : next === "interested"
                ? "Marked as interested"
                : "RSVP removed",
        })
      }}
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
  )
}
