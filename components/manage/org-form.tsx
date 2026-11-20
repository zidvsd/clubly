"use client"

import { useRouter } from "next/navigation"
import { createOrganization, updateOrganization } from "@/app/actions/org"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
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
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "./use-action"

const VISIBILITY = [
  { label: "Public — anyone can find and view it", value: "public" },
  { label: "Unlisted — only people with the link", value: "unlisted" },
  { label: "Private — members only", value: "private" },
] as const

const JOIN_POLICY = [
  { label: "Open — anyone can join instantly", value: "open" },
  { label: "Approval required — officers review requests", value: "approval_required" },
  { label: "Invite only — no join button", value: "invite_only" },
] as const

type OrgValues = {
  name: string
  description: string | null
  visibility: (typeof VISIBILITY)[number]["value"]
  joinPolicy: (typeof JOIN_POLICY)[number]["value"]
}

/** Without `orgId` it creates a new org; with it, it edits that org's settings. */
export function OrgForm({ orgId, initial }: { orgId?: string; initial?: OrgValues }) {
  const router = useRouter()
  const [pending, execute] = useAction()

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(ev) => {
        ev.preventDefault()
        const f = new FormData(ev.currentTarget)
        const input = {
          name: String(f.get("name") ?? ""),
          description: String(f.get("description") ?? "") || undefined,
          visibility: f.get("visibility") as OrgValues["visibility"],
          joinPolicy: f.get("joinPolicy") as OrgValues["joinPolicy"],
        }
        if (orgId) {
          execute(() => updateOrganization(orgId, input), { success: "Settings saved" })
        } else {
          execute(() => createOrganization(input), {
            success: "Your org is live 🐧",
            onSuccess: (r) => "slug" in r && router.push(`/org/${r.slug}/manage`),
          })
        }
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            minLength={3}
            maxLength={80}
            defaultValue={initial?.name}
          />
          {!orgId && (
            <FieldDescription>
              Your org&apos;s link is made from this name and can&apos;t be changed later.
            </FieldDescription>
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea
            id="description"
            name="description"
            maxLength={1000}
            defaultValue={initial?.description ?? ""}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="visibility">Visibility</FieldLabel>
          <Select
            name="visibility"
            items={VISIBILITY}
            defaultValue={initial?.visibility ?? "public"}
          >
            <SelectTrigger id="visibility">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {VISIBILITY.map((v) => (
                  <SelectItem key={v.value} value={v.value}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="joinPolicy">Who can join</FieldLabel>
          <Select
            name="joinPolicy"
            items={JOIN_POLICY}
            defaultValue={initial?.joinPolicy ?? "approval_required"}
          >
            <SelectTrigger id="joinPolicy">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {JOIN_POLICY.map((j) => (
                  <SelectItem key={j.value} value={j.value}>
                    {j.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>
      <div>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {orgId ? "Save changes" : "Create organization"}
        </Button>
      </div>
    </form>
  )
}
