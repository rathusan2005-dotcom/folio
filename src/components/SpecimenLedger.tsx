"use client";

import React from "react";
import { Check } from "lucide-react";
import type { ProjectSummary } from "@/lib/types";

interface SpecimenLedgerProps {
  projects: ProjectSummary[];
  selectedProjects: Set<string>;
  totalHours: number;
  onToggleProject: (slug: string) => void;
}

function formatDateSpan(first: string, last: string): string {
  const fmt = (iso: string) => {
    const [y, m] = iso.split("-").map(Number);
    const d = new Date(Date.UTC(y, (m || 1) - 1, 1));
    return d.toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });
  };
  if (!first) return "—";
  const a = fmt(first);
  const b = fmt(last);
  return a === b ? a : `${a} – ${b}`;
}

export function SpecimenLedger({
  projects,
  selectedProjects,
  totalHours,
  onToggleProject,
}: SpecimenLedgerProps) {
  return (
    <section aria-label="Project Specimen Index" className="py-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <h2 className="font-serif text-[1.125rem] font-semibold tracking-[-0.015em] text-[var(--ink)]">
            Project Specimens
          </h2>
          <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
            {projects.length} tracked · click to filter Volume
          </span>
        </div>

        {/* Proportional hours allocation bar across tracked projects */}
        {totalHours > 0 && (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="font-mono text-[10.5px] text-[var(--ink-muted)] tabular-nums">
              ~{totalHours}h share
            </span>
            <div className="flex h-2 w-40 overflow-hidden rounded-full bg-[var(--paper-subtle)]">
              {projects
                .filter((p) => p.estimatedHours > 0)
                .map((p) => {
                  const widthPct = (p.estimatedHours / totalHours) * 100;
                  const dimmed =
                    selectedProjects.size > 0 && !selectedProjects.has(p.slug);
                  return (
                    <span
                      key={p.slug}
                      title={`${p.displayName}: ~${p.estimatedHours}h est.`}
                      style={{
                        width: `${widthPct}%`,
                        backgroundColor: p.accent,
                        opacity: dimmed ? 0.22 : 1,
                      }}
                      className="h-full transition-opacity duration-150"
                    />
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Hairline-divided ledger grid — zero drop-shadow card stacks */}
      <div className="grid grid-cols-1 border-t border-l border-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
        {projects.map((project) => {
          const isSelected = selectedProjects.has(project.slug);
          const isDimmed = selectedProjects.size > 0 && !isSelected;

          return (
            <button
              key={project.slug}
              type="button"
              onClick={() => onToggleProject(project.slug)}
              aria-pressed={isSelected}
              className={`group relative flex min-h-[44px] flex-col justify-between border-r border-b border-[var(--rule)] p-3.5 text-left transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? "bg-[var(--accent-soft)]/70"
                  : "bg-transparent hover:bg-[var(--paper-subtle)]/65"
              } ${isDimmed ? "opacity-55 hover:opacity-90" : ""}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={project.icon}
                      alt=""
                      width={34}
                      height={34}
                      className="folio-squircle h-[34px] w-[34px] object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                          {project.displayName}
                        </span>
                      </div>
                      <span className="block truncate font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {project.latestVersion}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isSelected
                        ? "border-transparent text-white"
                        : "border-[var(--rule-strong)] text-transparent group-hover:border-[var(--ink-muted)]"
                    }`}
                    style={
                      isSelected ? { backgroundColor: project.accent } : undefined
                    }
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                </div>

                <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-[1.45] text-[var(--ink-secondary)]">
                  {project.tagline}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[var(--rule)]/70 pt-2 font-mono text-[10.5px] text-[var(--ink-muted)] tabular-nums">
                <span>
                  {project.releaseCount}{" "}
                  {project.releaseCount === 1 ? "rel" : "rels"}
                  {project.hasGit
                    ? ` · ${project.commitCount}c · ~${project.estimatedHours}h`
                    : " · diary"}
                </span>
                <span>{formatDateSpan(project.firstDate, project.latestDate)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
