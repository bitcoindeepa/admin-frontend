import { Skeleton } from "@/components/ui/skeleton"
import { SellsTable, useSells } from "@/features/sells"
import { useIsMobile } from "@/hooks/use-mobile"

import { WidgetError } from "./widget-error"

/** Latest sales: 6 rows (5 on phones). */
export function RecentSellsWidget() {
  const isMobile = useIsMobile()
  const { data, isPending, error } = useSells({ pageSize: 10 })

  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-64 w-full" />
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <div className="md:min-w-[560px]">
        <SellsTable sells={data.items.slice(0, isMobile ? 5 : 6)} />
      </div>
    </div>
  )
}
