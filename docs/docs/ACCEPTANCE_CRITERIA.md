# Acceptance Criteria

## Public website
- [ ] Homepage follows approved luxury botanical direction and works on mobile/desktop.
- [ ] Navigation links work and active states are clear.
- [ ] Catalog displays published products only.
- [ ] Category filtering and search work.
- [ ] Product detail displays approved public fields.
- [ ] Product CTA opens inquiry form with product context.
- [ ] Education articles and service pages are accessible.
- [ ] Testimonials show only approved/published entries.
- [ ] No broken images or placeholder content presented as real inventory.

## Inquiry and WhatsApp
- [ ] Required fields are validated client-side and server-side.
- [ ] Privacy acknowledgment is required.
- [ ] Inquiry is saved before WhatsApp handoff.
- [ ] WhatsApp message is URL-encoded and uses configured business number.
- [ ] Fallback link appears if WhatsApp cannot open.
- [ ] Clicks and successful form submissions are separate metrics.
- [ ] Spam/rate limiting is implemented.

## CMS
- [ ] Admin routes require authentication.
- [ ] Product/category CRUD works with validation.
- [ ] SKU and slug uniqueness enforced.
- [ ] Cost price and private notes are never exposed publicly.
- [ ] Article/content publishing works.
- [ ] Testimonial consent and publication status are managed.
- [ ] Leads can be searched, filtered, updated, and reviewed.
- [ ] Destructive actions require confirmation.
- [ ] Large tables paginate.

## Analytics and finance
- [ ] Date range is visible on reports.
- [ ] Dashboard does not show fabricated metrics.
- [ ] Visits, WhatsApp clicks, and submitted leads are distinguished.
- [ ] Income and expenses can be recorded.
- [ ] Net cashflow calculation is correct.
- [ ] Product markup and margin are labeled correctly.
- [ ] Inquiry is not automatically counted as a sale.

## Quality
- [ ] Responsive at 360px, 768px, 1024px, and 1440px.
- [ ] Keyboard navigation and visible focus states work.
- [ ] Images are optimized and have dimensions/alt text.
- [ ] SEO metadata and sitemap are present where supported.
- [ ] Lint, typecheck, tests, and production build pass.
- [ ] Setup and deployment instructions are documented.
