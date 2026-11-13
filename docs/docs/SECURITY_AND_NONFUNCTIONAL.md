# Security, Quality, and Non-functional Requirements

## Security
- Admin authentication and authorization required on every protected page, API route, server action, and file upload.
- No public admin signup.
- Store secrets only in server environment variables.
- Validate and sanitize inputs on the server.
- Protect against SQL injection through parameterized queries/ORM.
- Apply CSRF protection where relevant to the framework.
- Rate-limit public inquiry submission and authentication attempts.
- Add spam protection (honeypot and/or CAPTCHA only if needed).
- Validate upload file type, size, and access; use safe storage.
- Escape/sanitize rich text content to prevent XSS.
- Do not expose cost price, admin notes, customer records, or private analytics identifiers publicly.
- Log admin-sensitive changes where practical.
- Provide privacy notice and collect only necessary customer data.

## Performance
- Optimize and responsive-serve images.
- Lazy-load below-the-fold images.
- Avoid unnecessary client-side JavaScript.
- Paginate large CMS tables.
- Cache public content where appropriate and invalidate after publishing.
- Avoid layout shift; reserve image dimensions.

## SEO
- Unique title/meta per public page.
- Semantic heading hierarchy.
- Descriptive URLs.
- Sitemap, robots.txt, canonical URLs.
- Open Graph metadata.
- Product/article structured data only when data meets schema requirements.
- Server-render or statically render public content where supported by current stack.

## Accessibility
- Keyboard-accessible navigation and forms.
- Visible focus indicators.
- Proper labels and error messages.
- Sufficient color contrast.
- Alt text for meaningful images.
- Do not rely on color alone to convey status.

## Reliability
- Clear error and retry states.
- Database writes must be confirmed before WhatsApp handoff.
- Use migrations and backups supported by hosting/database provider.
- Record operational setup and deployment instructions.
