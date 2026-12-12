"use client";

import React, { useMemo, useState } from "react";
import type { BuildersClock as BuildersClockData } from "@/lib/types";

interface BuildersClockProps {
  clock: BuildersClockData;
}

function formatHour12(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return "12:00 AM";
  if (h === 12) return "12:00 PM";
  return h < 12 ? `${h}:00 AM` : `${h - 12}:00 PM`;
}

function formatHourRange(hour: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hour)}:00–${pad(hour)}:59`;
}

export function BuildersClock({ clock }: BuildersClockProps) {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const maxHourCommits = useMemo(
    () => Math.max(1, ...clock.hourlyCommits),
    [clock.hourlyCommits]
  );

  const activeHour = hoveredHour ?? clock.peakHour;
  const activeCount = clock.hourlyCommits[activeHour] ?? 0;

  return (
    <section aria-label="Builder's Clock and Prose Telemetry" className="py-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <h2 className="font-serif text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--ink)]">
            Builder&rsquo;s Clock
          </h2>
          <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
            24-hour Git commit rhythm &amp; archive prose
          </span>
        </div>

        <div className="min-h-[20px] font-mono text-[11.5px] text-[var(--ink-secondary)] tabular-nums">
          <strong className="font-semibold text-[var(--ink)]">
            {formatHourRange(activeHour)}
          </strong>
          {" · "}
          <span>
            {activeCount} {activeCount === 1 ? "commit" : "commits"}
          </span>
          {activeHour === clock.peakHour && hoveredHour === null && (
            <span className="ml-1.5 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--accent-ink)]">
              Peak hour
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        {/* 24-hour vertical pulse spectrum */}
        <div>
          <div
            className="grid h-16 items-end gap-[3px] border-b border-[var(--rule)] pb-1.5 sm:gap-1"
            style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
            role="img"
            aria-label={`Hourly commit distribution peaking at ${formatHour12(clock.peakHour)} with ${clock.peakHourCommits} commits; ${clock.nightSharePct}% committed between 9 PM and 5 AM.`}
          >
            {clock.hourlyCommits.map((count, hour) => {
              const isPeak = count > 0 && count === clock.peakHourCommits;
              const isNight = hour >= 21 || hour <= 4;
              const isHovered = hoveredHour === hour;
              const heightPct =
                count === 0
                  ? 4
                  : Math.max(14, Math.round((count / maxHourCommits) * 100));

              return (
                <button
                  key={hour}
                  type="button"
                  onMouseEnter={() => setHoveredHour(hour)}
                  onMouseLeave={() => setHoveredHour(null)}
                  onFocus={() => setHoveredHour(hour)}
                  onBlur={() => setHoveredHour(null)}
                  aria-label={`${formatHour12(hour)}: ${count} commits`}
                  className="group flex h-full items-end justify-center cursor-pointer focus-visible:outline-offset-1"
                >
                  <span
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-[3px] transition-all duration-150 ${
                      count === 0
                        ? "bg-[var(--rule)]"
                        : isPeak || isHovered
                        ? "bg-[var(--accent)]"
                        : isNight
                        ? "bg-[var(--ink)]/75 group-hover:bg-[var(--accent)]"
                        : "bg-[var(--ink-muted)]/50 group-hover:bg-[var(--accent)]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[var(--ink-muted)] tabular-nums">
            <span>00h</span>
            <span>06h</span>
            <span>12h</span>
            <span>18h</span>
            <span>23h</span>
          </div>
        </div>

        {/* Hairline 4-metric tabular readout */}
        <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-t border-[var(--rule)] pt-3 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Peak Hour
            </dt>
            <dd className="mt-0.5 font-mono text-[1rem] font-semibold text-[var(--ink)] tabular-nums">
              {formatHour12(clock.peakHour)}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Night Owl (21–05h)
            </dt>
            <dd className="mt-0.5 font-mono text-[1rem] font-semibold text-[var(--accent-ink)] tabular-nums">
              {clock.nightSharePct}%
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Longest Streak
            </dt>
            <dd
              className="mt-0.5 font-mono text-[1rem] font-semibold text-[var(--ink)] tabular-nums"
              title={clock.longestStreakRange}
            >
              {clock.longestStreakDays} days
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Diary Words
            </dt>
            <dd
              className="mt-0.5 font-mono text-[1rem] font-semibold text-[var(--ink)] tabular-nums"
              title={`~${clock.averageEntryWords} words per entry`}
            >
              {clock.totalDiaryWords.toLocaleString()}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
