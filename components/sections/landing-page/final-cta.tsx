import { ArrowRight } from "lucide-react"

export function FinalCta() {
  return (
    <section className="px-6 pb-28">
      <div className="mx-auto max-w-6xl rounded-4xl bg-primary px-8 py-20 text-center text-primary-foreground shadow-xl md:py-28">
        <h2 className="text-4xl leading-tight font-semibold tracking-tight md:text-6xl">
          Build a better organization experience.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg opacity-80">
          Join the first cohort of student organizations running on Waddlr.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#signup"
            className="group inline-flex items-center gap-2 rounded-full bg-sunbeam px-6 py-3 text-sm font-medium text-sunbeam-foreground shadow-md transition-colors hover:bg-sunbeam/90"
          >
            Create organization
            <ArrowRight className="size-4 transition-transform duration-200 ease-out-quart group-hover:translate-x-0.5" />
          </a>
          <a
            href="#login"
            className="inline-flex items-center gap-2 rounded-full border border-current/25 px-6 py-3 text-sm font-medium transition-colors hover:bg-current/10"
          >
            Join organization
          </a>
        </div>
      </div>
    </section>
  )
}
