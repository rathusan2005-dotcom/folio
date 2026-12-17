"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  Award,
  Bookmark,
  BookOpen,
  Calendar,
  FileBarChart2,
  Moon,
  RotateCcw,
  Search,
  Sun,
  X,
} from "lucide-react";
import type { ActivityMonth, JournalEntry, ProjectSummary } from "@/lib/types";

export interface PaletteAction {
  id: string;
  group: "Navigation" | "Actions" | "Projects" | "Eras" | "Landmarks";
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
  imageSrc?: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectSummary[];
  months: ActivityMonth[];
  entries: JournalEntry[];
  theme: "light" | "dark";
  sortOrder: "newest" | "oldest";
  latestYear: string;
  onOpenAnnualReport: () => void;
  onSelectProject: (slug: string) => void;
  onSelectMonth: (month: string) => void;
  onJumpToEntry: (entry: JournalEntry) => void;
  onToggleTheme: () => void;
  onToggleSortOrder: () => void;
  onToggleOverview: () => void;
  onFilterStarred: () => void;
  onResetFilters: () => void;
}

export function CommandPalette({
  open,
  onClose,
  projects,
  months,
  entries,
  theme,
  sortOrder,
  latestYear,
  onOpenAnnualReport,
  onSelectProject,
  onSelectMonth,
  onJumpToEntry,
  onToggleTheme,
  onToggleSortOrder,
  onToggleOverview,
  onFilterStarred,
  onResetFilters,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const allItems = useMemo<PaletteAction[]>(() => {
    const items: PaletteAction[] = [
      {
        id: "nav-annual",
        group: "Navigation",
        label: `${latestYear} Annual Report`,
        subtitle: "Year-in-review monograph, rankings & Hall of Landmarks",
        icon: <FileBarChart2 className="h-4 w-4 text-[var(--accent)]" />,
        keywords: `annual report year in review ${latestYear} monograph wrapped summary`,
        run: () => {
          onClose();
          onOpenAnnualReport();
        },
      },
      {
        id: "act-starred",
        group: "Actions",
        label: "View Starred Milestones",
        subtitle: "Filter timeline to bookmarked & pinned entries",
        icon: <Bookmark className="h-4 w-4" />,
        keywords: "starred bookmarked pinned favorites milestones",
        run: () => {
          onFilterStarred();
          onClose();
        },
      },
      {
        id: "act-sort",
        group: "Actions",
        label:
          sortOrder === "newest"
            ? "Flip to Origin Story (Oldest First)"
            : "Flip to Newest First",
        subtitle: "Reverse chronological reading direction",
        icon: <ArrowUpDown className="h-4 w-4" />,
        keywords: "sort order oldest newest origin story chronological",
        run: () => {
          onToggleSortOrder();
          onClose();
        },
      },
      {
        id: "act-theme",
        group: "Actions",
        label:
          theme === "light"
            ? "Switch to Ink Folio (Dark)"
            : "Switch to Archival Paper (Light)",
        subtitle: "Toggle journal color theme",
        icon:
          theme === "light" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          ),
        keywords: "theme dark light mode ink folio archival paper",
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "act-overview",
        group: "Actions",
        label: "Toggle Overview Dossier",
        subtitle: "Show or hide Activity Ribbon, Builder's Clock & Specimens",
        icon: <BookOpen className="h-4 w-4" />,
        keywords: "dossier overview ribbon clock specimens collapse hide show",
        run: () => {
          onToggleOverview();
          onClose();
        },
      },
      {
        id: "act-reset",
        group: "Actions",
        label: "Reset All Filters",
        subtitle: "Clear active projects, tiers, months & search",
        icon: <RotateCcw className="h-4 w-4" />,
        keywords: "reset clear filters all",
        run: () => {
          onResetFilters();
          onClose();
        },
      },
    ];

    for (const p of projects) {
      items.push({
        id: `proj-${p.slug}`,
        group: "Projects",
        label: p.displayName,
        subtitle: `${p.latestVersion} · ${p.releaseCount} releases · ~${p.estimatedHours}h`,
        imageSrc: p.icon,
        keywords: `${p.displayName} ${p.slug} ${p.latestVersion} ${p.tagline}`,
        run: () => {
          onSelectProject(p.slug);
          onClose();
        },
      });
    }

    for (const m of [...months].reverse()) {
      if (m.totalReleases === 0 && m.totalCommits === 0) continue;
      items.push({
        id: `month-${m.month}`,
        group: "Eras",
        label: m.label,
        subtitle: `${m.totalReleases} releases · ${m.totalCommits} commits`,
        icon: <Calendar className="h-4 w-4" />,
        keywords: `${m.label} ${m.month} era month`,
        run: () => {
          onSelectMonth(m.month);
          onClose();
        },
      });
    }

    // Major releases always surfaced; when searching, allow matching any entry
    const majors = entries.filter((e) => e.tier === "major");
    for (const e of majors) {
      items.push({
        id: `entry-${e.id}`,
        group: "Landmarks",
        label: `${e.projectName} ${e.version} — ${e.title}`,
        subtitle: e.date,
        icon: <Award className="h-4 w-4 text-[var(--accent)]" />,
        keywords: `${e.projectName} ${e.version} ${e.title} ${e.date} major landmark`,
        run: () => {
          onJumpToEntry(e);
          onClose();
        },
      });
    }

    return items;
  }, [
    latestYear,
    sortOrder,
    theme,
    projects,
    months,
    entries,
    onClose,
    onOpenAnnualReport,
    onFilterStarred,
    onToggleSortOrder,
    onToggleTheme,
    onToggleOverview,
    onResetFilters,
    onSelectProject,
    onSelectMonth,
    onJumpToEntry,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    const baseMatches = allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
    if (baseMatches.length >= 12) return baseMatches.slice(0, 14);

    // Also include non-major entries matching title/version when searching
    const existingIds = new Set(baseMatches.map((i) => i.id));
    const entryMatches: PaletteAction[] = [];
    for (const e of entries) {
      const id = `entry-${e.id}`;
      if (existingIds.has(id)) continue;
      if (
        e.title.toLowerCase().includes(q) ||
        e.version.toLowerCase().includes(q) ||
        e.projectName.toLowerCase().includes(q)
      ) {
        entryMatches.push({
          id,
          group: "Landmarks",
          label: `${e.projectName} ${e.version} — ${e.title}`,
          subtitle: e.date,
          imageSrc: e.projectIcon,
          keywords: "",
          run: () => {
            onJumpToEntry(e);
            onClose();
          },
        });
        if (baseMatches.length + entryMatches.length >= 14) break;
      }
    }
    return [...baseMatches, ...entryMatches];
  }, [allItems, entries, query, onJumpToEntry, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[580px] overflow-hidden rounded-xl border border-[var(--rule-strong)] bg-[var(--paper-elevated)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((i) =>
              filtered.length === 0 ? 0 : (i + 1) % filtered.length
            );
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((i) =>
              filtered.length === 0
                ? 0
                : (i - 1 + filtered.length) % filtered.length
            );
          } else if (e.key === "Enter" && filtered[selectedIndex]) {
            e.preventDefault();
            filtered[selectedIndex].run();
          }
        }}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--rule)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to Annual Report, project, month, milestone, or action…"
            className="w-full bg-transparent text-[14.5px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Jump"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-10 text-center text-[13.5px] text-[var(--ink-muted)]">
              No matching projects, eras, or milestones for &ldquo;{query}
              &rdquo;.
            </p>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {filtered.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const prevGroup = idx > 0 ? filtered[idx - 1].group : null;
                const showGroup = item.group !== prevGroup;

                return (
                  <React.Fragment key={item.id}>
                    {showGroup && (
                      <li
                        aria-hidden="true"
                        className="px-2.5 pb-1 pt-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)] first:pt-1"
                      >
                        {item.group}
                      </li>
                    )}
                    <li role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={item.run}
                        className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                            : "text-[var(--ink)] hover:bg-[var(--paper-subtle)]"
                        }`}
                      >
                        {item.imageSrc ? (
                          <img
                            src={item.imageSrc}
                            alt=""
                            width={22}
                            height={22}
                            className="folio-squircle h-[22px] w-[22px] object-cover"
                          />
                        ) : (
                          <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center text-[var(--ink-secondary)]">
                            {item.icon}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13.5px] font-medium">
                            {item.label}
                          </div>
                          {item.subtitle && (
                            <div className="truncate font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                              {item.subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--rule)] bg-[var(--paper-subtle)]/50 px-4 py-2 font-mono text-[10.5px] text-[var(--ink-muted)]">
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span>⌘K Quick Jump</span>
        </div>
      </div>
    </div>
  );
}

export function ShortcutHelpModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  const shortcuts = [
    { keys: "⌘K", desc: "Open Quick Jump (Annual Report, projects, eras)" },
    { keys: "/", desc: "Focus timeline search input" },
    { keys: "j / k", desc: "Step down / up between Journal Entries" },
    { keys: "e", desc: "Expand or collapse focused entry prose" },
    { keys: "c", desc: "Toggle focused entry's Raw Commit Drawer" },
    { keys: "s", desc: "Star or unstar focused entry" },
    { keys: "?", desc: "Toggle this keyboard shortcuts guide" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard Shortcuts"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-xl border border-[var(--rule-strong)] bg-[var(--paper-elevated)] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
          <h2 className="font-serif text-[1.15rem] font-semibold text-[var(--ink)]">
            Keyboard Reading Flow
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-3 divide-y divide-[var(--rule)]/80">
          {shortcuts.map((item) => (
            <div
              key={item.keys}
              className="flex items-center justify-between gap-4 py-2.5 text-[13px]"
            >
              <dt className="text-[var(--ink-secondary)]">{item.desc}</dt>
              <dd className="shrink-0 rounded border border-[var(--rule-strong)] bg-[var(--paper-subtle)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink)]">
                {item.keys}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
