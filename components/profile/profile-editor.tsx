"use client"

import { useState } from "react"
import { Pencil } from "lucide-react"
import { updateProfile } from "@/app/actions/profile-onboarding"
import { useAction } from "@/components/manage/use-action"
import { AvatarPicker } from "@/components/sections/onboarding/avatar-picker"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

type Profile = {
  userId: string
  displayName: string
  username: string | null
  bio: string | null
  pronouns: string | null
  school: string | null
  graduationYear: number | null
  avatarUrl: string | null
}

export function ProfileEditor({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl ?? "")
  const [pending, execute] = useAction()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" />}>
        <Pencil data-icon="inline-start" />
        Edit profile
      </SheetTrigger>
      <SheetContent className="overflow-y-auto">
        <form
          className="flex min-h-full flex-col"
          onSubmit={(ev) => {
            ev.preventDefault()
            const f = new FormData(ev.currentTarget)
            const text = (k: string) => String(f.get(k) ?? "").trim()
            const year = text("graduationYear")
            execute(
              () =>
                updateProfile({
                  displayName: text("displayName"),
                  username: text("username").toLowerCase(),
                  // "" clears a field; undefined would leave the old value.
                  bio: text("bio"),
                  pronouns: text("pronouns"),
                  school: text("school"),
                  graduationYear: year ? Number(year) : undefined,
                  avatarUrl: avatarUrl || undefined,
                }),
              { success: "Profile updated", onSuccess: () => setOpen(false) }
            )
          }}
        >
          <SheetHeader>
            <SheetTitle>Edit profile</SheetTitle>
            <SheetDescription>This is how other students see you.</SheetDescription>
          </SheetHeader>
          <FieldGroup className="px-4">
            <AvatarPicker
              displayName={profile.displayName}
              avatarUrl={avatarUrl}
              userId={profile.userId}
              onChange={setAvatarUrl}
            />
            <Field>
              <FieldLabel htmlFor="displayName">Name</FieldLabel>
              <Input
                id="displayName"
                name="displayName"
                required
                maxLength={60}
                defaultValue={profile.displayName}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                name="username"
                required
                pattern="[a-z0-9_]{3,24}"
                title="3–24 lowercase letters, numbers, or underscores"
                defaultValue={profile.username ?? ""}
              />
              <FieldDescription>Lowercase letters, numbers, and underscores.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="pronouns">Pronouns</FieldLabel>
              <Input
                id="pronouns"
                name="pronouns"
                maxLength={30}
                defaultValue={profile.pronouns ?? ""}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="bio">Bio</FieldLabel>
              <Textarea id="bio" name="bio" maxLength={500} defaultValue={profile.bio ?? ""} />
            </Field>
            <Field>
              <FieldLabel htmlFor="school">School</FieldLabel>
              <Input
                id="school"
                name="school"
                maxLength={120}
                defaultValue={profile.school ?? ""}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="graduationYear">Graduation year</FieldLabel>
              <Input
                id="graduationYear"
                name="graduationYear"
                type="number"
                inputMode="numeric"
                min={1900}
                max={2100}
                defaultValue={profile.graduationYear ?? ""}
              />
            </Field>
          </FieldGroup>
          <SheetFooter>
            <Button type="submit" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              Save changes
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
