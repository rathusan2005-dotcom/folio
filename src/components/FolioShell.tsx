"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Command,
  FileBarChart2,
  Keyboard,
  Moon,
  Sun,
} from "lucide-react";
import type { JournalEntry, JournalManifest } from "@/lib/types";
import { APP_VERSION } from "@/lib/version";
import { ActivityRibbon } from "./ActivityRibbon";
import { BuildersClock } from "./BuildersClock";
import { CommandPalette, ShortcutHelpModal } from "./CommandPalette";
import {
  FilterBar,
  type SortOrder,
  type TierFilter,
  type TierOption,
} from "./FilterBar";
import { SpecimenLedger } from "./SpecimenLedger";
import { TimelineEntry } from "./TimelineEntry";
import { VolumeHeader } from "./VolumeHeader";

const PAGE_SIZE = 28;
const VALID_TIERS = new Set<TierFilter>([
  "all",
  "milestones",
  "major",
  "beta",
  "patch",
  "starred",
]);
const SUGGESTED_SEARCH_TERMS = [
  "Liquid Glass",
  "Dynamic Island",
  "IndexedDB",
  "JXA",
  "SwiftUI",
  "Live Activity",
];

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
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

interface FolioShellProps {
  manifest: JournalManifest;
}

export function FolioShell({ manifest }: FolioShellProps) {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [urlHydrated, setUrlHydrated] = useState(false);

  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(
    () => new Set()
  );
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(
    manifest.entries[0]?.id ?? null
  );

  // Starred milestones (localStorage + permanent pinnedEntries from manifest)
  const pinnedSet = useMemo(
    () => new Set(manifest.pinnedEntries ?? []),
    [manifest.pinnedEntries]
  );
  const [localStarredIds, setLocalStarredIds] = useState<Set<string>>(
    () => new Set()
  );

  // Keyboard reading flow & Quick Jump palette
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [keyboardFocusIndex, setKeyboardFocusIndex] = useState<number | null>(
    null
  );
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(
    () => new Set()
  );
  const [openCommitEntries, setOpenCommitEntries] = useState<Set<string>>(
    () => new Set()
  );

  const searchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const timelineStartRef = useRef<HTMLDivElement>(null);

  const latestYear = useMemo(
    () => manifest.totals.latestDate?.slice(0, 4) || "2026",
    [manifest.totals.latestDate]
  );

  const validProjectSlugs = useMemo(
    () => new Set(manifest.projects.map((p) => p.slug)),
    [manifest.projects]
  );

  const isEntryStarred = useCallback(
    (id: string) => pinnedSet.has(id) || localStarredIds.has(id),
    [pinnedSet, localStarredIds]
  );

  const readStateFromUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const rawProjects = params.get("project") ?? "";
    const parsedProjects = new Set(
      rawProjects
        .split(",")
        .map((s) => s.trim())
        .filter((s) => validProjectSlugs.has(s))
    );
    const rawTier = params.get("tier") as TierFilter | null;
    const parsedTier: TierFilter =
      rawTier && VALID_TIERS.has(rawTier) ? rawTier : "all";
    const rawMonth = params.get("month");
    const parsedMonth =
      rawMonth && /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : null;
    const rawSort = params.get("sort");
    const parsedSort: SortOrder = rawSort === "oldest" ? "oldest" : "newest";
    const parsedQuery = params.get("q") ?? "";

    setSelectedProjects(parsedProjects);
    setTierFilter(parsedTier);
    setSortOrder(parsedSort);
    setSelectedMonth(parsedMonth);
    setSearchQuery(parsedQuery);
  }, [validProjectSlugs]);

  // Hydrate theme, overview preference, starred IDs, and URL filters
  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("folio-theme");
      if (storedTheme === "dark" || storedTheme === "light") {
        setTheme(storedTheme);
        document.documentElement.dataset.theme = storedTheme;
      } else if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        setTheme("dark");
        document.documentElement.dataset.theme = "dark";
      }

      const storedOverview = localStorage.getItem("folio-overview-open");
      if (storedOverview === "false") {
        setOverviewOpen(false);
      }

      const storedStarred = localStorage.getItem("folio-starred");
      if (storedStarred) {
        const parsed = JSON.parse(storedStarred);
        if (Array.isArray(parsed)) {
          setLocalStarredIds(
            new Set(parsed.filter((id): id is string => typeof id === "string"))
          );
        }
      }
    } catch {
      // ignore storage errors
    }

    readStateFromUrl();
    setUrlHydrated(true);

    const onPopState = () => readStateFromUrl();
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [readStateFromUrl]);

  // Sync active filters into URL query string
  useEffect(() => {
    if (!urlHydrated) return;
    const params = new URLSearchParams();
    if (selectedProjects.size > 0) {
      params.set("project", Array.from(selectedProjects).sort().join(","));
    }
    if (tierFilter !== "all") {
      params.set("tier", tierFilter);
    }
    if (sortOrder === "oldest") {
      params.set("sort", "oldest");
    }
    if (selectedMonth) {
      params.set("month", selectedMonth);
    }
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${
      window.location.hash
    }`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [
    urlHydrated,
    selectedProjects,
    tierFilter,
    sortOrder,
    selectedMonth,
    searchQuery,
  ]);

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

  const toggleStar = useCallback(
    (id: string) => {
      if (pinnedSet.has(id)) return;
      setLocalStarredIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        try {
          localStorage.setItem("folio-starred", JSON.stringify(Array.from(next)));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [pinnedSet]
  );

  const toggleExpandEntry = useCallback((id: string) => {
    setExpandedEntries((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleCommitsEntry = useCallback((id: string) => {
    setOpenCommitEntries((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
    setKeyboardFocusIndex(null);
  }, []);

  const clearProjects = useCallback(() => {
    setSelectedProjects(new Set());
    setVisibleCount(PAGE_SIZE);
    setKeyboardFocusIndex(null);
  }, []);

  const handleSelectMonth = useCallback((month: string | null) => {
    setSelectedMonth(month);
    setVisibleCount(PAGE_SIZE);
    setKeyboardFocusIndex(null);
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
    setKeyboardFocusIndex(null);
  }, []);

  const hasActiveFilters =
    selectedProjects.size > 0 ||
    tierFilter !== "all" ||
    selectedMonth !== null ||
    searchQuery.trim().length > 0;

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = manifest.entries.filter((entry) => {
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
      if (tierFilter === "starred" && !isEntryStarred(entry.id)) {
        return false;
      }
      if (q && !entry.searchText.includes(q)) {
        return false;
      }
      return true;
    });
    return sortOrder === "oldest" ? [...matched].reverse() : matched;
  }, [
    manifest.entries,
    selectedProjects,
    selectedMonth,
    tierFilter,
    searchQuery,
    sortOrder,
    isEntryStarred,
  ]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  // Jump directly to a specific entry (from ⌘K palette or hash)
  const jumpToEntry = useCallback(
    (entry: JournalEntry) => {
      setSelectedProjects(new Set());
      setTierFilter("all");
      setSelectedMonth(null);
      setSearchQuery("");
      setVisibleCount(manifest.entries.length);
      window.setTimeout(() => {
        const el = document.getElementById(entry.id);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    },
    [manifest.entries.length]
  );

  // Global keyboard reading flow: ⌘K, /, j/k, e, c, s, ?
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // ⌘K or Ctrl+K works anywhere
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShortcutsOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (paletteOpen) return;

      const activeTag = document.activeElement?.tagName;
      if (
        activeTag === "INPUT" ||
        activeTag === "TEXTAREA" ||
        activeTag === "SELECT"
      ) {
        return;
      }

      if (e.key === "Escape") {
        if (shortcutsOpen) {
          setShortcutsOpen(false);
        } else if (keyboardFocusIndex !== null) {
          setKeyboardFocusIndex(null);
        }
        return;
      }

      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (shortcutsOpen) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (filteredEntries.length === 0) return;

      if (e.key === "j") {
        e.preventDefault();
        setKeyboardFocusIndex((prev) => {
          const next =
            prev === null
              ? 0
              : Math.min(filteredEntries.length - 1, prev + 1);
          if (next >= visibleCount) {
            setVisibleCount((v) =>
              Math.min(filteredEntries.length, v + PAGE_SIZE)
            );
          }
          const targetEntry = filteredEntries[next];
          if (targetEntry) {
            window.requestAnimationFrame(() => {
              document
                .getElementById(targetEntry.id)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
          }
          return next;
        });
        return;
      }

      if (e.key === "k") {
        e.preventDefault();
        setKeyboardFocusIndex((prev) => {
          const next = prev === null ? 0 : Math.max(0, prev - 1);
          const targetEntry = filteredEntries[next];
          if (targetEntry) {
            window.requestAnimationFrame(() => {
              document
                .getElementById(targetEntry.id)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
          }
          return next;
        });
        return;
      }

      const focusedEntry =
        keyboardFocusIndex !== null
          ? filteredEntries[keyboardFocusIndex]
          : filteredEntries.find((entry) => entry.id === activeEntryId) ??
            filteredEntries[0];

      if (!focusedEntry) return;

      if (e.key === "e") {
        e.preventDefault();
        toggleExpandEntry(focusedEntry.id);
      } else if (e.key === "c") {
        e.preventDefault();
        toggleCommitsEntry(focusedEntry.id);
      } else if (e.key === "s") {
        e.preventDefault();
        toggleStar(focusedEntry.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    paletteOpen,
    shortcutsOpen,
    keyboardFocusIndex,
    filteredEntries,
    visibleCount,
    activeEntryId,
    toggleExpandEntry,
    toggleCommitsEntry,
    toggleStar,
  ]);

  const monthChapterStats = useMemo(() => {
    const map = new Map<string, { count: number; projects: Set<string> }>();
    for (const e of filteredEntries) {
      const ym = e.date.slice(0, 7);
      if (!map.has(ym)) map.set(ym, { count: 0, projects: new Set() });
      const rec = map.get(ym)!;
      rec.count += 1;
      rec.projects.add(e.projectSlug);
    }
    return map;
  }, [filteredEntries]);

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

  const tierOptions: TierOption[] = useMemo(() => {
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
      {
        id: "starred",
        label: "Starred",
        count: base.filter((e) => isEntryStarred(e.id)).length,
      },
    ];
  }, [manifest.entries, selectedProjects, selectedMonth, isEntryStarred]);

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

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/annual"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 px-3 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
            >
              <FileBarChart2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{latestYear} Report</span>
            </Link>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open Quick Jump palette"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 px-3 font-mono text-[11.5px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink)] cursor-pointer md:inline-flex"
            >
              <Command className="h-3 w-3" strokeWidth={2} />
              <span>K</span>
            </button>

            <button
              type="button"
              onClick={toggleOverview}
              aria-expanded={overviewOpen}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 px-3 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="hidden lg:inline">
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
              onClick={() => setShortcutsOpen(true)}
              aria-label="Show keyboard shortcuts"
              title="Keyboard shortcuts (?)"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 text-[var(--ink-secondary)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink)] cursor-pointer lg:inline-flex"
            >
              <Keyboard className="h-4 w-4" strokeWidth={1.8} />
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
        <VolumeHeader
          totals={manifest.totals}
          sessionModel={manifest.sessionModel}
        />

        {overviewOpen && (
          <div className="divide-y divide-[var(--rule)] border-b border-[var(--rule)] pb-2">
            <ActivityRibbon
              months={manifest.activityByMonth}
              selectedMonth={selectedMonth}
              selectedProjects={selectedProjects}
              onSelectMonth={handleSelectMonth}
            />
            <BuildersClock clock={manifest.buildersClock} />
            <SpecimenLedger
              projects={manifest.projects}
              selectedProjects={selectedProjects}
              totalHours={manifest.totals.estimatedHours}
              onToggleProject={toggleProject}
            />
          </div>
        )}

        <div ref={timelineStartRef}>
          <FilterBar
            projects={manifest.projects}
            selectedProjects={selectedProjects}
            tierOptions={tierOptions}
            tierFilter={tierFilter}
            sortOrder={sortOrder}
            selectedMonth={selectedMonth}
            selectedMonthLabel={
              selectedMonth ? formatMonthLong(selectedMonth) : null
            }
            searchQuery={searchQuery}
            filteredCount={filteredEntries.length}
            totalCount={manifest.entries.length}
            hasActiveFilters={hasActiveFilters}
            searchInputRef={searchInputRef}
            onToggleProject={toggleProject}
            onClearProjects={clearProjects}
            onSelectTier={(tier) => {
              setTierFilter(tier);
              setVisibleCount(PAGE_SIZE);
              setKeyboardFocusIndex(null);
            }}
            onToggleSortOrder={() => {
              setSortOrder((prev) =>
                prev === "newest" ? "oldest" : "newest"
              );
              setVisibleCount(PAGE_SIZE);
              setKeyboardFocusIndex(null);
            }}
            onClearMonth={() => setSelectedMonth(null)}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setVisibleCount(PAGE_SIZE);
              setKeyboardFocusIndex(null);
            }}
            onResetAll={resetAllFilters}
          />
        </div>

        {/* Unified Chronological Timeline with Month Chapter Dividers */}
        <section aria-label="Chronological Journal Entries" className="pt-2">
          {filteredEntries.length === 0 ? (
            <div role="status" className="py-16 text-center sm:py-20">
              <p className="font-serif text-[1.4rem] font-medium text-[var(--ink)]">
                {tierFilter === "starred" && !searchQuery.trim()
                  ? "No starred milestones yet."
                  : searchQuery.trim()
                  ? `No journal entries for “${searchQuery.trim()}”.`
                  : "No journal entries match this slice."}
              </p>
              <p className="mx-auto mt-2 max-w-[52ch] text-[14px] text-[var(--ink-secondary)]">
                {tierFilter === "starred" && !searchQuery.trim()
                  ? "Click Star on any entry (or press s while stepping with j/k) to collect your favorite breakthroughs here."
                  : selectedProjects.size > 0 ||
                    tierFilter !== "all" ||
                    selectedMonth
                  ? "Your current Project, Tier, or Month filters may be narrowing out matches."
                  : "Try a broader phrase or explore a common theme across your dev diaries."}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {searchQuery.trim() &&
                  (selectedProjects.size > 0 ||
                    tierFilter !== "all" ||
                    selectedMonth) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProjects(new Set());
                        setTierFilter("all");
                        setSelectedMonth(null);
                      }}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent)] px-5 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
                    >
                      Search across entire Volume
                    </button>
                  )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--rule-strong)] bg-[var(--paper-subtle)] px-5 text-[13.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] cursor-pointer"
                >
                  Reset all filters
                </button>
              </div>

              {tierFilter !== "starred" && (
                <div className="mt-7 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="mr-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    Try searching:
                  </span>
                  {SUGGESTED_SEARCH_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setSelectedProjects(new Set());
                        setTierFilter("all");
                        setSelectedMonth(null);
                        setSearchQuery(term);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className="inline-flex min-h-[36px] items-center rounded-full bg-[var(--paper-subtle)] px-3 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              {visibleEntries.map((entry, idx) => {
                const entryMonth = entry.date.slice(0, 7);
                const prevMonth =
                  idx > 0 ? visibleEntries[idx - 1].date.slice(0, 7) : null;
                const showMonthChapter = entryMonth !== prevMonth;
                const chapterMeta = monthChapterStats.get(entryMonth);

                return (
                  <React.Fragment key={entry.id}>
                    {showMonthChapter && (
                      <div
                        className={`flex items-baseline justify-between gap-4 border-b border-[var(--rule-strong)]/70 pb-2.5 ${
                          idx === 0 ? "pt-6" : "pt-12"
                        }`}
                      >
                        <h3 className="font-mono text-[11.5px] font-medium uppercase tracking-[0.09em] text-[var(--ink-secondary)] tabular-nums">
                          {formatMonthLong(entryMonth)}
                        </h3>
                        {chapterMeta && (
                          <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                            {chapterMeta.count}{" "}
                            {chapterMeta.count === 1 ? "entry" : "entries"} ·{" "}
                            {chapterMeta.projects.size}{" "}
                            {chapterMeta.projects.size === 1
                              ? "project"
                              : "projects"}
                          </span>
                        )}
                      </div>
                    )}

                    <div
                      className={
                        !showMonthChapter
                          ? "border-t border-[var(--rule)]"
                          : undefined
                      }
                    >
                      <TimelineEntry
                        entry={entry}
                        isActive={activeEntryId === entry.id}
                        isKeyboardFocused={keyboardFocusIndex === idx}
                        isCopied={copiedId === entry.id}
                        isStarred={isEntryStarred(entry.id)}
                        isPinned={pinnedSet.has(entry.id)}
                        isExpanded={expandedEntries.has(entry.id)}
                        commitsOpen={openCommitEntries.has(entry.id)}
                        highlightQuery={searchQuery}
                        onToggleProject={toggleProject}
                        onToggleStar={toggleStar}
                        onToggleExpand={toggleExpandEntry}
                        onToggleCommits={toggleCommitsEntry}
                        onCopyPermalink={copyAnchorLink}
                      />
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          )}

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
                Load all remaining{" "}
                {filteredEntries.length - visibleEntries.length} entries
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

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={manifest.projects}
        months={manifest.activityByMonth}
        entries={manifest.entries}
        theme={theme}
        sortOrder={sortOrder}
        latestYear={latestYear}
        onOpenAnnualReport={() => router.push("/annual")}
        onSelectProject={(slug) => {
          setSelectedProjects(new Set([slug]));
          setVisibleCount(PAGE_SIZE);
          timelineStartRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }}
        onSelectMonth={handleSelectMonth}
        onJumpToEntry={jumpToEntry}
        onToggleTheme={toggleTheme}
        onToggleSortOrder={() => {
          setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"));
          setVisibleCount(PAGE_SIZE);
        }}
        onToggleOverview={toggleOverview}
        onFilterStarred={() => {
          setTierFilter("starred");
          setVisibleCount(PAGE_SIZE);
          timelineStartRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }}
        onResetFilters={resetAllFilters}
      />

      <ShortcutHelpModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}
