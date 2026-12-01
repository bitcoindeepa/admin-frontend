import { CollectedChart } from "@/components/dashboard/collected-chart"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { SectionCards } from "@/components/dashboard/section-cards"

export function DashboardPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <SectionCards />
        <div className="px-4 lg:px-6">
          <CollectedChart />
        </div>
        <div className="px-4 lg:px-6">
          <RecentTransactions />
        </div>
      </div>
    </div>
  )
}
