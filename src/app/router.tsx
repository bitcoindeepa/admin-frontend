import { createBrowserRouter, type RouteObject } from "react-router"

import { AdminsPage } from "@/features/admins"
import { AuditLogPage } from "@/features/audit-log"
import { BankReviewsPage } from "@/features/bank-reviews"
import { DashboardPage } from "@/features/dashboard"
import { MembersPage } from "@/features/members"
import { SettlementReviewsPage } from "@/features/settlement-reviews"
import { SellsPage } from "@/features/sells"
import { TransactionsPage } from "@/features/transactions"
import {
  AcceptInvitePage,
  ConsentPage,
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  redirectIfSignedIn,
  redirectToDefault,
  requireAdmin,
  requireFeature,
} from "@/features/auth"

import { AppLayout } from "./layouts/app-layout"
import { LoadingScreen } from "./loading-screen"
import { NoAccessPage } from "./no-access-page"
import { NotFoundPage } from "./not-found-page"
import { RootLayout } from "./layouts/root-layout"
import { RouteError } from "./route-error"

const withErrorBoundary = (routes: RouteObject[]): RouteObject[] =>
  routes.map((route) => ({ ErrorBoundary: RouteError, ...route }))

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    HydrateFallback: LoadingScreen,
    children: [
      { path: "/login", loader: redirectIfSignedIn, Component: LoginPage },
      {
        path: "/forgot-password",
        loader: redirectIfSignedIn,
        Component: ForgotPasswordPage,
      },
      // Links from emails: work signed in or not
      { path: "/reset-password", Component: ResetPasswordPage },
      { path: "/accept-invite", Component: AcceptInvitePage },
      // The backend's OAuth server (DB MCP) asks a signed-in admin to approve a client here
      { path: "/oauth/consent", loader: requireAdmin, Component: ConsentPage },
      {
        path: "/",
        loader: requireAdmin,
        Component: AppLayout,
        ErrorBoundary: RouteError,
        // A failing page loader shows a retryable error inside the layout
        children: withErrorBoundary([
          { index: true, loader: redirectToDefault },
          {
            path: "dashboard",
            loader: requireFeature("dashboard"),
            Component: DashboardPage,
          },
          {
            path: "transactions",
            loader: requireFeature("transaction"),
            Component: TransactionsPage,
          },
          {
            // Sales have no RBAC feature of their own yet: same as transactions
            path: "sells",
            loader: requireFeature("transaction"),
            Component: SellsPage,
          },
          {
            path: "members",
            loader: requireFeature("member"),
            Component: MembersPage,
          },
          {
            path: "bank-reviews",
            loader: requireFeature("bank_review"),
            Component: BankReviewsPage,
          },
          {
            path: "settlement-reviews",
            loader: requireFeature("settlement_review"),
            Component: SettlementReviewsPage,
          },
          {
            path: "admins",
            loader: requireFeature("iam"),
            Component: AdminsPage,
          },
          {
            path: "audit-log",
            loader: requireFeature("log"),
            Component: AuditLogPage,
          },
          { path: "no-access", Component: NoAccessPage },
          { path: "*", Component: NotFoundPage },
        ]),
      },
    ],
  },
])
