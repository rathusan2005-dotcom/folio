# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, TypeScript, Tailwind CSS) deployed statically on Vercel, paired with a local Node/TypeScript workspace ingestion script (`scripts/sync.ts`) that writes a committed static manifest (`src/data/journal.json`).

## Users

- **Primary user:** Rath (`@justrath`), an independent builder ("vibecoder") reviewing, reflecting on, and filtering the chronological evolution of all personal software projects from desktop or mobile (iPhone) at any time.
- **Secondary reader:** Friends or collaborators occasionally sent an unlisted link to browse Rath's personal build archive.

## Product Purpose

Unite scattered per-repository changelogs, rich Macha dev-diary essays, and Git commit activity across all personal projects in `~/Documents/GitHub/` into a single, scientific-journal-style chronological **Volume**. Success means opening Folio from any device, immediately grasping the shape and eras of your entire coding body of work, filtering cleanly to any subset of projects or release tiers, and reading full verbatim release prose without noise or clutter.

## Positioning

Unlike generic SaaS changelog feeds (single-product marketing announcements) or raw GitHub commit logs (noisy, prose-free), Folio pairs **verbatim personal dev-diary narratives** with **honest, session-inferred activity telemetry** across an entire multi-app portfolio in a calm, archival journal format.

## Operating Context

- Authored on macOS in `~/Documents/GitHub/` across independent project subfolders following Macha `.agents/CHANGELOG.md` conventions (plus occasional root `CHANGELOG.md` files and non-git early experiments).
- Synced locally via `npm run sync` (and `npm run publish`) into `src/data/journal.json` and `public/icons/`, then auto-deployed to Vercel on `git push`.
- Read across desktop browsers and iPhone Safari (including iOS Home Screen web-app use).

## Capabilities and Constraints

- **Auto-discovery + Project Registry (`folio.projects.json`):** Discovers personal folders in `~/Documents/GitHub/` while explicitly ignoring non-personal or non-app directories (`t3code`, `vibe-lab`) and mapping canonical display names, descriptions, icons, and optional manual hour overrides.
- **Verbatim Prose Preservation:** Renders full Macha dev-diary markdown (blockquotes, bold callouts, emoji bullets, subheadings) faithfully, folding mega-entries (>~180 words) into an editorial excerpt with inline expansion.
- **Honest Time Estimation:** Git commit timestamps are clustered into **Coding Sessions** to compute `~est.` hours—always labeled as approximate estimates, never fabricated precision.
- **Filtering & Search:** Multi-select project filters, Release Tier filters (`All`, `Milestones`, `Major`, `Patches & Betas`), month/era jump from the Activity Ribbon, and instant full-text search.
- **Unlisted Public Access:** Publicly readable with `noindex` meta tags; optional passphrase lock is explicitly deferred to a later milestone.

## Brand Commitments

- **Name:** Folio (`~/Documents/GitHub/folio/`).
- **Voice:** Archival, thoughtful, scientific-journal clarity for chrome and telemetry; verbatim warm Macha/Machi voice preserved inside imported dev-diary prose.
- **Binding Reference:** Borrows Droppy's (`getdroppy.app/changelog`) sticky-left metadata rail with morphing squircle app icons, single-row swipeable filter chips, live search, and borderless whitespace rhythm, married to a scientific-journal aesthetic (Archival Paper light mode + Ink Folio dark mode, editorial serif display headings, clean sans body, tabular monospace telemetry).
- **Existing Assets:** Reuse existing app icons from `atomic flow` and `cadence`; generate cohesive squircle icons for `cinema_chronicle`, `sonic_chronicle`, `shirttracker` (Shift Tracker), `spring-cleaning` (Demo Tapes), `mac-health`, and Folio itself (all drop-in replaceable in `public/icons/`).

## Evidence on Hand

- Real local repositories in `/Users/rath/Documents/GitHub/`:
  - `atomic flow` (275 commits, 127 changelog entries, existing icons in `other assets/`)
  - `cadence` (11 commits, 7 changelog entries, existing icons in `src/client/`)
  - `cinema_chronicle` (8 commits, 5 changelog entries)
  - `sonic_chronicle` (17 commits, 5 changelog entries)
  - `shirttracker` / Shift Tracker (45 commits, 1 changelog entry)
  - `spring-cleaning` / Demo Tapes (0 git commits, 1 changelog entry)
  - `mac-health` (1 commit, changelog)
- No synthetic or fabricated projects, release notes, or time logs may be invented.

## Product Principles

1. **Prose Is Primary**: Dev-diary narratives are the centerpiece; telemetry frames the story rather than competing with it.
2. **Scientific Honesty**: Distinguish verified counts (commits, releases, active days) from inferred estimates (`~est. hrs`) with transparent methodology.
3. **Zero-Friction Wayfinding**: Jump from the full multi-app stream to a single project, milestone tier, or coding era in one click or tap.
4. **Quiet Archival Craft**: Let typography, whitespace, and sticky project emblems carry orientation—never noisy boxes, generic gradients, or chrome clutter.

## Accessibility & Inclusion

- Meet WCAG AA contrast in both Archival Paper (light) and Ink Folio (dark) themes.
- Keyboard-navigable filter chips, search, theme toggle, and inline expand controls; respect `prefers-reduced-motion`.
- Touch-first mobile ergonomics (≥44px hit targets, horizontal scroll lock, safe-area padding).
