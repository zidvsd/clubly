"use client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { authClient } from "@/lib/auth/auth-client"
import { useState, useRef } from "react"
import { Spinner } from "../ui/spinner"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Google redirects away on success, so only the failure path needs feedback.
  async function handleGoogleLogin() {
    setError(null)
    setGoogleLoading(true)
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/dashboard`,
    })
    if (error) {
      toast.error("Couldn't reach Google. Try again, or log in with email.")
      setGoogleLoading(false)
    }
  }
  async function handleEmailPasswordLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)

    const email = formData.get("email") as string
    const password = formData.get("password") as string

    setError(null)
    setLoading(true)
    try {
      const { error } = await authClient.signIn.email({ email, password })

      if (error) {
        setError(
          error.status === 401 || error.code === "INVALID_EMAIL_OR_PASSWORD"
            ? "That email and password don't match. Check them and try again."
            : "Couldn't log you in. Check your connection and try again."
        )
        return
      }
      formRef.current?.reset()
      router.push("/dashboard")
      router.refresh()
    } catch {
      setError("Couldn't log you in. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>Log in to see what your orgs are up to.</CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} onSubmit={handleEmailPasswordLogin}>
            <FieldGroup>
              <Field>
                <Button
                  onClick={handleGoogleLogin}
                  disabled={loading || googleLoading}
                  variant="outline"
                  type="button"
                >
                  {googleLoading ? (
                    <>
                      <Spinner />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                          fill="currentColor"
                        />
                      </svg>
                      Continue with Google
                    </>
                  )}
                </Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Or continue with
              </FieldSeparator>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  name="email"
                  id="email"
                  type="email"
                  placeholder="you@school.edu.ph"
                  autoComplete="email"
                  aria-invalid={!!error || undefined}
                  required
                />
              </Field>
              <Field data-invalid={!!error || undefined}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  name="password"
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={!!error || undefined}
                  aria-describedby={error ? "login-error" : undefined}
                  required
                />
                {error && <FieldError id="login-error">{error}</FieldError>}
              </Field>
              <Field>
                <Button disabled={loading || googleLoading} type="submit">
                  {loading ? (
                    <>
                      <Spinner />
                      Logging in…
                    </>
                  ) : (
                    "Log in"
                  )}
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account?{" "}
                  <Link href="/signup">Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By continuing, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  )
}
