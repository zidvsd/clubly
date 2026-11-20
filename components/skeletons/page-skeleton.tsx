import { Skeleton } from "@/components/ui/skeleton"

/** Generic page placeholder: heading, subline, a few content rows. */
export function PageSkeleton() {
  return (
    <div className="container mx-auto flex flex-col gap-6 px-4 py-8 md:px-6" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-2xl" />
    </div>
  )
}
