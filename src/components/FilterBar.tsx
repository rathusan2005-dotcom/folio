"use client";

import React from "react";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  Bookmark,
  Calendar,
  Layers,
  Search,
  X,
} from "lucide-react";
import type { ProjectSummary } from "@/lib/types";

export type TierFilter =
  | "all"
  | "milestones"
  | "major"
  | "beta"
  | "patch"
  | "starred";
export type SortOrder = "newest" | "oldest";

export interface TierOption {
  id: TierFilter;
  label: string;
  count: number;
}

interface FilterBarProps {
  projects: ProjectSummary[];
  selectedProjects: Set<string>;
  tierOptions: TierOption[];
  tierFilter: TierFilter;
  sortOrder: SortOrder;
  selectedMonth: string | null;
  selectedMonthLabel: string | null;
  searchQuery: string;
  filteredCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onToggleProject: (slug: string) => void;
  onClearProjects: () => void;
  onSelectTier: (tier: TierFilter) => void;
  onToggleSortOrder: () => void;
  onClearMonth: () => void;
  onSearchChange: (q: string) => void;
  onResetAll: () => void;
}

export function FilterBar({
  projects,
  selectedProjects,
  tierOptions,
  tierFilter,
  sortOrder,
  selectedMonth,
  selectedMonthLabel,
  searchQuery,
  filteredCount,
  totalCount,
  hasActiveFilters,
  searchInputRef,
  onToggleProject,
  onClearProjects,
  onSelectTier,
  onToggleSortOrder,
  onClearMonth,
  onSearchChange,
  onResetAll,
}: FilterBarProps) {
  return (
    <div className="sticky top-14 z-30 -mx-4 border-b border-[var(--rule)] bg-[var(--paper)]/92 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Horizontally swipeable project chips with edge-fade cue on narrow screens */}
        <div
          role="group"
          aria-label="Filter by Project"
          className="no-scrollbar folio-scroll-fade flex items-center gap-1.5 overflow-x-auto pr-7 lg:pr-0"
        >
          <button
            type="button"
            onClick={onClearProjects}
            aria-pressed={selectedProjects.size === 0}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer lg:min-h-[38px] ${
              selectedProjects.size === 0
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--paper-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" strokeWidth={2} />
            <span>All</span>
          </button>

          {projects.map((p) => {
            const active = selectedProjects.has(p.slug);
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => onToggleProject(p.slug)}
                aria-pressed={active}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full pl-2 pr-3.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer lg:min-h-[38px] ${
                  active
                    ? "text-white"
                    : "bg-[var(--paper-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
                }`}
                style={active ? { backgroundColor: p.accent } : undefined}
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
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && searchQuery) {
                e.preventDefault();
                onSearchChange("");
              }
            }}
            placeholder="Search releases, prose, versions…"
            aria-label="Search release notes, dev diary prose, or version numbers"
            className="min-h-[44px] w-full rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/80 pl-9 pr-10 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors focus:border-[var(--accent)] focus:bg-[var(--paper-elevated)] lg:min-h-[38px] lg:text-[13.5px]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search query"
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--rule)] hover:text-[var(--ink)] cursor-pointer"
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

      {/* Second compact bar: Release Tier filter + active month + quiet live result count */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filter by Release Tier"
          className="no-scrollbar folio-scroll-fade flex max-w-full items-center gap-1 overflow-x-auto pr-7 lg:pr-0"
        >
          {tierOptions.map((opt) => {
            const active = tierFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectTier(opt.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors cursor-pointer lg:min-h-[32px] lg:text-[12px] ${
                  active
                    ? "bg-[var(--ink)] text-[var(--paper)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]"
                }`}
              >
                {opt.id === "starred" ? (
                  <span className="inline-flex items-center gap-1">
                    <Bookmark
                      className="h-3 w-3"
                      strokeWidth={2}
                      fill={active ? "currentColor" : "none"}
                    />
                    {opt.label}
                  </span>
                ) : (
                  <span>{opt.label}</span>
                )}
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

          {selectedMonth && selectedMonthLabel && (
            <button
              type="button"
              onClick={onClearMonth}
              className="ml-1 inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 text-[12px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)] cursor-pointer lg:min-h-[32px]"
            >
              <Calendar className="h-3 w-3" />
              <span>{selectedMonthLabel}</span>
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums">
          <button
            type="button"
            onClick={onToggleSortOrder}
            aria-label={
              sortOrder === "newest"
                ? "Switch reading order to Origin Story (oldest first)"
                : "Switch reading order to Newest first"
            }
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 font-sans text-[12px] font-medium transition-colors cursor-pointer lg:min-h-[30px] ${
              sortOrder === "oldest"
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "border-[var(--rule)] bg-[var(--paper-subtle)]/70 text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]"
            }`}
          >
            {sortOrder === "newest" ? (
              <>
                <ArrowDownWideNarrow className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>Newest</span>
              </>
            ) : (
              <>
                <ArrowUpNarrowWide className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>Origin Story</span>
              </>
            )}
          </button>

          <span aria-live="polite" aria-atomic="true">
            {hasActiveFilters
              ? `${filteredCount} of ${totalCount}`
              : `${totalCount} entries`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex min-h-[36px] items-center font-sans text-[12px] font-medium text-[var(--accent-ink)] underline decoration-[var(--rule-strong)] hover:decoration-[var(--accent)] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
