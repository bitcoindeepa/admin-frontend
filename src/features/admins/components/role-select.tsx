import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import type { AdminRole } from "../types"

export const NO_ROLE = "__none__"

/** Pick a role; `allowNone` adds "No role" (signed in, no access). */
export function RoleSelect({
  id,
  roles,
  value,
  onChange,
  allowNone = false,
}: {
  id?: string
  roles: AdminRole[]
  value: string | null
  onChange: (roleId: string | null) => void
  allowNone?: boolean
}) {
  const items: Record<string, string> = {
    ...(allowNone ? { [NO_ROLE]: "No role (no access)" } : {}),
    ...Object.fromEntries(roles.map((r) => [r.id, r.name])),
  }
  return (
    <Select
      items={items}
      value={value ?? (allowNone ? NO_ROLE : null)}
      onValueChange={(next) =>
        onChange(next === NO_ROLE || next === null ? null : String(next))
      }
    >
      <SelectTrigger id={id} className="w-full" aria-label="Role">
        <SelectValue placeholder="Choose a role" />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([key, label]) => (
          <SelectItem key={key} value={key}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
