# Calorie AI - UI/UX Design System

## Product character

Calm, precise, and encouraging rather than clinical or gamified. Make food logging feel quick and private. Use white and warm neutral surfaces with restrained botanical green accents. Nutrition values are estimates, never medical advice.

## Foundations

- **Color:** forest `#145A43` for primary actions; leaf `#2D8061` for interactive accents; pale mint `#EAF4EF` for supporting surfaces; ink `#17211D`; muted `#64716A`; canvas `#F7F8F5`; white `#FFFFFF`; border `#E3E9E4`; warning `#A25C12`; danger `#B42318`.
- **Contrast:** maintain WCAG AA text contrast; use dark text on mint backgrounds and white text only on sufficiently dark green.
- **Typography:** Geist Sans with a system sans-serif fallback. Use restrained display headlines, 1.45-1.6 body line-height, tabular numerals for nutrient values.
- **Spacing:** 4px base scale (4, 8, 12, 16, 24, 32, 48, 64, 80). Main content max width 1180px; reading width 680px.
- **Shape:** 12px controls, 18px cards, 24px feature panels; 1px neutral borders and subtle, low-contrast shadows.

## Components and states

- Navigation: simple wordmark, limited links, clear sign-in and primary action; mobile menu must be keyboard operable.
- Buttons: primary forest, secondary outlined neutral, quiet text; 44px minimum touch target; distinct hover, focus-visible, disabled, and pending states.
- Cards: white with clear headings, deliberate whitespace, and no decorative gradients.
- Scanner: large drop area with upload and camera alternatives, image preview, replace/remove controls, progress state, validation error, and a clear AI processing/privacy disclosure.
- Nutrition display: concise macro bars and numeric values; identify the calorie range and uncertainty near the result.
- Forms: persistent labels, inline validation, password visibility if supported, and non-color-only error cues.
- Empty states: useful next action, not fabricated history.
- Destructive actions: explicit confirmation and clear consequences.

## Layout and responsiveness

- Mobile first. At 360px, avoid horizontal scrolling and keep scanner actions full-width.
- Breakpoints follow Tailwind defaults; use two-column content at medium widths and spacious dashboard grids on wide screens.
- Landing page: hero with readable copy and a real product-style nutrition card; how-it-works steps; feature list; FAQ; privacy-forward footer.
- App: compact top bar, page title, daily summary, macro progress, scanner entry, recent meals, and weekly view. Collapse grids naturally on narrow screens.

## Motion and accessibility

- Use short opacity/translate transitions for entrance and feedback; no perpetual motion or essential information conveyed only by animation.
- Respect `prefers-reduced-motion`; keep interaction feedback immediate.
- Semantic heading order, landmarks, accessible names, keyboard navigation, focus ring, sufficient contrast, and useful screen-reader descriptions for progress values.
