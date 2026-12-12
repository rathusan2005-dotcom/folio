import React from "react";
import rawManifest from "@/data/journal.json";
import type { JournalManifest } from "@/lib/types";
import { FolioShell } from "@/components/FolioShell";

const manifest = rawManifest as unknown as JournalManifest;

export default function HomePage() {
  return <FolioShell manifest={manifest} />;
}
