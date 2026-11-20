"use client"

import Link from "next/link"
import { joinOrganization } from "@/app/actions/org"
import { useAction } from "@/components/manage/use-action"
import { Button } from "./button"
import { Spinner } from "./spinner"

type Props = {
  orgId: string
  slug: string
  canManage: boolean
  isMember: boolean
  hasPendingRequest: boolean
  joinPolicy: "open" | "approval_required" | "invite_only"
}

export function JoinOrManageButton({
  orgId,
  slug,
  canManage,
  isMember,
  hasPendingRequest,
  joinPolicy,
}: Props) {
  const [pending, execute] = useAction()

  if (canManage) {
    return <Button nativeButton={false} render={<Link href={`/org/${slug}/manage`} />}>Manage</Button>
  }
  if (isMember || joinPolicy === "invite_only") return null
  if (hasPendingRequest) {
    return (
      <Button variant="outline" disabled>
        Request sent
      </Button>
    )
  }

  const open = joinPolicy === "open"
  return (
    <Button
      disabled={pending}
      onClick={() =>
        execute(() => joinOrganization(orgId), {
          success: open ? "Welcome aboard 🐧" : "Request sent. An officer will review it soon.",
        })
      }
    >
      {pending && <Spinner data-icon="inline-start" />}
      {open ? "Join" : "Request to join"}
    </Button>
  )
}
