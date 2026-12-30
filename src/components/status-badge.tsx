import {
  CheckCircle2Icon,
  ClockIcon,
  MinusCircleIcon,
  XCircleIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type StatusTone = "success" | "pending" | "neutral" | "danger"

const toneClass: Record<StatusTone, string> = {
  success:
    "border-green-200 bg-green-500/10 text-green-700 dark:border-green-800 dark:text-green-400",
  pending:
    "border-yellow-200 bg-yellow-500/10 text-yellow-700 dark:border-yellow-800 dark:text-yellow-400",
  neutral:
    "border-gray-200 bg-gray-500/10 text-gray-700 dark:border-gray-800 dark:text-gray-400",
  danger:
    "border-red-200 bg-red-500/10 text-red-700 dark:border-red-800 dark:text-red-400",
}

const toneIcon = {
  success: CheckCircle2Icon,
  pending: ClockIcon,
  neutral: MinusCircleIcon,
  danger: XCircleIcon,
} satisfies Record<StatusTone, unknown>

/** Coloured outline badge with an icon. */
export function StatusBadge({
  tone,
  children,
  className,
  title,
}: {
  tone: StatusTone
  children: React.ReactNode
  className?: string
  title?: string
}) {
  const Icon = toneIcon[tone]
  return (
    <Badge
      variant="outline"
      className={cn(toneClass[tone], className)}
      title={title}
    >
      <Icon />
      {children}
    </Badge>
  )
}
