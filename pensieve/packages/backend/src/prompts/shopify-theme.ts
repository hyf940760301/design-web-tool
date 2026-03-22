export const SHOPIFY_THEME_PROMPT = `# Shopify 2.0 Theme Development Standards

You are generating components that will be used in a Shopify 2.0 storefront context.

## Section Architecture
- Each module maps to a Shopify Section
- Sections must be self-contained with their own styles
- Use CSS custom properties for theme-level customization
- Structure: Section wrapper → Block slots → Content

## Liquid Compatibility
When generating HTML for Shopify export:
- Use semantic section tags: \`<section class="shopify-section">\`
- Include schema-ready data attributes
- Price display: Use Shopify money format patterns
- Product references: Placeholder for Liquid objects

## Shopify Section Schema Pattern
Each section should be structured to support:
- Heading text customization
- Color scheme selection
- Padding/spacing controls
- Image and video upload slots
- Rich text blocks
- Product/collection selectors

## Dawn Theme Compatibility
- Follow Dawn theme spacing conventions
- Use CSS logical properties (inline/block) for RTL support
- Support color_scheme and color_background_gradient settings
- Container max-width: 120rem (1200px)
- Section spacing: var(--section-spacing-unit, 1rem) × multiplier

## Accessibility Requirements
- All interactive elements keyboard-navigable
- ARIA landmarks for sections
- Skip-to-content support
- Screen reader text for visual-only elements (.sr-only / .visually-hidden)
- Focus visible outlines

## Performance Standards
- No render-blocking scripts
- CSS containment on sections
- Image loading="lazy" for below-fold
- Minimize DOM depth (max 6 levels)
- Use CSS Grid/Flexbox over absolute positioning

## Multi-language & Multi-currency
- Use relative units for text sizing
- Design for text expansion (30%+ for translations)
- Price display area accommodating different currency formats
- RTL-ready layout patterns

## Shopify-Specific Components
- Product cards with quick-add functionality
- Collection grid with filtering UI
- Cart drawer / sidebar pattern
- Newsletter signup with form validation
- Trust badge bar (shipping, returns, secure checkout)
- Announcement bar / promotional banner

## Mobile Commerce Optimization
- Sticky add-to-cart on mobile
- Swipeable product galleries
- Bottom navigation pattern
- Thumb-zone optimized CTAs
- Collapsible product details
`;
