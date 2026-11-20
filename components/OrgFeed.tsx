"use client"

import { formatDistanceToNow, format } from "date-fns"
import {
  Megaphone,
  Calendar,
  MapPin,
  Clock,
} from "lucide-react"
import type { OrgMember, OrgEvent, UserAnnouncement } from "@/lib/queries"
import { useState } from "react"
import { FeedPostModal } from "./modals/FeedPostModal"
import { FeedItem } from "@/lib/types/feed"
import Image from "next/image"
import Link from "next/link"
// ---------------------------------------------------------------------------
// Unified feed item type
// ---------------------------------------------------------------------------

interface OrgFeedProps {
  announcements: UserAnnouncement[]
  events: OrgEvent[]
  org: {
    name: string
    description: string | null
    memberCount: number
  }
  userId?: string
  members: OrgMember[]
}
export function OrgFeed({ announcements, events, org, members }: OrgFeedProps) {
  const [selectedPost, setSelectedPost] = useState<FeedItem | null>(null)

  const feed = mergeFeed(announcements, events)

  const upcomingEvents = events
    .filter((e) => new Date(e.startsAt) > new Date())
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    )
    .slice(0, 3)

  return (
    <>
      <div className="mx-auto">
        <div className="flex gap-6 lg:gap-8">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {feed.length === 0 ? (
              <EmptyFeed />
            ) : (
              feed.map((item) =>
                item.kind === "announcement" ? (
                  <div
                    key={`a-${item.data.id}`}
                    role="button"
                    aria-haspopup="dialog"
                    tabIndex={0}
                    onClick={() => setSelectedPost(item)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        setSelectedPost(item)
                      }
                    }}
                    className="cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <AnnouncementCard post={item.data} />
                  </div>
                ) : (
                  <div
                    key={`e-${item.data.id}`}
                    role="button"
                    aria-haspopup="dialog"
                    tabIndex={0}
                    onClick={() => setSelectedPost(item)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault()
                        setSelectedPost(item)
                      }
                    }}
                    className="cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <EventCard ev={item.data} />
                  </div>
                )
              )
            )}
          </div>

          <aside className="hidden w-64 shrink-0 lg:block xl:w-72">
            <div className="sticky top-28 flex flex-col gap-4">
              <UpcomingCard events={upcomingEvents} />
              <MembersCard members={members} />
            </div>
          </aside>
        </div>
      </div>
      <FeedPostModal
        post={selectedPost}
        open={selectedPost !== null}
        onClose={() => setSelectedPost(null)}
        showActions
        showLike
        showComment
        showShare
        showComments
      />
    </>
  )
}

function mergeFeed(
  announcements: UserAnnouncement[],
  events: OrgEvent[]
): FeedItem[] {
  const a: FeedItem[] = announcements.map((d) => ({
    kind: "announcement" as const,
    createdAt: d.createdAt,
    data: d,
  }))
  const e: FeedItem[] = events.map((d) => ({
    kind: "event" as const,
    createdAt: d.createdAt,
    data: d,
  }))
  return [...a, ...e].sort(
    (x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime()
  )
}

const ROLE_LABELS: Record<string, string> = {
  organization_admin: "Admin",
  officer: "Officer",
  member: "Member",
}

const ROLE_COLORS: Record<string, string> = {
  organization_admin: "text-sunbeam-ink",
  officer: "text-primary",
  member: "text-muted-foreground",
}

// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------
function AnnouncementCard({ post }: { post: UserAnnouncement }) {
  return (
    <article className="rounded-xl border border-border bg-card p-5 text-card-foreground transition-colors duration-150 hover:border-input">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Megaphone className="size-4 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                Announcement
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.createdAt), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mt-4">
        <h3 className="text-lg leading-snug font-semibold tracking-tight text-foreground">
          {post.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {post.body}
        </p>
      </div>

      {/* Meta */}
      <div className="mt-4 flex flex-wrap gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="size-3.5 shrink-0" />
          <time dateTime={new Date(post.createdAt).toISOString()}>
            {format(new Date(post.createdAt), "MMM d, yyyy, h:mm a")}
          </time>
        </div>
      </div>

      {/* Linked event badge */}
      {post.eventId && (
        <Link
          href={`/org/${post.organizationSlug}/events/${post.eventId}`}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          className="mt-4 flex w-fit items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-xs text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Calendar className="size-3.5 shrink-0" />
          View linked event
        </Link>
      )}
    </article>
  )
}
function EventCard({ ev }: { ev: OrgEvent }) {
  const start = new Date(ev.startsAt)
  const end = ev.endsAt ? new Date(ev.endsAt) : null

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground transition-colors duration-150 hover:border-input">
      {ev.thumbnailUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <div className="relative h-44 w-full">
          <Image
            src={ev.thumbnailUrl}
            alt={ev.title}
            fill
            sizes="(max-width: 768px) 100vw, 672px"
            className="object-cover"
          />
        </div>
      )}
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sunbeam/15">
              <Calendar className="size-4 text-sunbeam-ink" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  Event
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(ev.createdAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="mt-4">
          <h3 className="text-lg leading-snug font-semibold tracking-tight text-foreground">
            {ev.title}
          </h3>
          {ev.description && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {ev.description}
            </p>
          )}
        </div>

        {/* Meta */}
        <div className="mt-4 flex flex-wrap gap-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 shrink-0" />
            <span>
              {format(start, "EEE, MMM d, h:mm a")}
              {end && ` – ${format(end, "h:mm a")}`}
            </span>
          </div>
          {ev.location && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" />
              <span>{ev.location}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyFeed() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-accent">
        <Megaphone className="size-5 text-primary" />
      </div>
      <p className="mt-4 text-base font-medium text-foreground">
        Nothing posted yet
      </p>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Announcements and events from this organization will show up here.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sidebar widgets
// ---------------------------------------------------------------------------

function UpcomingCard({ events }: { events: OrgEvent[] }) {
  if (events.length === 0) return null
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">
        Upcoming
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {events.map((ev) => (
          <li key={ev.id} className="flex gap-3">
            {/* Date block */}
            <div className="flex w-10 shrink-0 flex-col items-center justify-center rounded-md bg-sunbeam/15 py-1.5 text-center">
              <span className="text-[10px] font-medium text-sunbeam-ink">
                {format(new Date(ev.startsAt), "MMM")}
              </span>
              <span className="text-data text-sm leading-none font-semibold text-foreground">
                {format(new Date(ev.startsAt), "d")}
              </span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {ev.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {format(new Date(ev.startsAt), "h:mm a")}
                {ev.location && ` · ${ev.location}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function MembersCard({ members }: { members: OrgMember[] }) {
  if (members.length === 0) return null
  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">
        Members
      </h2>
      <ul className="mt-3 flex flex-col gap-2.5">
        {members.map((m) => {
          const initials = (m.displayName ?? "?")
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase()

          return (
            <li key={m.id} className="flex items-center gap-2.5">
              {/* Avatar */}
              <div className="relative shrink-0">
                {m.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <Image
                    src={m.avatarUrl}
                    alt={m.displayName ?? "Member"}
                    width={28}
                    height={28}
                    className="size-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
                    {initials}
                  </div>
                )}
              </div>

              {/* Name + role */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">
                  {m.displayName ?? "Unknown"}
                </p>
              </div>

              {/* Role badge */}
              <span
                className={`shrink-0 text-xs font-medium ${
                  ROLE_COLORS[m.role] ?? "text-muted-foreground"
                }`}
              >
                {ROLE_LABELS[m.role] ?? m.role}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
// ---------------------------------------------------------------------------
// Root export
// ---------------------------------------------------------------------------
