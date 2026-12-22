# Halftone Lite — Design reference

Source: the Framer project **Halftone Lite (copy)**. This document describes the existing site and its reusable design system. Values are in CSS pixels unless noted. Desktop / Tablet / Phone is the order used throughout.

## 1. Visual direction

Halftone is a portfolio for an independent Lisbon design studio. It looks like a screen-printed editorial: near-black backgrounds, warm off-white type, electric cobalt, and grayscale images that retain a visible dot screen. Oversized, tightly tracked headlines do most of the work; small monospaced labels, fine rules, and crop marks give the rest of the page its structure.

- Use Ink as the continuous background. Reserve large uninterrupted cobalt for **In numbers**; use small accents elsewhere.
- Keep edges square, especially on buttons and media. Use one-pixel rules and changes in tone to separate blocks rather than rounded cards and drop shadows.
- Preserve the image contrast: dark photographic backdrops, cool-tinted halftones, and distinct silhouettes. Keep essential portrait and project details visible when crops change.
- Keep copy short and direct. Use uppercase selectively for the editorial display, metadata, and controls; rely on hierarchy and spacing rather than extra decoration.

## 2. Color

| Style | Value | Role |
| --- | --- | --- |
| Ink | #0E0E0C | Primary page background and dark navigation drawer |
| Ink Raised | #171715 | Raised dark surfaces and the submit error state |
| Paper | #ECEAE4 | Warm light surface for inverted controls |
| Surface | #F6F5F1 | Lighter neutral surface for light compositions |
| Line | #2A2A26 | Subtle rules and edges on Ink |
| Line Light | #D3D0C7 | Rules and edges on light surfaces |
| Text | #EDEBE5 | Primary warm-white type on dark surfaces |
| Text Soft | #8E8C85 | Secondary copy, captions, and quiet metadata on dark |
| Text Inverse | #0E0E0C | Primary type on Paper and other light surfaces |
| Text Inverse Soft | #5E5C56 | Secondary type on light surfaces |
| Accent | #2B45FF | Cobalt for primary actions, the logo dot, imagery tint, and the Numbers band |
| On Accent | #FFFFFF | White for text and icons on cobalt |

The site’s dark look is the default design, not a separate theme. The existing palette has no distinct dark-mode variants. The hero uses a translucent near-black shade over the reel; keep image tint and darkening separate from text treatment.

Solid-color contrast reference: Text on Ink **16.21:1**, Text Soft on Ink **5.74:1**, On Accent on Accent **6.18:1**. Check text over photographic media separately.

## 3. Typography

**Inter Tight** at 600 gives headlines and numerals their compressed, poster-like rhythm. **Geist Mono** at 400 handles explanatory copy, captions, labels, and controls. Keep the wide jump between display and utility type; don’t introduce intermediate sizes to fill gaps.

| Text style | Family and weight | Desktop / Tablet / Phone | Line height | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| Display | Inter Tight 600 | 160px / 104px / 54px | 0.86em | -0.05em | Primary headlines and the oversized footer statement |
| Heading 2 | Inter Tight 600 | 84px / 60px / 38px | 0.9em | -0.045em | Section headlines and project titles |
| Heading 3 | Inter Tight 600 | 30px / 26px / 22px | 1em | -0.03em | Service titles and supporting headlines |
| Lede | Geist Mono 400 | 17px / 16px / 14px | 1.45em | -0.01em | Introductory copy and featured descriptions |
| Body | Geist Mono 400 | 13px / 13px / 12px | 1.55em | 0em | Descriptions and supporting body copy |
| Small | Geist Mono 400 | 12px / 12px / 11px | 1.5em | 0em | Secondary notes and compact metadata |
| Label | Geist Mono 400 | 11px / 11px / 10px | 1.3em | 0.02em | Numbered section labels, utility text, and field labels |
| Stat | Inter Tight 600 | 150px / 104px / 72px | 0.85em | -0.05em | Oversized numerals |
| Button | Geist Mono 400 | 12px / 12px / 12px | 1em | 0.02em | Action labels and compact controls |
| Logo | Inter Tight 600 | 20px / 20px / 18px | 1em | -0.04em | Wordmark and related compact display type |

The shared **Link** style uses warm-white text with a cobalt underline. Buttons and other standalone links have their own treatments. Use the appropriate heading level even when the display style is reused for a non-heading.

## 4. Layout and breakpoints

| Breakpoint | Viewport range | Canvas width | Core side gutter | Typical section top/bottom |
| --- | --- | --- | --- | --- |
| Desktop | 1200 px and wider | 1200 px | 40 px | 120 px |
| Tablet | 810–1199.98 px | 810 px | 32 px | 96 px |
| Phone | Up to 809.98 px | 390 px | 20 px | 72 px |

- Center major content within a **1360 px** maximum. Apply the responsive gutter outside this wrapper. Full-bleed media, project backdrops, and the cobalt Numbers section can reach the edges; their content still aligns to the inner grid.
- Use the same left alignment for section labels, display headings, project captions, and the shared footer. Numbered sections pair a dot-led label with a right-aligned slash index and small edge registration marks.
- Hero: **100vh / 100vh / 92vh**. Bottom inset: **112 / 96 / 88 px**. Keep the metadata near the top and the headline and actions near the bottom. The wide action row stacks on Phone.
- Headline-to-content gaps vary by role: **40 px** in the desktop hero, **48 px** in Services, **56 px** in Manifesto and Contact, and **72 px** in Numbers. The client strip uses 56 px vertical padding on Desktop and Tablet, 40 px on Phone.
- The stat grid uses **3 columns / 3 columns / 1 columns**. Service rows place text next to the photo on Desktop and above it on Phone. The Contact section pairs its intro and form on wide screens; phones stack the intro, fields, and submit action.

## 5. Site map and shared layout

| Page | Route | Composition |
| --- | --- | --- |
| Home | `/` | Showreel hero, Manifesto, Selected Work, Services, Numbers, Clients, Contact |
| Privacy | `/privacy` | Numbered page hero, “Your details stay with us.”, and a narrow, centered text column describing contact form data use and deletion |
| 404 | `/404` | “This page wandered off.” and a cobalt **Back to home** button; excluded from indexing |

All three pages use **Main**. The header carries the cobalt-dot wordmark, the Work / Services / Contact links, and a right-aligned **Start a project** action. Desktop navigation is 80px high. The 68px phone header replaces the desktop links with a **Menu** toggle and expands into an Ink drawer.

The shared footer starts with “Have a project in mind?” and the outsized “Let’s make something worth looking at.” It follows with a large email link and a ruled utility row containing the wordmark, Instagram, LinkedIn, Behance, and copyright. On Phone, the utility row stacks instead of squeezing the links.

**Start Here** is an internal design page, not a public route. Its setup instructions point to the shared Logo and Email Link, the Accent style, the text styles, and the contact form so a rebrand doesn’t require editing the same detail on every page.

## 6. Home, section by section

### Hero

Full-bleed moving reel beneath a dark shade and halftone treatment. The top line names the studio type and its location / founding year. The display headline reads “We design brands people remember.” Set the supporting paragraph below the headline, with a cobalt **Start a project** action and an outlined **See the work** action. The lower rail labels the Showreel and gives a scroll cue; the moving reel itself is the background.

### 01 · Manifesto

An unboxed studio statement that brightens as the visitor scrolls, followed by a small founder portrait and the name and role of Ana Ribeiro. Keep this section visibly quieter than the hero: no extra buttons, cards, or competing imagery.

### 02 · Selected Work

“Work that earns a second look.” The heading remains aligned to the page grid; the three project panels are full-bleed. Each panel includes a bold title, discipline and year, a large treated image, and a one-sentence summary. The darker, softened background supports the photo without becoming a second focal point. Phone keeps the title and metadata above the image and the summary below.
Wide-screen project panels pin in sequence as the visitor scrolls.

### 03 · Services

Reusable numbered panels for Brand Identity, Websites, and Product Design. Each pairs the service title, short description, and hash-prefixed tags with a large treated photo. Hairline dividers separate services; keep the panel surfaces transparent. On Phone, preserve the text-before-image order.

### 04 · Numbers

The single large cobalt section. Lead with **120+** projects shipped and a short studio point of view. Follow with **12 yrs** independent, **18** design awards, and **96%** returning clients. Use white text throughout, with faint rules for separation rather than bordered stat cards.

### Clients

A full-width, continuously moving strip of client names on Ink, set in large off-white type and separated by cobalt asterisks. The rail crops at the viewport edges; it should read as a continuous line, not a set of logo cards.

### 05 · Contact

“Tell us about the project.” Pair a direct email link and location note with the native form. Inputs use understated bottom rules and small labels above the fields. The full-width cobalt submit action sits below the Project field.

| Field | Type | Required | Placeholder |
| --- | --- | --- | --- |
| Name | Email | Yes | you@company.com |
| Email | Multiline text | Yes | What are you making, and by when? |

## 7. Reusable components

| Component | States and intended use |
| --- | --- |
| Logo | Cobalt dot and compact wordmark. Shared between the header and footer. |
| Button | Primary (cobalt), Ghost (transparent and outlined), and Light (Paper). Square; 16 px vertical and 24 px horizontal padding. The label and destination are editable. |
| Email Link | Small, Medium, and Large treatments. The visible address is the shared content source; the helper keeps the email destination in sync with it. |
| Navigation | Desktop, Phone, and Phone Open. The mobile drawer is a state of the shared navigation rather than a second navigation system. |
| Submit Button | Default, Sending, Sent, and Error. 56 px high; cobalt default and sending, Paper success, and raised Ink error. |
| Service Panel | Desktop horizontal and Phone stacked. Editable image, number, title, description, and tags. Vertical insets are 40 px on Desktop and 28 px on Phone. |

## 8. Work CMS

**Work** contains 6 entries. Selected Work is a collection list capped at **3** panels, with no pagination or individual case-study route. The current homepage shows **Aster, Oto, Fieldwork**. The remaining entries are Lumen, Parallel, Kiln.

| Field | Type | Purpose |
| --- | --- | --- |
| Title | Text | Project headline |
| Slug | Slug | Entry identifier; no dedicated Work detail route |
| Cover | Image | Feeds Panel Backdrop and Panel Image Fill in the project panel |
| Services | Text | Discipline label |
| Year | Text | Project year |
| Summary | Text | Short caption |
| Challenge | Text | Case-study context |
| Approach | Text | Case-study context |
| Result | Text | Case-study context |

Edit the CMS entries to update the portfolio; don’t replace the shared list with hardcoded cards. Choose a strong lead image and keep the summary short enough to scan below the image on a phone.

## 9. Imagery and motion

- **Reel** cycles up to six images, with an optional video source. The defaults hold stills for 3.2 seconds with a 1.1-second crossfade. The hero’s entrance also fades and settles from a slight zoom over 1.6 seconds.
- **Treatment** provides Halftone, Mono, and Off modes. It controls the dot pattern, tint, grain, crop, and subtle photo drift. The default tint follows Accent. Treat the overlay as decorative and keep it off the interaction layer.
- **ScrollFill** progressively brightens the Manifesto text as it enters view. Support content should not depend on that reveal to make sense.
- **Grain** and **GridLines** add a light paper texture and column rules. They should sit behind the content hierarchy, not compete with it.
- Most section reveals fade in and rise **40 px over 0.9 seconds**, once as the section comes into view. The hero headline travels farther on entry. The Clients ticker runs continuously with no drag.
- **MailFromText** and **TelFromText** are helpers for visible contact details. **DemoBadge** is a separate optional badge limited to configured hosts; it isn’t a required part of the studio site’s navigation.

## 10. Checks before publishing

- [ ] Connect the native contact form to a destination before publishing. No delivery destination is configured in this project snapshot.
- [ ] Reconcile the Services headline “Four things, done properly.” with the three service panels currently shown.
- [ ] Confirm the portfolio figures, client names, studio details, and footer social destinations before using the template for a real studio.
- [ ] Test keyboard navigation and focus visibility in the phone drawer, on the links, and through the contact form. Check the required-field, sending, sent, and error states.
- [ ] Check text contrast over each reel image, legibility of the initial Manifesto state, and reduced-motion behavior for the reel, scroll effects, and ticker.
- [ ] At the responsive boundaries, check the display headline breaks, stat spacing, project crops, and long footer email on narrow screens.

## 11. Visual references

- [Home desktop](https://framerusercontent.com/screenshots/on-demand/1725dbad-a063-46d8-8f5d-31d14cce3e77.jpg)
- [Home phone](https://framerusercontent.com/screenshots/on-demand/e1eac88b-288a-4c8b-88b5-0776e62270ec.jpg)
- [Privacy desktop](https://framerusercontent.com/screenshots/on-demand/a7e8f70c-c114-437c-8176-d27aba9e7ab3.jpg)
- [404 desktop](https://framerusercontent.com/screenshots/on-demand/51d8490b-e537-499a-b313-4068ce9230d1.jpg)
