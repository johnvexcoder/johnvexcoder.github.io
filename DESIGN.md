# DESIGN.md — J0hnvexcoder Signature Portfolio

Project-specific design specification for **J0hnvexcoder — John Angelo De Joya**.
It describes the existing, owner-approved identity; it is not borrowed from another
company's design system. External references (Awesome DESIGN.md, Taste, UI/UX Pro Max,
Hallmark) may inform craft decisions but never override anything written here.

Identity line: **From interface to infrastructure.**
History and rationale: `docs/DESIGN-SYSTEM.md`, `docs/MOTION-PERFORMANCE-STANDARD.md`.

## 1. Decision priority

1. Explicit owner requirements.
2. The approved identity below and protected sections (§2).
3. This specification.
4. Accessibility (WCAG 2.2 AA), security and performance budgets (§10–11).
5. Existing architecture: Next.js static export, custom CSS, no UI framework.
6. Specialist skills, then external references, then generic skill defaults.

## 2. Protected sections

- **Homepage hero** (`components/Hero.tsx`, `.hero*` styles, portrait, network scene,
  heading, supporting copy, CTAs, decorative technical elements, timing). Visual output
  and behavior must stay identical on desktop and mobile. Only non-visual semantic,
  accessibility or performance fixes are allowed, and each requires before/after
  hero screenshots (reduced-motion capture for deterministic diffing).
- Brand name, logo/wordmark, Signature fonts, color tokens, primary navigation order,
  existing routes and URLs, contact form delivery.

Global CSS or shared-component changes must be scoped so they cannot reach `.hero`.

## 3. Color tokens

Dark is the default; light theme is fully supported via `:root[data-theme="light"]`.

| Token       | Dark        | Light       | Use                                   |
| ----------- | ----------- | ----------- | ------------------------------------- |
| `--bg`      | `#080c14`   | `#f2f4f7`   | Page background (deep navy)           |
| `--surface` | `#0e1420`   | `#e9edf3`   | Panels, cards                         |
| `--surface2`| `#121b2a`   | `#e0e6ee`   | Raised/nested surfaces                |
| `--text`    | `#eff4fb`   | `#142031`   | Primary text                          |
| `--soft`    | `#b1bccd`   | `#46576e`   | Secondary text, body copy on surfaces |
| `--muted`   | `#818ea2`   | `#536177`   | Labels, metadata (check contrast)     |
| `--line`    | `#ffffff19` | `#14203125` | Fine rules and borders                |
| `--blue`    | `#76b7ff`   | `#235c9e`   | Primary accent, links, focus          |
| `--cyan`    | `#77d9ea`   | `#176e81`   | Secondary technical accent            |

Rules: accents are signals, not fills — no large neon gradients, no uncontrolled glow.
New colors are introduced only as scoped component variables derived from these tokens.

## 4. Typography

- **Signature Sans** (Adwaita-derived, self-hosted) for all UI and prose. Split by
  `unicode-range` from `scripts/prepare-fonts.py`: `SignatureSans-latin.woff2` (preloaded:
  Latin, Latin-1, typographic punctuation and every character in use) and
  `SignatureSans-latin-symbols.woff2` (rarer arrows, currency and marks, fetched on demand).
  Rerun the script after adding new symbols so they stay in the preloaded file.
- **SignatureMono** (`--mono`) for technical labels, code, measurements, eyebrows.
- Scale: page title `--page-title: clamp(36px, 4.2vw, 58px)`; section heading
  `--page-heading: clamp(26px, 2.7vw, 36px)`; body 16px; labels 14px; mono eyebrows
  12–13px uppercase with tracking. Display sizes above 58px are reserved for the hero and
  a few signature section titles.
- Prose measure ≤ 70ch; short display headings use `text-wrap: balance`.
- Never substitute fonts with a skill/dataset recommendation.

## 5. Spacing, layout and grid

- 8px basis (`--space`). Section rhythm `--page-gap: clamp(40px, 5vw, 72px)`.
- Horizontal gutter `--gutter: clamp(22px, 6vw, 115px)`.
- Compact "evidence sheet" composition is the owner's preferred density: related groups
  sit close, sections are separated by fine rules rather than large empty bands.
- Grids are content-driven (`auto-fit`/explicit columns); avoid rows of identical cards
  that differ only by heading.

### Breakpoints (max-width, as used in source)

380 · 430 · 600 · 760 · 900 · 1100 · 1600/1650 (wide). Verify at
320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920.

## 6. Surfaces, borders, radii, elevation

- Surfaces: `--surface`/`--surface2` with a 1px `--line` border.
- Radii: 4–6px small elements/tags, 8px controls (`--control-radius`), 10–12px cards,
  14px (`--radius`) large panels. No pill-everything.
- Elevation: one shadow token `--shadow` (`0 25px 80px #00000035`). Hover elevation is
  a small translate + border/accent change, never a large animated shadow.
- Browser-frame treatment for real project screenshots is a signature element; keep it.

## 7. Iconography

- `lucide-react` is the only UI icon library (stroke icons, 1.5–2px, 16/18/20/24px).
- Brand/technology glyphs live in `components/SkillIcon.tsx`; keep them.
- No emoji as interface icons; no second icon package without a documented need.

## 8. Components (treatments)

- **Buttons**: primary = solid accent with dark text; secondary = outline on `--line`.
  44px minimum touch height; 160ms feedback; visible `:focus-visible` ring in `--blue`.
- **Cards/ledger rows**: surface + fine border; hover shifts border to accent and reveals
  an arrow (`translateX` ≤ 4px); whole card is one link target with a clear accessible name.
- **Tags/classification labels**: mono, small, muted border; client / personal /
  demonstration / concept classifications must always be shown truthfully.
- **Forms**: visible labels, 16px input text on mobile, inline errors, disabled/loading
  state on submit; never infer success locally.
- **FAQ**: native `<details>`/disclosure semantics.

## 9. Motion

Tokens: `--motion-feedback: 160ms`, `--motion-layout: 220ms`, `--motion-enter: 420ms`,
`--ease-arrive: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease: cubic-bezier(0.2, 0.8, 0.2, 1)`.

- Runtime: CSS transitions/keyframes, IntersectionObserver, Web Animations API.
  No GSAP/Motion/Lenis/Three runtime unless a measured requirement justifies it.
- Entrances: one-shot, 260–480ms, transform + opacity only, short bounded stagger;
  vary by section purpose (rule draw, mask reveal, list stagger) rather than one fade-up.
- Hover/press: exact-property transitions, capability-gated with `@media (hover: hover)`;
  keyboard focus gets an equivalent state. Hover never changes layout.
- Scroll-linked: native `animation-timeline: scroll()/view()` with `@supports`; no
  scroll listeners, no scroll hijacking.
- Content is visible in initial HTML; motion enhances, never gates, content.
- `prefers-reduced-motion: reduce` removes travel and ambient loops (opacity-only or none).
- Ambient loops pause offscreen and in hidden documents.

## 10. Accessibility requirements

WCAG 2.2 AA: semantic landmarks, one H1 per page, logical headings, 4.5:1 text contrast
(3:1 large text/UI), visible focus, 24×24px minimum targets (44px preferred on touch),
labelled forms with announced errors, accessible dialogs (focus trap + return),
meaningful alt text, no information conveyed by motion or color alone.
Automated axe results supplement manual review; they are not certification.

## 11. Performance budgets

Measured baseline (production, Lighthouse 13.6, Dec 2026, median of runs):
home mobile Perf 72 / TBT ≈1.3s / LCP 2.4s / CLS 0; home desktop Perf 98.

- No change may increase first-load JS, TBT or CLS for a page without justification.
- Targets: mobile Perf ≥ 90 where achievable, LCP ≤ 2.5s, CLS ≤ 0.1, TBT trending to
  ≤ 200ms; Accessibility / Best Practices / SEO stay at 100.
- Static HTML must contain all crawlable content and links; no client-only discovery.
- Images: explicit dimensions, WebP/AVIF, lazy below the fold, hero assets prioritized.

## 12. Skill orchestration

| Area                      | Lead                                         |
| ------------------------- | -------------------------------------------- |
| Design refinement         | Impeccable, UI/UX Pro Max                    |
| Creative direction        | Taste, Anthropic frontend-design, Hallmark   |
| Motion                    | Emil Kowalski skills; GSAP skills (guidance) |
| References                | Awesome DESIGN.md (`~/Reference`), Figma     |
| Frontend engineering      | Vercel agent skills, Context7, TypeScript LSP|
| Engineering workflow      | Matt Pocock skills, code-review, simplifier  |
| Technical SEO             | Claude SEO                                   |
| Keyword / search strategy | SE Ranking skills (no paid data fabricated)  |
| Content quality           | SuperSEO                                     |
| Visual / a11y / perf QA   | Playwright, Chrome DevTools, axe, Lighthouse |
