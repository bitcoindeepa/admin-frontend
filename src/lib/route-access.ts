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

export interface DashboardSection {
  title: string
  path: string
  icon: LucideIcon
  /** "admin" sections go under the sidebar's Administration group */
  group: "main" | "admin"
}

/** Every page in the sidebar, in order. */
export const DASHBOARD_SECTIONS: DashboardSection[] = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboardIcon,
    group: "main",
  },
  {
    title: "Transactions",
    path: "/transactions",
    icon: ReceiptTextIcon,
    group: "main",
  },
  { title: "Sells", path: "/sells", icon: HandCoinsIcon, group: "main" },
  { title: "Members", path: "/members", icon: UsersIcon, group: "main" },
  {
    title: "Bank Reviews",
    path: "/bank-reviews",
    icon: LandmarkIcon,
    group: "main",
  },
  {
    title: "Settlement Reviews",
    path: "/settlement-reviews",
    icon: HourglassIcon,
    group: "main",
  },
  { title: "Admins", path: "/admins", icon: ShieldUserIcon, group: "admin" },
  {
    title: "Audit Log",
    path: "/audit-log",
    icon: ScrollTextIcon,
    group: "admin",
  },
]
