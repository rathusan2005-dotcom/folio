"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";
import type { VolumeTotals } from "@/lib/types";

interface VolumeHeaderProps {
  totals: VolumeTotals;
  sessionModel: {
    gapMinutes: number;
    leadInMinutes: number;
  };
}

export function VolumeHeader({ totals, sessionModel }: VolumeHeaderProps) {
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  return (
    <section className="pt-10 pb-6 sm:pt-14 sm:pb-8">
      <div className="max-w-[74ch]">
        <h1 className="font-serif text-[2.25rem] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--ink)] [text-wrap:balance] sm:text-[3rem]">
          The Complete Coding Volume.
        </h1>
        <p className="mt-3 text-[1rem] leading-[1.6] text-[var(--ink-secondary)] sm:text-[1.0625rem]">
          Every milestone, verbatim dev-diary entry, and coding sprint across
          Rath&rsquo;s personal software archive —{" "}
          <span className="font-mono text-[0.9em] text-[var(--ink)] tabular-nums">
            {totals.earliestDate}
          </span>{" "}
          to{" "}
          <span className="font-mono text-[0.9em] text-[var(--ink)] tabular-nums">
            {totals.latestDate}
          </span>
          , newest first.
        </p>
      </div>

      <div className="mt-7 border-y border-[var(--rule)] py-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Projects
            </dt>
            <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {totals.projectCount}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Journal Entries
            </dt>
            <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {totals.releaseCount}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Milestones
            </dt>
            <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {totals.milestoneCount}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Active Days
            </dt>
            <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {totals.activeDays}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              Git Commits
            </dt>
            <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
              {totals.commitCount}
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
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)] cursor-pointer"
              >
                <Info className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </dt>
            <dd className="mt-1 font-mono text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--accent-ink)] tabular-nums">
              ~{totals.estimatedHours}h
            </dd>
          </div>
        </dl>

        {methodologyOpen && (
          <p className="mt-3.5 border-t border-[var(--rule)] pt-3 text-[12.5px] leading-[1.55] text-[var(--ink-secondary)]">
            <strong className="font-medium text-[var(--ink)]">
              Estimation Methodology:
            </strong>{" "}
            Estimated Hours are inferred by clustering consecutive Git commits
            within{" "}
            <span className="font-mono text-[0.92em]">
              {sessionModel.gapMinutes}m
            </span>{" "}
            into a single Coding Session, plus a{" "}
            <span className="font-mono text-[0.92em]">
              {sessionModel.leadInMinutes}m
            </span>{" "}
            lead-in buffer per session ({totals.sessionCount} sessions
            detected). Projects without Git history (e.g., Demo Tapes) are
            counted by changelog days only unless given a manual offset in{" "}
            <code className="rounded bg-[var(--code-bg)] px-1 py-0.5 font-mono text-[11.5px]">
              folio.projects.json
            </code>
            .
          </p>
        )}
      </div>
    </section>
  );
}
