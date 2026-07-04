# tech.sanskarinstitutions.com — build brief

A polished, **clean light minimal, Apple-product-page-style** website. It is the
software / technology hub for **Sanskar Institutions**. Static site (HTML + CSS +
vanilla JS only — NO framework, NO build step). Served by nginx from a directory
on the Hostinger VPS. Must look genuinely premium, not templated.

## Output
- Single primary page `site/index.html` + `site/styles.css` + `site/app.js`.
- Self-contained. Fonts self-hosted or system stack (NO external CDN that could be
  blocked; if using Google Fonts, use system-font fallback that still looks clean).
- All colors/spacing via CSS custom properties. Responsive (mobile → desktop),
  dark-mode optional but light is primary. Respect `prefers-reduced-motion`.
- Accessible: semantic HTML, visible focus states, alt text.

## Brand + design direction (clean light minimal / Apple)
- Ground: near-white `#fbfbfd` / white `#ffffff`, generous whitespace, big type.
- Ink: `#1d1d1f` headings, `#6e6e73` secondary text (Apple-grey family — a neutral
  with a faint cool bias, chosen not defaulted).
- ONE accent — a confident premium blue `#0071e3` (Apple-blue family) for CTAs/links.
  Keep everything else quiet; spend boldness only on the hero + primary CTA.
- Type: a clean humanist sans. Display face for big hero (thin/light weight, large,
  tight tracking, `text-wrap: balance`); body ~17px, ~1.5 line-height, ~65ch measure.
- Layout: flex/grid + `gap` (no per-element margin spacing hacks). Cards with soft
  radius (`~18px`) + very subtle shadow/hairline border, lots of padding.
- Motion: tasteful scroll-reveal + hover micro-interactions only. No gimmicks.

## Content (use REAL facts only — do not invent products/testimonials/stats)
Header/nav: wordmark **"Sanskar Tech"** (text, no logo image). Nav links: Products,
Downloads, CRM (→ `/crm`). A subtle top-right primary button "Open CRM" → `/crm`.

### Hero
- Oversized headline, Apple style, e.g. **"Software, built in-house."** / a subhead
  like "The tools Sanskar Institutions runs on — document automation, lead
  management, and more. Fast, private, made for our teams."
- Two CTAs: primary "Download DocFill Studio" (scrolls to downloads), secondary
  "Open the CRM" (→ `/crm`).
- A hero visual area (device/app mockup). Use a tasteful CSS/SVG placeholder card now
  with `data-img="hero"` and a comment `<!-- IMAGE SLOT: hero -->` so a real image
  can be dropped in later. Do NOT hotlink external images.

### Products (grid of real products)
1. **DocFill Studio** — "Fill thousands of documents from one template." Desktop app
   (macOS). Link: Downloads.
2. **Sanskar CRM** — "Capture, assign, and convert leads across the team." Web + native
   apps. Link: `/crm`.
Leave the grid easily extensible (more cards later). Each card: name, one-line, small
icon (inline SVG, simple line style), a text link.

### DocFill Studio feature strip
Short section: 2–3 real benefits (template-driven fill, live preview, PDF export).
Each with a small inline-SVG icon. Keep copy tight, active voice.

### Downloads (the portal — this is important)
Section id `downloads`. A clean table/list of installers. **Order high→low / newest
first.** Real files that exist on the server:
- **DocFill Studio — macOS (Apple Silicon)** → `/downloads/DocFillStudio-arm64.dmg`
- **DocFill Studio — macOS (Intel)** → `/downloads/DocFillStudio-x64.dmg`
- **DocFill Studio — Windows** → mark **"Coming soon"** (disabled), no fake link.
Show file type + a note "~130 MB". Each row: platform label, arch, download button.
Buttons are real `<a href>` to the `/downloads/...` paths (served by nginx on the
same host). Add a one-line "macOS: right-click → Open the first time (unsigned)".

### CRM section
Card/banner: "Sanskar CRM — access the panel" with a primary button → `/crm`.
Note it's for team members (login required).

### Footer
"Sanskar Institutions" • a contact line (email `info@sanskarinstitutions.com`,
phone if known) • copyright. Keep minimal.

## Hard constraints
- Every download link points to `/downloads/<file>` on the SAME origin (relative).
- CRM links are `/crm` (relative).
- If any human appears in any image slot later, they must be Indian/South-Asian — so
  keep image-slot comments noting "Indian people only if any person shown".
- No lorem ipsum. No invented numbers. No external tracking scripts.
- Ship valid, closed HTML; no console errors.
