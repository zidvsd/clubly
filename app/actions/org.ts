"use server"

import { randomUUID } from "node:crypto"
import { updateTag } from "next/cache"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "@/lib/db"
import {
  organization,
  organizationJoinRequest,
  organizationMember,
} from "@/lib/db/schema"
import { requireOrgPermission } from "@/lib/permission"
import { requireUser, run, UserError } from "@/lib/action-utils"
import { toSlug, validateSlug } from "@/lib/slug"
import {
  cacheTags,
  organizationMembersTag,
  organizationSlugTag,
  organizationTag,
  userOrganizationsTag,
  viewerRoleTag,
} from "@/lib/queries/cache-tags"

function invalidateMembers(orgId: string, userId?: string) {
  updateTag(cacheTags.organizationMembers)
  updateTag(organizationMembersTag(orgId))
  if (userId) {
    updateTag(userOrganizationsTag(userId))
    updateTag(viewerRoleTag(orgId, userId))
  }
}

// ---------------------------------------------------------------------------
// Org creation (self-serve: creator becomes organization_admin)
// ---------------------------------------------------------------------------

const orgFields = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters.").max(80),
  description: z.string().trim().max(1000).optional(),
  visibility: z.enum(["public", "private", "unlisted"]),
  joinPolicy: z.enum(["open", "approval_required", "invite_only"]),
})

export async function createOrganization(input: z.input<typeof orgFields>) {
  return run(async () => {
    const user = await requireUser()
    const data = orgFields.parse(input)
    const slug = toSlug(data.name)
    const valid = validateSlug(slug)
    if (!valid.valid) throw new UserError(valid.reason)

    const taken = await db.query.organization.findFirst({
      columns: { id: true },
      where: eq(organization.slug, slug),
    })
    if (taken) throw new UserError("An organization with that name already exists.")

    const orgId = randomUUID()
    await db.transaction(async (tx) => {
      await tx.insert(organization).values({ id: orgId, slug, ownerId: user.id, ...data })
      await tx.insert(organizationMember).values({
        id: randomUUID(),
        userId: user.id,
        organizationId: orgId,
        role: "organization_admin",
      })
    })

    updateTag(cacheTags.organizations)
    invalidateMembers(orgId, user.id)
    return { ok: true, slug }
  })
}

export async function updateOrganization(orgId: string, input: z.input<typeof orgFields>) {
  return run(async () => {
    const user = await requireUser()
    await requireOrgPermission(user.id, orgId, "org:edit_settings")
    const data = orgFields.parse(input)

    // Slug stays fixed after creation so shared links don't break.
    const [org] = await db
      .update(organization)
      .set(data)
      .where(eq(organization.id, orgId))
      .returning({ slug: organization.slug })

    updateTag(cacheTags.organizations)
    updateTag(organizationTag(orgId))
    if (org) updateTag(organizationSlugTag(org.slug))
  })
}

// ---------------------------------------------------------------------------
// Joining
// ---------------------------------------------------------------------------

export async function joinOrganization(orgId: string, message?: string) {
  return run(async () => {
    const user = await requireUser()
    const org = await db.query.organization.findFirst({
      columns: { joinPolicy: true },
      where: eq(organization.id, orgId),
    })
    if (!org) throw new UserError("Organization not found.")

    if (org.joinPolicy === "invite_only") {
      throw new UserError("This organization is invite only.")
    }

    if (org.joinPolicy === "open") {
      await db
        .insert(organizationMember)
        .values({ id: randomUUID(), userId: user.id, organizationId: orgId })
        .onConflictDoNothing()
      invalidateMembers(orgId, user.id)
      return
    }

    // approval_required: the partial unique index makes a duplicate pending
    // request a no-op.
    await db
      .insert(organizationJoinRequest)
      .values({
        id: randomUUID(),
        userId: user.id,
        organizationId: orgId,
        message: z.string().trim().max(500).optional().parse(message) || null,
      })
      .onConflictDoNothing()
  })
}

export async function reviewJoinRequest(requestId: string, approve: boolean) {
  return run(async () => {
    const user = await requireUser()
    const request = await db.query.organizationJoinRequest.findFirst({
      where: and(
        eq(organizationJoinRequest.id, requestId),
        eq(organizationJoinRequest.status, "pending")
      ),
    })
    if (!request) throw new UserError("That request was already handled.")

    await requireOrgPermission(
      user.id,
      request.organizationId,
      approve ? "join_request:approve" : "join_request:reject"
    )

    await db.transaction(async (tx) => {
      await tx
        .update(organizationJoinRequest)
        .set({
          status: approve ? "approved" : "rejected",
          reviewedById: user.id,
          reviewedAt: new Date(),
        })
        .where(eq(organizationJoinRequest.id, requestId))
      if (approve) {
        await tx
          .insert(organizationMember)
          .values({
            id: randomUUID(),
            userId: request.userId,
            organizationId: request.organizationId,
          })
          .onConflictDoNothing()
      }
    })

    if (approve) invalidateMembers(request.organizationId, request.userId)
  })
}

// ---------------------------------------------------------------------------
// Member management (organization_admin only)
// ---------------------------------------------------------------------------

async function loadManagedMember(memberId: string, actorId: string) {
  const member = await db.query.organizationMember.findFirst({
    where: eq(organizationMember.id, memberId),
  })
  if (!member) throw new UserError("Member not found.")
  await requireOrgPermission(actorId, member.organizationId, "org:manage_members")

  const org = await db.query.organization.findFirst({
    columns: { ownerId: true },
    where: eq(organization.id, member.organizationId),
  })
  if (org?.ownerId === member.userId) {
    throw new UserError("The organization owner can't be changed or removed.")
  }
  return member
}

export async function updateMemberRole(
  memberId: string,
  role: "organization_admin" | "officer" | "member"
) {
  return run(async () => {
    const user = await requireUser()
    const parsedRole = z.enum(["organization_admin", "officer", "member"]).parse(role)
    const member = await loadManagedMember(memberId, user.id)
    await db
      .update(organizationMember)
      .set({ role: parsedRole })
      .where(eq(organizationMember.id, memberId))
    invalidateMembers(member.organizationId, member.userId)
  })
}

export async function removeMember(memberId: string) {
  return run(async () => {
    const user = await requireUser()
    const member = await loadManagedMember(memberId, user.id)
    await db.delete(organizationMember).where(eq(organizationMember.id, memberId))
    invalidateMembers(member.organizationId, member.userId)
  })
}
