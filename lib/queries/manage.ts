// Officer/admin views. Uncached on purpose: officers expect to see their own
// edits immediately, and these pages are already dynamic (session-gated).
import { notFound, redirect } from "next/navigation"
import { and, asc, desc, eq, gte, sql } from "drizzle-orm"
import { db } from "@/lib/db"
import {
  announcement,
  event,
  organizationJoinRequest,
  organizationMember,
  profile,
  user,
} from "@/lib/db/schema"
import { getCurrentUser } from "@/lib/auth/get-session"
import { isOfficerOrAbove } from "@/lib/permission"
import { getOrganizationBySlug, getViewerRole } from "./organizations"

/** Page guard for /org/[slug]/manage/*. UX only; actions re-check permissions. */
export async function requireManager(slug: string) {
  const viewer = await getCurrentUser()
  if (!viewer) redirect("/login")
  const org = await getOrganizationBySlug(slug)
  if (!org) notFound()
  const role = await getViewerRole(org.id, viewer.id)
  if (!role || !isOfficerOrAbove(role)) redirect(`/org/${slug}`)
  return { viewer, org, role }
}

export function getManageMembers(organizationId: string) {
  return db
    .select({
      id: organizationMember.id,
      userId: organizationMember.userId,
      role: organizationMember.role,
      joinedAt: organizationMember.joinedAt,
      name: user.name,
      email: user.email,
      displayName: profile.displayName,
      username: profile.username,
      avatarUrl: profile.avatarUrl,
    })
    .from(organizationMember)
    .innerJoin(user, eq(user.id, organizationMember.userId))
    .leftJoin(profile, eq(profile.userId, organizationMember.userId))
    .where(eq(organizationMember.organizationId, organizationId))
    .orderBy(asc(organizationMember.role), asc(organizationMember.joinedAt))
}
export type ManageMember = Awaited<ReturnType<typeof getManageMembers>>[number]

export function getPendingJoinRequests(organizationId: string) {
  return db
    .select({
      id: organizationJoinRequest.id,
      message: organizationJoinRequest.message,
      createdAt: organizationJoinRequest.createdAt,
      name: user.name,
      email: user.email,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
    })
    .from(organizationJoinRequest)
    .innerJoin(user, eq(user.id, organizationJoinRequest.userId))
    .leftJoin(profile, eq(profile.userId, organizationJoinRequest.userId))
    .where(
      and(
        eq(organizationJoinRequest.organizationId, organizationId),
        eq(organizationJoinRequest.status, "pending")
      )
    )
    .orderBy(asc(organizationJoinRequest.createdAt))
}
export type PendingJoinRequest = Awaited<
  ReturnType<typeof getPendingJoinRequests>
>[number]

/** All statuses (drafts included), newest start first. */
export function getManageEvents(organizationId: string) {
  return db
    .select({
      id: event.id,
      title: event.title,
      description: event.description,
      location: event.location,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      status: event.status,
      thumbnailUrl: event.thumbnailUrl,
      going: sql<number>`(select count(*)::int from event_rsvp where event_id = ${event.id} and status = 'going')`,
      interested: sql<number>`(select count(*)::int from event_rsvp where event_id = ${event.id} and status = 'interested')`,
    })
    .from(event)
    .where(eq(event.organizationId, organizationId))
    .orderBy(desc(event.startsAt))
}
export type ManageEvent = Awaited<ReturnType<typeof getManageEvents>>[number]

export async function getManageStats(organizationId: string) {
  const count = sql<number>`count(*)::int`
  const [[members], [requests], [events], [announcements]] = await Promise.all([
    db
      .select({ n: count })
      .from(organizationMember)
      .where(eq(organizationMember.organizationId, organizationId)),
    db
      .select({ n: count })
      .from(organizationJoinRequest)
      .where(
        and(
          eq(organizationJoinRequest.organizationId, organizationId),
          eq(organizationJoinRequest.status, "pending")
        )
      ),
    db
      .select({ n: count })
      .from(event)
      .where(
        and(
          eq(event.organizationId, organizationId),
          eq(event.status, "published"),
          gte(event.startsAt, new Date())
        )
      ),
    db
      .select({ n: count })
      .from(announcement)
      .where(eq(announcement.organizationId, organizationId)),
  ])
  return {
    members: members?.n ?? 0,
    pendingRequests: requests?.n ?? 0,
    upcomingEvents: events?.n ?? 0,
    announcements: announcements?.n ?? 0,
  }
}

/** Whether this user already has a pending request (drives the Join button). */
export async function hasPendingJoinRequest(
  organizationId: string,
  userId: string
) {
  const row = await db.query.organizationJoinRequest.findFirst({
    columns: { id: true },
    where: and(
      eq(organizationJoinRequest.organizationId, organizationId),
      eq(organizationJoinRequest.userId, userId),
      eq(organizationJoinRequest.status, "pending")
    ),
  })
  return !!row
}
