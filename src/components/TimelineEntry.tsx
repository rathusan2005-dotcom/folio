"use client";

import React from "react";
import {
  Award,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  GitCommitHorizontal,
  Link2,
  Pin,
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
  isKeyboardFocused: boolean;
  isCopied: boolean;
  isStarred: boolean;
  isPinned: boolean;
  isExpanded: boolean;
  commitsOpen: boolean;
  highlightQuery?: string;
  onToggleProject: (slug: string) => void;
  onToggleStar: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onToggleCommits: (id: string) => void;
  onCopyPermalink: (id: string) => void;
}

export function TimelineEntry({
  entry,
  isActive,
  isKeyboardFocused,
  isCopied,
  isStarred,
  isPinned,
  isExpanded,
  commitsOpen,
  highlightQuery,
  onToggleProject,
  onToggleStar,
  onToggleExpand,
  onToggleCommits,
  onCopyPermalink,
}: TimelineEntryProps) {
  const isLandmark = entry.tier === "major";

  return (
    <article
      id={entry.id}
      data-folio-entry-id={entry.id}
      className={`folio-entry-article scroll-mt-44 py-10 transition-shadow duration-150 sm:py-12 lg:grid lg:grid-cols-[minmax(230px,4fr)_minmax(0,8fr)] lg:gap-14 ${
        isLandmark ? "folio-landmark my-2" : ""
      } ${
        isKeyboardFocused
          ? "rounded-xl ring-1 ring-[var(--accent)]/60 bg-[var(--accent-soft)]/20 -mx-3 px-3 sm:-mx-4 sm:px-4"
          : ""
      }`}
    >
      {/* Left Column — Sticky Metadata Rail & Squircle Project Emblem */}
      <div className="mb-6 lg:mb-0 lg:sticky lg:top-[176px] lg:self-start">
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
          expanded={isExpanded}
          onToggleExpand={() => onToggleExpand(entry.id)}
        />

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
          <div className="flex flex-wrap items-center gap-2.5">
            <span>{entry.wordCount.toLocaleString()} words</span>
            {entry.commits && entry.commits.length > 0 && (
              <button
                type="button"
                onClick={() => onToggleCommits(entry.id)}
                aria-expanded={commitsOpen}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--paper-subtle)]/60 px-2.5 text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink)] cursor-pointer"
              >
                <GitCommitHorizontal className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>
                  {entry.commits.length}{" "}
                  {entry.commits.length === 1 ? "commit" : "commits"}
                </span>
                {commitsOpen ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {isPinned ? (
              <span
                title="Permanently pinned in folio.projects.json"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 text-[11px] font-medium text-[var(--accent-ink)]"
              >
                <Pin className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Pinned</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onToggleStar(entry.id)}
                aria-pressed={isStarred}
                aria-label={
                  isStarred
                    ? `Remove ${entry.title} from Starred milestones`
                    : `Star ${entry.title}`
                }
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[11px] transition-colors cursor-pointer ${
                  isStarred
                    ? "bg-[var(--accent-soft)] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-soft-hover)]"
                    : "text-[var(--ink-muted)] hover:bg-[var(--paper-subtle)] hover:text-[var(--ink)]"
                }`}
              >
                <Bookmark
                  className="h-3.5 w-3.5"
                  strokeWidth={1.9}
                  fill={isStarred ? "currentColor" : "none"}
                />
                <span>{isStarred ? "Starred" : "Star"}</span>
              </button>
            )}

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
          </div>
        </footer>

        {commitsOpen && entry.commits && entry.commits.length > 0 && (
          <div className="mt-3 rounded-lg border border-[var(--rule)] bg-[var(--paper-subtle)]/50 p-3.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.07em] text-[var(--ink-muted)]">
              <span>Raw Commit Log · {entry.date}</span>
              <span className="tabular-nums">{entry.commits.length} total</span>
            </div>
            <ul className="divide-y divide-[var(--rule)]/80 font-mono text-[11.5px]">
              {entry.commits.map((c) => (
                <li
                  key={`${entry.id}-${c.hash}`}
                  className="flex items-baseline gap-2.5 py-1.5 first:pt-0 last:pb-0"
                >
                  <span className="shrink-0 text-[var(--ink-muted)] tabular-nums">
                    {c.timeLabel}
                  </span>
                  <span className="shrink-0 rounded bg-[var(--code-bg)] px-1.5 py-0.5 text-[10.5px] text-[var(--accent-ink)]">
                    {c.hash}
                  </span>
                  <span className="min-w-0 flex-1 break-words font-sans text-[12.5px] text-[var(--ink-secondary)]">
                    {c.subject}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
