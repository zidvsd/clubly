import { ArrowRight, QrCode, Users } from "lucide-react"
import { FloatingCard } from "./common"
import Image from "next/image"

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-24 md:pt-28 md:pb-32">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-[2.75rem] leading-[1.05] font-semibold tracking-[-0.035em] text-foreground sm:text-6xl md:text-7xl">
            Run your student organization like a{" "}
            <span className="text-primary">professional team.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            Manage members, events, announcements, attendance, certificates and
            your organization&apos;s online presence — in one beautifully
            designed platform.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#signup"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Create your organization
              <ArrowRight className="size-4 transition-transform duration-200 ease-out-quart group-hover:translate-x-0.5" />
            </a>
            <a
              href="#discover"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Explore organizations
            </a>
          </div>
          <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span className="size-1.5 rounded-full bg-sunbeam" aria-hidden />
            Now inviting founding organizations
          </p>
        </div>

        <div className="relative mx-auto mt-16 max-w-6xl md:mt-20">
          <div className="surface-card overflow-hidden rounded-3xl ring-1 ring-border">
            <Image
              src="https://placehold.co/600x400"
              alt="Waddlr organization portal for Computer Society"
              width={1600}
              height={1200}
              className="h-auto w-full"
            />
          </div>

          <FloatingCard className="top-[18%] left-[-2%] hidden lg:block">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-full bg-accent">
                <Users className="size-4 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">New members</div>
                <div className="text-sm font-semibold text-foreground">
                  +248 this week
                </div>
              </div>
            </div>
          </FloatingCard>
          <FloatingCard className="top-[55%] right-[-2%] hidden lg:block">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-full bg-accent">
                <QrCode className="size-4 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Attendance</div>
                <div className="text-sm font-semibold text-foreground">
                  94% check-in rate
                </div>
              </div>
            </div>
          </FloatingCard>
        </div>
      </div>
    </section>
  )
}
