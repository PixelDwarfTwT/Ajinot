# Product Requirements Document (PRD) — Komigore Portfolio

| Field | Value |
| --- | --- |
| **Product Name** | Komigore Portfolio |
| **Owner / Brand** | Komigore |
| **Document Date** | 2026-12-21 |
| **Status** | Target-State Product Specification |
| **Deployment Model** | Static Single-Page Application (root `/` or subpath hosting) |

---

## 1. Product Overview

**Komigore Portfolio** is a multi-page, responsive personal portfolio web application designed to present Komigore's visual identity, background, experience, creative work across photography and design, and contact channels.

The experience opens with a dedicated **Opening Page** showcasing the logo and brand mark before transitioning visitors into four primary sections: **About Me**, **Experience**, **Artwork** (split into **Fotografi** with four dedicated child pages, and **Design**), and **Contact Me**.

---

## 2. Objectives & Success Criteria

### Product Goals
1. **Memorable First Impression:** Establish brand identity immediately on the Opening Page with logo presentation and clean entrance motion.
2. **Clear Personal Narrative:** Present background and capabilities cleanly across **About Me** (Page 1) and **Experience** (Page 2).
3. **Structured Creative Showcase:** Organize visual work under **Artwork** (Page 3), separating **Fotografi** (with four focused child collections/pages) from **Design**.
4. **Effortless Outreach:** Provide a reliable, friction-free **Contact Me** (Page 4) experience with direct messaging and social links.
5. **Fast, Visual-First Performance:** Deliver high-resolution photography and design previews smoothly on both mobile and desktop viewports.

### Success Criteria
- Every route in the site hierarchy renders cleanly on desktop, tablet, and mobile viewports with consistent navigation and back/breadcrumb paths.
- Visitors can move from the Opening Page to any primary page in one interaction (and into any Fotografi child page in two clicks from Artwork).
- All four Fotografi child pages (`1`–`4`) share a consistent gallery template with lightbox viewing and next/previous collection navigation.
- Empty or not-yet-populated artwork/experience slots show clean placeholder states without broken images or fabricated credentials.
- Contact form provides clear loading, success, and error feedback.
- Production build succeeds cleanly and supports client-side routing fallback on nested paths (such as `/artwork/fotografi/1`).

---

## 3. Target Users

| Role | Description | Primary Goals |
| --- | --- | --- |
| **Recruiter / Client** | Potential employer, collaborator, or commission client | Quickly understand identity (About Me), evaluate background (Experience), inspect portfolio quality (Artwork), and send an inquiry (Contact Me). |
| **Creative Viewer / Peer** | Designers, photographers, and general visitors | Explore the Fotografi collections (`1`–`4`) and Design works in full detail with smooth browsing and lightbox inspection. |

---

## 4. Scope

### In Scope
- **Opening Page** for logo, brand mark, short tagline, and entry transition
- **Page 1: About Me** — profile, bio, skills/focus summary, optional CV download
- **Page 2: Experience** — chronological or card-based timeline of roles, projects, education, and milestones
- **Page 3: Artwork** — visual hub routing into two subpages:
  - **Subpage 1: Fotografi** — overview grid linking to **Children Pages 1, 2, 3, and 4**
  - **Subpage 2: Design** — curated gallery/grid of design works with detail modal or lightbox
- **Page 4: Contact Me** — inquiry form with email delivery and social links
- Persistent navigation, breadcrumbs on nested Artwork routes, dynamic footer, and 404 fallback
- SEO metadata, Open Graph/Twitter tags, `robots.txt`, and `sitemap.xml`

### Out of Scope
- User registration, public login, or multi-author publishing
- Public comment board / guestbook
- E-commerce, print ordering, or payment processing
- Server-side rendering (SSR) or static site generation (SSG)
- Multi-language switcher (copy language defaults to mixed Indonesian/English consistent with current branding)

---

## 5. Information Architecture & Route Map

The application uses client-side routing (`BrowserRouter`) with a dynamic `basename` derived from `import.meta.env.BASE_URL` so nested routes work identically on root (`/`) and subpath deployments.

```mermaid
flowchart TD
    Opening["Opening Page (/) — Logo & Brand Intro"]
    Opening -->|Enter / Auto-transition| P1["Page 1: About Me (/about)"]
    Opening --> P2["Page 2: Experience (/experience)"]
    Opening --> P3["Page 3: Artwork (/artwork)"]
    Opening --> P4["Page 4: Contact Me (/contact)"]

    P3 --> Sub1["Subpage 1: Fotografi (/artwork/fotografi)"]
    P3 --> Sub2["Subpage 2: Design (/artwork/design)"]

    Sub1 --> C1["Child Page 1 (/artwork/fotografi/1)"]
    Sub1 --> C2["Child Page 2 (/artwork/fotografi/2)"]
    Sub1 --> C3["Child Page 3 (/artwork/fotografi/3)"]
    Sub1 --> C4["Child Page 4 (/artwork/fotografi/4)"]

    NotFound["* (404 Page)"]
```

| Level | Route | Page Name | Purpose |
| --- | --- | --- | --- |
| Opening | `/` | Opening Page | Logo display, brand identity mark, brief intro, and transition into the site |
| Page 1 | `/about` | About Me | Profile portrait, introduction, bio, focus areas, quote, and optional CV CTA |
| Page 2 | `/experience` | Experience | Structured timeline of work, freelance, organizational, or academic experience |
| Page 3 | `/artwork` | Artwork | Gateway landing view presenting **Fotografi** and **Design** subpages |
| Subpage 3.1 | `/artwork/fotografi` | Fotografi | Photography hub featuring four collection cards linking to Child Pages `1`–`4` |
| Child 3.1.1 | `/artwork/fotografi/1` | Fotografi — Child Page 1 | Dedicated photography gallery/collection 1 |
| Child 3.1.2 | `/artwork/fotografi/2` | Fotografi — Child Page 2 | Dedicated photography gallery/collection 2 |
| Child 3.1.3 | `/artwork/fotografi/3` | Fotografi — Child Page 3 | Dedicated photography gallery/collection 3 |
| Child 3.1.4 | `/artwork/fotografi/4` | Fotografi — Child Page 4 | Dedicated photography gallery/collection 4 |
| Subpage 3.2 | `/artwork/design` | Design | Curated design showcase with preview lightbox / detail overlay |
| Page 4 | `/contact` | Contact Me | Inquiry form with validation/status feedback and social links |
| Fallback | `*` | 404 Not Found | Unknown route recovery with back/home navigation |

---

## 6. Functional Requirements

### FR-0: Opening Page (`/`)
- Serve as the primary landing/intro view displaying the **Komigore** logo/monogram, optional wordmark and short tagline, and ambient dark background effects.
- Provide a clear primary navigation entry (e.g., `"Enter"` button leading to `/about`) **and/or** direct quick links to **About Me**, **Experience**, **Artwork**, and **Contact Me**.
- Support smooth entrance and exit choreography (`framer-motion`) while ensuring users can bypass or enter immediately without waiting on long timers.
- Respect `prefers-reduced-motion` by toning down ambient and transition animations.

### FR-1: Global Navigation, Breadcrumbs & Chrome
- Fixed top navigation bar visible on Pages 1–4 and all Artwork subpages/children (hidden or minimal on the Opening Page).
- Brand logo link on the left returning to `/` (Opening Page).
- Primary navigation items in order: **About Me**, **Experience**, **Artwork**, **Contact Me**.
- Highlight the active route (including keeping **Artwork** active while inside `/artwork/*`).
- Provide an optional hover/click submenu under **Artwork** for quick jumps to **Fotografi** and **Design**.
- Display breadcrumbs on nested pages:
  - `/artwork/fotografi` → `Artwork / Fotografi`
  - `/artwork/fotografi/{1..4}` → `Artwork / Fotografi / {Collection Title}`
  - `/artwork/design` → `Artwork / Design`
- Responsive mobile drawer (`< md`) with animated links and body scroll lock while open.
- Transitions header surface from transparent to frosted dark (`backdrop-blur-xl`) after scrolling past `20px`.

### FR-2: Page 1 — About Me (`/about`)
- Display circular or framed profile photo with subtle ambient glow.
- Show display name (`Komigore`), role/headline, concise biography, and personal quote block.
- Include core capabilities / focus tags (e.g., photography, design, backend/web development as confirmed by owner).
- Include compact summary metrics (e.g., years active, total experience entries, total artwork collections) computed dynamically from configured data where available.
- Provide primary action buttons: **Explore Artwork** (`/artwork`), **View Experience** (`/experience`), and optional **Download CV** (external link).

### FR-3: Page 2 — Experience (`/experience`)
- Present experience entries in a clean, readable vertical timeline (desktop alternating or single-column aligned; stacked single-column on mobile).
- Each entry displays:
  - Role / title
  - Organization / client / context
  - Timeframe (start – end or `Present`)
  - Category badge (e.g., Work, Freelance, Organization, Education, Achievement)
  - Concise summary and optional bullet highlights / tools used
- Support optional category filter pills (`All`, plus active categories present in data) so visitors can scan quickly.
- Show a clean empty-state placeholder card if no entries are published yet.

### FR-4: Page 3 — Artwork Hub (`/artwork`)
- Introduce the creative portfolio with page title and brief description.
- Display two prominent, interactive visual gateway cards side-by-side on desktop (stacked on mobile):
  - **Fotografi** (`/artwork/fotografi`) — cover visual, short description, collection count badge (`4` collections), hover motion, and CTA arrow.
  - **Design** (`/artwork/design`) — cover visual, short description, item count badge, hover motion, and CTA arrow.
- Keep card layout symmetrical, high-contrast, and visually driven with minimal text clutter.

### FR-5: Artwork Subpage 1 — Fotografi (`/artwork/fotografi`)
- Display breadcrumb (`Artwork / Fotografi`), page heading, short photography intro, and a back link to `/artwork`.
- Render a responsive grid (2×2 on tablet/desktop, 1 column on mobile) of **four collection cards** corresponding to **Child Pages 1, 2, 3, and 4**.
- Each card includes:
  - Cover image (optimized aspect ratio, subtle zoom on hover)
  - Index label (`01`, `02`, `03`, `04`)
  - Collection title and brief subtitle/theme (to be supplied by owner)
  - Optional photo count badge
  - Full-card link to `/artwork/fotografi/{1..4}`
- Clearly indicate placeholder state if a collection has not been populated yet.

### FR-6: Fotografi Child Pages (`/artwork/fotografi/1` – `/artwork/fotografi/4`)
- Implement a single reusable child-page template driven by route parameter `:id` (`1`, `2`, `3`, `4`), mapping invalid IDs to the 404 page or redirecting to `/artwork/fotografi`.
- Each child page displays:
  - Breadcrumb (`Artwork / Fotografi / {Collection Title}`) and back link to `/artwork/fotografi`
  - Collection header: index number (`01`–`04`), title, optional date/location, and short story or concept note
  - Responsive gallery grid (masonry or balanced aspect-ratio grid) with lazy-loaded images
  - Optional minimal caption/metadata per frame (title, camera/lens/settings, or year — omitted cleanly if unset)
- **Fullscreen Lightbox Modal:**
  - Clicking any photo opens a dark blurred-backdrop modal showing the high-resolution image.
  - Supports close button, backdrop click, `Escape` key, and previous/next navigation (`ArrowLeft` / `ArrowRight` + on-screen controls).
- **Sequential Collection Footer Navigation:**
  - Provide `Previous Collection` and `Next Collection` links cycling cleanly across Child Pages `1` → `2` → `3` → `4` (or wrapping back to `/artwork/fotografi` at the boundaries).
- Provide a clean empty-gallery placeholder when a child page has no photos uploaded yet.

### FR-7: Artwork Subpage 2 — Design (`/artwork/design`)
- Display breadcrumb (`Artwork / Design`), page heading, short design intro, and back link to `/artwork`.
- Render a responsive visual grid of design works with cover preview, title, category tag (e.g., Poster, Branding, UI/UX, Illustration, Social Media — driven by actual tags in data), and year.
- Support optional tag/category filter pills when multiple categories exist.
- Clicking a design card opens a detail modal/lightbox containing:
  - Full preview image (or multi-image carousel if a project contains multiple visuals)
  - Title, category, year, tools used, and concise design brief/description
  - Keyboard (`Escape`) and backdrop close support
- Display clean placeholder cards while real design items are not yet populated.

### FR-8: Page 4 — Contact Me (`/contact`)
- Present page heading, short invitation copy, and a two-column desktop layout (stacked on mobile):
  - **Contact Form:** Required inputs for `Name`, `Email`, and `Message` with inline validation and disabled state during submission. Submits via HTTP POST to the configured email delivery endpoint (e.g., FormSubmit AJAX), showing loading, success (with form reset), and error feedback via SweetAlert2 dialogs.
  - **Direct & Social Channels:** Clean cards linking to the owner's configured social/creative profiles.
- Protect form against accidental double-submission while a request is in flight.

### FR-9: Footer & 404 Page
- Compact footer on content pages displaying dynamic copyright year for `Komigore` and quick links back to top or primary sections.
- Custom 404 page (`*`) with clear recovery buttons (`Back` and `Home` using base-path-safe router links).

---

## 7. Content & Data Model

Content can be managed initially as typed/structured local data modules (`src/data/`) for zero-dependency static hosting, with optional future migration to a headless CMS or Supabase without changing page components.

### Suggested Content Schemas

| Entity | Field | Type | Notes |
| --- | --- | --- | --- |
| **Profile (`about`)** | `name`, `role`, `bio`, `quote`, `avatar`, `cvUrl`, `highlights[]` | `object` | Drives About Me and Opening Page metadata |
| **ExperienceItem** | `id`, `title`, `organization`, `category`, `startDate`, `endDate`, `summary`, `details[]`, `tools[]` | `object` | Ordered newest-first on `/experience` |
| **PhotographyCollection** | `id` (`1`–`4`), `index` (`"01"`–`"04"`), `title`, `subtitle`, `description`, `coverImage`, `date`, `location`, `photos[]` | `object` | Exactly 4 entries mapping to Child Pages `1`–`4` |
| **PhotoItem** | `id`, `src`, `alt`, `caption?`, `camera?`, `lens?`, `settings?` | `object` | Rendered in child gallery & lightbox |
| **DesignItem** | `id`, `title`, `category`, `year`, `coverImage`, `images[]?`, `description?`, `tools[]?` | `object` | Rendered in `/artwork/design` & detail modal |
| **SocialLink** | `name`, `label`, `icon`, `url` | `object` | Rendered on Contact Me (and optional Opening/About) |

---

## 8. Design System & UX Specifications

### Color Palette
| Token | Value | Usage |
| --- | --- | --- |
| `--theme-bg` | `#11100f` | Global dark canvas background |
| `--theme-surface` | `#191512` | Modals, mobile drawer, secondary panels |
| `--theme-surface-raised` | `#211a14` | Form fields, elevated cards, active states |
| `--brand-orange` | `#f97316` | Primary accent, active nav indicator, focus ring |
| `--brand-orange-soft` | `#fdba74` | Secondary gradient stop and selection highlight |
| Gradient Depth Stops | `#c2410c` / `#fb923c` | Button glows and hover highlights |

### Visual & Interaction Principles
- **Visual-First Restraint:** Prioritize photography and design imagery with generous whitespace, quiet neutral dark chrome, and muted borders (`border-white/10`) so artwork colors remain dominant.
- **Typography:** Clean system sans-serif stack (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`) with strong scale contrast between page headings, section headers, and body metadata.
- **Surfaces & Backdrop:** Translucent dark glassmorphism (`bg-white/5`, `backdrop-blur-xl`) paired with subtle ambient warm glow orbs and faint grid background texture.
- **Motion:** Purposeful route/page transitions (`framer-motion`), scroll-triggered reveals (`aos`), smooth lightbox open/close transitions, and restrained hover zoom on gallery frames.
- **Responsiveness:** Mobile-first Tailwind breakpoints (`sm`, `md`, `lg`, `xl`, `2xl`) with touch-friendly hit targets (`>= 44px`) and edge-to-edge friendly image lightboxes.
- **Accessibility:** Descriptive `alt` attributes for all artwork and photos, keyboard navigation for lightboxes (`Escape`, `ArrowLeft`, `ArrowRight`), visible orange focus rings (`:focus-visible`), `aria-label` on icon-only controls, and `prefers-reduced-motion` support.

---

## 9. Non-Functional Requirements

| Category | Requirement |
| --- | --- |
| **Performance** | Route-level code splitting (`React.lazy` + `Suspense`) for every page and Fotografi child page. Optimize images (WebP/AVIF where possible), apply `loading="lazy"` and explicit `aspect-ratio` attributes to prevent layout shift (CLS), and size thumbnails appropriately for gallery grids while loading full images in the lightbox. |
| **SEO & Discoverability** | Per-route `<title>`, meta description, canonical URL, Open Graph/Twitter card tags via `react-helmet-async`, plus `robots.txt` and `sitemap.xml` listing all main pages and subpages. |
| **Security & Privacy** | Sanitize/validate external links (`rel="noopener noreferrer"`), keep any service keys out of source control via environment variables, validate contact form inputs, and consider spam protection (honeypot/captcha) on the contact endpoint. |
| **Asset Path Portability** | Resolve all local/public assets via ES imports or `import.meta.env.BASE_URL` so images and routes never break on subpath hosting. |
| **Reliability** | Gracefully handle missing images, empty collections, and invalid Fotografi child IDs with clear fallback visuals rather than blank screens. |
| **Browser Compatibility** | Support modern evergreen browsers with ES modules, CSS `backdrop-filter`, `aspect-ratio`, and `100dvh` support. |

---

## 10. Tech Stack & Build Requirements

- **Core:** React `18`, Vite `5`, `react-router-dom` `6`
- **Styling & Icons:** Tailwind CSS `3`, `lucide-react`
- **Animation:** `framer-motion`, `aos`
- **SEO & Feedback:** `react-helmet-async`, `sweetalert2`, `axios`
- **Commands:** `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`
- **SPA Hosting Fallback:** Serve `index.html` for all client-side routes (including nested paths `/artwork/fotografi/1`–`4`) via host rewrite rules or `dist/404.html`.
- **Subpath Configuration:** Drive Vite `base` dynamically for root (`/`) or subpath deployments.

---

## 11. Open Decisions & Content Inputs Needed

1. **Opening Page Behavior:** Should the Opening Page auto-advance to **About Me** after a short duration, wait for a manual `"Enter"` click, or allow both?
2. **Logo Asset:** Provide the final logo mark (SVG recommended for crisp scaling and optional stroke animation) and preferred tagline for the Opening Page.
3. **Fotografi Child Pages 1–4:** Confirm the title, theme, short description, cover image, and photo set for each of the four child pages.
4. **Experience Entries:** Provide the list of roles, organizations, dates, categories, and short descriptions for Page 2.
5. **Design Works:** Confirm categories/filters and whether any Design piece requires its own dedicated child detail route (in addition to the modal/lightbox).
6. **Content Source:** Confirm whether Artwork and Experience content will live in static repository data/assets or connect to an external storage/backend service later.
7. **Language Standard:** Confirm whether UI headings and labels should be fully English, fully Indonesian, or intentionally bilingual (e.g., keeping `"Fotografi"` as the route/label).
