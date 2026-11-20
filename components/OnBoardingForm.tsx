// components/onboarding/onboarding-view.tsx
//
// Client component. Receives userId as a prop from the server page
// instead of re-fetching the session client-side via useCurrentUser() —
// the server component already resolved it.

"use client"

import { useEffect, useRef } from "react"
import Logo from "@/components/ui/logo"
import { authClient } from "@/lib/auth/auth-client"
import { useOnboardingForm } from "@/hooks/use-onboarding-form"
import { OnboardingForm } from "@/components/forms/onboarding-form"
import { ProfilePreviewCard } from "@/components/sections/onboarding/profile-view-card"

export function OnboardingView({ userId }: { userId: string }) {
  const { form, errors, isPending, update, updateUsername, handleSubmit } =
    useOnboardingForm()

  // Signup already asked for a name; don't make people type it twice.
  const { data: session } = authClient.useSession()
  const prefilled = useRef(false)
  useEffect(() => {
    const name = session?.user.name?.trim()
    if (!prefilled.current && name && !form.displayName) {
      prefilled.current = true
      update("displayName", name)
    }
  }, [session, form.displayName, update])

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen w-full grid-cols-1 lg:grid-cols-[1fr_0.5fr]">
        {/* ---------- Form column ---------- */}
        <div className="flex flex-col justify-center px-6 py-16 sm:px-12">
          <div className="mx-auto w-full max-w-md">
            <Logo size={40} className="rounded-lg" />
            <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
              Set up your profile
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              This is how your orgs and fellow members will know you. You can
              change any of this later.
            </p>

            <OnboardingForm
              userId={userId}
              form={form}
              errors={errors}
              isPending={isPending}
              update={update}
              updateUsername={updateUsername}
              handleSubmit={handleSubmit}
            />
          </div>
        </div>

        {/* ---------- Live preview column ---------- */}
        <div
          className="hidden border-l border-border bg-accent lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-8"
        >
          <p className="mr-auto mb-4 text-sm font-medium text-muted-foreground">
            How members see you
          </p>
          <ProfilePreviewCard form={form} />
        </div>
      </div>
    </div>
  )
}
