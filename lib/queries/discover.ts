import { cacheLife, cacheTag } from "next/cache"
import { and, asc, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import { announcement, event, organization } from "@/lib/db/schema"
import type { OrganizationCard } from "@/lib/types/organization"
import type { UserAnnouncement } from "./announcements"
import { cacheTags } from "./cache-tags"

// Discover only ever shows public orgs and their published content.
// Search strings are bound as parameters; % and _ are escaped so they match literally.
const like = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`

export async function discoverOrganizations(
  q: string,
  sort: "newest" | "members",
  limit: number
): Promise<(OrganizationCard & { createdAt: Date })[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag(cacheTags.organizations, cacheTags.organizationMembers)

  const memberCount = sql<number>`(
    select count(*)::int from organization_member
    where organization_id = ${organization.id}
  )`
  return db
    .select({
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      description: organization.description,
      logoUrl: organization.logoUrl,
      createdAt: organization.createdAt,
      memberCount,
    })
    .from(organization)
    .where(
      and(
        eq(organization.visibility, "public"),
        q
          ? or(ilike(organization.name, like(q)), ilike(organization.description, like(q)))
          : undefined
      )
    )
    .orderBy(sort === "members" ? desc(memberCount) : desc(organization.createdAt))
    .limit(limit)
}

export async function discoverEvents(
  q: string,
  range: "week" | "month" | "all",
  limit: number
) {
  "use cache"
  cacheLife("minutes")
  cacheTag(cacheTags.events, cacheTags.organizations)

  const now = new Date()
  const until =
    range === "all"
      ? undefined
      : new Date(now.getTime() + (range === "week" ? 7 : 31) * 86_400_000)

  return db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      thumbnailUrl: event.thumbnailUrl,
      startsAt: event.startsAt,
      organizationName: organization.name,
      organizationSlug: organization.slug,
    })
    .from(event)
    .innerJoin(organization, eq(event.organizationId, organization.id))
    .where(
      and(
        eq(organization.visibility, "public"),
        eq(event.status, "published"),
        gte(event.startsAt, now),
        until ? lte(event.startsAt, until) : undefined,
        q
          ? or(
              ilike(event.title, like(q)),
              ilike(event.location, like(q)),
              ilike(organization.name, like(q))
            )
          : undefined
      )
    )
    .orderBy(asc(event.startsAt))
    .limit(limit)
}

export async function discoverAnnouncements(
  q: string,
  limit: number
): Promise<UserAnnouncement[]> {
  "use cache"
  cacheLife("minutes")
  cacheTag(cacheTags.announcements, cacheTags.organizations)

  return db
    .select({
      id: announcement.id,
      organizationId: announcement.organizationId,
      title: announcement.title,
      body: announcement.body,
      eventId: announcement.eventId,
      createdBy: announcement.createdBy,
      createdAt: announcement.createdAt,
      updatedAt: announcement.updatedAt,
      organizationName: organization.name,
      organizationSlug: organization.slug,
    })
    .from(announcement)
    .innerJoin(organization, eq(announcement.organizationId, organization.id))
    .where(
      and(
        eq(organization.visibility, "public"),
        q
          ? or(ilike(announcement.title, like(q)), ilike(announcement.body, like(q)))
          : undefined
      )
    )
    .orderBy(desc(announcement.createdAt))
    .limit(limit)
}
