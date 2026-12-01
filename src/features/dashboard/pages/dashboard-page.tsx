import { useIsFetching, useQueryClient } from "@tanstack/react-query"
import { LayoutDashboardIcon } from "lucide-react"

import { CollectedChart } from "../components/collected-chart"
import { RecentTransactions } from "../components/recent-transactions"
import { SectionCards } from "../components/section-cards"
import { PageHeader } from "@/components/page-header"

export function DashboardPage() {
  const queryClient = useQueryClient()
  const fetching = useIsFetching({ queryKey: ["admin"] }) > 0

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboardIcon}
        title="Dashboard"
        description="Members, sales and bitcoin at a glance"
        onRefresh={() =>
          void queryClient.invalidateQueries({ queryKey: ["admin"] })
        }
        refreshing={fetching}
      />
      <SectionCards />
      <CollectedChart />
      <RecentTransactions />
    </div>
  )
}
