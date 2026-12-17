import type {
  ActivityMonth,
  BuildersClock,
  JournalEntry,
  JournalManifest,
} from "./types";

export interface AnnualProjectRank {
  slug: string;
  displayName: string;
  accent: string;
  icon: string;
  latestVersion: string;
  tagline: string;
  releases: number;
  milestones: number;
  majors: number;
  commits: number;
  estimatedHours: number;
  words: number;
  sharePct: number;
}

export interface AnnualReportData {
  year: string;
  availableYears: string[];
  entryCount: number;
  milestoneCount: number;
  majorCount: number;
  projectCount: number;
  commitCount: number;
  activeDays: number;
  estimatedHours: number;
  totalWords: number;
  peakMonth: ActivityMonth | null;
  fallowMonths: string[];
  months: ActivityMonth[];
  projectRanking: AnnualProjectRank[];
  landmarks: JournalEntry[];
  buildersClock: BuildersClock;
}

function extractLeadExcerpt(md: string): string {
  const lines = md
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && l !== "---");
  if (lines.length === 0) return "";
  const first = lines[0]
    .replace(/^>\s*/, "")
    .replace(/^[-*•]\s*/, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
  return first.length > 220 ? `${first.slice(0, 217).trim()}…` : first;
}

export function getEntryExcerpt(entry: JournalEntry): string {
  return extractLeadExcerpt(entry.bodyMarkdown);
}

export function getAvailableYears(manifest: JournalManifest): string[] {
  const years = new Set<string>();
  for (const e of manifest.entries) {
    const y = e.date.slice(0, 4);
    if (/^\d{4}$/.test(y)) years.add(y);
  }
  return Array.from(years).sort((a, b) => b.localeCompare(a));
}

export function buildAnnualReport(
  manifest: JournalManifest,
  year: string
): AnnualReportData {
  const availableYears = getAvailableYears(manifest);
  const yearEntries = manifest.entries.filter((e) => e.date.startsWith(year));
  const yearMonths = manifest.activityByMonth.filter((m) =>
    m.month.startsWith(year)
  );

  // Aggregate per-project stats for this year
  const projMap = new Map<
    string,
    {
      releases: number;
      milestones: number;
      majors: number;
      commits: number;
      estimatedHours: number;
      words: number;
    }
  >();

  for (const e of yearEntries) {
    const cur = projMap.get(e.projectSlug) ?? {
      releases: 0,
      milestones: 0,
      majors: 0,
      commits: 0,
      estimatedHours: 0,
      words: 0,
    };
    cur.releases += 1;
    if (e.tier === "major" || e.tier === "minor") cur.milestones += 1;
    if (e.tier === "major") cur.majors += 1;
    cur.words += e.wordCount;
    projMap.set(e.projectSlug, cur);
  }

  for (const m of yearMonths) {
    for (const slice of m.projects) {
      const cur = projMap.get(slice.projectSlug) ?? {
        releases: 0,
        milestones: 0,
        majors: 0,
        commits: 0,
        estimatedHours: 0,
        words: 0,
      };
      cur.commits += slice.commits;
      cur.estimatedHours = Number(
        (cur.estimatedHours + slice.estimatedHours).toFixed(1)
      );
      projMap.set(slice.projectSlug, cur);
    }
  }

  const totalCommits = yearMonths.reduce((s, m) => s + m.totalCommits, 0);
  const totalEstimatedHours = Number(
    yearMonths.reduce((s, m) => s + m.totalEstimatedHours, 0).toFixed(1)
  );
  const totalWords = yearEntries.reduce((s, e) => s + e.wordCount, 0);
  const activeDays = yearMonths.reduce((s, m) => s + m.activeDays, 0);

  const projectRanking: AnnualProjectRank[] = manifest.projects
    .filter((p) => projMap.has(p.slug))
    .map((p) => {
      const stats = projMap.get(p.slug)!;
      const weightBase = totalEstimatedHours > 0 ? totalEstimatedHours : yearEntries.length;
      const weightVal = totalEstimatedHours > 0 ? stats.estimatedHours : stats.releases;
      const sharePct =
        weightBase > 0 ? Math.round((weightVal / weightBase) * 100) : 0;

      return {
        slug: p.slug,
        displayName: p.displayName,
        accent: p.accent,
        icon: p.icon,
        latestVersion: p.latestVersion,
        tagline: p.tagline,
        releases: stats.releases,
        milestones: stats.milestones,
        majors: stats.majors,
        commits: stats.commits,
        estimatedHours: stats.estimatedHours,
        words: stats.words,
        sharePct,
      };
    })
    .sort((a, b) => {
      if (b.estimatedHours !== a.estimatedHours) {
        return b.estimatedHours - a.estimatedHours;
      }
      return b.releases - a.releases;
    });

  const peakMonth =
    yearMonths.length > 0
      ? [...yearMonths].sort(
          (a, b) =>
            b.totalCommits + b.totalReleases * 4 -
            (a.totalCommits + a.totalReleases * 4)
        )[0]
      : null;

  const fallowMonths = yearMonths
    .filter((m) => m.totalCommits === 0 && m.totalReleases === 0)
    .map((m) => m.label);

  // Chronological (oldest -> newest) list of Major vX.0.0 landmarks for the year
  const landmarks = [...yearEntries]
    .filter((e) => e.tier === "major")
    .reverse();

  return {
    year,
    availableYears,
    entryCount: yearEntries.length,
    milestoneCount: yearEntries.filter(
      (e) => e.tier === "major" || e.tier === "minor"
    ).length,
    majorCount: landmarks.length,
    projectCount: projectRanking.length,
    commitCount: totalCommits,
    activeDays,
    estimatedHours: totalEstimatedHours,
    totalWords,
    peakMonth,
    fallowMonths,
    months: yearMonths,
    projectRanking,
    landmarks,
    buildersClock: manifest.buildersClock,
  };
}
