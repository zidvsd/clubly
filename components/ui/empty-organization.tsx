import Link from "next/link"
import { Building2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

/** First-run state: the one place a new member is told what to do next. */
export function EmptyOrganization() {
  return (
    <Empty className="border border-dashed bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="bg-accent text-primary">
          <Building2 />
        </EmptyMedia>
        <EmptyTitle>Join your first organization</EmptyTitle>
        <EmptyDescription>
          Find your org on Waddlr to get its events and announcements here. If
          it isn&apos;t listed yet, you can set it up yourself.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row flex-wrap justify-center gap-2">
        <Button nativeButton={false} render={<Link href="/discover?tab=orgs" />}>
          Browse organizations
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/org/new" />}
        >
          <Plus data-icon="inline-start" />
          Create an organization
        </Button>
      </EmptyContent>
    </Empty>
  )
}
