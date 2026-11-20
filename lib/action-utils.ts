import { refresh } from "next/cache"
import { z } from "zod"
import { getCurrentUser } from "@/lib/auth/get-session"
import { PermissionError } from "@/lib/permission"

export type ActionResult =
  | { error: string }
  | { ok: true; slug?: string; url?: string }

/** For use inside server actions only. Turns thrown errors into a message the client can toast. */
export async function run(fn: () => Promise<ActionResult | void>): Promise<ActionResult> {
  try {
    const result = (await fn()) ?? { ok: true }
    refresh() // manage pages read uncached data; re-render the current route
    return result
  } catch (e) {
    if (e instanceof PermissionError) return { error: "You don't have permission to do that." }
    if (e instanceof z.ZodError) return { error: e.issues[0]?.message ?? "Invalid input." }
    if (e instanceof UserError) return { error: e.message }
    console.error(e)
    return { error: "Something went wrong. Try again." }
  }
}
export class UserError extends Error {}

export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) throw new UserError("Please log in first.")
  return user
}

