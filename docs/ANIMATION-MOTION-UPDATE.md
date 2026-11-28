# Public portfolio motion update

This update enhances only the public-facing portfolio experience. It does not change admin routes, authentication, MySQL schema, invoice workflows, or CRM data.

## Motion system

- **GSAP + ScrollTrigger:** coordinated hero intro, page reading-progress indicator, section-heading reveals and accent-line draw, desktop pointer tilt, hero/about artwork parallax, and a rotating about-section ring.
- **Motion for React:** spring-based entrance and hover response for skill, project, and pricing cards; floating hero/about/contact artwork; small button and icon interactions.
- **CSS:** preview image zoom and light sweep, orange name-gradient shimmer, card highlight, and responsive motion polish.

## Accessibility and performance

- The GSAP scroll and pointer effects are disabled when `prefers-reduced-motion: reduce` is active.
- Motion's `MotionConfig reducedMotion="user"` remains enabled by the existing experience provider.
- Pointer-following tilt is limited to viewports wider than 760px. Mobile uses native touch/scroll interaction.
- Animation focuses on transform and opacity; it avoids continuously changing layout dimensions.
- The existing navy/orange direction, Indonesian/English controls, light/dark themes, and mobile header treatment are retained.

## Install

No new package was introduced. The project already declares `motion` and `gsap` in `package.json`.

```powershell
npm install
npm run dev
```

No database migration is required.
