import { Component, type ReactNode } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EyeOffIcon,
  MinusIcon,
  PlusIcon,
} from "lucide-react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

import type { WidgetDefinition } from "../widgets/registry"

export interface WidgetEditControls {
  onMoveEarlier?: () => void
  onMoveLater?: () => void
  onNarrower?: () => void
  onWider?: () => void
  onHide: () => void
}

function IconAction({
  label,
  onClick,
  children,
}: {
  label: string
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            disabled={!onClick}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** Keeps one broken widget from taking the dashboard down with it. */
class WidgetErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    return this.state.error ? (
      <p className="text-sm text-destructive">
        This widget failed to load: {this.state.error.message}
      </p>
    ) : (
      this.props.children
    )
  }
}

/** A widget's card: title and link, its content, and edit controls in edit mode. */
export function WidgetCard({
  widget,
  dragHandle,
  edit,
  resetKey,
}: {
  widget: WidgetDefinition
  /** Changes on Refresh: a widget that failed gets another try */
  resetKey?: number
  /** Drag handle, shown at the top left while customizing */
  dragHandle?: ReactNode
  /** Set while customizing */
  edit?: WidgetEditControls
}) {
  const { title, icon: Icon, link, Component: Content } = widget
  const isMobile = useIsMobile()
  return (
    <Card
      size="sm"
      className={cn(
        "@container/widget h-full",
        edit && "bg-muted/30 ring-primary/20"
      )}
    >
      {edit && (
        <div className="-mt-1 flex items-center justify-between gap-1 border-b border-dashed px-3 pb-2">
          {dragHandle}
          <div className="flex items-center">
            <IconAction label="Move earlier" onClick={edit.onMoveEarlier}>
              <ArrowLeftIcon />
            </IconAction>
            <IconAction label="Move later" onClick={edit.onMoveLater}>
              <ArrowRightIcon />
            </IconAction>
            {/* Every widget is full width on phones: nothing to resize */}
            {!isMobile && (
              <>
                <IconAction label="Narrower" onClick={edit.onNarrower}>
                  <MinusIcon />
                </IconAction>
                <IconAction label="Wider" onClick={edit.onWider}>
                  <PlusIcon />
                </IconAction>
              </>
            )}
            <IconAction label={`Hide ${title}`} onClick={edit.onHide}>
              <EyeOffIcon />
            </IconAction>
          </div>
        </div>
      )}
      <CardHeader className="min-h-7 gap-1">
        <CardTitle className="flex min-w-0 items-center gap-2 text-sm font-medium text-muted-foreground">
          <Icon className="size-4 shrink-0" />
          <span className="truncate">{title}</span>
        </CardTitle>
        {link && !edit && (
          <CardAction>
            <Button
              variant="ghost"
              size="sm"
              className="-my-1 text-muted-foreground"
              nativeButton={false}
              render={<Link to={link.to} />}
            >
              {link.label}
              <ArrowRightIcon />
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <WidgetErrorBoundary key={resetKey}>
          <Content />
        </WidgetErrorBoundary>
      </CardContent>
    </Card>
  )
}
