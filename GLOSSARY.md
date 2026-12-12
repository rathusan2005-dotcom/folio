# Folio

Folio is a personal scientific-journal hub that aggregates release histories, dev-diary narratives, and git activity across an independent maker's software projects into one chronological archive.

## Language

### Core Archive

**Volume**:
The complete, unified archive of all tracked projects and their chronological history presented in Folio.
_Avoid_: Feed, dashboard, database, portal

**Project**:
An individual software application or experiment tracked in the Volume (for example, Atomic Flow, Cadence, or Shift Tracker).
_Avoid_: Repo, folder, product, workspace

**Project Registry**:
The explicit directory declaring which candidate projects belong in the Volume, which are ignored, and each project's canonical name, emblem, accent, and manual overrides.
_Avoid_: Config list, allowlist, repo settings

**Journal Entry**:
A single versioned release record authored in a project's changelog, preserving its original dev-diary prose, structured highlights, version identifier, release date, and release tier.
_Avoid_: Post, card, log item, update

**Release Tier**:
The semantic significance classification of a Journal Entry: `Major`, `Minor`, `Patch`, or `Beta`.
_Avoid_: Priority, severity, category

**Milestone**:
A Journal Entry classified as `Major` or `Minor` (excluding routine patches), representing a meaningful evolution in a Project.
_Avoid_: Feature release, big update

### Activity & Telemetry

**Coding Session**:
A contiguous cluster of Git commits within a Project separated by no more than the session-gap threshold, used to infer approximate hands-on time.
_Avoid_: Work block, sprint, time log

**Estimated Hours**:
Approximate time spent on a Project inferred from its Coding Sessions (plus any manual override in the Project Registry), always labeled as an estimate rather than clock-tracked time.
_Avoid_: Time spent, logged hours, exact duration

**Activity Ribbon**:
The chronological multi-month visual pulse showing coding eras and relative intensity across all tracked Projects.
_Avoid_: Chart, graph, heatmap widget

**Specimen**:
A compact per-Project summary block in the Volume overview displaying its emblem, current version, release count, commits, Estimated Hours, and active date span.
_Avoid_: Tile, KPI box, stat card

### Publication

**Manifest**:
The compiled, immutable snapshot of all parsed Projects, Journal Entries, and Coding Session metrics published with the Volume.
_Avoid_: Cache, payload, dump
