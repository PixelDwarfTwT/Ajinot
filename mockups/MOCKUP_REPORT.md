# AJINOT Mockup & Parity Report

## Artifacts

- `mockups/404-desktop.png`
- `mockups/about-desktop.png`
- `mockups/about-mobile.png`
- `mockups/about-tablet.png`
- `mockups/admin-about-desktop.png`
- `mockups/admin-about-mobile.png`
- `mockups/admin-experience-desktop.png`
- `mockups/admin-experience-mobile.png`
- `mockups/admin-photography-desktop.png`
- `mockups/admin-photography-mobile.png`
- `mockups/artwork-desktop.png`
- `mockups/artwork-mobile.png`
- `mockups/contact-desktop.png`
- `mockups/contact-mobile.png`
- `mockups/design-desktop.png`
- `mockups/design-mobile.png`
- `mockups/experience-desktop.png`
- `mockups/experience-mobile.png`
- `mockups/fotografi-1-desktop.png`
- `mockups/fotografi-1-lightbox-desktop.png`
- `mockups/fotografi-1-lightbox-mobile.png`
- `mockups/fotografi-1-mobile.png`
- `mockups/fotografi-desktop.png`
- `mockups/fotografi-mobile.png`
- `mockups/fotografi-tablet.png`
- `mockups/hero-device-mockup.png`
- `mockups/mockup-board.png`
- `mockups/opening-desktop.png`
- `mockups/opening-mobile.png`
- mockups/mockup-showcase.html — four responsive user flows with framed desktop, tablet, and mobile captures
- mockups/mockup-board.png — full-page presentation board
- mockups/hero-device-mockup.html — opening desktop and phone side-by-side
- mockups/hero-device-mockup.png — raster hero board
- mockups/mockup-preview.svg — token-based vector device plate
- scripts/generate-mockups.mjs — repeatable capture script; run with npm run mockup

## Parity and verification

- [x] AJINOT wordmark, full name, supplied bio, verified Instagram, experience, and portfolio work are seeded from supplied content.
- [x] Local assets are cropped from the supplied PDF pages 11–17 and 19–21; gallery lightbox uses the original-color local assets.
- [x] Ink #0E0E0C, Ink Raised #171715, Paper #ECEAE4, Cobalt #2B45FF, Inter Tight, and Geist Mono are present.
- [x] PRD route transitions, AOS fade-up, reduced-motion handling, mobile drawer, and lightbox interactions remain active.
- [x] No orange palette tokens or excluded agency-only motion specifications are present.
- [x] npm run lint passed with no warnings.
- [x] npm run build passed; dist/404.html exists and Admin is code-split.
- [x] Production routes, images, contact validation, reactive local Admin edits, and visible AOS opacity checks passed; browser error count: 0.
- [x] The requested 2× screenshot suite and showcase board were captured from Vite preview on port 4173.

## Hosting inputs

Set VITE_SITE_URL and VITE_BASE_PATH for deployment. The sitemap intentionally retains example.com until a verified production host is supplied.
