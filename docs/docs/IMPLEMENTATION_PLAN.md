# Implementation Plan

Work in small, reviewable phases. Adjust to the current repository architecture.

## Phase 0 — Repository audit
- Inspect stack, routes, existing components, auth, database, storage, deployment, and tests.
- Produce architecture summary and gap analysis.
- Confirm assumptions and identify blockers.
**Deliverable:** audit report and approved plan.

## Phase 1 — Foundation and design system
- Set design tokens, typography, spacing, buttons, forms, cards, containers, navigation.
- Establish responsive shell and accessibility patterns.
- Create reusable public and admin layouts.
**Deliverable:** polished responsive shell with representative components.

## Phase 2 — Public website
- Home page.
- Catalog listing and category filters.
- Product detail.
- About/philosophy.
- Plant education/article listing and detail.
- Services and Jabodetabek service information.
- Testimonials and footer.
**Deliverable:** public browsing experience using real database content or clearly marked seed data.

## Phase 3 — Data model and inquiry/WhatsApp flow
- Implement schema/migrations.
- Implement product/category/article read APIs.
- Inquiry form validation and persistence.
- WhatsApp prefilled handoff and fallback.
- Separate analytics events for click and successful submission.
**Deliverable:** end-to-end lead capture flow.

## Phase 4 — Admin authentication and CMS
- Secure admin auth.
- Dashboard overview.
- CRUD products/categories.
- Image upload/storage.
- CRUD articles, services, testimonials, homepage content, settings.
- Leads table/detail/status/notes/export.
**Deliverable:** admins can maintain the public site without code changes.

## Phase 5 — Analytics and finance
- Event tracking and date-filtered analytics.
- Expense categories and expense records.
- Income records.
- Period reports and exports.
- Clear definitions and no fabricated numbers.
**Deliverable:** usable basic business dashboard.

## Phase 6 — QA, SEO, hardening, deployment
- Responsive testing.
- Accessibility review.
- Security review.
- SEO metadata/sitemap.
- Performance optimization.
- Error/empty/loading states.
- Production environment and deployment documentation.
**Deliverable:** release candidate and handover notes.

## Required checks per phase
Run the scripts available in the repository: lint, typecheck, unit/integration tests, and production build. Add tests for validation, authorization, lead persistence, and financial calculations. Report commands and results accurately.
