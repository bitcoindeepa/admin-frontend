import {
  HandCoinsIcon,
  HourglassIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  ReceiptTextIcon,
  ScrollTextIcon,
  ShieldUserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import type { AdminFeature, PermissionLevel } from "@/features/auth"

export interface DashboardSection {
  title: string
  path: string
  icon: LucideIcon
  /** "admin" sections go under the sidebar's Administration group */
  group: "main" | "admin"
  /** Shown, and reachable, only with read on this feature */
  feature: AdminFeature
}

/** Every page in the sidebar, in order. */
export const DASHBOARD_SECTIONS: DashboardSection[] = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboardIcon,
    group: "main",
    feature: "dashboard",
  },
  {
    title: "Transactions",
    path: "/transactions",
    icon: ReceiptTextIcon,
    group: "main",
    feature: "transaction",
  },
  {
    title: "Sells",
    path: "/sells",
    icon: HandCoinsIcon,
    group: "main",
    feature: "transaction",
  },
  {
    title: "Members",
    path: "/members",
    icon: UsersIcon,
    group: "main",
    feature: "member",
  },
  {
    title: "Legacy Bank Reviews",
    path: "/bank-reviews",
    icon: LandmarkIcon,
    group: "main",
    feature: "bank_review",
  },
  {
    title: "Settlement Reviews",
    path: "/settlement-reviews",
    icon: HourglassIcon,
    group: "main",
    feature: "settlement_review",
  },
  {
    title: "Admins",
    path: "/admins",
    icon: ShieldUserIcon,
    group: "admin",
    feature: "iam",
  },
  {
    title: "Audit Log",
    path: "/audit-log",
    icon: ScrollTextIcon,
    group: "admin",
    feature: "log",
  },
]

type Can = (feature: AdminFeature, level?: PermissionLevel) => boolean

export const visibleSections = (can: Can) =>
  DASHBOARD_SECTIONS.filter((section) => can(section.feature))

/** Where to land after sign-in: the first page this admin may see. */
export const defaultPath = (can: Can) =>
  visibleSections(can)[0]?.path ?? "/no-access"

/** The section that owns a path, if any. */
export const sectionFor = (pathname: string) =>
  DASHBOARD_SECTIONS.find(
    (s) => pathname === s.path || pathname.startsWith(`${s.path}/`)
  )
