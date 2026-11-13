# Design System — Aglaomystic

## 1. Creative direction
**Luxury Botanical E-commerce.** The Sill is the primary visual reference for its calm editorial composition, clean product merchandising, restrained color use, generous whitespace, and polished shopping experience. Aglaomystic must remain an original brand—not a pixel-perfect clone.

Keywords: botanical, refined, warm, editorial, premium, calm, contemporary, trustworthy.

Avoid: childish plant illustrations, excessive leaf patterns, gradients everywhere, neon green, crowded cards, generic SaaS dashboard aesthetics on the public site, oversized rounded UI on every element, and AI-looking decorative clutter.

## 2. Suggested palette
Treat these as starting tokens; tune against actual brand assets.
- Forest: `#203D2D` — primary actions, headings, navigation accents.
- Deep forest: `#172F23` — dark sections and footer.
- Sage: `#84947C` — secondary accents.
- Soft sage: `#E7ECE4` — subtle backgrounds.
- Warm ivory: `#F7F5EF` — page background.
- White: `#FFFFFF` — cards and content surfaces.
- Charcoal: `#242824` — body text.
- Muted: `#777D75` — secondary text.
- Border: `#E5E5DD` — separators.
- Error: accessible red tone; success: accessible green tone.

Use forest green intentionally. Most surfaces should remain warm white/ivory. Ensure WCAG AA contrast for text and controls.

## 3. Typography
- Headings: refined editorial serif (e.g. an available licensed serif such as Cormorant Garamond or Playfair Display).
- Body/UI: clean sans-serif (e.g. Inter, Manrope, or system sans).
- Use a restrained type scale. Avoid too many weights and styles.
- Product name and price must be easy to scan.

## 4. Layout and composition
- Desktop content max width around 1200–1320px.
- Generous vertical spacing and clear section rhythm.
- Header: slim utility announcement (optional), main navigation, logo/wordmark, search (if useful), and clear CTA.
- Hero: large editorial plant/lifestyle photography, concise headline, one primary CTA and optional secondary CTA.
- Product grids: 3–4 columns desktop, 2 tablet, 2 mobile where legible; use consistent image ratios and natural crop.
- Product cards: image first, small category/availability label, product name, price, optional SKU only on detail/admin if appropriate.
- Product detail: large gallery, concise information, care/size details, clear inquiry CTA.
- Use subtle hover transitions (150–250ms), no distracting animation.
- Mobile: compact header, accessible menu, sticky CTA only if it does not obscure content.

## 5. Photography and assets
- Use high-quality, real plant photography. Prefer client-provided product images.
- Do not use The Sill's images, logo, copy, or assets.
- If product photography is not yet supplied, use clearly replaceable placeholders and document the asset requirements. Do not imply placeholder photos are real Aglaomystic inventory.
- Use consistent image aspect ratios and object-fit rules.
- Add meaningful alt text.

## 6. Public website components
- Announcement bar (optional, CMS controlled).
- Header/navigation.
- Hero banner.
- Category tiles.
- Featured/bestseller product grid.
- Brand story/editorial section.
- Plant care/education cards.
- Service highlight.
- Testimonials.
- Newsletter/contact CTA only if approved.
- Footer with contact, social, service area, and policy links.

## 7. Admin visual direction
Admin should be clean, efficient, and consistent with the brand without sacrificing data density:
- Forest green used for primary action/navigation accent.
- Neutral background and white panels.
- Clear sidebar, page title, breadcrumbs, date filters.
- Tables with search, filters, pagination, and bulk actions only when useful.
- Forms grouped into logical sections.
- Charts use restrained palette and labels; always show date range and metric definitions.

## 8. Interaction states
Every component must support loading, empty, error, success, disabled, and validation states as applicable. Forms need inline errors and clear confirmation. Destructive actions require confirmation.

## 9. Responsive breakpoints
Follow the framework's existing breakpoints where possible. Test at approximately 360px, 768px, 1024px, and 1440px widths.
