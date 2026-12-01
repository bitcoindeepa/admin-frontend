import { RefreshCwIcon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Page title block: icon tile, title, description, actions on the right. */
export function PageHeader({
  icon: Icon,
  title,
  description,
  onRefresh,
  refreshing = false,
  children,
}: {
  icon: LucideIcon
  title: string
  description?: React.ReactNode
  /** Shows a Refresh button */
  onRefresh?: () => void
  refreshing?: boolean
  /** More actions, right of Refresh */
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary to-primary/60">
          <Icon className="size-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {(onRefresh || children) && (
        <div className="flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCwIcon className={cn(refreshing && "animate-spin")} />
              Refresh
            </Button>
          )}
          {children}
        </div>
      )}
    </div>
  )
}
