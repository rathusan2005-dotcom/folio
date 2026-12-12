# Design System — Folio

> Built design authority for Folio (`src/app/globals.css`, `src/app/layout.tsx`, `src/components/*`).

## Surface Mode & Visual World
- **Mode**: Read (long-form archival comprehension and multi-project wayfinding).
- **World**: Scientific Journal × Droppy Sticky-Rail Hybrid — calm archival paper paired with hairline tabular telemetry and a sticky-left metadata anchor rail that pins project identity beside verbatim Macha dev-diary narratives.

## Palette & Theme Tokens

### Archival Paper (Light — Default)
| Token | Value | Role |
|---|---|---|
| `--paper` | `#f9f8f4` | Primary archival canvas |
| `--paper-subtle` | `#f1efe8` | Secondary control & chip fill |
| `--paper-elevated` | `#ffffff` | Active search input surface |
| `--ink` | `#17181c` | Primary display & body ink |
| `--ink-secondary` | `#4c515c` | Secondary copy & dates |
| `--ink-muted` | `#6c717d` | Tabular labels, counts, metadata |
| `--rule` | `#e2dfd5` | 1px hairline ledger dividers |
| `--rule-strong` | `#cfc9bc` | Interactive border & quote hairline |
| `--accent` | `#1c4ed8` | Prussian cyanotype cobalt (active filters, caret, focus ring) |
| `--accent-soft` | `#e7eeff` | Soft cobalt pill tint |
| `--quote-bg` | `#f3f1ea` | Verbatim dev-diary blockquote inset |

### Ink Folio (Dark — Toggleable, Persisted in `localStorage['folio-theme']`)
| Token | Value | Role |
|---|---|---|
| `--paper` | `#101215` | Obsidian archival folio canvas |
| `--paper-subtle` | `#171a1f` | Elevated ledger & chip surface |
| `--ink` | `#eceae3` | Warm off-white reading ink |
| `--ink-secondary` | `#b2b7c2` | Secondary copy |
| `--ink-muted` | `#888f9e` | Metadata & counts |
| `--rule` | `#252931` | Subtle 1px ledger rules |
| `--accent` | `#6d9bff` | Luminous cyanotype cobalt |

## Typography
- **Display & Blockquotes**: `Source Serif 4` (`--font-source-serif`, weights 400–700 + italic), tight tracking (`-0.02em` to `-0.025em`), `text-wrap: balance`.
- **Body & UI Controls**: `Geist` (`--font-geist`, weights 400–700), reading prose locked at `max-width: 68ch` (`0.96875rem`, `line-height: 1.68`).
- **Telemetry & Identifiers**: `JetBrains Mono` (`--font-jetbrains-mono`), `font-variant-numeric: tabular-nums` across versions, dates, commits, word counts, and `~est.` hours.
- **No kickers/eyebrows** above headings; headings carry their own hierarchy.

## Layout & Component Grammar
- **Container**: Centered `max-w-[1160px]` column with zero-border whitespace separation and 1px hairline rules (no nested drop-shadow cards).
- **Volume Ledger**: 6-column responsive hairline-framed `<dl>` readout with inline estimation methodology disclosure.
- **Activity Ribbon**: Continuous multi-month proportional stacked bar strip color-coded by project accent; click any month to filter.
- **Project Specimens**: Hairline-divided 1/2/4-column ledger grid with 34px squircle emblems, latest version, tagline, and telemetry.
- **Sticky Filter Bar**: Pinned under the 56px masthead (`backdrop-blur-md`), single-row horizontally swipeable project and tier chips on mobile (`no-scrollbar`, `.folio-scroll-fade`, ≥44px touch hitboxes), capsule live search (`/` shortcut, `<mark className="folio-mark">` match highlighting, smart zero-results suggestions), URL query persistence (`?project=&tier=&month=&q=`), and `aria-live="polite"` result announcements.
- **Asymmetric Timeline (`4fr / 8fr`)**:
  - Temporal orientation via archival Month Chapter dividers (`August 2026 — 102 entries · 2 projects`) and subtle `.folio-landmark` Von Restorff tinting + display scale for `Major` (`vX.0.0`) releases.
  - Desktop (`>=1024px`): Sticky left anchor rail (`top: 168px`) holding date, tier capsules, serif title, literal project/version/commit line, and an `80×80px` `.folio-squircle` emblem with `folio-emblem-active` settle animation (`340ms cubic-bezier(0.16, 1, 0.3, 1)`, disabled under `prefers-reduced-motion`) and calibrated dark-mode luminance (`brightness(0.93)`).
  - Mobile (`<1024px`): Compact `44×44px` squircle icon beside stacked header above full-width prose; strict `overflow-x: hidden` lock.

## Asset & Raster Provenance
- `public/icons/folio.png` — Generated via Antigravity `image-generator` (`folio_v2_1797033795139.jpg`, resized to 512×512 PNG via `sips`).
- `public/icons/spring-cleaning.png` — Generated via Antigravity `image-generator` (`demo_tapes_app_icon_1797033775317.jpg`, resized to 512×512 PNG via `sips`).
- `public/icons/atomic-flow.png` — Imported from sibling workspace `atomic flow/other assets/atomic flow icon copy.png` (resized to 512×512 PNG via `sips`).
- `public/icons/cadence.png` — Imported from sibling workspace `cadence/src/client/icon-512.png`.
- `public/icons/cinema-chronicle.svg`, `sonic-chronicle.svg`, `shirttracker.svg`, `mac-health.svg` — Authored precision geometric vector emblems (drop-in replaceable anytime by placing a matching `.png` in `public/icons/` and running `npm run sync`).
