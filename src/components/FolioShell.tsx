"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  GitCommitHorizontal,
  Info,
  Layers,
  Link2,
  Moon,
  Search,
  Sparkles,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import type { JournalEntry, JournalManifest } from "@/lib/types";
import { APP_VERSION } from "@/lib/version";
import { ActivityRibbon } from "./ActivityRibbon";
import { MarkdownProse } from "./MarkdownProse";
import { SpecimenLedger } from "./SpecimenLedger";

type TierFilter = "all" | "milestones" | "major" | "beta" | "patch";

const PAGE_SIZE = 28;

function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return dt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatMonthLong(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, 1));
  return dt.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatSyncDate(iso: string): string {
  try {
    const dt = new Date(iso);
    return dt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function TierBadge({ entry }: { entry: JournalEntry }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {entry.tier === "major" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-major-bg)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--badge-major-ink)]">
          <Award className="h-3 w-3" strokeWidth={2} />
          Major
        </span>
      )}
      {entry.tier === "minor" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-minor-bg)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--badge-minor-ink)]">
          <Sparkles className="h-3 w-3" strokeWidth={2} />
          Milestone
        </span>
      )}
      {entry.tier === "patch" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-patch-bg)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--badge-patch-ink)]">
          <Wrench className="h-3 w-3" strokeWidth={2} />
          Patch
        </span>
      )}
      {entry.isBeta && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-beta-bg)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--badge-beta-ink)]">
          <FlaskConical className="h-3 w-3" strokeWidth={2} />
          Beta
        </span>
      )}
    </span>
  );
}

interface FolioShellProps {
  manifest: JournalManifest;
}

export function FolioShell({ manifest }: FolioShellProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(
    () => new Set()
  );
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(
    manifest.entries[0]?.id ?? null
  );

  const searchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const timelineStartRef = useRef<HTMLDivElement>(null);

  // Sync persisted theme & overview preference on mount
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("folio-theme");
      if (storedTheme === "dark" || storedTheme === "light") {
        setTheme(storedTheme);
        document.documentElement.dataset.theme = storedTheme;
      }
      const storedOverview = localStorage.getItem("folio-overview-open");
      if (storedOverview === "false") {
        setOverviewOpen(false);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("folio-theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleOverview = useCallback(() => {
    setOverviewOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("folio-overview-open", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Keyboard shortcut: "/" focuses search, Escape clears when focused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleProject = useCallback((slug: string) => {
    setSelectedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) {
        next.delete(slug);
      } else {
        next.add(slug);
      }
      return next;
    });
    setVisibleCount(PAGE_SIZE);
  }, []);

  const clearProjects = useCallback(() => {
    setSelectedProjects(new Set());
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleSelectMonth = useCallback((month: string | null) => {
    setSelectedMonth(month);
    setVisibleCount(PAGE_SIZE);
    if (month && timelineStartRef.current) {
      timelineStartRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, []);

  const resetAllFilters = useCallback(() => {
    setSelectedProjects(new Set());
    setTierFilter("all");
    setSelectedMonth(null);
    setSearchQuery("");
    setVisibleCount(PAGE_SIZE);
  }, []);

  const hasActiveFilters =
    selectedProjects.size > 0 ||
    tierFilter !== "all" ||
    selectedMonth !== null ||
    searchQuery.trim().length > 0;

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return manifest.entries.filter((entry) => {
      if (selectedProjects.size > 0 && !selectedProjects.has(entry.projectSlug)) {
        return false;
      }
      if (selectedMonth && !entry.date.startsWith(selectedMonth)) {
        return false;
      }
      if (tierFilter === "milestones" && entry.tier === "patch") {
        return false;
      }
      if (tierFilter === "major" && entry.tier !== "major") {
        return false;
      }
      if (tierFilter === "beta" && !entry.isBeta) {
        return false;
      }
      if (tierFilter === "patch" && entry.tier !== "patch") {
        return false;
      }
      if (q && !entry.searchText.includes(q)) {
        return false;
      }
      return true;
    });
  }, [
    manifest.entries,
    selectedProjects,
    selectedMonth,
    tierFilter,
    searchQuery,
  ]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  // Progressive infinite load when scrolling near the end
  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || visibleCount >= filteredEntries.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(filteredEntries.length, prev + PAGE_SIZE)
          );
        }
      },
      { rootMargin: "420px 0px" }
    );
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [visibleCount, filteredEntries.length]);

  // Observe active entry near reading line to drive subtle emblem settle
  useEffect(() => {
    const articles = document.querySelectorAll<HTMLElement>(
      "[data-folio-entry-id]"
    );
    if (articles.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting) {
            const id = item.target.getAttribute("data-folio-entry-id");
            if (id) setActiveEntryId(id);
            break;
          }
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );

    articles.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [visibleEntries]);

  const copyAnchorLink = useCallback((id: string) => {
    try {
      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      navigator.clipboard?.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  }, []);

  const tierOptions: { id: TierFilter; label: string; count: number }[] = useMemo(() => {
    const base = manifest.entries.filter((e) => {
      if (selectedProjects.size > 0 && !selectedProjects.has(e.projectSlug)) {
        return false;
      }
      if (selectedMonth && !e.date.startsWith(selectedMonth)) {
        return false;
      }
      return true;
    });
    return [
      { id: "all", label: "All", count: base.length },
      {
        id: "milestones",
        label: "Milestones",
        count: base.filter((e) => e.tier === "major" || e.tier === "minor")
          .length,
      },
      {
        id: "major",
        label: "Major",
        count: base.filter((e) => e.tier === "major").length,
      },
      {
        id: "beta",
        label: "Beta",
        count: base.filter((e) => e.isBeta).length,
      },
      {
        id: "patch",
        label: "Patches",
        count: base.filter((e) => e.tier === "patch").length,
      },
    ];
  }, [manifest.entries, selectedProjects, selectedMonth]);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Slim Masthead */}
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--rule)] bg-[var(--paper)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/folio.png"
              alt="Folio emblem"
              width={28}
              height={28}
              className="folio-squircle h-7 w-7 object-cover"
            />
            <span className="font-serif text-[1.15rem] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Folio
            </span>
            <span className="rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--ink-secondary)] tabular-nums">
              {APP_VERSION}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden font-mono text-[11px] text-[var(--ink-muted)] tabular-nums sm:inline">
              Synced {formatSyncDate(manifest.generatedAt)}
            </span>

            <button
              type="button"
              onClick={toggleOverview}
              aria-expanded={overviewOpen}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 px-3 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">
                {overviewOpen ? "Hide dossier" : "Show dossier"}
              </span>
              {overviewOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Switch to Ink Folio dark mode"
                  : "Switch to Archival Paper light mode"
              }
              title={
                theme === "light"
                  ? "Switch to Ink Folio (Dark)"
                  : "Switch to Archival Paper (Light)"
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 text-[var(--ink-secondary)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" strokeWidth={1.8} />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-4 pb-24 sm:px-6 lg:px-8">
        {/* Volume Title & Scientific Ledger */}
        <section className="pt-10 pb-6 sm:pt-14 sm:pb-8">
          <div className="max-w-[74ch]">
            <h1 className="font-serif text-[2.25rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--ink)] [text-wrap:balance] sm:text-[3rem]">
              The Complete Coding Volume.
            </h1>
            <p className="mt-3 text-[1rem] leading-[1.6] text-[var(--ink-secondary)] sm:text-[1.0625rem]">
              Every milestone, verbatim dev-diary entry, and coding sprint
              across Rath&rsquo;s personal software archive —{" "}
              <span className="font-mono text-[0.9em] text-[var(--ink)] tabular-nums">
                {manifest.totals.earliestDate}
              </span>{" "}
              to{" "}
              <span className="font-mono text-[0.9em] text-[var(--ink)] tabular-nums">
                {manifest.totals.latestDate}
              </span>
              , newest first.
            </p>
          </div>

          {/* Hairline Tabular Volume Ledger */}
          <div className="mt-7 border-y border-[var(--rule)] py-4">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Projects
                </dt>
                <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {manifest.totals.projectCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Journal Entries
                </dt>
                <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {manifest.totals.releaseCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Milestones
                </dt>
                <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {manifest.totals.milestoneCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Active Days
                </dt>
                <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {manifest.totals.activeDays}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Git Commits
                </dt>
                <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {manifest.totals.commitCount}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  <span>Est. Hours</span>
                  <button
                    type="button"
                    onClick={() => setMethodologyOpen((o) => !o)}
                    aria-expanded={methodologyOpen}
                    aria-label="How Estimated Hours are calculated"
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <Info className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </dt>
                <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--accent-ink)] tabular-nums">
                  ~{manifest.totals.estimatedHours}h
                </dd>
              </div>
            </dl>

            {methodologyOpen && (
              <p className="mt-3.5 border-t border-[var(--rule)] pt-3 text-[12.5px] leading-[1.55] text-[var(--ink-secondary)]">
                <strong className="font-medium text-[var(--ink)]">
                  Estimation Methodology:
                </strong>{" "}
                Estimated Hours are inferred by clustering consecutive Git
                commits within{" "}
                <span className="font-mono text-[0.92em]">
                  {manifest.sessionModel.gapMinutes}m
                </span>{" "}
                into a single Coding Session, plus a{" "}
                <span className="font-mono text-[0.92em]">
                  {manifest.sessionModel.leadInMinutes}m
                </span>{" "}
                lead-in buffer per session ({manifest.totals.sessionCount}{" "}
                sessions detected). Projects without Git history (e.g., Demo
                Tapes) are counted by changelog days only unless given a manual
                offset in{" "}
                <code className="rounded bg-[var(--code-bg)] px-1 py-0.5 font-mono text-[11.5px]">
                  folio.projects.json
                </code>
                .
              </p>
            )}
          </div>
        </section>

        {/* Collapsible Overview Dossier: Activity Ribbon + Project Specimens */}
        {overviewOpen && (
          <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)] pb-2">
            <ActivityRibbon
              months={manifest.activityByMonth}
              selectedMonth={selectedMonth}
              selectedProjects={selectedProjects}
              onSelectMonth={handleSelectMonth}
            />
            <SpecimenLedger
              projects={manifest.projects}
              selectedProjects={selectedProjects}
              totalHours={manifest.totals.estimatedHours}
              onToggleProject={toggleProject}
            />
          </div>
        )}

        {/* Sticky Filter & Search Bar (Droppy-inspired single-row chips + live search) */}
        <div
          ref={timelineStartRef}
          className="sticky top-14 z-30 -mx-4 border-b border-[var(--rule)] bg-[var(--paper)]/92 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
        >
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Horizontally swipeable project chips */}
            <div
              role="group"
              aria-label="Filter by Project"
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0"
            >
              <button
                type="button"
                onClick={clearProjects}
                aria-pressed={selectedProjects.size === 0}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                  selectedProjects.size === 0
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--paper-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                }`}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={2} />
                <span>All</span>
              </button>

              {manifest.projects.map((p) => {
                const active = selectedProjects.has(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => toggleProject(p.slug)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full pl-2 pr-3.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                      active
                        ? "text-white"
                        : "bg-[var(--paper-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                    }`}
                    style={
                      active ? { backgroundColor: p.accent } : undefined
                    }
                  >
                    <img
                      src={p.icon}
                      alt=""
                      width={20}
                      height={20}
                      className="folio-squircle h-5 w-5 object-cover"
                    />
                    <span>{p.displayName}</span>
                  </button>
                );
              })}
            </div>

            {/* Capsule live searchbox */}
            <div className="relative w-full shrink-0 lg:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                strokeWidth={1.8}
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search releases, prose…"
                aria-label="Search release notes and dev diary prose"
                className="min-h-[40px] w-full rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/80 pl-9 pr-9 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--paper-elevated)]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--rule)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--rule-strong)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] lg:inline-block">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Second compact bar: Release Tier filter + active month + quiet result count */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Filter by Release Tier"
              className="no-scrollbar flex items-center gap-1 overflow-x-auto"
            >
              {tierOptions.map((opt) => {
                const active = tierFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTierFilter(opt.id);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    aria-pressed={active}
                    className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--ink)] text-[var(--paper)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`font-mono text-[10.5px] tabular-nums ${
                        active ? "opacity-75" : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {opt.count}
                    </span>
                  </button>
                );
              })}

              {selectedMonth && (
                <button
                  type="button"
                  onClick={() => setSelectedMonth(null)}
                  className="ml-1 inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 text-[12px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)] cursor-pointer"
                >
                  <Calendar className="h-3 w-3" />
                  <span>{formatMonthLong(selectedMonth)}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums">
              <span>
                {hasActiveFilters
                  ? `${filteredEntries.length} of ${manifest.entries.length} entries`
                  : `${manifest.entries.length} entries`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="font-sans text-[12px] font-medium text-[var(--accent-ink)] underline decoration-[var(--rule-strong)] hover:decoration-[var(--accent)] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Unified Chronological Timeline — Droppy Asymmetric 4fr / 8fr Sticky Anchor & Log */}
        <section aria-label="Chronological Journal Entries" className="pt-2">
          {filteredEntries.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-serif text-[1.35rem] font-medium text-[var(--ink)]">
                No journal entries match this slice.
              </p>
              <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
                Try clearing a project chip, switching Release Tier back to All,
                or widening your search query.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent)] px-5 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--rule)]">
              {visibleEntries.map((entry) => {
                const isActive = activeEntryId === entry.id;
                const isCopied = copiedId === entry.id;

                return (
                  <article
                    key={entry.id}
                    id={entry.id}
                    data-folio-entry-id={entry.id}
                    className="folio-entry-article scroll-mt-40 py-11 sm:py-14 lg:grid lg:grid-cols-[minmax(230px,4fr)_minmax(0,8fr)] lg:gap-14"
                  >
                    {/* Left Column — Sticky Metadata Rail & Morphing Squircle Project Emblem */}
                    <div className="mb-6 lg:mb-0 lg:sticky lg:top-[168px] lg:self-start">
                      <div className="flex items-start gap-3.5 lg:block">
                        {/* Mobile compact squircle icon beside header */}
                        <img
                          src={entry.projectIcon}
                          alt={`${entry.projectName} icon`}
                          width={44}
                          height={44}
                          className="folio-squircle mt-0.5 h-11 w-11 object-cover lg:hidden"
                        />

                        <div className="min-w-0 flex-1">
                          {/* Date + Tier Capsules */}
                          <div className="flex flex-wrap items-center gap-2">
                            <time
                              dateTime={entry.date}
                              className="font-mono text-[12px] text-[var(--ink-secondary)] tabular-nums"
                            >
                              {formatLongDate(entry.date)}
                            </time>
                            <TierBadge entry={entry} />
                          </div>

                          {/* Human Entry Title in Editorial Serif */}
                          <h2 className="mt-2.5 font-serif text-[1.45rem] font-semibold leading-[1.22] tracking-[-0.02em] text-[var(--ink)] [text-wrap:balance] sm:text-[1.6rem]">
                            {entry.title}
                          </h2>

                          {/* Quiet Literal Project + Version + Commit Telemetry */}
                          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
                            <button
                              type="button"
                              onClick={() => toggleProject(entry.projectSlug)}
                              className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                              title={`Filter timeline by ${entry.projectName}`}
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.projectAccent }}
                              />
                              <span>{entry.projectName}</span>
                            </button>
                            <span aria-hidden="true">·</span>
                            <span>{entry.version}</span>
                            {entry.commitsOnDate > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <GitCommitHorizontal className="h-3.5 w-3.5" />
                                  {entry.commitsOnDate}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Desktop Pinned Squircle Emblem (Droppy Signature Anchor) */}
                      <div className="mt-6 hidden lg:block">
                        <img
                          key={isActive ? `${entry.id}-active` : entry.id}
                          src={entry.projectIcon}
                          alt={`${entry.projectName} emblem`}
                          width={80}
                          height={80}
                          className={`folio-squircle h-20 w-20 object-cover ${
                            isActive ? "folio-emblem-active" : ""
                          }`}
                        />
                      </div>
                    </div>

                    {/* Right Column — Verbatim Macha Dev-Diary Prose */}
                    <div className="min-w-0">
                      <MarkdownProse
                        markdown={entry.bodyMarkdown}
                        wordCount={entry.wordCount}
                      />

                      <footer className="mt-6 flex items-center justify-between gap-3 pt-2 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                        <span>{entry.wordCount.toLocaleString()} words</span>
                        <button
                          type="button"
                          onClick={() => copyAnchorLink(entry.id)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2.5 text-[11px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                              <span className="text-[var(--accent-ink)]">
                                Link copied
                              </span>
                            </>
                          ) : (
                            <>
                              <Link2 className="h-3.5 w-3.5" />
                              <span>Permalink</span>
                            </>
                          )}
                        </button>
                      </footer>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Progressive Loader Sentinel */}
          {visibleCount < filteredEntries.length && (
            <div
              ref={loadMoreRef}
              className="flex flex-col items-center justify-center gap-3 border-t border-[var(--rule)] py-10"
            >
              <p className="font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
                Showing {visibleEntries.length} of {filteredEntries.length}{" "}
                entries
              </p>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredEntries.length)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--rule-strong)] bg-[var(--paper-subtle)] px-5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] cursor-pointer"
              >
                Load all remaining {filteredEntries.length - visibleEntries.length}{" "}
                entries
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[var(--rule)] py-8">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-4 font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums sm:px-6 lg:px-8">
          <span>
            Folio {APP_VERSION} · Personal Coding Journal by @justrath
          </span>
          <span>
            {manifest.totals.projectCount} projects ·{" "}
            {manifest.totals.releaseCount} entries · synced{" "}
            {formatSyncDate(manifest.generatedAt)}
          </span>
        </div>
      </footer>
    </div>
  );
}
