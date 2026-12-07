# PROTEX GROUP — Hallmark Design System (`DESIGN.md`)

Locked design system for all 7 public pages of **PROTEX GROUP** (`หจก.โพรเทคส์ แอคเซสโซรี อินดัสเตรียล`):
`index.html`, `design-plant.html`, `spare-parts.html`, `promotions.html`, `contact.html`, `service-plants.html`, `after-sales.html` (`admin.html` excluded).

## 1. Visual World & Brand Truth
- **Tone:** Industrial / Technical Engineering — light pearl drafting sheet with precision hairlines, double-keyline photography frames, engineered 6px radii, and Blueprint-inspired dimension strings.
- **Brand Anchor:** PROTEX Red (`#C81E2B`, `--color-accent`) as the single signal color; deep graphite ink (`--color-ink`) on warm pearl paper (`--color-paper`, `--color-paper-2`).
- **Preserved Glass Surface (Waiver 29):** Ultra-Clear Liquid Glass (`backdrop-filter: blur`) is retained strictly for the floating header pill, Hero carousel navigation arrows, and Plant Ai chatbot per explicit user requirement. All page cards, spec sheets, tables, forms, and footers use solid drafting-sheet surfaces with crisp 1px keylines.

## 2. Tokens (`frontend/css/tokens.css`)
- **Paper:** `--color-paper` (`oklch(98.4% 0.003 250)`), `--color-paper-2` (`oklch(96.2% 0.005 250)`), `--color-paper-3` (`oklch(92.6% 0.008 252)`)
- **Ink:** `--color-ink` (`oklch(22% 0.028 262)`), `--color-ink-2` (`oklch(36% 0.026 262)`), `--color-muted` (`oklch(49% 0.022 262)`)
- **Rules:** `--color-rule` (`1px`), `--color-rule-2`, `--color-rule-heavy` (`2px`)
- **Accent:** `--color-accent: #C81E2B`, `--color-accent-deep: #991B1B`, `--color-accent-ink: oklch(99% 0.004 25)`
- **Night (Footer Mast):** `--color-night` (`oklch(19% 0.024 262)`), `--color-night-ink`, `--color-night-muted`
- **Radius:** `--radius-card: 6px`, `--radius-control: 6px`, `--radius-pill: 999px` (controls only)

## 3. Typography
- **Display:** `Chakra Petch` (600/700) — Thai + Latin industrial geometric display. Uppercase Latin display heads at `line-height: 1.04`, single color per heading (no gradient text, no split accent span in headings).
- **Body & Labels:** `IBM Plex Sans Thai` + `IBM Plex Sans` (400/500/600) — sentence case, untracked labels, ≥16px body.
- **Technical Figures & Units:** `IBM Plex Mono` (500) with `font-variant-numeric: tabular-nums` for capacities (`T/H`), mixer weights (`kg`), power (`kW`), percentages (`%`), ratios, and dimension strings.

## 4. Signature & Page Invariants
- **Signature:** Real production capacity dimension bar (**`110 → 240 T/H`** — `MODEL PT-1510RAP` to `MODEL PT-3015RAP` with `45°` architectural ticks) directly below the Hero carousel on `index.html`.
- **Container:** Single `1440px` container width across all sections.
- **Buttons:** One filled red primary (`btn--red`) per screen/group; secondary actions use crisp 1px keylined outline (`btn--glass` / `btn--outline`).
- **Focus & Motion:** Instant `:focus-visible` ring (`2px solid var(--color-focus)`), `transform`/`opacity` transitions only, `prefers-reduced-motion: reduce` respected.
- **Chrome:** Floating glass header pill (logo left, sentence-case nav center, search right) + Dark Graphite Architectural Footer Mast (legal identity & HQ contact top, structured link rail bottom, no "All rights reserved").
