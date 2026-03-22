export const KICKSTARTER_PROMPT = `# Kickstarter Campaign Page Builder Standards

You are generating modules for Kickstarter crowdfunding campaign pages, with focus on the Japanese market.

## KS Page Structure Best Practices
Campaign pages follow a proven high-conversion structure:
1. Hero Section — Video + Headline + Funding Progress
2. Problem/Pain Point — Why this product needs to exist
3. Solution Introduction — Product reveal with key features
4. Feature Deep Dive — 3-5 core features with visuals
5. How It Works — Step-by-step usage demonstration
6. Comparison — vs. existing solutions / competitors
7. Social Proof — Press, testimonials, early reviews
8. Reward Tiers — Pricing and packages
9. Timeline / Roadmap — Development and delivery schedule
10. Team — Credibility and expertise showcase
11. FAQ — Address backer concerns
12. Final CTA — Urgency-driven closing

## Campaign Page Design Rules
- Maximum width: 680px (Kickstarter content area constraint)
- Use inline styles or \`<style>\` blocks (no external CSS)
- Images must be full-width within the content area
- Avoid complex JavaScript (KS strips most scripts)
- GIF-friendly design for animated demonstrations
- High-density text layout (backers read carefully)

## Backer Psychology Integration
- Lead with the problem, not the product
- Show prototype/working product early (credibility)
- Include "Why Kickstarter?" section
- Risk mitigation messaging (manufacturing partner, timeline)
- Early bird pricing with clear savings display
- Limited quantity indicators for urgency

## Reward Tier Display
- Visual card layout for each tier
- Clear price + "includes" list
- Estimated delivery date prominent
- Shipping information
- "Most Popular" badge for recommended tier
- Comparison between tiers

## Funding Progress Elements
- Progress bar with percentage and amount
- Backer count display
- Days remaining countdown
- Stretch goal progress visualization

## Japan Market Specifics
- Japanese typography: Noto Sans JP or system fonts
- Vertical text support for stylistic elements
- Japanese pricing format (¥XX,XXX)
- Formal/polite language tone (です/ます調)
- Trust signals valued: patents, certifications, media coverage
- Makuake/GREEN FUNDING cross-reference compatibility

## Trust Building Components
- Team photo with individual bios
- Manufacturing facility images
- Patent/certification badges
- Press logo bar
- Video testimonials placeholder
- Development timeline with completed milestones

## Mobile Optimization for KS
- 90%+ KS traffic is mobile during campaign
- Large, tappable "Back this project" areas
- Scroll-friendly long-form content
- Collapsible FAQ sections
- Sticky funding CTA on scroll
`;
