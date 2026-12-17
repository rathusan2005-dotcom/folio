"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { highlightText } from "@/lib/highlight";

type Block =
  | { type: "heading"; text: string }
  | { type: "blockquote"; paragraphs: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "paragraph"; text: string };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed || trimmed === "---") {
      i++;
      continue;
    }

    if (/^#{3,5}\s+/.test(trimmed)) {
      blocks.push({
        type: "heading",
        text: trimmed.replace(/^#{3,5}\s+/, "").trim(),
      });
      i++;
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const paragraphs: string[] = [];
      let current: string[] = [];
      for (const ql of quoteLines) {
        if (ql.trim() === "") {
          if (current.length > 0) {
            paragraphs.push(current.join(" ").trim());
            current = [];
          }
        } else {
          current.push(ql.trim());
        }
      }
      if (current.length > 0) {
        paragraphs.push(current.join(" ").trim());
      }
      if (paragraphs.length > 0) {
        blocks.push({ type: "blockquote", paragraphs });
      }
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const lineTrim = lines[i].trim();
        if (/^[-*•]\s+/.test(lineTrim)) {
          items.push(lineTrim.replace(/^[-*•]\s+/, "").trim());
          i++;
        } else if (
          lineTrim !== "" &&
          items.length > 0 &&
          /^\s{2,}/.test(lines[i]) &&
          !/^[-*•]\s+/.test(lineTrim)
        ) {
          items[items.length - 1] += " " + lineTrim;
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, "").trim());
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const lt = lines[i].trim();
      if (
        !lt ||
        lt === "---" ||
        lt.startsWith(">") ||
        /^#{3,5}\s+/.test(lt) ||
        /^[-*•]\s+/.test(lt) ||
        /^\d+\.\s+/.test(lt)
      ) {
        break;
      }
      paraLines.push(lt);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }

  return blocks;
}

function renderInline(
  text: string,
  keyPrefix: string,
  highlightQuery?: string
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index);
      nodes.push(
        <React.Fragment key={`${keyPrefix}-p-${idx++}`}>
          {highlightText(plain, highlightQuery, `${keyPrefix}-hp-${idx}`)}
        </React.Fragment>
      );
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code key={key}>
          {highlightText(token.slice(1, -1), highlightQuery, `${key}-c`)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key}>
          {renderInline(token.slice(2, -2), key, highlightQuery)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key}>
          {renderInline(token.slice(1, -1), key, highlightQuery)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const safeHref = /^https?:\/\//i.test(href) ? href : undefined;
        if (safeHref) {
          nodes.push(
            <a
              key={key}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--rule-strong)] hover:decoration-[var(--accent)] text-[var(--accent-ink)]"
            >
              {highlightText(label, highlightQuery, `${key}-a`)}
            </a>
          );
        } else {
          nodes.push(
            <span key={key}>
              {highlightText(label, highlightQuery, `${key}-s`)}
            </span>
          );
        }
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex);
    nodes.push(
      <React.Fragment key={`${keyPrefix}-tail`}>
        {highlightText(tail, highlightQuery, `${keyPrefix}-ht`)}
      </React.Fragment>
    );
  }

  return nodes;
}

interface MarkdownProseProps {
  markdown: string;
  wordCount: number;
  highlightQuery?: string;
  forceExpanded?: boolean;
  isLandmark?: boolean;
  expanded?: boolean;
  onToggleExpand?: () => void;
}

const FOLD_WORD_THRESHOLD = 190;

export function MarkdownProse({
  markdown,
  wordCount,
  highlightQuery,
  forceExpanded = false,
  isLandmark = false,
  expanded: controlledExpanded,
  onToggleExpand,
}: MarkdownProseProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  const expanded = controlledExpanded ?? internalExpanded;
  const handleToggle = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setInternalExpanded((prev) => !prev);
    }
  };
  const blocks = useMemo(() => parseBlocks(markdown), [markdown]);

  const queryActive = Boolean(highlightQuery && highlightQuery.trim().length >= 2);
  const shouldFold =
    !forceExpanded &&
    !queryActive &&
    wordCount > FOLD_WORD_THRESHOLD &&
    blocks.length > 2;
  const isFolded = shouldFold && !expanded;

  const visibleBlocks = useMemo(() => {
    if (!isFolded) return blocks;
    const preview: Block[] = [];
    let wordsShown = 0;
    for (const block of blocks) {
      if (block.type === "blockquote" && block.paragraphs.length > 3) {
        preview.push({
          type: "blockquote",
          paragraphs: block.paragraphs.slice(0, 3),
        });
        break;
      }
      if (block.type === "ul" && block.items.length > 4) {
        preview.push({
          type: "ul",
          items: block.items.slice(0, 4),
        });
        break;
      }
      preview.push(block);
      const blockText =
        block.type === "blockquote"
          ? block.paragraphs.join(" ")
          : block.type === "ul" || block.type === "ol"
          ? block.items.join(" ")
          : block.text;
      wordsShown += blockText.split(/\s+/).length;
      if (wordsShown >= 135 || preview.length >= 2) break;
    }
    return preview;
  }, [blocks, isFolded]);

  return (
    <div className="folio-prose">
      <div className={isFolded ? "relative" : undefined}>
        {visibleBlocks.map((block, idx) => {
          const key = `b-${idx}`;
          if (block.type === "heading") {
            return (
              <h4 key={key}>
                {renderInline(block.text, key, highlightQuery)}
              </h4>
            );
          }
          if (block.type === "blockquote") {
            return (
              <blockquote key={key}>
                {block.paragraphs.map((p, pIdx) => (
                  <p key={`${key}-p-${pIdx}`}>
                    {renderInline(p, `${key}-p-${pIdx}`, highlightQuery)}
                  </p>
                ))}
              </blockquote>
            );
          }
          if (block.type === "ul") {
            return (
              <ul key={key}>
                {block.items.map((item, iIdx) => (
                  <li key={`${key}-li-${iIdx}`}>
                    {renderInline(item, `${key}-li-${iIdx}`, highlightQuery)}
                  </li>
                ))}
              </ul>
            );
          }
          if (block.type === "ol") {
            return (
              <ol key={key}>
                {block.items.map((item, iIdx) => (
                  <li key={`${key}-oli-${iIdx}`}>
                    {renderInline(item, `${key}-oli-${iIdx}`, highlightQuery)}
                  </li>
                ))}
              </ol>
            );
          }
          return (
            <p key={key}>{renderInline(block.text, key, highlightQuery)}</p>
          );
        })}

        {isFolded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
            style={{
              background: isLandmark
                ? "linear-gradient(to bottom, transparent, var(--paper-landmark))"
                : "linear-gradient(to bottom, transparent, var(--paper))",
            }}
          />
        )}
      </div>

      {shouldFold && (
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={expanded}
          className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 py-2 text-[13px] font-medium text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-soft-hover)] cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Collapse entry</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
              <span className="tabular-nums">
                Read full entry ({wordCount.toLocaleString()} words)
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
