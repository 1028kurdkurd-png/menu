# DESIGN.md — Classic Theme (Draft)

## Goal
Create a clean, brand-forward theme that feels premium and warm, optimized for mobile-first experiences while being responsive for larger screens.

## Palette (Classic)
- Primary: #231F20 (charcoal)
- Accent: #C68A53 (warm gold)
- Light (surface): #F6F4F2
- Muted: #F3EFE9
- Success: #76A35A

## Typography
- UI: Inter (fallback to system fonts)
- Arabic/Kurdish: Noto Sans Arabic / Vazirmatn
- Scale: base 16px; headings: 24 / 20 / 18 (adjust responsive)

## Spacing & Radii
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48
- Radii: sm: 8px, md: 16px, lg: 24px

## Shadows
- Card: `0 8px 20px rgba(35,31,32,0.12)`
- Elevated: `0 12px 40px rgba(35,31,32,0.12)`

## Accessibility
- Aim for WCAG AA contrast for body text on primary/accent backgrounds.
- Add focus-visible outlines and meaningful ARIA labels for interactive UI.
- Respect `prefers-reduced-motion`.

## Components to implement (next)
- `Header`, `Footer`, `Container`, `Button` (primary/ghost), `CategoryCard`, `ItemCard`, `CartButton`.
- Provide responsive variants and RTL support.

## Notes
- I will add tokens to `tailwind.config.js` and export `THEME` in `constants.ts` (done).
- Next: implement base `Button` and `Header` using tokens and update the app to use them.
