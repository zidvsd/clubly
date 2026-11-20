"use client"

import { useState } from "react"
import Link from "next/link"
import { format, formatDistanceToNow } from "date-fns"
import { CalendarDays, Megaphone, Plus } from "lucide-react"
import {
  createAnnouncement,
  deleteAnnouncement,
  updateAnnouncement,
} from "@/app/actions/content"
import type { UserAnnouncement } from "@/lib/queries"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { ConfirmButton } from "./confirm-button"
import { useAction } from "./use-action"

export function AnnouncementsManager({
  orgId,
  announcements,
  canDelete,
  slug,
  events,
}: {
  orgId: string
  announcements: UserAnnouncement[]
  canDelete: boolean
  slug: string
  events: { id: string; title: string; startsAt: Date }[]
}) {
  const eventItems = [
    { label: "No linked event", value: null },
    ...events.map((e) => ({
      label: `${e.title} · ${format(e.startsAt, "MMM d")}`,
      value: e.id,
    })),
  ]
  const eventTitle = new Map(events.map((e) => [e.id, e.title]))
  // undefined = closed, null = creating
  const [editing, setEditing] = useState<UserAnnouncement | null | undefined>()
  const [pending, execute] = useAction()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">Announcements</h1>
          <p className="text-sm text-muted-foreground">
            Posted straight to your org&apos;s feed.
          </p>
        </div>
        <Button onClick={() => setEditing(null)}>
          <Plus data-icon="inline-start" />
          New announcement
        </Button>
      </div>

      {announcements.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Megaphone />
            </EmptyMedia>
            <EmptyTitle>Nothing announced yet</EmptyTitle>
            <EmptyDescription>
              Share news, reminders, or wins with your members.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          {announcements.map((a) => (
            <Card key={a.id}>
              <CardHeader>
                <CardTitle>{a.title}</CardTitle>
                <CardDescription className="text-data">
                  {formatDistanceToNow(a.createdAt, { addSuffix: true })}
                </CardDescription>
                <CardAction>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(a)}>
                    Edit
                  </Button>
                  {canDelete && (
                    <ConfirmButton
                      label="Delete"
                      title={`Delete “${a.title}”?`}
                      description="Members will no longer see this announcement."
                      disabled={pending}
                      onConfirm={() =>
                        execute(() => deleteAnnouncement(a.id), {
                          success: "Announcement deleted",
                        })
                      }
                    />
                  )}
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <p className="line-clamp-3 text-sm whitespace-pre-line text-muted-foreground">
                  {a.body}
                </p>
                {a.eventId && (
                  <Link
                    href={`/org/${slug}/events/${a.eventId}`}
                    className="flex w-fit items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    <CalendarDays className="size-4" />
                    {eventTitle.get(a.eventId) ?? "Linked event"}
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={editing !== undefined}
        onOpenChange={(open) => !open && setEditing(undefined)}
      >
        <DialogContent className="sm:max-w-lg">
          {editing !== undefined && (
            <form
              key={editing?.id ?? "new"}
              className="flex flex-col gap-6"
              onSubmit={(ev) => {
                ev.preventDefault()
                const f = new FormData(ev.currentTarget)
                const input = {
                  title: String(f.get("title") ?? ""),
                  body: String(f.get("body") ?? ""),
                  eventId: String(f.get("eventId") ?? "") || null,
                }
                execute(
                  () =>
                    editing
                      ? updateAnnouncement(editing.id, input)
                      : createAnnouncement(orgId, input),
                  {
                    success: editing ? "Announcement updated" : "Announcement posted",
                    onSuccess: () => setEditing(undefined),
                  }
                )
              }}
            >
              <DialogHeader>
                <DialogTitle>
                  {editing ? "Edit announcement" : "New announcement"}
                </DialogTitle>
                <DialogDescription>
                  Every member of your org will see this.
                </DialogDescription>
              </DialogHeader>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="title">Title</FieldLabel>
                  <Input
                    id="title"
                    name="title"
                    required
                    maxLength={120}
                    defaultValue={editing?.title}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="body">Message</FieldLabel>
                  <Textarea
                    id="body"
                    name="body"
                    required
                    rows={6}
                    maxLength={5000}
                    defaultValue={editing?.body}
                  />
                </Field>
                {events.length > 0 && (
                  <Field>
                    <FieldLabel htmlFor="eventId">Linked event</FieldLabel>
                    <Select
                      name="eventId"
                      items={eventItems}
                      defaultValue={editing?.eventId ?? null}
                    >
                      <SelectTrigger id="eventId">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {eventItems.map((i) => (
                            <SelectItem key={i.value ?? "none"} value={i.value}>
                              {i.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FieldDescription>Members can tap through to the event and RSVP.</FieldDescription>
                  </Field>
                )}
              </FieldGroup>
              <DialogFooter>
                <Button type="submit" disabled={pending}>
                  {pending && <Spinner data-icon="inline-start" />}
                  {editing ? "Save changes" : "Post"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
