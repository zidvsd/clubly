import { OrgForm } from "@/components/manage/org-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function NewOrgPage() {
  return (
    <div className="container mx-auto flex justify-center px-4 py-10">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Start an organization</CardTitle>
          <CardDescription>
            You&apos;ll be its admin. You can invite officers once it&apos;s up.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OrgForm />
        </CardContent>
      </Card>
    </div>
  )
}
