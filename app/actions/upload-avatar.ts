"use server"
import { supabaseAdmin } from "@/lib/supabase/admin"
import { getServerSession } from "@/lib/auth/get-session"

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"])

export async function uploadAvatar(formData: FormData) {
  const session = await getServerSession()

  if (!session) {
    throw new Error("Unauthorized")
  }

  const file = formData.get("file")

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("No file")
  }

  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error("Avatar must be 2 MB or smaller")
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Avatar must be a JPEG, PNG, WebP, or GIF image")
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  const path = `${session.user.id}/avatar.jpg`

  const { error } = await supabaseAdmin.storage
    .from("avatars")
    .upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    })

  if (error) {
    console.error("Avatar upload failed", error)
    throw new Error("Avatar upload failed")
  }

  const {
    data: { publicUrl },
  } = supabaseAdmin.storage.from("avatars").getPublicUrl(path)

  return publicUrl
}
