"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import type { ActionResult } from "@/lib/action-utils"

/** Runs a server action in a transition and toasts the outcome. */
export function useAction() {
  const [pending, startTransition] = useTransition()

  function execute(
    action: () => Promise<ActionResult>,
    opts: { success?: string; onSuccess?: (result: ActionResult) => void } = {}
  ) {
    startTransition(async () => {
      const result = await action()
      if ("error" in result) {
        toast.error(result.error)
        return
      }
      if (opts.success) toast.success(opts.success)
      opts.onSuccess?.(result)
    })
  }

  return [pending, execute] as const
}
