# Changelog

All notable changes to the admin dashboard are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

To release: add the version's section below, bump `version` in `package.json`, and merge to `main`. The `release` workflow then tags the merge commit `vX.Y.Z` and publishes the GitHub release with that section as its notes (it fails, and tags nothing, if the section is missing). A merge to `main` that doesn't bump the version releases nothing.

## [Unreleased]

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

[Unreleased]: https://github.com/bitcoindeepa/admin-frontend/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/bitcoindeepa/admin-frontend/releases/tag/v1.0.0
