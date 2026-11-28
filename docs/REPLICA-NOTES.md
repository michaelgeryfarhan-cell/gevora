# Replica reconstruction notes

## Reference and target

- Reference file: `../docs-reference.jpg` (single composite image showing a desktop portfolio and a mobile layout).
- Requested adaptation: replace the example character artwork with `public/images/profile.png` supplied by the project owner.
- Destination: Next.js App Router public website (`app/page.tsx`) and reusable components in `components/site/`.
- Additional scope: authenticated admin CMS and MySQL persistence.

## Visual decisions taken from the reference

- Deep navy page background and dark navy cards.
- Orange-to-amber gradient for primary actions, highlights, meters, and headings.
- Rounded compact navigation at the top.
- Two-column hero and About layouts on desktop; vertically stacked content on mobile.
- Skills grid, three-column project cards on desktop, and single-column cards on narrow mobile screens.
- Side-by-side contact illustration and inquiry form on desktop, stacked on mobile.

## Replica verification constraints

The supplied reference is a combined desktop/mobile image, not a live URL or recording. Per the Replica skill's screenshot-source workflow, this provides pixel imagery but no DOM blueprint or original interaction timeline. Therefore the implementation is reconstructed from the provided visual rather than claiming a measured 1:1 Replica Score. The source screenshot is retained in the project root for later comparison. Original hover/scroll animation timings were not observable from the still image, so the project uses modest entrance and hover motion with `prefers-reduced-motion` support.


## Follow-up revision (November 2026)

- Added persisted light/dark and ID/EN controls.
- Moved social links to the footer only.
- Added editable MySQL pricing packages and a guided WhatsApp project brief page.
- Simplified skill cards on mobile.
- Motion for React handles entrance/reveal interactions; GSAP ScrollTrigger provides desktop-only subtle parallax. Both respect reduced-motion preferences.
