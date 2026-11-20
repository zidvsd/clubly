import Link from "next/link"
import { CalendarDays } from "lucide-react"
import { format } from "date-fns"
import type { UserAnnouncement } from "@/lib/queries"
export function AnnouncementCard({
  announcement,
  isSameDate,
}: {
  announcement: UserAnnouncement
  isSameDate: boolean
}) {
  return (
    <article className="group flex items-start gap-5">
      <div className="w-16 shrink-0 pt-0.5 text-right">
        {!isSameDate && (
          <time
            dateTime={new Date(announcement.createdAt).toISOString()}
            className="text-data block"
          >
            <span className="block text-sm font-medium text-foreground">
              {format(announcement.createdAt, "MMM d")}
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {format(announcement.createdAt, "yyyy")}
            </span>
          </time>
        )}
      </div>

      <div className="self-stretch">
        <div className="h-full w-px bg-border" />
      </div>

      <div className="min-w-0 flex-1 pb-1">
        <p className="text-xs font-medium text-primary">
          {announcement.organizationName}
        </p>
        <h3 className="mt-1 text-base leading-snug font-semibold tracking-tight text-foreground">
          {announcement.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {announcement.body}
        </p>
        {announcement.eventId && (
          <Link
            href={`/org/${announcement.organizationSlug}/events/${announcement.eventId}`}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            <CalendarDays className="size-4" />
            View event
          </Link>
        )}

      </div>
    </article>
  )
}
