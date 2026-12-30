# Changelog

All notable changes to the admin dashboard are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

To release: add the version's section below, bump `version` in `package.json`, and merge to `main`. The `release` workflow then tags the merge commit `vX.Y.Z` and publishes the GitHub release with that section as its notes (it fails, and tags nothing, if the section is missing). A merge to `main` that doesn't bump the version releases nothing.

## [Unreleased]

## [1.1.0] - 2026-12-04

### New

- **New admin look**: Lato + Geist Mono, a new sidebar and header with a theme toggle, restyled tables with mobile cards, and details sheets for members, transactions, bank reviews and audit entries (the open item is kept in the URL). URLs are unchanged (#14)
- **Sells page** (`/sells`, in the sidebar): every sale of sats for LKR, newest first, with member, sats, LKR paid out, fee + bank charge, payout bank (last 4 digits) and status. Filter by status and date, search by order ID, member ID or name; a row opens the sale with its LKR breakdown, rate and failure reason, and links to the member (and to Settlement Reviews when it needs review). Needs the backend's `GET /admin/sells` (#19)
- **More dashboard widgets**: **Sold (paid out)**, **Sell orders** by status for the chosen range (each opens the filtered Sells page), **Recent sells**, **BTC price** (live BTC/LKR and the buy and sell fees; says when the price is down) and **Active plans** per package. The volume chart now shows LKR paid out to sellers next to what was bought, and the KYC funnel uses one request instead of eight. On an older backend these widgets say they need the update instead of failing. The presets were rebalanced so cards in a row are about the same height (#19)
- **Customizable dashboard**: drag widgets to reorder them (mouse, touch or keyboard), make them wider or narrower, hide them and add them back from a widget library. Pick the **Overview**, **Finance** or **Operations** preset from the **Layout** menu next to the title, with one 7d / 30d / 90d switch for every chart; while customizing, a bar at the bottom keeps **Add**, **Reset** and **Done** in reach. The layout is saved per admin on that browser (#18)
- **New dashboard widgets**: **Needs attention** (settlement reviews by queue, bank accounts to verify, unsettled payments, each linking to its page), **New members** per day, **KYC funnel** (each status opens the filtered Members list), **System health** (the backend's `/health`), **Admin activity** (changes and sign-ins from the audit log), and separate cards for members, subscriptions, collected, bitcoin, platform fees, unsettled and KYC approved (#18)
- **Buyers vs price widget**: members' buys drawn as their avatars on the BTC/LKR price line, sized by LKR, with Dip / 24h / 7d / 30d / 3m / 1y / All periods, a one-time-only switch and a top-buyers list. Names stay blurred until you hover. Needs the backend's `/admin/analytics/buyers-vs-price`; add it from the widget library (it is in the Overview preset) (#21)
- **Settlement Reviews page** (`/settlement-reviews`): everything the backend's 3-hourly "Waiting for review" reminder lists - payments whose settlement stopped (with the failure and what to check), held one-time buys, replaced plans PayHere may still bill and sales in review - with **Retry**, **Release**, **Refunded in PayHere**, **Cancel at PayHere** and **Already cancelled** buttons, each confirmed in a sheet that says what to check first. The sidebar shows how many items wait. Needs the backend's `/admin/settlement-reviews` (#15)

## [1.0.0] - 2026-11-28

First tagged release.

### New

- **Sign-in for Claude (DB MCP)**: when an admin connects Claude to the backend's read-only DB MCP, they sign in on `/login` and allow it once on `/oauth/consent` (#9)
- **Audit Log page**: every dashboard request, sign-in, sign-out, MCP consent and DB MCP query, filterable by source, action, result, date and text, with each entry's details (#9). Needs backend v2.2.0
- **Automatic releases**: merging a version bump to `main` tags it and publishes a GitHub release from this changelog
- OpenSSF Scorecard workflow (#8)

### Fixed

- Opening or refreshing a direct link (`/members`, `/login`, `/oauth/consent`, ...) on Vercel no longer shows a 404 (#10)

### Already on main before this release

- Admin sign-in with the backend's Better Auth (#2)
- Analytics dashboard and paginated transactions, with one-time buys (#3, #6)
- Members page (#4), bank account reviews (#5) and admins page to add admins (#7)

[Unreleased]: https://github.com/bitcoindeepa/admin-frontend/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/bitcoindeepa/admin-frontend/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/bitcoindeepa/admin-frontend/releases/tag/v1.0.0
