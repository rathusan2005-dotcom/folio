import React from "react";

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function highlightText(
  text: string,
  query: string | undefined,
  keyPrefix: string
): React.ReactNode {
  const trimmed = query?.trim();
  if (!trimmed || trimmed.length < 2) return text;

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, "gi");
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={`${keyPrefix}-m-${idx}`} className="folio-mark">
        {part}
      </mark>
    ) : (
      <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>
    )
  );
}
