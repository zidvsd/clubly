"use client"

import { format } from "date-fns"
import { removeMember, updateMemberRole } from "@/app/actions/org"
import type { ManageMember } from "@/lib/queries/manage"
import type { OrganizationRole } from "@/lib/db/schema/organization"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ConfirmButton } from "./confirm-button"
import { useAction } from "./use-action"

const ROLE_ITEMS = [
  { label: "Admin", value: "organization_admin" },
  { label: "Officer", value: "officer" },
  { label: "Member", value: "member" },
] as const
const ROLE_LABEL = Object.fromEntries(ROLE_ITEMS.map((r) => [r.value, r.label]))

export function MembersTable({
  members,
  ownerId,
  canManage,
}: {
  members: ManageMember[]
  ownerId: string
  canManage: boolean
}) {
  const [pending, execute] = useAction()

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Member</TableHead>
          <TableHead className="hidden md:table-cell">Joined</TableHead>
          <TableHead>Role</TableHead>
          {canManage && <TableHead className="text-right">Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((m) => {
          const name = m.displayName ?? m.name
          const isOwner = m.userId === ownerId
          const editable = canManage && !isOwner
          return (
            <TableRow key={m.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="size-8">
                    {m.avatarUrl && <AvatarImage src={m.avatarUrl} alt={name} />}
                    <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {m.username ? `@${m.username}` : m.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden text-data md:table-cell">
                {format(m.joinedAt, "MMM d, yyyy")}
              </TableCell>
              <TableCell>
                {editable ? (
                  <Select
                    items={ROLE_ITEMS}
                    value={m.role}
                    disabled={pending}
                    onValueChange={(role) =>
                      role &&
                      role !== m.role &&
                      execute(
                        () => updateMemberRole(m.id, role as OrganizationRole),
                        { success: `${name} is now ${ROLE_LABEL[role]}` }
                      )
                    }
                  >
                    <SelectTrigger size="sm" aria-label={`Role for ${name}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {ROLE_ITEMS.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={m.role === "member" ? "secondary" : "default"}>
                    {isOwner ? "Owner" : ROLE_LABEL[m.role]}
                  </Badge>
                )}
              </TableCell>
              {canManage && (
                <TableCell className="text-right">
                  {editable && (
                    <ConfirmButton
                      label="Remove"
                      title={`Remove ${name}?`}
                      description="They'll lose access to members-only content. They can request to join again."
                      disabled={pending}
                      onConfirm={() =>
                        execute(() => removeMember(m.id), {
                          success: `${name} removed`,
                        })
                      }
                    />
                  )}
                </TableCell>
              )}
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
