"use client"

import { format } from "date-fns"
import { MapPin, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState } from "react"
import { EventDetailModal } from "../modals/EventDetailModal"

export type EventCardData = {
  id: string
  title: string
  description: string | null
  location: string | null
  thumbnailUrl: string | null
  startsAt: Date
  organizationName: string
  organizationSlug: string
}

export function EventCard({ event }: { event: EventCardData }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <article className="relative flex min-w-0 items-center gap-4 rounded-2xl border border-border bg-card p-3 transition-colors duration-150 hover:border-input has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
          {event.thumbnailUrl ? (
            <Image
              loading="lazy"
              src={event.thumbnailUrl}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-sunbeam/15">
              <CalendarDays className="size-6 text-sunbeam-ink/60" />
            </div>
          )}

          <div className="absolute top-2 left-2 flex flex-col items-center rounded-md bg-card px-1.5 py-1 leading-none shadow-sm">
            <span className="text-[10px] font-medium text-sunbeam-ink">
              {format(event.startsAt, "MMM")}
            </span>

            <span className="text-data text-sm font-semibold text-foreground">
              {format(event.startsAt, "d")}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold text-foreground">
            {event.title}
          </p>

          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {event.organizationName} ·{" "}
            <time dateTime={new Date(event.startsAt).toISOString()}>
              {format(event.startsAt, "EEE, h:mm a")}
            </time>
          </p>

          <div className="mt-2 flex items-start justify-between gap-3">
            {event.location && (
              <div className="flex min-w-0 items-start gap-1 text-xs text-muted-foreground">
                <MapPin className="mt-0.5 size-3 shrink-0" />
                <span className="min-w-0 wrap-break-word">
                  {event.location}
                </span>
              </div>
            )}

            <Button
              size="sm"
              variant="ghost"
              aria-haspopup="dialog"
              className="ml-auto shrink-0 rounded-full text-primary outline-none after:absolute after:inset-0 after:content-[''] focus-visible:ring-0"
              onClick={() => setIsOpen(true)}
            >
              View<span className="sr-only"> {event.title}</span>
            </Button>
          </div>
        </div>
      </article>
      {isOpen && (
        <EventDetailModal event={event} onClose={() => setIsOpen(false)} />
      )}
    </>
  )
}
