"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Flame,
  Moon,
  Sun,
} from "lucide-react";
import type { JournalManifest } from "@/lib/types";
import {
  buildAnnualReport,
  getAvailableYears,
  getEntryExcerpt,
} from "@/lib/annual";
import { APP_VERSION } from "@/lib/version";
import { BuildersClock } from "./BuildersClock";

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

interface AnnualReportViewProps {
  manifest: JournalManifest;
}

export function AnnualReportView({ manifest }: AnnualReportViewProps) {
  const availableYears = useMemo(
    () => getAvailableYears(manifest),
    [manifest]
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    availableYears[0] ?? "2026"
  );
  const [theme, setTheme] = useState<"light" | "dark">("light");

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
    } catch {
      // ignore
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

  const report = useMemo(
    () => buildAnnualReport(manifest, selectedYear),
    [manifest, selectedYear]
  );

  const maxMonthWeight = useMemo(
    () =>
      Math.max(
        1,
        ...report.months.map((m) => m.totalCommits + m.totalReleases * 4)
      ),
    [report.months]
  );

  const topProject = report.projectRanking[0];

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      {/* Slim Masthead */}
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--rule)] bg-[var(--paper)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1040px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
              <span>Volume</span>
            </Link>
            <span className="text-[var(--rule-strong)]">/</span>
            <div className="flex items-center gap-2">
              <img
                src="/icons/folio.png"
                alt="Folio emblem"
                width={22}
                height={22}
                className="folio-squircle h-[22px] w-[22px] object-cover"
              />
              <span className="font-serif text-[1rem] font-semibold tracking-[-0.015em] text-[var(--ink)]">
                Annual Report
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {availableYears.length > 1 && (
              <div
                role="group"
                aria-label="Select report year"
                className="flex items-center gap-1 rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/70 p-0.5"
              >
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    aria-pressed={selectedYear === yr}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11.5px] font-medium tabular-nums transition-colors cursor-pointer ${
                      selectedYear === yr
                        ? "bg-[var(--ink)] text-[var(--paper)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "light"
                  ? "Switch to Ink Folio dark mode"
                  : "Switch to Archival Paper light mode"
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

      <main className="mx-auto max-w-[1040px] px-4 pb-24 sm:px-6 lg:px-8">
        {/* Monograph Opening */}
        <section className="pt-12 pb-8 sm:pt-16 sm:pb-10">
          <div className="max-w-[70ch]">
            <h1 className="font-serif text-[2.4rem] font-semibold leading-[1.1] tracking-[-0.025em] text-[var(--ink)] [text-wrap:balance] sm:text-[3.25rem]">
              {report.year} Annual Coding Monograph.
            </h1>
            <p className="mt-4 text-[1.02rem] leading-[1.65] text-[var(--ink-secondary)] sm:text-[1.08rem]">
              A compiled scientific review of Rath&rsquo;s software output in{" "}
              <span className="font-mono text-[0.92em] text-[var(--ink)]">
                {report.year}
              </span>
              : {report.projectCount} tracked projects, {report.entryCount}{" "}
              journal entries ({report.majorCount} Major releases), and{" "}
              {report.totalWords.toLocaleString()} words of dev-diary prose
              {topProject ? (
                <>
                  {" "}
                  — anchored by{" "}
                  <strong className="font-semibold text-[var(--ink)]">
                    {topProject.displayName}
                  </strong>{" "}
                  ({topProject.latestVersion}).
                </>
              ) : (
                "."
              )}
            </p>
          </div>

          {/* 1. Executive Year Ledger */}
          <div className="mt-8 border-y border-[var(--rule)] py-5">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Journal Entries
                </dt>
                <dd className="mt-1 font-mono text-[1.45rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {report.entryCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Major Arrivals
                </dt>
                <dd className="mt-1 font-mono text-[1.45rem] font-semibold tracking-[-0.02em] text-[var(--accent-ink)] tabular-nums">
                  {report.majorCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Git Commits
                </dt>
                <dd className="mt-1 font-mono text-[1.45rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {report.commitCount}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Active Days
                </dt>
                <dd className="mt-1 font-mono text-[1.45rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {report.activeDays}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Est. Hours
                </dt>
                <dd className="mt-1 font-mono text-[1.45rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  ~{report.estimatedHours}h
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
                  Diary Words
                </dt>
                <dd className="mt-1 font-mono text-[1.45rem] font-semibold tracking-[-0.02em] text-[var(--ink)] tabular-nums">
                  {report.totalWords.toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 2. Project Energy Breakdown */}
        <section
          aria-label="Project Energy Breakdown"
          className="border-b border-[var(--rule)] py-9"
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Project Energy Breakdown
            </h2>
            <span className="font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums">
              Ranked by commit-session ~est. hours &amp; releases
            </span>
          </div>

          <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {report.projectRanking.map((proj, idx) => (
              <Link
                key={proj.slug}
                href={`/?project=${proj.slug}`}
                className="group flex flex-col gap-3 py-4 transition-colors hover:bg-[var(--paper-subtle)]/50 sm:flex-row sm:items-center sm:gap-5 sm:px-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <span className="w-5 shrink-0 font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <img
                    src={proj.icon}
                    alt=""
                    width={40}
                    height={40}
                    className="folio-squircle h-10 w-10 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="truncate font-serif text-[1.08rem] font-semibold text-[var(--ink)] group-hover:text-[var(--accent-ink)]">
                        {proj.displayName}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {proj.latestVersion}
                      </span>
                    </div>
                    <p className="truncate text-[12.5px] text-[var(--ink-secondary)]">
                      {proj.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 sm:w-64 sm:shrink-0">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--paper-subtle)]">
                    <div
                      style={{
                        width: `${Math.max(4, proj.sharePct)}%`,
                        backgroundColor: proj.accent,
                      }}
                      className="h-full rounded-full"
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                    <span>
                      {proj.releases} rel · {proj.commits}c
                    </span>
                    <span className="font-medium text-[var(--ink-secondary)]">
                      ~{proj.estimatedHours}h ({proj.sharePct}%)
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. Monthly Arc & Sprint Highlights */}
        <section
          aria-label="Monthly Arc"
          className="border-b border-[var(--rule)] py-9"
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              The {report.year} Monthly Arc
            </h2>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11.5px] text-[var(--ink-secondary)] tabular-nums">
              {report.peakMonth && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent-ink)]">
                  <Flame className="h-3.5 w-3.5" />
                  Peak: {report.peakMonth.label} ({report.peakMonth.totalReleases}{" "}
                  rel · {report.peakMonth.totalCommits}c)
                </span>
              )}
              {report.fallowMonths.length > 0 && (
                <span className="text-[var(--ink-muted)]">
                  Quiet: {report.fallowMonths.join(", ")}
                </span>
              )}
            </div>
          </div>

          <div
            className="grid gap-2.5 sm:gap-3"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, report.months.length)}, minmax(0, 1fr))`,
            }}
          >
            {report.months.map((m) => {
              const weight = m.totalCommits + m.totalReleases * 4;
              const isEmpty = weight === 0;
              const pct = isEmpty
                ? 0
                : Math.max(
                    16,
                    Math.round(
                      (Math.sqrt(weight) / Math.sqrt(maxMonthWeight)) * 100
                    )
                  );
              return (
                <Link
                  key={m.month}
                  href={`/?month=${m.month}`}
                  className={`group flex flex-col justify-end rounded-lg border p-3 transition-colors ${
                    isEmpty
                      ? "pointer-events-none border-dashed border-[var(--rule)] opacity-55"
                      : "border-[var(--rule)] bg-[var(--paper-subtle)]/40 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/40"
                  }`}
                >
                  <div className="mb-3 flex h-20 w-full items-end">
                    {isEmpty ? (
                      <div className="h-[2px] w-full bg-[var(--rule)]" />
                    ) : (
                      <div
                        className="flex w-full flex-col-reverse overflow-hidden rounded-[4px]"
                        style={{ height: `${pct}%` }}
                      >
                        {m.projects.map((s) => {
                          const sw = s.commits + s.releases * 4;
                          const sp = Math.max(8, Math.round((sw / weight) * 100));
                          return (
                            <span
                              key={s.projectSlug}
                              style={{
                                height: `${sp}%`,
                                backgroundColor: s.accent,
                              }}
                              className="w-full"
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div className="font-mono text-[11.5px] font-medium text-[var(--ink)] tabular-nums">
                    {m.label.split(" ")[0]}
                  </div>
                  <div className="font-mono text-[10.5px] text-[var(--ink-muted)] tabular-nums">
                    {isEmpty ? "Quiet" : `${m.totalReleases} rel · ~${m.totalEstimatedHours}h`}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Circadian Builder's Clock */}
        <div className="border-b border-[var(--rule)] py-4">
          <BuildersClock clock={report.buildersClock} />
        </div>

        {/* 5. Hall of Landmarks (All Major vX.0.0 Releases Chronologically) */}
        <section aria-label="Hall of Landmarks" className="pt-10">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-[1.5rem] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Hall of Landmarks
            </h2>
            <span className="font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums">
              {report.landmarks.length} Major releases · chronological order
            </span>
          </div>

          <div className="divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
            {report.landmarks.map((entry) => {
              const excerpt = getEntryExcerpt(entry);
              return (
                <article
                  key={entry.id}
                  className="py-6 sm:grid sm:grid-cols-[minmax(180px,3fr)_minmax(0,9fr)] sm:gap-8"
                >
                  <div className="mb-3 flex items-center gap-3 sm:mb-0 sm:block">
                    <img
                      src={entry.projectIcon}
                      alt=""
                      width={42}
                      height={42}
                      className="folio-squircle h-[42px] w-[42px] object-cover sm:mb-2.5"
                    />
                    <div>
                      <div className="font-mono text-[11.5px] text-[var(--ink-secondary)] tabular-nums">
                        {formatLongDate(entry.date)}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: entry.projectAccent }}
                        />
                        <span>
                          {entry.projectName} · {entry.version}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-major-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--badge-major-ink)]">
                        <Award className="h-3 w-3" strokeWidth={2} />
                        Major
                      </span>
                      <h3 className="font-serif text-[1.25rem] font-semibold leading-[1.25] tracking-[-0.015em] text-[var(--ink)]">
                        {entry.title}
                      </h3>
                    </div>

                    {excerpt && (
                      <p className="mt-2.5 max-w-[65ch] text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                        {excerpt}
                      </p>
                    )}

                    <Link
                      href={`/#${entry.id}`}
                      className="mt-3 inline-flex min-h-[36px] items-center gap-1 font-mono text-[11.5px] font-medium text-[var(--accent-ink)] hover:underline"
                    >
                      <span>Read full entry in Volume</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--rule)] py-8">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3 px-4 font-mono text-[11.5px] text-[var(--ink-muted)] tabular-nums sm:px-6 lg:px-8">
          <span>Folio {APP_VERSION} · {report.year} Annual Monograph</span>
          <Link href="/" className="text-[var(--accent-ink)] hover:underline">
            Return to full Volume →
          </Link>
        </div>
      </footer>
    </div>
  );
}
