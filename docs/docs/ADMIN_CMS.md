# Admin CMS Requirements

## 1. Access and overview
- Protected `/admin` area.
- Secure authentication; no public admin registration.
- Admin dashboard with date range selector.
- Summary cards: visits, WhatsApp clicks, submitted inquiries, published products, and financial summary (only if data exists).
- Charts and recent activity.
- Show “no data yet” rather than fabricated metrics.

## 2. Product management
Fields:
- Product name (required).
- Slug (unique).
- SKU (unique; required if client confirms every item needs one).
- Category.
- Short description and full description.
- Product images and image alt text.
- Selling price.
- Cost price (private; never exposed in public API).
- Markup (calculated or manually entered; clarify definition).
- Stock quantity and stock status (confirm stock workflow).
- Status: draft/published/archived.
- SEO title and meta description.
Actions: create, view, edit, archive/delete with confirmation, search, filter by category/status, sort, pagination.

Pricing calculation:
- Gross profit per unit = selling price - cost price.
- Markup percentage = (selling price - cost price) / cost price × 100, if cost price > 0.
- Margin percentage = (selling price - cost price) / selling price × 100, if selling price > 0.
Do not use markup and margin interchangeably.

## 3. Category management
- Name, slug, description, image, display order, status.
- CRUD and product count.
- Prevent deleting a category that still has products unless products are reassigned.

## 4. Content management
Manage:
- Homepage hero (image, title, subtitle, CTA label/link).
- Brand philosophy/about content.
- Plant education categories.
- Care articles (draft/published, author, cover image, content, SEO).
- Service information and service area.
- Testimonials (customer display name, content, optional photo, consent confirmation, status).
- Footer/contact/social links.
- Site-wide SEO defaults.
Use a rich text editor only if supported safely by the existing stack; sanitize rendered HTML.

## 5. Leads / customer inquiries
Store every valid form submission:
- Name.
- WhatsApp number.
- Email (optional).
- Inquiry type: product / consultation / offline service / general.
- Product reference (optional).
- Message.
- Address/area (only if service inquiry).
- Consent/privacy acknowledgment.
- Source page and campaign parameters where available.
- Created timestamp.
- Status: new / contacted / follow-up / converted / closed / spam.
- Admin notes (private).
Admin can search, filter by date/type/status, view detail, update status, add notes, and export CSV/XLSX if supported.

Avoid duplicate customer records where possible, but preserve separate inquiry records for repeat inquiries. Normalize phone numbers to a consistent format.

## 6. WhatsApp handoff
- Form submission is saved server-side first.
- On success, open WhatsApp using configured business number and a URL-encoded prefilled message.
- Include a reference/inquiry ID in the message when useful.
- Track form submission and WhatsApp click as separate events.
- If popup is blocked, show a visible “Continue to WhatsApp” link/button.
- Do not claim WhatsApp delivered or read the message.
- Business WhatsApp number must be configurable in CMS/settings.

## 7. Financial management
Initial version is a simple internal cashbook/business summary, not full accounting software.

Entities:
- Expense categories.
- Expenses: date, category, description, amount, recurring/fixed flag, attachment (optional).
- Income entries: date, source/description, amount, related inquiry/order reference (optional).
- Product cost and selling price are product-level reference values, not automatically realized revenue.

Reports:
- Total recorded income.
- Total recorded expenses.
- Net cashflow = recorded income - recorded expenses.
- Product gross-profit estimate only when quantity sold and actual sale price/cost are recorded.
- Period filter and export.

Important:
- A WhatsApp inquiry is not a sale.
- Product price or markup is not revenue.
- Do not infer sales from clicks or leads.
- Clarify whether financial records are manual or linked to a future order module.

## 8. Analytics
Track distinct events:
- page_view (route/path, timestamp, anonymous session identifier, referrer, campaign params where allowed).
- whatsapp_cta_click (placement, product/service context).
- inquiry_form_started (optional).
- inquiry_form_submitted (only after successful database save).
Do not collect unnecessary personal data. Respect applicable privacy/consent requirements and provide a privacy notice. Define bot filtering and retention policy.

## 9. Settings
- Brand name/logo.
- Business WhatsApp number.
- Contact details.
- Social links.
- Service area text.
- Currency/timezone.
- SEO defaults.
- Privacy/contact content.
