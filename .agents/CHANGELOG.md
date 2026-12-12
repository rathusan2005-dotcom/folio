# Changelog

## 🏆 Official Stable Releases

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
