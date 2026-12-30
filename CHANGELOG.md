# Changelog

All notable changes to the admin dashboard are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

To release: add the version's section below, bump `version` in `package.json`, and merge to `main`. The `release` workflow then tags the merge commit `vX.Y.Z` and publishes the GitHub release with that section as its notes (it fails, and tags nothing, if the section is missing). A merge to `main` that doesn't bump the version releases nothing.

## [Unreleased]

## [2.0.0] - 2026-12-30

Needs backend **v3.0.0**: the dashboard now reads each admin's role and permissions from it, so on an older backend no page loads after signing in. Release the backend first.

### New

- **Roles and permissions**: each admin has a role that grants read or write per feature. The sidebar, pages and actions show only what the role allows, and an admin with no access lands on `/no-access`. The Admins page gets a **Roles** tab to create, edit and delete roles, and can change an admin's role or deactivate them. Super Admin has everything and can't be edited (#16)
- **Admin invites and password reset**: **Invite admin** replaces adding an admin with a password. The invite is a link (7 days, works once) to `/accept-invite`, with an **Invites** tab to resend or revoke; when the backend can't email it, the link is shown to copy. New **Forgot password?** link, `/forgot-password` and `/reset-password` (#17)
- **Wallet liquidity widget**: the DCA hot wallet and the Ceylon Cash multisig, what is owed, how many days the balance lasts and a suggested top-up. It is in all three presets; add it to a customized layout from the widget library (#25)
- **Refunds waiting for approval** on Settlement Reviews and in Needs attention, with the bot transaction to approve and an overdue badge (#27)
- **CeyPass status on members** (Connected, Not connected, Needs reconnect, On hold): a column, a filter and a line in the details (#31)
- **Wallets and bank accounts in the member details**: Telegram and web wallets, and bank accounts with their status and which one gets payouts (#32)
- **Profit in the member details**: all time (the sats they bought here and haven't sold, at today's price, plus LKR from completed sales, minus what they paid) and on the sats not sold. It counts only what they bought and sold here, not their wallet balance. A top buyer in Buyers vs price opens it (#28)
- **Hide names**: a switch in the header that blurs members' names, usernames, emails and phone numbers on every page, for screen sharing. On by default; turning it off is saved per browser. Legacy Bank Reviews still shows account names, since reviewers have to compare them (#28)
- **All** in the dashboard's range switch: everything since the first member, payment or sale (#28)

### Changed

- **Fee revenue** replaces the Platform fees card: fees from buys and completed sales together, the last 30 days, and the split between them (#28)
- Buyers vs price follows **Hide names** instead of blurring names until you hover (#28)
- Members, Transactions, Sells and Settlement Reviews show the member's Telegram and Bitcoin Deepa usernames (#27)
- **Member ID and Telegram ID are separate**, since members can now join without Telegram. Members merged into another show a **Retired** badge and a link to that member (#29)
- **Connected to CeyPass** and **CeyPass status** replace the KYC approved and KYC funnel widgets, whose stored status stopped updating; saved layouts keep their place. The CeyPass filter on Members replaces the KYC one (#31)
- Bank Reviews is now **Legacy Bank Reviews**: only accounts added before CeyPass are reviewed here. A **CeyPass reviews** button opens CeyPass admin when `VITE_CEYPASS_ADMIN_URL` is set (#31)
- A member whose KYC can't be read from CeyPass shows a dash, and their bank account can't be approved (#30)
- A page that fails to load shows the error with a **Try again** button (#16)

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

[Unreleased]: https://github.com/bitcoindeepa/admin-frontend/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/bitcoindeepa/admin-frontend/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/bitcoindeepa/admin-frontend/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/bitcoindeepa/admin-frontend/releases/tag/v1.0.0
