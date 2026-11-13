# Claude Code Instructions — Aglaomystic

## Before coding
1. Inspect the repository, package manager, framework, routes, components, database, auth, deployment setup, and existing conventions.
2. Read all files in `docs/`.
3. Summarize the existing architecture and propose a low-risk implementation plan before making broad changes.
4. If this is an existing project, preserve existing working behavior and avoid unnecessary rewrites.
5. Identify missing credentials/services. Never invent credentials or silently add paid services.

## Product objective
Build Aglaomystic: a premium botanical e-commerce catalog and business-management website. Customers discover plants, learn care information, view product details, and submit an inquiry form before being redirected to WhatsApp. Admins manage content, catalog, leads, analytics, and financial records through a protected CMS.

## Design direction
Use the visual principles documented in `docs/DESIGN_SYSTEM.md`. The Sill is a visual reference for overall quality and composition, not an asset/source-code template. Do not copy its logo, exact text, photography, or proprietary design assets.

## Engineering rules
- Prefer the repository's current stack and established patterns.
- Use reusable components and clear separation between public website, admin CMS, and server/data layer.
- Use strict validation for all user input, both client-side and server-side.
- Protect all admin routes and server actions with authorization checks.
- Never expose secrets, service-role keys, private API keys, or database credentials in client bundles.
- Use database migrations/schema changes that are repeatable and documented.
- Add loading, empty, error, success, and validation states to all meaningful flows.
- Use pagination for potentially large admin tables.
- Add search, filtering, sorting, and sensible empty states where specified.
- Use accessible semantic HTML, keyboard support, visible focus states, and descriptive labels.
- Optimize images, lazy-load below-the-fold media, and avoid layout shifts.
- Do not use fake analytics or hard-coded dashboard numbers. If tracking is not configured, show a clear empty/setup state.
- Do not claim a WhatsApp message was sent. The system stores the lead and opens WhatsApp with a prefilled message; delivery happens outside the website.
- Do not implement payment checkout or payment gateway unless explicitly approved.
- Do not add inventory reservation/order fulfillment unless confirmed in `docs/OPEN_QUESTIONS.md`.
- Keep currency in Indonesian Rupiah (IDR), locale `id-ID`, and timezone configurable (default `Asia/Jakarta`).

## CMS requirements
Implement CRUD with validation, confirmation before destructive actions, status/draft/published states where relevant, created/updated timestamps, and audit-friendly ownership fields where practical. See `docs/ADMIN_CMS.md`.

## Delivery workflow
For each phase:
1. State the scope and files to be changed.
2. Implement the smallest complete vertical slice.
3. Run lint, typecheck, tests, and build scripts available in the repo.
4. Fix regressions.
5. Summarize what changed, how to test it, and what remains.
6. Update relevant documentation if implementation decisions change.

Do not move to the next phase if the current phase has failing checks without explaining why.
