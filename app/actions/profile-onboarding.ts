// actions/profile.ts
"use server"

import { updateTag } from "next/cache"
import { db } from "@/lib/db"
import { profile } from "@/lib/db/schema/profile"
import { eq } from "drizzle-orm"
import { getCurrentUser } from "@/lib/auth/get-session"
import { profileTag } from "@/lib/queries/cache-tags"
import { run, UserError } from "@/lib/action-utils"
type CompleteOnboardingInput = {
  displayName: string
  username: string
  bio?: string
  pronouns?: string
  school?: string
  graduationYear?: number
  avatarUrl?: string
}

export async function completeOnboarding(input: CompleteOnboardingInput) {
  return saveProfile(input)
}

/** Profile edits after onboarding; returns errors instead of throwing. */
export async function updateProfile(input: CompleteOnboardingInput) {
  return run(async () => {
    await saveProfile(input)
  })
}

async function saveProfile(input: CompleteOnboardingInput) {
  const user = await getCurrentUser()
  if (!user) throw new UserError("Not authenticated")

  // Username format check mirrors the client-side validation — never
  // trust the client alone.
  if (!/^[a-z0-9_]{3,24}$/.test(input.username)) {
    throw new UserError("Invalid username format")
  }

  const tooLong = (value: string | undefined, max: number) =>
    value !== undefined && (typeof value !== "string" || value.length > max)
  if (
    typeof input.displayName !== "string" ||
    !input.displayName.trim() ||
    tooLong(input.displayName, 60) ||
    tooLong(input.bio, 500) ||
    tooLong(input.pronouns, 30) ||
    tooLong(input.school, 120)
  ) {
    throw new UserError("Invalid profile details")
  }

  if (
    input.graduationYear !== undefined &&
    (!Number.isInteger(input.graduationYear) ||
      input.graduationYear < 1900 ||
      input.graduationYear > 2100)
  ) {
    throw new UserError("Invalid graduation year")
  }

  // The only avatar a user can set here is the one uploadAvatar() stored for
  // them; anything else would let them point other viewers at arbitrary URLs.
  const ownAvatarUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${user.id}/avatar.jpg`
  // The picker appends ?t=<timestamp> to bust the browser cache; allow only that.
  if (
    input.avatarUrl !== undefined &&
    !(
      input.avatarUrl.startsWith(ownAvatarUrl) &&
      /^(\?t=\d+)?$/.test(input.avatarUrl.slice(ownAvatarUrl.length))
    )
  ) {
    throw new UserError("Invalid avatar")
  }

  const existing = await db.query.profile.findFirst({
    where: eq(profile.username, input.username),
  })
  if (existing && existing.userId !== user.id) {
    throw new UserError("That username is already taken")
  }

  const [updated] = await db
    .insert(profile)
    .values({
      userId: user.id,
      displayName: input.displayName,
      username: input.username,
      bio: input.bio,
      pronouns: input.pronouns,
      school: input.school,
      graduationYear: input.graduationYear,
      avatarUrl: input.avatarUrl,
      onboardingCompleted: true,
    })
    .onConflictDoUpdate({
      target: profile.userId,
      set: {
        displayName: input.displayName,
        username: input.username,
        bio: input.bio,
        pronouns: input.pronouns,
        school: input.school,
        graduationYear: input.graduationYear,
        avatarUrl: input.avatarUrl,
        onboardingCompleted: true,
        updatedAt: new Date(),
      },
    })
    .returning()

  updateTag(profileTag(user.id))
  return updated
}
