import { createBrowserRouter, Navigate } from "react-router"

import { AdminsPage } from "@/features/admins"
import { AuditLogPage } from "@/features/audit-log"
import { BankReviewsPage } from "@/features/bank-reviews"
import { DashboardPage } from "@/features/dashboard"
import { MembersPage } from "@/features/members"
import { SettlementReviewsPage } from "@/features/settlement-reviews"
import { SellsPage } from "@/features/sells"
import { TransactionsPage } from "@/features/transactions"
import {
  ConsentPage,
  LoginPage,
  redirectIfSignedIn,
  requireAdmin,
} from "@/features/auth"

import { AppLayout } from "./layouts/app-layout"
import { LoadingScreen } from "./loading-screen"
import { NotFoundPage } from "./not-found-page"
import { RootLayout } from "./layouts/root-layout"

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
          { path: "dashboard", Component: DashboardPage },
          { path: "transactions", Component: TransactionsPage },
          { path: "sells", Component: SellsPage },
          { path: "members", Component: MembersPage },
          { path: "bank-reviews", Component: BankReviewsPage },
          { path: "settlement-reviews", Component: SettlementReviewsPage },
          { path: "admins", Component: AdminsPage },
          { path: "audit-log", Component: AuditLogPage },
          { path: "*", Component: NotFoundPage },
        ],
      },
    ],
  },
])
