# BitcoinDeepa-Admin-FE

Admin dashboard for BitcoinDeepa DCA. Vite + React + shadcn/ui, React Router (data mode), TanStack Query, nuqs.

## Setup

```bash
bun install
cp .env.example .env   # VITE_API_URL = BitcoinDeepa-DCA-BE URL
                       # VITE_CEYPASS_ADMIN_URL (optional) = CeyPass admin reviews, for the
                       #   "CeyPass reviews" button on Legacy Bank Reviews; unset = no button
bun run dev
```

Sign-in uses the backend's Better Auth (`/api/admin-auth`). Only admins can sign in; create the first one on the backend with `bun run admin:create --email <email> --name "<name>"`, then invite others from the **Admins** page.

- **Invites:** Admins → Invite admin emails a link (7 days, works once) to `/accept-invite`, where they set a password and are signed in with the invite's role. Open invites are on the Invites tab (resend = new link, revoke). If the backend can't email (no Resend config, or it failed), the dashboard shows the link to send privately.
- **Forgot password:** `/forgot-password` emails a 1-hour link to `/reset-password`. A reset signs the admin out everywhere.

## Roles and permissions

Each admin has one role (backend `admin_role`). A role grants read and/or write per feature: `dashboard`, `member`, `transaction`, `bank_review`, `settlement_review`, `log`, `iam`, `mcp` (write implies read). Super Admin has everything and can't be edited. The backend enforces this; the dashboard only hides what you can't use:

- `GET /admin/me` returns the role, permissions and feature labels (`meQueryOptions`, `usePermissions().can(feature, level)`).
- Each page's loader calls `requireFeature(feature)`; sidebar items come from `visibleSections(can)` in `lib/route-access.ts`. An admin with no access lands on `/no-access`.
- **Admins** (`iam`): the Admins tab changes roles and deactivates; the Invites tab tracks invites; the Roles tab creates and edits roles. You can't change your own role or deactivate yourself, and the last active Super Admin can't be removed.

## Connecting Claude (DB MCP)

The backend's admin sign-in is also the OAuth server of its read-only DB MCP (`POST /mcp`, backend `docs/mcp.md`). When an admin connects Claude, the backend sends them to `/login` (the sign-in continues the OAuth request: `oauthProviderClient()` in `auth-client.ts` sends the page's signed query along) and then to `/oauth/consent` to allow the client once. Both pages only act on a request the backend signed.

## Audit Log

`/audit-log` reads the backend's audit trail (`GET /admin/audit-log`): every dashboard request, sign-in (failed ones too), sign-out, MCP client consent and DB MCP query, with the admin, IP and result. Filters live in the URL like the other lists; **Details** shows everything an entry recorded.

## Wallet liquidity

The **Wallet liquidity** dashboard widget reads `GET /admin/liquidity`: Bitcoin Deepa's own bot wallets (the DCA hot wallet and the Ceylon Cash multisig, never members'). It flags the DCA wallet **low** below what it owes (paid, not yet settled) plus 3 days of its 14-day average payouts, **top up now** below what it owes, and suggests a top-up that fills it to 14 days of payouts. The backend needs `BITCOINDEEPA_TG_ID_DCA` and `BITCOINDEEPA_TG_ID_CEYLONCASH_MULTISIG`; a wallet without one shows as not set up.

## Deploying (Vercel)

It's a single-page app: `vercel.json` rewrites every path to `index.html`, so a direct link or a refresh on `/members`, `/login` or `/oauth/consent` loads the app instead of Vercel's 404 (files that exist, like `/assets/*`, are still served as they are). `VITE_API_URL` and `VITE_CEYPASS_ADMIN_URL` are read at build time: after changing either in Vercel, redeploy.

## Releasing

Add the version's section to `CHANGELOG.md`, bump `version` in `package.json`, and merge `dev` into `main`. The `release` workflow (`.github/workflows/release.yml`, same as the backend's) tags the merge commit `vX.Y.Z` and publishes the GitHub release with that section as its notes. A merge that doesn't bump the version releases nothing; a missing section fails the run and tags nothing (add it and push to `main` again). To redo a release's notes, run the workflow by hand with its tag.

## Structure

```
src/
  app/          # providers, router, layouts, app-level pages
  features/     # one folder per feature, imported only through its index.ts
    <feature>/
      api/      # one function per backend endpoint
      hooks/    # use-<feature>.ts (queries + mutations), use-<feature>-filters.ts (nuqs)
      components/
      pages/
      types.ts  # API types and enums
      index.ts
  components/   # shared: ui/ (shadcn), data-table/, app-sidebar, app-header, page-header, status-badge
  hooks/ lib/   # shared hooks and helpers (lib/api.ts: apiFetch / apiPost)
```

Features import each other only through their `index.ts`.

## Tables

All tables use TanStack Table (v9) through `components/data-table`: `useDataTable` (server-side pagination), `DataTable`, `DataTablePagination` and `DataTableSearch`. Define columns per feature with `createColumnHelper<DataTableFeatures, Row>()` and keep filters/page in the URL with nuqs (see `features/members/pages/members-page.tsx`). Below `md` the same table renders as cards: set `meta.mobileRole` (`title`, `subtitle`, `aside`, `hidden`) on a column to place it. Pass `onRowClick` to open a details sheet, with the open row id in the URL too.

## Page layout

Every page has the same shape: `PageHeader` (icon, title, description, Refresh), filters, the table, a details `Sheet` on row click, and `Dialog` / `AlertDialog` for actions.

Wrap members' names, usernames, emails and phone numbers in `MemberName` (`components/member-name.tsx`), so the header's **Hide names** switch blurs them.
