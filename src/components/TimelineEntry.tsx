"use client";

import React from "react";
import {
  Award,
  Check,
  FlaskConical,
  GitCommitHorizontal,
  Link2,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { JournalEntry } from "@/lib/types";
import { highlightText } from "@/lib/highlight";
import { MarkdownProse } from "./MarkdownProse";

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

interface TimelineEntryProps {
  entry: JournalEntry;
  isActive: boolean;
  isCopied: boolean;
  highlightQuery?: string;
  onToggleProject: (slug: string) => void;
  onCopyPermalink: (id: string) => void;
}

export function TimelineEntry({
  entry,
  isActive,
  isCopied,
  highlightQuery,
  onToggleProject,
  onCopyPermalink,
}: TimelineEntryProps) {
  const isLandmark = entry.tier === "major";

  return (
    <article
      id={entry.id}
      data-folio-entry-id={entry.id}
      className={`folio-entry-article scroll-mt-44 py-10 sm:py-12 lg:grid lg:grid-cols-[minmax(230px,4fr)_minmax(0,8fr)] lg:gap-14 ${
        isLandmark ? "folio-landmark my-2" : ""
      }`}
    >
      {/* Left Column — Sticky Metadata Rail & Morphing Squircle Project Emblem */}
      <div className="mb-6 lg:mb-0 lg:sticky lg:top-[168px] lg:self-start">
        <div className="flex items-start gap-3.5 lg:block">
          <img
            src={entry.projectIcon}
            alt={`${entry.projectName} icon`}
            width={44}
            height={44}
            className="folio-squircle mt-0.5 h-11 w-11 object-cover lg:hidden"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <time
                dateTime={entry.date}
                className="font-mono text-[12px] text-[var(--ink-secondary)] tabular-nums"
              >
                {formatLongDate(entry.date)}
              </time>
              <TierBadge entry={entry} />
            </div>

            <h2
              className={`mt-2.5 font-serif font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] [text-wrap:balance] ${
                isLandmark
                  ? "text-[1.6rem] sm:text-[1.825rem]"
                  : "text-[1.425rem] sm:text-[1.575rem]"
              }`}
            >
              {highlightText(entry.title, highlightQuery, `${entry.id}-title`)}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-[var(--ink-muted)] tabular-nums">
              <button
                type="button"
                onClick={() => onToggleProject(entry.projectSlug)}
                className="inline-flex min-h-[28px] items-center gap-1.5 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                title={`Filter timeline by ${entry.projectName}`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.projectAccent }}
                  aria-hidden="true"
                />
                <span>{entry.projectName}</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>
                {highlightText(
                  entry.version,
                  highlightQuery,
                  `${entry.id}-ver`
                )}
              </span>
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

        <div className="mt-6 hidden lg:block">
          <img
            src={entry.projectIcon}
            alt={`${entry.projectName} emblem`}
            width={80}
            height={80}
            className={`folio-squircle h-20 w-20 object-cover transition-transform duration-300 ease-out ${
              isActive ? "scale-100 opacity-100" : "scale-[0.95] opacity-90"
            }`}
          />
        </div>
      </div>

      {/* Right Column — Verbatim Macha Dev-Diary Prose */}
      <div className="min-w-0">
        <MarkdownProse
          markdown={entry.bodyMarkdown}
          wordCount={entry.wordCount}
          highlightQuery={highlightQuery}
          isLandmark={isLandmark}
        />

        <footer className="mt-6 flex items-center justify-between gap-3 pt-2 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
          <span>{entry.wordCount.toLocaleString()} words</span>
          <button
            type="button"
            onClick={() => onCopyPermalink(entry.id)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[11px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)] cursor-pointer"
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span className="text-[var(--accent-ink)]">Link copied</span>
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
}
