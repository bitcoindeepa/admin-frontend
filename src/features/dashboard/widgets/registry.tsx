import {
  ActivityIcon,
  AlertTriangleIcon,
  BadgeCheckIcon,
  BanknoteIcon,
  BitcoinIcon,
  ChartScatterIcon,
  ChartAreaIcon,
  ChartColumnIcon,
  ChartBarStackedIcon,
  HandCoinsIcon,
  ListChecksIcon,
  TagIcon,
  HourglassIcon,
  DropletsIcon,
  ReceiptTextIcon,
  RepeatIcon,
  ScrollTextIcon,
  ShieldCheckIcon,
  UsersIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import type { AdminFeature } from "@/features/auth"

import type { WidgetId, WidgetSpan } from "../layout/layout"
import { ActivePlansWidget } from "./active-plans"
import { AdminActivityWidget } from "./admin-activity"
import { BtcPriceWidget } from "./btc-price"
import { BuyersVsPriceWidget } from "./buyers-vs-price"
import { CollectedChartWidget } from "./collected-chart"
import {
  BitcoinKpi,
  CollectedKpi,
  FeesKpi,
  CeyPassConnectedKpi,
  MembersKpi,
  SoldKpi,
  SubscriptionsKpi,
  UnsettledKpi,
} from "./kpi-widgets"
import { CeyPassStatusWidget } from "./ceypass-status"
import { LiquidityWidget } from "./liquidity"
import { NeedsAttentionWidget } from "./needs-attention"
import { NewMembersWidget } from "./new-members-chart"
import { RecentSellsWidget } from "./recent-sells"
import { RecentTransactionsWidget } from "./recent-transactions"
import { SellStatusesWidget } from "./sell-statuses"
import { SystemHealthWidget } from "./system-health"

export interface WidgetDefinition {
  title: string
  /** Shown in the widget library */
  description: string
  icon: LucideIcon
  defaultSpan: WidgetSpan
  /**
   * Feature the admin's role needs to read, beyond the dashboard itself.
   * Without it the widget is left off the dashboard and out of the library.
   */
  feature?: AdminFeature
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
    title: "Bought (settled)",
    description: "Settled LKR from buys and plans, all time and last 30 days",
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
    title: "Fee revenue",
    description: "BitcoinDeepa fees from settled buys and completed sales",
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
  // Ids kept from the KYC widgets these replace, so saved layouts still place them
  "kyc-approved": {
    title: "Connected to CeyPass",
    description: "Members connected to CeyPass and not blocked",
    icon: BadgeCheckIcon,
    defaultSpan: 3,
    Component: CeyPassConnectedKpi,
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
    title: "Buy & sell volume (LKR)",
    description: "Daily LKR bought, paid out to sellers, and unsettled",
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
    title: "CeyPass status",
    description: "Members per CeyPass status",
    icon: ShieldCheckIcon,
    defaultSpan: 6,
    link: { to: "/members", label: "Members" },
    Component: CeyPassStatusWidget,
  },
  "system-health": {
    title: "System health",
    description: "API, database and Redis",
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
    feature: "transaction",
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
    feature: "log",
    Component: AdminActivityWidget,
  },
  sold: {
    title: "Sold (paid out)",
    description: "LKR paid out to members who sold sats",
    icon: HandCoinsIcon,
    defaultSpan: 3,
    Component: SoldKpi,
  },
  "sell-statuses": {
    title: "Sell orders",
    description: "Sales started in the chosen range, by status",
    icon: ChartBarStackedIcon,
    defaultSpan: 4,
    link: { to: "/sells", label: "Sells" },
    Component: SellStatusesWidget,
  },
  "recent-sells": {
    title: "Recent sells",
    description: "Latest sales and their payouts",
    icon: ListChecksIcon,
    defaultSpan: 6,
    link: { to: "/sells", label: "View all" },
    feature: "transaction",
    Component: RecentSellsWidget,
  },
  "btc-price": {
    title: "BTC price",
    description: "Live BTC/LKR and the buy and sell fees",
    icon: TagIcon,
    defaultSpan: 4,
    Component: BtcPriceWidget,
  },
  "active-plans": {
    title: "Active plans",
    description: "Active subscriptions per package",
    icon: RepeatIcon,
    defaultSpan: 6,
    Component: ActivePlansWidget,
  },
  liquidity: {
    title: "Wallet liquidity",
    description:
      "DCA hot wallet and Ceylon Cash multisig balances, and when to top up",
    icon: DropletsIcon,
    defaultSpan: 12,
    Component: LiquidityWidget,
  },
}
