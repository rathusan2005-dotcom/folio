"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { ActivityMonth } from "@/lib/types";

interface ActivityRibbonProps {
  months: ActivityMonth[];
  selectedMonth: string | null;
  selectedProjects: Set<string>;
  onSelectMonth: (month: string | null) => void;
}

export function ActivityRibbon({
  months,
  selectedMonth,
  selectedProjects,
  onSelectMonth,
}: ActivityRibbonProps) {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const computed = useMemo(() => {
    const hasProjectFilter = selectedProjects.size > 0;
    return months.map((m) => {
      const slices = hasProjectFilter
        ? m.projects.filter((p) => selectedProjects.has(p.projectSlug))
        : m.projects;
      const releases = slices.reduce((sum, s) => sum + s.releases, 0);
      const commits = slices.reduce((sum, s) => sum + s.commits, 0);
      const hours = Number(
        slices.reduce((sum, s) => sum + s.estimatedHours, 0).toFixed(1)
      );
      const weight = commits + releases * 4;
      return {
        ...m,
        filteredSlices: slices,
        filteredReleases: releases,
        filteredCommits: commits,
        filteredHours: hours,
        weight,
      };
    });
  }, [months, selectedProjects]);

  const maxWeight = useMemo(
    () => Math.max(1, ...computed.map((m) => m.weight)),
    [computed]
  );

  const inspected = useMemo(() => {
    const key = hoveredMonth ?? selectedMonth;
    if (!key) return null;
    return computed.find((m) => m.month === key) ?? null;
  }, [computed, hoveredMonth, selectedMonth]);

  return (
    <section aria-label="Chronological Activity Ribbon" className="py-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <h2 className="font-serif text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--ink)]">
            Activity Ribbon
          </h2>
          <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
            Click any month to isolate an era
          </span>
        </div>

        <div className="min-h-[20px] font-mono text-[11.5px] text-[var(--ink-secondary)] tabular-nums">
          {inspected ? (
            <span className="inline-flex flex-wrap items-center gap-2">
              <strong className="font-semibold text-[var(--ink)]">
                {inspected.label}
              </strong>
              <span>·</span>
              <span>
                {inspected.filteredReleases}{" "}
                {inspected.filteredReleases === 1 ? "release" : "releases"}
              </span>
              {inspected.filteredCommits > 0 && (
                <>
                  <span>·</span>
                  <span>{inspected.filteredCommits} commits</span>
                </>
              )}
              {inspected.filteredHours > 0 && (
                <>
                  <span>·</span>
                  <span>~{inspected.filteredHours}h est.</span>
                </>
              )}
              {selectedMonth === inspected.month && (
                <button
                  type="button"
                  onClick={() => onSelectMonth(null)}
                  className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  Clear
                </button>
              )}
            </span>
          ) : (
            <span className="text-[var(--ink-muted)]">
              {months[0]?.label} — {months[months.length - 1]?.label}
            </span>
          )}
        </div>
      </div>

      <div
        className="grid gap-2 sm:gap-3"
        style={{
          gridTemplateColumns: `repeat(${Math.max(1, computed.length)}, minmax(0, 1fr))`,
        }}
      >
        {computed.map((m) => {
          const isSelected = selectedMonth === m.month;
          const isEmpty = m.weight === 0;
          const barHeightPct = isEmpty
            ? 0
            : Math.max(
                16,
                Math.round((Math.sqrt(m.weight) / Math.sqrt(maxWeight)) * 100)
              );

          const projectBreakdownText = m.filteredSlices
            .map((s) => `${s.projectName} (${s.releases} rel)`)
            .join(", ");

          return (
            <button
              key={m.month}
              type="button"
              disabled={isEmpty && !isSelected}
              onClick={() => onSelectMonth(isSelected ? null : m.month)}
              onMouseEnter={() => setHoveredMonth(m.month)}
              onMouseLeave={() => setHoveredMonth(null)}
              onFocus={() => setHoveredMonth(m.month)}
              onBlur={() => setHoveredMonth(null)}
              aria-pressed={isSelected}
              aria-label={
                isEmpty
                  ? `${m.label}: no recorded activity`
                  : `${m.label}: ${m.filteredReleases} releases, ${m.filteredCommits} commits across ${projectBreakdownText}`
              }
              className={`group flex min-h-[44px] flex-col justify-end rounded-lg border px-2 pb-2 pt-3 text-left transition-colors duration-150 ${
                isSelected
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : isEmpty
                  ? "border-dashed border-[var(--rule)] bg-transparent opacity-60 cursor-default"
                  : "border-[var(--rule)] bg-[var(--paper-subtle)]/50 hover:border-[var(--rule-strong)] hover:bg-[var(--paper-subtle)] cursor-pointer"
              }`}
            >
              <div className="mb-2.5 flex h-12 w-full items-end">
                {isEmpty ? (
                  <div className="h-[2px] w-full rounded-full bg-[var(--rule)]" />
                ) : (
                  <div
                    className="flex w-full flex-col-reverse overflow-hidden rounded-[4px]"
                    style={{ height: `${barHeightPct}%` }}
                  >
                    {m.filteredSlices.map((slice) => {
                      const sliceWeight = slice.commits + slice.releases * 4;
                      const pct = Math.max(
                        8,
                        Math.round((sliceWeight / m.weight) * 100)
                      );
                      return (
                        <span
                          key={slice.projectSlug}
                          title={`${slice.projectName}: ${slice.releases} rel, ${slice.commits} commits`}
                          style={{
                            height: `${pct}%`,
                            backgroundColor: slice.accent,
                          }}
                          className="w-full transition-opacity duration-150 group-hover:opacity-95"
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-1">
                <span
                  className={`font-mono text-[11px] font-medium tabular-nums ${
                    isSelected ? "text-[var(--accent-ink)]" : "text-[var(--ink)]"
                  }`}
                >
                  {m.label.split(" ")[0]}
                </span>
                <span className="font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
                  {isEmpty ? "—" : `${m.filteredReleases}`}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline non-color-only project legend for hovered or selected month */}
      <div className="mt-2.5 flex min-h-[20px] flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums">
        {inspected && inspected.filteredSlices.length > 0 ? (
          inspected.filteredSlices.map((slice) => (
            <span
              key={slice.projectSlug}
              className="inline-flex items-center gap-1.5"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: slice.accent }}
                aria-hidden="true"
              />
              <span className="text-[var(--ink)]">{slice.projectName}</span>
              <span className="text-[var(--ink-muted)]">
                {slice.releases} rel
                {slice.commits > 0 ? ` · ${slice.commits}c` : ""}
                {slice.estimatedHours > 0 ? ` · ~${slice.estimatedHours}h` : ""}
              </span>
            </span>
          ))
        ) : (
          <span className="text-[var(--ink-muted)]">
            Hover or focus any month bar to inspect per-project contributions.
          </span>
        )}
      </div>
    </section>
  );
}
