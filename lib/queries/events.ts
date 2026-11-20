import { cacheLife, cacheTag } from "next/cache"
import { and, asc, desc, eq, gte, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  event,
  eventRsvp,
  organization,
  organizationMember,
  profile,
  user,
} from "@/lib/db/schema"
import {
  cacheTags,
  organizationEventsTag,
  userUpcomingEventsTag,
} from "./cache-tags"

export type UserEvent = {
  status: "going" | "interested" | "not_going" | null
  event: {
    id: string
    title: string
    description: string | null
    location: string | null
    thumbnailUrl: string | null
    startsAt: Date
    endsAt: Date | null
    organizationId: string
    organizationName: string
    organizationSlug: string
    attendeeCount: number
  }
}

export type OrgEvent = {
  id: string
  title: string
  description: string | null
  location: string | null
  thumbnailUrl: string | null
  startsAt: Date
  endsAt: Date | null
  organizationId: string
  organizationName: string
  organizationSlug: string
  createdAt: Date
  createdBy: string
}

export async function getUpcomingEventsForUser(
  userId: string,
  opts: { limit?: number } = {}
) {
  return getCachedUpcomingEventsForUser(userId, opts.limit ?? 4)
}

async function getCachedUpcomingEventsForUser(userId: string, limit: number) {
  "use cache"
  cacheLife("seconds")
  cacheTag(cacheTags.events, userUpcomingEventsTag(userId))

  return db
    .select({
      id: event.id,
      organizationId: event.organizationId,
      title: event.title,
      description: event.description,
      location: event.location,
      thumbnailUrl: event.thumbnailUrl,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      status: event.status,
      createdBy: event.createdBy,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      organizationName: organization.name,
      organizationSlug: organization.slug,
    })
    .from(event)
    .innerJoin(organization, eq(event.organizationId, organization.id))
    .innerJoin(
      organizationMember,
      eq(organizationMember.organizationId, organization.id)
    )
    .where(
      and(
        eq(organizationMember.userId, userId),
        eq(event.status, "published"),
        gte(event.startsAt, new Date())
      )
    )
    .orderBy(asc(event.startsAt))
    .limit(limit)
}

export async function getOrgEvents(
  organizationId: string,
  opts: { limit?: number } = {}
): Promise<OrgEvent[]> {
  return getCachedOrgEvents(organizationId, opts.limit ?? 20)
}

async function getCachedOrgEvents(
  organizationId: string,
  limit: number
): Promise<OrgEvent[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag(cacheTags.events, organizationEventsTag(organizationId))

  return db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      thumbnailUrl: event.thumbnailUrl,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      organizationId: event.organizationId,
      organizationName: organization.name,
      organizationSlug: organization.slug,
      createdAt: event.createdAt,
      createdBy: event.createdBy,
    })
    .from(event)
    .innerJoin(organization, eq(event.organizationId, organization.id))
    .where(
      and(
        eq(event.organizationId, organizationId),
        eq(event.status, "published")
      )
    )
    .orderBy(desc(event.createdAt))
    .limit(limit)
}

/**
 * Everything the event page needs. Uncached: it carries the viewer's own RSVP.
 * Returns null when the viewer may not see the event (drafts are officer-only,
 * private orgs are members-only).
 */
export async function getEventPage(slug: string, eventId: string, viewerId: string) {
  const [row] = await db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      thumbnailUrl: event.thumbnailUrl,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      status: event.status,
      organizationId: organization.id,
      organizationName: organization.name,
      organizationSlug: organization.slug,
      visibility: organization.visibility,
      viewerRole: organizationMember.role,
      viewerRsvp: eventRsvp.status,
    })
    .from(event)
    .innerJoin(organization, eq(organization.id, event.organizationId))
    .leftJoin(
      organizationMember,
      and(
        eq(organizationMember.organizationId, organization.id),
        eq(organizationMember.userId, viewerId)
      )
    )
    .leftJoin(eventRsvp, and(eq(eventRsvp.eventId, event.id), eq(eventRsvp.userId, viewerId)))
    .where(and(eq(event.id, eventId), eq(organization.slug, slug)))
    .limit(1)

  if (!row) return null
  const isOfficer = row.viewerRole === "organization_admin" || row.viewerRole === "officer"
  if (row.status === "draft" && !isOfficer) return null
  if (row.visibility === "private" && !row.viewerRole) return null

  const [counts, attendees] = await Promise.all([
    db
      .select({ status: eventRsvp.status, n: sql<number>`count(*)::int` })
      .from(eventRsvp)
      .where(eq(eventRsvp.eventId, eventId))
      .groupBy(eventRsvp.status),
    // ponytail: first 24 "going" only; paginate when events get big
    db
      .select({
        userId: eventRsvp.userId,
        status: eventRsvp.status,
        name: user.name,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
      })
      .from(eventRsvp)
      .innerJoin(user, eq(user.id, eventRsvp.userId))
      .leftJoin(profile, eq(profile.userId, eventRsvp.userId))
      .where(eq(eventRsvp.eventId, eventId))
      .orderBy(asc(eventRsvp.status), asc(eventRsvp.createdAt))
      .limit(isOfficer ? 500 : 24),
  ])

  const count = (s: "going" | "interested") => counts.find((c) => c.status === s)?.n ?? 0
  return {
    ...row,
    isOfficer,
    going: count("going"),
    interested: count("interested"),
    attendees,
    isPast: (row.endsAt ?? row.startsAt) < new Date(),
  }
}
export type EventPage = NonNullable<Awaited<ReturnType<typeof getEventPage>>>
