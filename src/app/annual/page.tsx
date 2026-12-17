import type { Metadata } from "next";
import React from "react";
import rawManifest from "@/data/journal.json";
import type { JournalManifest } from "@/lib/types";
import { AnnualReportView } from "@/components/AnnualReportView";

const manifest = rawManifest as unknown as JournalManifest;

export const metadata: Metadata = {
  title: "Annual Report — Folio",
  description:
    "Compiled annual scientific monograph of Rath's software releases, coding eras, and landmark milestones.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AnnualReportPage() {
  return <AnnualReportView manifest={manifest} />;
}
