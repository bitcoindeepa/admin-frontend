import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Table rows as stacked cards on small screens. Pair `MobileCardList`
 * (md:hidden) with a `DesktopTable` (hidden md:block) so switching is pure CSS:
 * no horizontal scrolling on phones.
 */
function DesktopTable({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="desktop-table"
      className={cn("hidden md:block", className)}
      {...props}
    />
  )
}

function MobileCardList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="mobile-card-list"
      className={cn("flex flex-col gap-3 md:hidden", className)}
      {...props}
    />
  )
}

function MobileCard({
  className,
  onClick,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="mobile-card"
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>)
              }
            }
          : undefined
      }
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-xs",
        onClick &&
          "cursor-pointer transition-colors hover:bg-muted/40 active:bg-muted/60",
        className
      )}
      {...props}
    />
  )
}

function MobileCardHeader({
  title,
  subtitle,
  aside,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Right-aligned slot: badge, status, amount or actions */
  aside?: React.ReactNode
}) {
  return (
    <div
      data-slot="mobile-card-header"
      className={cn("flex items-start justify-between gap-3", className)}
      {...props}
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{title}</div>
        {subtitle ? (
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        ) : null}
      </div>
      {aside ? (
        <div className="flex shrink-0 items-center gap-2">{aside}</div>
      ) : null}
    </div>
  )
}

function MobileCardBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="mobile-card-body"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

function MobileCardRow({
  label,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      data-slot="mobile-card-row"
      className={cn(
        "flex items-start justify-between gap-3 text-sm",
        className
      )}
      {...props}
    >
      <span className="shrink-0 text-xs leading-5 text-muted-foreground">
        {label}
      </span>
      <div className="min-w-0 flex-1 text-right break-words [&_button]:ml-auto [&>div]:items-end">
        {children ?? <span className="text-muted-foreground">-</span>}
      </div>
    </div>
  )
}

function MobileCardEmpty({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="mobile-card-empty"
      className={cn(
        "rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground",
        className
      )}
      {...props}
    >
      {children ?? "No results"}
    </div>
  )
}

export {
  DesktopTable,
  MobileCard,
  MobileCardBody,
  MobileCardEmpty,
  MobileCardHeader,
  MobileCardList,
  MobileCardRow,
}
