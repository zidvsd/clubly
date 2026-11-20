import { CalendarDays } from "lucide-react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

/** Quiet secondary state: events follow from memberships, so no CTA here. */
export function EmptyEvent() {
  return (
    <Empty className="items-start border border-dashed p-5 text-left md:p-5">
      <EmptyHeader className="max-w-none flex-row items-center gap-3 text-left">
        <EmptyMedia variant="icon" className="mb-0 bg-sunbeam/15 text-sunbeam-ink">
          <CalendarDays />
        </EmptyMedia>
        <div className="flex flex-col gap-0.5">
          <EmptyTitle className="text-sm font-medium">
            No upcoming events
          </EmptyTitle>
          <EmptyDescription className="text-sm">
            Events from organizations you join will show up here.
          </EmptyDescription>
        </div>
      </EmptyHeader>
    </Empty>
  )
}
