import {
  ActivityIcon,
  AlertTriangleIcon,
  BadgeCheckIcon,
  BanknoteIcon,
  BitcoinIcon,
  ChartScatterIcon,
  ChartAreaIcon,
  ChartColumnIcon,
  HourglassIcon,
  ReceiptTextIcon,
  RepeatIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import type { WidgetId, WidgetSpan } from "../layout/layout"
import { AdminActivityWidget } from "./admin-activity"
import { BuyersVsPriceWidget } from "./buyers-vs-price"
import { CollectedChartWidget } from "./collected-chart"
import {
  BitcoinKpi,
  CollectedKpi,
  FeesKpi,
  KycApprovedKpi,
  MembersKpi,
  SubscriptionsKpi,
  UnsettledKpi,
} from "./kpi-widgets"
import { KycFunnelWidget } from "./kyc-funnel"
import { NeedsAttentionWidget } from "./needs-attention"
import { NewMembersWidget } from "./new-members-chart"
import { RecentTransactionsWidget } from "./recent-transactions"
import { SystemHealthWidget } from "./system-health"

export interface WidgetDefinition {
  title: string
  /** Shown in the widget library */
  description: string
  icon: LucideIcon
  defaultSpan: WidgetSpan
  /** Header link to the full page */
  link?: { to: string; label: string }
  Component: React.ComponentType
}

export const WIDGETS: Record<WidgetId, WidgetDefinition> = {
  members: {
    title: "Members",
    description: "Total members, new in 30 days, KYC approved",
    icon: UsersIcon,
    defaultSpan: 3,
    Component: MembersKpi,
  },
  subscriptions: {
    title: "Active subscriptions",
    description: "Recurring PayHere plans running now",
    icon: RepeatIcon,
    defaultSpan: 3,
    Component: SubscriptionsKpi,
  },
  collected: {
    title: "Collected",
    description: "Settled LKR, all time and last 30 days",
    icon: BanknoteIcon,
    defaultSpan: 3,
    Component: CollectedKpi,
  },
  bitcoin: {
    title: "Bitcoin purchased",
    description: "BTC and sats sent to members",
    icon: BitcoinIcon,
    defaultSpan: 3,
    Component: BitcoinKpi,
  },
  fees: {
    title: "Platform fees",
    description: "BitcoinDeepa fees from settled payments",
    icon: WalletIcon,
    defaultSpan: 3,
    Component: FeesKpi,
  },
  unsettled: {
    title: "Unsettled",
    description: "Paid, sats not sent yet",
    icon: HourglassIcon,
    defaultSpan: 3,
    Component: UnsettledKpi,
  },
  "kyc-approved": {
    title: "KYC approved",
    description: "Approved members and the share of all members",
    icon: BadgeCheckIcon,
    defaultSpan: 3,
    Component: KycApprovedKpi,
  },
  "needs-attention": {
    title: "Needs attention",
    description:
      "Settlement reviews, bank accounts and unsettled payments waiting",
    icon: AlertTriangleIcon,
    defaultSpan: 4,
    link: { to: "/settlement-reviews", label: "Reviews" },
    Component: NeedsAttentionWidget,
  },
  "collected-chart": {
    title: "Collected (LKR)",
    description: "Daily settled and unsettled LKR",
    icon: ChartAreaIcon,
    defaultSpan: 8,
    Component: CollectedChartWidget,
  },
  "new-members": {
    title: "New members",
    description: "Sign-ups per day",
    icon: ChartColumnIcon,
    defaultSpan: 4,
    link: { to: "/members", label: "Members" },
    Component: NewMembersWidget,
  },
  "kyc-funnel": {
    title: "KYC funnel",
    description: "Members per KYC status",
    icon: ShieldCheckIcon,
    defaultSpan: 6,
    link: { to: "/members", label: "Members" },
    Component: KycFunnelWidget,
  },
  "system-health": {
    title: "System health",
    description: "API, database, Redis, memory and disk",
    icon: ActivityIcon,
    defaultSpan: 4,
    Component: SystemHealthWidget,
  },
  "recent-transactions": {
    title: "Recent transactions",
    description: "Latest PayHere payments",
    icon: ReceiptTextIcon,
    defaultSpan: 8,
    link: { to: "/transactions", label: "View all" },
    Component: RecentTransactionsWidget,
  },
  "buyers-vs-price": {
    title: "Buyers vs price",
    description: "Who bought, and at what price, over the BTC/LKR line",
    icon: ChartScatterIcon,
    defaultSpan: 12,
    Component: BuyersVsPriceWidget,
  },
  "admin-activity": {
    title: "Admin activity",
    description: "Latest changes and sign-ins from the audit log",
    icon: ScrollTextIcon,
    defaultSpan: 12,
    link: { to: "/audit-log", label: "Audit log" },
    Component: AdminActivityWidget,
  },
}
