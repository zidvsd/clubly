import { Suspense } from "react"
import { PageSkeleton } from "@/components/skeletons/page-skeleton"
import Link from "next/link"
import Image from "next/image"
import { notFound, redirect } from "next/navigation"
import { format, isSameDay } from "date-fns"
import { CalendarDays, Clock, MapPin, Pencil, TriangleAlert } from "lucide-react"
import { getCurrentUser } from "@/lib/auth/get-session"
import { getEventPage, type EventPage } from "@/lib/queries/events"
import { initials } from "@/lib/utils"
import { RsvpPanel } from "@/components/events/rsvp-control"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

async function EventPageRouteContent({
  params,
}: {
  params: Promise<{ slug: string; id: string }>
}) {
  const { slug, id } = await params
  const viewer = await getCurrentUser()
  if (!viewer) redirect("/login")
  const ev = await getEventPage(slug, id, viewer.id)
  if (!ev) notFound()

  const sameDay = !ev.endsAt || isSameDay(ev.startsAt, ev.endsAt)
  const timeLine = ev.endsAt
    ? sameDay
      ? `${format(ev.startsAt, "h:mm a")} – ${format(ev.endsAt, "h:mm a")}`
      : `${format(ev.startsAt, "MMM d, h:mm a")} – ${format(ev.endsAt, "MMM d, h:mm a")}`
    : format(ev.startsAt, "h:mm a")
  const canRsvp = ev.status === "published" && !ev.isPast

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 py-2">
      {ev.thumbnailUrl ? (
        <div className="relative aspect-[2/1] w-full overflow-hidden rounded-2xl bg-muted">
          <Image
            src={ev.thumbnailUrl}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      {ev.status === "cancelled" && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>This event was cancelled</AlertTitle>
          <AlertDescription>Check the org&apos;s announcements for updates.</AlertDescription>
        </Alert>
      )}
      {ev.status === "draft" && (
        <Alert>
          <Pencil />
          <AlertTitle>Draft</AlertTitle>
          <AlertDescription>Only officers can see this until it&apos;s published.</AlertDescription>
        </Alert>
      )}

      <header className="flex gap-5">
        {/* Calendar tile: the date is the first thing people scan for. */}
        <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-sunbeam text-sunbeam-foreground">
          <span className="text-[11px] font-semibold tracking-wide uppercase">
            {format(ev.startsAt, "MMM")}
          </span>
          <span className="text-data text-2xl leading-none font-semibold">
            {format(ev.startsAt, "d")}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={`/org/${ev.organizationSlug}`}
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {ev.organizationName}
          </Link>
          <h1 className="mt-0.5 text-2xl font-medium text-balance">{ev.title}</h1>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0" />
              {format(ev.startsAt, "EEEE, MMMM d, yyyy")}
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" />
              {timeLine}
            </li>
            {ev.location && (
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0" />
                {ev.location}
              </li>
            )}
          </ul>
        </div>
      </header>

      <RsvpPanel
        eventId={ev.id}
        status={ev.viewerRsvp}
        going={ev.going}
        interested={ev.interested}
        open={canRsvp}
        closedLabel={
          ev.status === "draft"
            ? "RSVPs open once this event is published"
            : ev.isPast
              ? "This event has ended"
              : "RSVPs are closed"
        }
      >
        {ev.isOfficer && (
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link href={`/org/${ev.organizationSlug}/manage/events`} />}
          >
            <Pencil data-icon="inline-start" />
            Edit
          </Button>
        )}
      </RsvpPanel>

      {ev.description && (
        <section>
          <h2 className="mb-2 text-sm font-medium text-muted-foreground">About this event</h2>
          <p className="max-w-prose text-[15px] leading-relaxed whitespace-pre-line">
            {ev.description}
          </p>
        </section>
      )}

      <Attendees ev={ev} />
    </article>
  )
}

function Attendees({ ev }: { ev: EventPage }) {
  // Members see who's going; officers also see who's interested (for headcount).
  const shown = ev.isOfficer ? ev.attendees : ev.attendees.filter((a) => a.status === "going")
  if (shown.length === 0) return null

  return (
    <section>
      <Separator className="mb-6" />
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">
        {ev.isOfficer ? "RSVPs" : "Who's going"}
      </h2>
      <ul className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        {shown.map((a) => {
          const name = a.displayName ?? a.name
          return (
            <li key={a.userId} className="flex items-center gap-3">
              <Avatar className="size-8">
                {a.avatarUrl && <AvatarImage src={a.avatarUrl} alt="" />}
                <AvatarFallback>{initials(name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
              {ev.isOfficer && (
                <Badge variant={a.status === "going" ? "default" : "secondary"}>
                  {a.status === "going" ? "Going" : "Interested"}
                </Badge>
              )}
            </li>
          )
        })}
      </ul>
      {!ev.isOfficer && ev.going > shown.length && (
        <p className="mt-3 text-sm text-muted-foreground">
          and <span className="text-data">{ev.going - shown.length}</span> more
        </p>
      )}
    </section>
  )
}

// Session and DB reads happen inside the boundary so navigation stays instant.
export default function EventPageRoute(props: React.ComponentProps<typeof EventPageRouteContent>) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EventPageRouteContent {...props} />
    </Suspense>
  )
}
