# Changelog

## 🏆 Official Stable Releases

### 📓 Folio v1.1.0 — 2026 Annual Monograph, Starred Milestones & Keyboard Reading Flow — *2026-12-17*

With six automatic Volume syncs already rolling in from sibling apps, Folio has crossed 170+ entries and 12 Major releases in 2026—making it the perfect moment to add reflective year-level storytelling and effortless desktop navigation. **Folio v1.1.0** introduces a dedicated **Annual Coding Monograph (`/annual`)**, hybrid **Starred & Pinned Milestones**, and a calm Linear-style **Keyboard Reading Flow** with `⌘K` Quick Jump.

- ✨ **2026 Annual Coding Monograph (`/annual`)**: Added a dedicated, multi-year-ready annual report linked right in the Masthead (`2026 Report`) and `⌘K` palette, featuring an Executive Year Ledger, ranked Project Energy Breakdown with proportional bars, the Monthly Arc with peak/quiet era callouts, the 24-hour Builder's Clock, and a chronological Hall of Landmarks linking directly back to each Major entry.
- 🎨 **Starred & Pinned Milestones**: Added one-click bookmarking on every entry (persisted in `localStorage`) paired with optional cross-device `pinnedEntries` in `folio.projects.json` and a `Starred` filter pill (`?tier=starred`).
- ⚙️ **Desktop Keyboard Flow & `⌘K` Quick Jump**: Added a fuzzy-searchable `⌘K` (`Ctrl+K`) palette for instant jumps to the Annual Report, projects, months, Major landmarks, or theme/sort actions, alongside `j`/`k` entry stepping, `e` expand prose, `c` commit drawer, `s` star toggle, and `?` shortcut cheatsheet.

---

### 📓 Folio v1.0.0 — The Complete Coding Volume Goes Live — *2026-12-12*

Every independent builder eventually hits the same quiet problem: your best creative sprints, late-night breakthroughs, and heartfelt dev-diary reflections end up trapped inside separate folders across your hard drive. Months of work—hundreds of commits, tens of thousands of words of prose, and eight distinct apps spanning habits, cinema, music archaeology, shift recovery, and macOS utilities—lived as isolated islands.

**Folio v1.0.0** brings the entire body of work together into one permanent, cross-device scientific coding journal published live on Vercel. Inspired by the calm architectural clarity of Droppy's sticky-rail changelog and the archival gravitas of a bound scientific monograph, Folio turns raw `.agents/CHANGELOG.md` diaries and Git histories into a single living **Volume** you can browse, filter, search, and share from your Mac or iPhone at any moment.

From the first `/grill-with-docs` session (`GLOSSARY.md` + `ADR-0001`) through our multi-skill craft polish pass and bespoke 512px Nano Banana 3 icon collection, every detail was engineered to respect the prose first. Nothing is fabricated, nothing is bloated, and every new release shipped in any sibling app automatically flows into the Volume via our workspace-wide Machi sync rule (`npm run publish:journal`).

#### 🌟 Flagship v1.0.0 Capabilities

- ✨ **Unified Local Sync → Static Vercel Pipeline (`scripts/sync.ts`)**: Auto-discovers personal repos across `~/Documents/GitHub/`, respects `folio.projects.json` exclusions and display overrides, preserves Macha dev-diary markdown verbatim, resolves Beta → Stable graduation sorting cleanly, and compiles a zero-latency static `journal.json` manifest ready for Vercel.
- 🎨 **Scientific Journal × Droppy Sticky-Rail Architecture**: Pairs Archival Paper (light) and Ink Folio (dark, auto-detected via `prefers-color-scheme`) themes with `Source Serif 4`, `Geist`, and `JetBrains Mono` tabular telemetry, Month Chapter dividers, earned Von Restorff emphasis for `Major` landmark releases, and a true sticky left anchor rail pinning each entry's date, title, version, and bespoke squircle emblem.
- 📊 **Overview Telemetry Dossier**: Opens with a hairline Volume Ledger, an interactive multi-month **Activity Ribbon** with inline per-project breakdowns, clickable **Project Specimens** for all 8 apps, and the **Builder's Clock** revealing your 24-hour circadian commit rhythm, night-owl share, longest streak, and 30,000+ diary words.
- 🔎 **URL-Synced Slicing, Highlighted Search & Raw Lab Logs**: Filter by multi-select Projects, Release Tiers (`All / Milestones / Major / Beta / Patches`), Activity Ribbon months, `Newest` ↔ `Origin Story` reading order, or live full-text search with inline `<mark>` highlights, smart zero-results suggestions, and collapsible per-entry Raw Commit Drawers.

---

### 📓 Folio v0.3.0 — Sticky Anchor Rail Fix, Builder's Clock, Origin Story & Raw Commit Logs — *2026-12-12*

A scientific journal shouldn't just list what you built—it should reveal *how* and *when* you build, keep you effortlessly oriented while reading long dev-diary essays, and let you inspect the raw engineering evidence right beneath the narrative. **Folio v0.3.0** unlocks true sticky scrolling on the left metadata rail, introduces the **Builder's Clock** circadian commit specimen, adds an **Origin Story** chronological flip, and embeds collapsible **Raw Commit Logs** directly inside each entry.

- ✨ **True Sticky Anchor Rail**: Replaced root `overflow-x: hidden` with `overflow-x: clip` and removed `content-visibility` layout containment on timeline articles so the left-hand date, title, version, and squircle emblem smoothly pin below the filter bar while scrolling through long entries.
- 🎨 **The Builder's Clock & Prose Telemetry**: Added a 24-hour Git commit pulse spectrum (`00h–23h`) in the Overview Dossier highlighting peak coding hour (`12:00 AM`), late-night vibecoding share (`53%` between `21:00–05:00`), longest consecutive build streak, and total dev-diary word count (`30,000+` words).
- ⚙️ **Origin Story Sort & Raw Lab Data Commit Drawer**: Added a URL-synced `Newest` ↔ `Origin Story` reading-order toggle (`?sort=oldest`) to read any project from `v0.1.0` forward like a book, plus a quiet collapsible `N commits` drawer in each entry footer exposing exact commit timestamps, short hashes, and subjects.

---

### 📓 Folio v0.2.2 — Complete 8-App Nano Banana 3 Icon Collection — *2026-12-12*

- Converted the final two 2048×2048 Nano Banana 3 renders (`mac-health.jpeg` and `shirttracker.jpeg`) into uniform 512×512 PNG icons (`mac-health.png`, `shirttracker.png`) and removed the remaining `.jpeg`/`.svg` fallback files.
- Re-synced `src/data/journal.json` so all 8 tracked projects now ship cohesive 512×512 PNG squircle emblems across the Specimen Ledger, filter chips, and sticky timeline rail.

---

### 📓 Folio v0.2.1 — Unified Nano Banana 3 App Icon Pipeline — *2026-12-12*

- Converted newly added 2048×2048 Nano Banana 3 icon renders (`cadence.jpeg`, `cinema-chronicle.jpeg`, `demo-tapes.jpeg`, `sonic-chronicle.jpeg`) into uniform 512×512 PNG assets mapped to canonical project slugs (`cadence.png`, `cinema-chronicle.png`, `spring-cleaning.png`, `sonic-chronicle.png`) and removed duplicate `.jpeg`/obsolete `.svg` files.
- Updated Demo Tapes' project accent in `folio.projects.json` to cobalt-indigo (`#3B5BDB`) to harmonize with its new cassette icon.
- Extended `scripts/sync.ts` icon resolver to accept `.png`, `.webp`, `.jpeg`, `.jpg`, and `.svg` automatically in priority order.

---

### 📓 Folio v0.2.0 — The Craft & Wayfinding Polish Pass — *2026-12-12*

A first draft that already looks good still has subtle edges that only surface when you put real reading, searching, and mobile thumb ergonomics under a microscope. **Folio v0.2.0** tightens the entire reading and filtering loop across URL persistence, search clarity, temporal orientation, dark-mode optical balance, and accessible telemetry—turning a strong prototype into an effortless daily reference.

- ✨ **URL-Synced Slicing & Highlighted Search**: Active Project chips, Release Tiers, Activity Ribbon months, and search queries now sync live with the URL (`?project=...&tier=...&month=...&q=...`) so filtered views survive refreshes and share cleanly. Searching now highlights exact matches inline across titles and prose (automatically expanding folded matches) and offers smart zero-results recovery with clickable archive suggestions.
- 🎨 **Month Chapter Dividers, Landmark Emphasis & Mobile Ergonomics**: Added quiet archival Month Chapter dividers between coding eras, earned Von Restorff tinting and headline scale for `Major` (`vX.0.0`) landmark releases, horizontal scroll-edge fades with `≥44px` touch hitboxes on mobile, system `prefers-color-scheme` dark-mode auto-detection, smooth `180ms` theme transitions, and calibrated dark-mode icon luminance.
- ⚙️ **Accessible Telemetry & Modular Components**: Enhanced the Activity Ribbon with an inline per-project breakdown legend on hover/focus (so color is never the sole encoder), added an `aria-live="polite"` filter count announcer, and split `FolioShell` into clean focused modules (`VolumeHeader`, `FilterBar`, `TimelineEntry`).

---

### 📓 Folio v0.1.0 — The Scientific Coding Journal Foundation — *2026-12-12*

Every vibecoded app had its own rich dev diary, version milestones, and late-night build sprints—scattered across disconnected folders in `~/Documents/GitHub/`. **Folio** brings the entire body of work under one archival roof so you can trace every evolution chronologically, slice by project or release tier, and see the real rhythm of your coding eras from any device on Vercel.

- ✨ **Local Sync → Static Manifest Pipeline**: Built `scripts/sync.ts` backed by `folio.projects.json` to auto-scan `~/Documents/GitHub/`, parse every Macha dev diary verbatim, infer approximate hands-on hours via Git commit-session clustering (`~est.`), and compile a zero-latency static `journal.json` ready for Vercel.
- 🎨 **Scientific Journal × Droppy Architecture**: Combined Droppy's signature sticky-left anchor rail, morphing squircle app icons, and swipeable capsule filters with an archival editorial reading experience (Archival Paper light mode + Ink Folio dark mode, serif headings, and tabular monospace telemetry).
- ⚙️ **Overview Telemetry & Specimen Index**: Added a Volume Ledger summary, clickable Project Specimen cards, and a multi-project Chronological Activity Ribbon to visualize coding eras at a glance.

---

## 🧪 Active Beta & Iterative Updates

*(No active beta iterations yet.)*
