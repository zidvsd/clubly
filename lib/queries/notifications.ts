// Notifications are derived from existing rows, not stored.
// ponytail: no read/unread state; add a notification table (or a
// last_seen_at on profile) when the nav bell needs an unread count.
import { and, desc, eq, gte, inArray, ne, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  organization,
  organizationJoinRequest,
  organizationMember,
} from "@/lib/db/schema"
import { getRecentAnnouncementsForUser } from "./announcements"
import { getUpcomingEventsForUser } from "./events"

export type Notification =
  | { kind: "pending_requests"; at: Date; orgName: string; slug: string; count: number }
  | { kind: "request_reviewed"; at: Date; orgName: string; slug: string; approved: boolean }
  | { kind: "announcement"; at: Date; orgName: string; slug: string; title: string; body: string }
  | { kind: "event_soon"; at: Date; orgName: string; slug: string; title: string; location: string | null }

const DAY = 86_400_000

export async function getNotifications(userId: string): Promise<Notification[]> {
  const now = Date.now()
  const since = new Date(now - 30 * DAY)

  const [pending, reviewed, announcements, events] = await Promise.all([
    // Orgs the viewer manages that have people waiting.
    db
      .select({
        orgName: organization.name,
        slug: organization.slug,
        count: sql<number>`count(*)::int`,
        latest: sql<Date>`max(${organizationJoinRequest.createdAt})`,
      })
      .from(organizationJoinRequest)
      .innerJoin(organization, eq(organization.id, organizationJoinRequest.organizationId))
      .innerJoin(
        organizationMember,
        and(
          eq(organizationMember.organizationId, organizationJoinRequest.organizationId),
          eq(organizationMember.userId, userId),
          inArray(organizationMember.role, ["organization_admin", "officer"])
        )
      )
      .where(eq(organizationJoinRequest.status, "pending"))
      .groupBy(organization.name, organization.slug),
    // The viewer's own requests that an officer answered.
    db
      .select({
        orgName: organization.name,
        slug: organization.slug,
        status: organizationJoinRequest.status,
        at: organizationJoinRequest.reviewedAt,
      })
      .from(organizationJoinRequest)
      .innerJoin(organization, eq(organization.id, organizationJoinRequest.organizationId))
      .where(
        and(
          eq(organizationJoinRequest.userId, userId),
          ne(organizationJoinRequest.status, "pending"),
          gte(organizationJoinRequest.reviewedAt, since)
        )
      )
      .orderBy(desc(organizationJoinRequest.reviewedAt))
      .limit(20),
    getRecentAnnouncementsForUser(userId, { limit: 20 }),
    getUpcomingEventsForUser(userId, { limit: 10 }),
  ])

  const items: Notification[] = [
    ...pending.map((p) => ({
      kind: "pending_requests" as const,
      at: new Date(p.latest),
      orgName: p.orgName,
      slug: p.slug,
      count: p.count,
    })),
    ...reviewed.map((r) => ({
      kind: "request_reviewed" as const,
      at: r.at!,
      orgName: r.orgName,
      slug: r.slug,
      approved: r.status === "approved",
    })),
    ...announcements
      .filter((a) => a.createdAt.getTime() >= since.getTime())
      .map((a) => ({
        kind: "announcement" as const,
        at: a.createdAt,
        orgName: a.organizationName,
        slug: a.organizationSlug,
        title: a.title,
        body: a.body,
      })),
    // Events starting within the next 7 days.
    ...events
      .filter((e) => e.startsAt.getTime() - now <= 7 * DAY)
      .map((e) => ({
        kind: "event_soon" as const,
        at: e.startsAt,
        orgName: e.organizationName,
        slug: e.organizationSlug,
        title: e.title,
        location: e.location,
      })),
  ]

  return items
}
