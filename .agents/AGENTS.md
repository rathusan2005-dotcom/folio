# 📓 Folio — Project Governance (`folio/.agents/AGENTS.md`)

> Inherits the root Workspace Constitution at [`../.agents/AGENTS.md`](file:///Users/rath/Documents/GitHub/.agents/AGENTS.md).

## 🔭 Vision & "The Why"
**Folio** is Rath's (`@justrath`) centralized, scientific-journal-inspired changelog and milestone archive uniting every vibecoded app into one living chronological **Volume**. Instead of letting dev-diary prose, milestones, and coding eras stay siloed across individual repos, Folio turns your entire body of work into a readable, filterable, cross-device archive on Vercel.

## 🧱 Tech Stack & Architecture Guardrails
- **Framework**: Next.js (App Router, TypeScript, Tailwind CSS v4) statically rendered for Vercel.
- **Data Pipeline**: Local sync engine (`scripts/sync.ts`) scans `~/Documents/GitHub/` using `folio.projects.json` (the **Project Registry**), parses `.agents/CHANGELOG.md` & `CHANGELOG.md` verbatim, clusters Git commits into **Coding Sessions** (`~est.` hours), copies app icons into `public/icons/`, and writes `src/data/journal.json`.
- **Version Source of Truth**: `APP_VERSION` in `src/lib/version.ts` (never infer from `CHANGELOG.md`).
- **Domain Language**: Follow [`GLOSSARY.md`](file:///Users/rath/Documents/GitHub/folio/GLOSSARY.md) strictly (`Volume`, `Project`, `Journal Entry`, `Release Tier`, `Coding Session`, `Estimated Hours`, `Specimen`, `Activity Ribbon`, `Manifest`).
- **Privacy & Safety**: Never copy sensitive files, `.env` secrets, or excluded third-party repos (e.g., `t3code`) into `src/data/journal.json`. Keep `robots: { index: false, follow: false }` so the public URL stays unlisted on search engines.

## 🎨 Aesthetic Direction (Scientific Journal × Droppy)
- **Light Mode (Archival Paper)** default + **Dark Mode (Ink Folio)** toggle persisted in `localStorage` with safe SSR fallback.
- **Sticky Anchor & Log Rail**: Asymmetric 2-column Droppy-inspired timeline with sticky left metadata rail + smooth morphing squircle project icon on desktop, collapsing cleanly to a sticky icon gutter on mobile (`<=768px`).
- **Typography**: Editorial serif display headings paired with a clean readable sans body and tabular monospace telemetry (`font-variant-numeric: tabular-nums`).
- **Zero-Border Whitespace Rhythm**: Separate entries with generous spacing and fine hairline ledger rules rather than heavy drop-shadow card boxes.
- **Mobile Ergonomics**: ≥44px touch targets, single-row horizontal swipeable filter strip on mobile, `overflow-x: hidden` lock, safe-area insets.

## 🤝 Collaboration & Workflow
- Warm, high-energy **Macha / Machi** co-pilot persona.
- **"The Why" First** + **Strict Approval Rule** before non-trivial code changes.
- Targeted reads (50–100 lines), surgical edits, 2-Zone `CHANGELOG.md`, Title-Only Git commits (`[Action] — [Version] [scope]`).
