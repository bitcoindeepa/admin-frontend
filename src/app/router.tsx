import { createBrowserRouter, Navigate } from "react-router"

import { AdminsPage } from "@/app/admins/page"
import { AuditLogPage } from "@/app/audit-log/page"
import { BankReviewsPage } from "@/app/bank-reviews/page"
import { DashboardPage } from "@/app/dashboard/page"
import { LoginPage } from "@/app/login/page"
import { MembersPage } from "@/app/members/page"
import { ConsentPage } from "@/app/oauth/consent/page"
import { TransactionsPage } from "@/app/transactions/page"
import { redirectIfSignedIn, requireAdmin } from "@/lib/route-guards"

import { AppLayout } from "./dashboard-layout"
import { LoadingScreen } from "./loading-screen"
import { NotFoundPage } from "./not-found-page"
import { RootLayout } from "./root-layout"

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    HydrateFallback: LoadingScreen,
    children: [
      { path: "/login", loader: redirectIfSignedIn, Component: LoginPage },
      // The backend's OAuth server (DB MCP) asks a signed-in admin to approve a client here
      { path: "/oauth/consent", loader: requireAdmin, Component: ConsentPage },
      {
        path: "/",
        loader: requireAdmin,
        Component: AppLayout,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          {
            path: "dashboard",
            Component: DashboardPage,
            handle: { title: "Dashboard" },
          },
          {
            path: "transactions",
            Component: TransactionsPage,
            handle: { title: "Transactions" },
          },
          {
            path: "members",
            Component: MembersPage,
            handle: { title: "Members" },
          },
          {
            path: "bank-reviews",
            Component: BankReviewsPage,
            handle: { title: "Bank Reviews" },
          },
          {
            path: "admins",
            Component: AdminsPage,
            handle: { title: "Admins" },
          },
          {
            path: "audit-log",
            Component: AuditLogPage,
            handle: { title: "Audit Log" },
          },
          { path: "*", Component: NotFoundPage },
        ],
      },
    ],
  },
])
