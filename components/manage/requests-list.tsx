"use client"

import { formatDistanceToNow } from "date-fns"
import { UserPlus } from "lucide-react"
import { reviewJoinRequest } from "@/app/actions/org"
import type { PendingJoinRequest } from "@/lib/queries/manage"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { useAction } from "./use-action"

export function RequestsList({ requests }: { requests: PendingJoinRequest[] }) {
  const [pending, execute] = useAction()

  if (requests.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserPlus />
          </EmptyMedia>
          <EmptyTitle>All caught up</EmptyTitle>
          <EmptyDescription>No one is waiting to join right now.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {requests.map((r) => {
        const name = r.displayName ?? r.name
        return (
          <Card key={r.id}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Avatar className="size-9">
                  {r.avatarUrl && <AvatarImage src={r.avatarUrl} alt={name} />}
                  <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <CardTitle className="truncate">{name}</CardTitle>
                  <CardDescription className="text-data">
                    {formatDistanceToNow(r.createdAt, { addSuffix: true })}
                  </CardDescription>
                </div>
              </div>
              <CardAction className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    execute(() => reviewJoinRequest(r.id, false), {
                      success: `Declined ${name}`,
                    })
                  }
                >
                  Decline
                </Button>
                <Button
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    execute(() => reviewJoinRequest(r.id, true), {
                      success: `${name} joined`,
                    })
                  }
                >
                  Approve
                </Button>
              </CardAction>
            </CardHeader>
            {r.message && (
              <CardContent>
                <p className="text-sm whitespace-pre-line text-muted-foreground">
                  {r.message}
                </p>
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}
