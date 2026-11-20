"use server"

import { randomUUID } from "node:crypto"
import { updateTag } from "next/cache"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/lib/db"
import {
  announcement,
  event,
  eventRsvp,
  organization,
  organizationMember,
} from "@/lib/db/schema"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { requireOrgPermission } from "@/lib/permission"
import { requireUser, run, UserError } from "@/lib/action-utils"
import {
  cacheTags,
  organizationAnnouncementsTag,
  organizationEventsTag,
} from "@/lib/queries/cache-tags"

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

const eventFields = z
  .object({
    title: z.string().trim().min(1, "Title is required.").max(120),
    description: z.string().trim().max(5000).optional(),
    location: z.string().trim().max(200).optional(),
    // ISO strings, converted from the viewer's local time on the client.
    startsAt: z.coerce.date({ error: "Start time is required." }),
    endsAt: z.coerce.date().optional(),
    status: z.enum(["draft", "published", "cancelled"]),
    thumbnailUrl: z.string().max(500).optional(),
  })
  .refine((e) => !e.endsAt || e.endsAt >= e.startsAt, {
    message: "End time must be after the start time.",
  })
export type EventInput = z.input<typeof eventFields>

const EVENT_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const
const MAX_EVENT_IMAGE_BYTES = 5 * 1024 * 1024

/** Only images uploadEventImage() stored for this org are accepted. */
function assertOwnEventImage(orgId: string, url: string | undefined) {
  if (!url) return
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/events/${orgId}/`
  const rest = url.startsWith(prefix) ? url.slice(prefix.length) : ""
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(rest)) {
    throw new UserError("Invalid event image.")
  }
}

export async function uploadEventImage(orgId: string, formData: FormData) {
  return run(async () => {
    const user = await requireUser()
    await requireOrgPermission(user.id, orgId, "event:create")
    const file = formData.get("file")
    if (!(file instanceof File) || file.size === 0) throw new UserError("Pick an image first.")
    if (file.size > MAX_EVENT_IMAGE_BYTES) throw new UserError("Image must be 5 MB or smaller.")
    const ext = EVENT_IMAGE_TYPES[file.type as keyof typeof EVENT_IMAGE_TYPES]
    if (!ext) throw new UserError("Image must be a JPEG, PNG, or WebP.")

    // New path per upload: no cache-busting needed, old URLs keep working.
    // ponytail: replaced images aren't deleted; sweep orphans if storage cost matters
    const path = `${orgId}/${randomUUID()}.${ext}`
    const { error } = await supabaseAdmin.storage
      .from("events")
      .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type })
    if (error) throw error
    const { publicUrl } = supabaseAdmin.storage.from("events").getPublicUrl(path).data
    return { ok: true, url: publicUrl }
  })
}

function invalidateEvents(orgId: string) {
  updateTag(cacheTags.events)
  updateTag(organizationEventsTag(orgId))
}

/** Loads the row's real org so a client can't pass someone else's event id. */
async function loadEvent(eventId: string) {
  const row = await db.query.event.findFirst({
    columns: { organizationId: true, thumbnailUrl: true },
    where: eq(event.id, eventId),
  })
  if (!row) throw new UserError("Event not found.")
  return row
}

export async function createEvent(orgId: string, input: EventInput) {
  return run(async () => {
    const user = await requireUser()
    await requireOrgPermission(user.id, orgId, "event:create")
    const data = eventFields.parse(input)
    assertOwnEventImage(orgId, data.thumbnailUrl)
    await db.insert(event).values({
      id: randomUUID(),
      organizationId: orgId,
      createdBy: user.id,
      ...data,
    })
    invalidateEvents(orgId)
  })
}

export async function updateEvent(eventId: string, input: EventInput) {
  return run(async () => {
    const user = await requireUser()
    const { organizationId, thumbnailUrl } = await loadEvent(eventId)
    await requireOrgPermission(user.id, organizationId, "event:edit")
    const data = eventFields.parse(input)
    // Keeping the current image (possibly seeded from elsewhere) is always fine.
    if (data.thumbnailUrl !== thumbnailUrl) assertOwnEventImage(organizationId, data.thumbnailUrl)
    await db
      .update(event)
      .set({
        ...data,
        endsAt: data.endsAt ?? null,
        thumbnailUrl: data.thumbnailUrl ?? null,
        updatedAt: new Date(),
      })
      .where(eq(event.id, eventId))
    invalidateEvents(organizationId)
  })
}

export async function deleteEvent(eventId: string) {
  return run(async () => {
    const user = await requireUser()
    const { organizationId } = await loadEvent(eventId)
    await requireOrgPermission(user.id, organizationId, "event:delete")
    await db.delete(event).where(eq(event.id, eventId))
    invalidateEvents(organizationId)
  })
}

// ---------------------------------------------------------------------------
// Announcements
// ---------------------------------------------------------------------------

const announcementFields = z.object({
  title: z.string().trim().min(1, "Title is required.").max(120),
  body: z.string().trim().min(1, "Write something to announce.").max(5000),
  eventId: z.string().max(64).nullish(),
})
export type AnnouncementInput = z.input<typeof announcementFields>

function invalidateAnnouncements(orgId: string) {
  updateTag(cacheTags.announcements)
  updateTag(organizationAnnouncementsTag(orgId))
}

/** A linked event must belong to the same org as the announcement. */
async function assertEventInOrg(orgId: string, eventId: string | null | undefined) {
  if (!eventId) return
  const row = await db.query.event.findFirst({
    columns: { id: true },
    where: and(eq(event.id, eventId), eq(event.organizationId, orgId)),
  })
  if (!row) throw new UserError("That event isn't part of this organization.")
}

async function loadAnnouncement(id: string) {
  const row = await db.query.announcement.findFirst({
    columns: { organizationId: true },
    where: eq(announcement.id, id),
  })
  if (!row) throw new UserError("Announcement not found.")
  return row
}

export async function createAnnouncement(orgId: string, input: AnnouncementInput) {
  return run(async () => {
    const user = await requireUser()
    await requireOrgPermission(user.id, orgId, "announcement:create")
    const data = announcementFields.parse(input)
    await assertEventInOrg(orgId, data.eventId)
    await db.insert(announcement).values({
      id: randomUUID(),
      organizationId: orgId,
      createdBy: user.id,
      ...data,
    })
    invalidateAnnouncements(orgId)
  })
}

export async function updateAnnouncement(id: string, input: AnnouncementInput) {
  return run(async () => {
    const user = await requireUser()
    const { organizationId } = await loadAnnouncement(id)
    await requireOrgPermission(user.id, organizationId, "announcement:edit")
    const data = announcementFields.parse(input)
    await assertEventInOrg(organizationId, data.eventId)
    await db
      .update(announcement)
      .set({ ...data, eventId: data.eventId ?? null, updatedAt: new Date() })
      .where(eq(announcement.id, id))
    invalidateAnnouncements(organizationId)
  })
}

export async function deleteAnnouncement(id: string) {
  return run(async () => {
    const user = await requireUser()
    const { organizationId } = await loadAnnouncement(id)
    await requireOrgPermission(user.id, organizationId, "announcement:delete")
    await db.delete(announcement).where(eq(announcement.id, id))
    invalidateAnnouncements(organizationId)
  })
}

// ---------------------------------------------------------------------------
// RSVP
// ---------------------------------------------------------------------------

/**
 * Members can RSVP to their org's events; anyone signed in can RSVP to a
 * public org's events (they're listed on Discover). null = not going.
 */
export async function setRsvp(eventId: string, status: "going" | "interested" | null) {
  return run(async () => {
    const user = await requireUser()
    const parsed = z.enum(["going", "interested"]).nullable().parse(status)

    const [row] = await db
      .select({
        status: event.status,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        visibility: organization.visibility,
        memberId: organizationMember.id,
      })
      .from(event)
      .innerJoin(organization, eq(organization.id, event.organizationId))
      .leftJoin(
        organizationMember,
        and(
          eq(organizationMember.organizationId, event.organizationId),
          eq(organizationMember.userId, user.id)
        )
      )
      .where(eq(event.id, eventId))
      .limit(1)

    if (!row || row.status !== "published") {
      throw new UserError("This event isn't open for RSVPs.")
    }
    if (!row.memberId && row.visibility !== "public") {
      throw new UserError("Join the organization to RSVP.")
    }
    if ((row.endsAt ?? row.startsAt) < new Date()) {
      throw new UserError("This event already happened.")
    }

    if (parsed === null) {
      await db
        .delete(eventRsvp)
        .where(and(eq(eventRsvp.eventId, eventId), eq(eventRsvp.userId, user.id)))
    } else {
      await db
        .insert(eventRsvp)
        .values({ eventId, userId: user.id, status: parsed })
        .onConflictDoUpdate({
          target: [eventRsvp.eventId, eventRsvp.userId],
          set: { status: parsed, updatedAt: new Date() },
        })
    }
    updateTag(cacheTags.events)
  })
}
