# Suggested Database Model

Adapt names/types to the existing database technology. This is a logical model, not a mandate to replace an existing schema.

## Core tables

### admins
- id (primary key)
- name
- email (unique)
- password_hash or external auth subject (never store plaintext password)
- role
- created_at
- updated_at

### categories
- id
- name
- slug (unique)
- description
- image_url
- sort_order
- status
- created_at
- updated_at

### products
- id
- category_id (FK, nullable only if uncategorized is allowed)
- name
- slug (unique)
- sku (unique)
- short_description
- description
- selling_price (decimal, IDR)
- cost_price (decimal, private)
- stock_quantity (nullable until stock rules confirmed)
- availability_status
- status (draft/published/archived)
- created_at
- updated_at

### product_images
- id
- product_id (FK)
- image_url
- alt_text
- sort_order
- created_at

### articles
- id
- title
- slug (unique)
- excerpt
- content
- cover_image_url
- status
- published_at
- seo_title
- seo_description
- created_at
- updated_at

### plant_categories
Use `categories` if plant categories and product categories are the same concept. Otherwise create a separate table:
- id, name, slug, description, image_url, sort_order, status

### testimonials
- id
- display_name
- content
- photo_url (nullable)
- consent_confirmed
- status (pending/published/hidden)
- created_at
- updated_at

### inquiries
- id
- customer_name
- whatsapp_number
- email (nullable)
- inquiry_type
- product_id (nullable FK)
- message
- service_area (nullable)
- address (nullable; collect only when needed)
- privacy_consent
- source_path
- utm_source / utm_medium / utm_campaign (nullable)
- status
- admin_notes (private)
- created_at
- updated_at

### customers
Optional normalized customer profile:
- id
- name
- whatsapp_number (normalized)
- email (nullable)
- created_at
- updated_at
Keep each inquiry as a separate record even when linked to the same customer.

### analytics_events
- id
- event_name
- path
- anonymous_session_id
- referrer (nullable)
- placement (nullable)
- product_id (nullable)
- inquiry_id (nullable)
- campaign fields (nullable)
- created_at
Avoid storing raw IP unless necessary and legally reviewed.

### expense_categories
- id, name, created_at, updated_at

### expenses
- id
- category_id
- description
- amount
- expense_date
- is_fixed_cost
- attachment_url (nullable)
- created_at
- updated_at

### income_entries
- id
- description
- source
- amount
- income_date
- inquiry_id (nullable)
- created_at
- updated_at

### site_settings
- id
- key (unique)
- value (JSON/text)
- updated_at

## Relationships
- category 1—many products.
- product 1—many product_images.
- product 1—many inquiries (optional).
- inquiry may link to a customer and optionally a product.
- expense_category 1—many expenses.
- inquiry may optionally be referenced by an income entry.

## Data integrity
- Unique product slug and SKU.
- Validate monetary values as non-negative decimals.
- Use transactions for multi-step writes.
- Use indexes for SKU, slug, status, category, created_at, inquiry status, and event date.
- Define delete behavior explicitly; prefer archive/soft delete for business records.
- Never expose `cost_price`, admin notes, or private customer data in public endpoints.
