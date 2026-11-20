"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "sonner"
import { format } from "date-fns"
import { CalendarDays, ImagePlus, Plus, X } from "lucide-react"
import {
  createEvent,
  deleteEvent,
  updateEvent,
  uploadEventImage,
} from "@/app/actions/content"
import type { ManageEvent } from "@/lib/queries/manage"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { ConfirmButton } from "./confirm-button"
import { useAction } from "./use-action"

const STATUS_ITEMS = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Cancelled", value: "cancelled" },
] as const

const STATUS_VARIANT = {
  draft: "outline",
  published: "default",
  cancelled: "destructive",
} as const

/** Date -> value for <input type="datetime-local"> in the viewer's timezone. */
function toLocalInput(date: Date | null) {
  if (!date) return ""
  const d = new Date(date)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16)
}

export function EventsManager({
  orgId,
  slug,
  events,
}: {
  orgId: string
  slug: string
  events: ManageEvent[]
}) {
  // undefined = closed, null = creating, event = editing
  const [editing, setEditing] = useState<ManageEvent | null | undefined>()
  const [pending, execute] = useAction()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">Events</h1>
          <p className="text-sm text-muted-foreground">
            Drafts are only visible here until you publish them.
          </p>
        </div>
        <Button onClick={() => setEditing(null)}>
          <Plus data-icon="inline-start" />
          New event
        </Button>
      </div>

      {events.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarDays />
            </EmptyMedia>
            <EmptyTitle>No events yet</EmptyTitle>
            <EmptyDescription>
              Create your first event to let members know what&apos;s coming up.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>When</TableHead>
              <TableHead className="hidden md:table-cell">Where</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden sm:table-cell">RSVPs</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="max-w-48 truncate font-medium">
                  <Link
                    href={`/org/${slug}/events/${e.id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {e.title}
                  </Link>
                </TableCell>
                <TableCell className="text-data">
                  {format(e.startsAt, "MMM d, yyyy · h:mm a")}
                </TableCell>
                <TableCell className="hidden max-w-40 truncate md:table-cell">
                  {e.location ?? "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[e.status]}>{e.status}</Badge>
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                  <span className="text-data text-foreground">{e.going}</span> going ·{" "}
                  <span className="text-data">{e.interested}</span> interested
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(e)}>
                    Edit
                  </Button>
                  <ConfirmButton
                    label="Delete"
                    title={`Delete “${e.title}”?`}
                    description="This removes the event for everyone. Announcements linked to it stay but lose the link."
                    disabled={pending}
                    onConfirm={() =>
                      execute(() => deleteEvent(e.id), { success: "Event deleted" })
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog
        open={editing !== undefined}
        onOpenChange={(open) => !open && setEditing(undefined)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {editing !== undefined && (
            <EventForm
              orgId={orgId}
              key={editing?.id ?? "new"}
              event={editing}
              pending={pending}
              onSubmit={(input) =>
                execute(
                  () => (editing ? updateEvent(editing.id, input) : createEvent(orgId, input)),
                  {
                    success: editing ? "Event updated" : "Event created",
                    onSuccess: () => setEditing(undefined),
                  }
                )
              }
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function EventForm({
  orgId,
  event,
  pending,
  onSubmit,
}: {
  orgId: string
  event: ManageEvent | null
  pending: boolean
  onSubmit: (input: Parameters<typeof createEvent>[1]) => void
}) {
  const [image, setImage] = useState(event?.thumbnailUrl ?? "")
  const [uploading, startUpload] = useTransition()

  function upload(file: File | undefined) {
    if (!file) return
    const fd = new FormData()
    fd.append("file", file)
    startUpload(async () => {
      const r = await uploadEventImage(orgId, fd)
      if ("error" in r) toast.error(r.error)
      else if (r.url) setImage(r.url)
    })
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(ev) => {
        ev.preventDefault()
        const f = new FormData(ev.currentTarget)
        const str = (k: string) => (f.get(k) as string) || undefined
        const iso = (k: string) => {
          const v = str(k)
          return v ? new Date(v).toISOString() : undefined
        }
        onSubmit({
          title: str("title") ?? "",
          description: str("description"),
          location: str("location"),
          startsAt: iso("startsAt") ?? "",
          endsAt: iso("endsAt"),
          status: (str("status") ?? "draft") as "draft",
          thumbnailUrl: image || undefined,
        })
      }}
    >
      <DialogHeader>
        <DialogTitle>{event ? "Edit event" : "New event"}</DialogTitle>
        <DialogDescription>
          Times use your device&apos;s timezone.
        </DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="image">Cover image</FieldLabel>
          {image ? (
            <div className="relative aspect-[2/1] overflow-hidden rounded-xl bg-muted">
              <Image src={image} alt="" fill sizes="480px" className="object-cover" />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => setImage("")}
              >
                <X data-icon="inline-start" />
                Remove
              </Button>
            </div>
          ) : (
            <label
              htmlFor="image"
              className="flex aspect-[2/1] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border text-sm text-muted-foreground transition-colors hover:bg-muted/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              {uploading ? <Spinner /> : <ImagePlus className="size-5" />}
              {uploading ? "Uploading…" : "Add a cover image"}
              <span className="text-xs">JPEG, PNG, or WebP · up to 5 MB</span>
            </label>
          )}
          <input
            id="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              upload(e.target.files?.[0])
              e.target.value = ""
            }}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="title">Title</FieldLabel>
          <Input id="title" name="title" required maxLength={120} defaultValue={event?.title} />
        </Field>
        <Field>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea
            id="description"
            name="description"
            maxLength={5000}
            defaultValue={event?.description ?? ""}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="location">Location</FieldLabel>
          <Input
            id="location"
            name="location"
            maxLength={200}
            defaultValue={event?.location ?? ""}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="startsAt">Starts</FieldLabel>
            <Input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              required
              defaultValue={toLocalInput(event?.startsAt ?? null)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="endsAt">Ends</FieldLabel>
            <Input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              defaultValue={toLocalInput(event?.endsAt ?? null)}
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor="status">Status</FieldLabel>
          <Select
            name="status"
            items={STATUS_ITEMS}
            defaultValue={event?.status ?? "draft"}
          >
            <SelectTrigger id="status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {STATUS_ITEMS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>
      <DialogFooter>
        <Button type="submit" disabled={pending || uploading}>
          {(pending || uploading) && <Spinner data-icon="inline-start" />}
          {uploading ? "Uploading…" : event ? "Save changes" : "Create event"}
        </Button>
      </DialogFooter>
    </form>
  )
}
