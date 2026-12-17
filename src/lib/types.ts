export type ReleaseTier = "major" | "minor" | "patch";

export interface ProjectSummary {
  slug: string;
  folderName: string;
  displayName: string;
  tagline: string;
  accent: string;
  icon: string;
  latestVersion: string;
  latestDate: string;
  firstDate: string;
  releaseCount: number;
  milestoneCount: number;
  commitCount: number;
  activeDays: number;
  sessionCount: number;
  estimatedHours: number;
  hasGit: boolean;
  changelogPath: string;
}

export interface CommitRecord {
  hash: string;
  timestamp: string; // ISO or HH:MM
  timeLabel: string; // e.g. "23:14"
  subject: string;
}

export interface JournalEntry {
  id: string;
  projectSlug: string;
  projectName: string;
  projectAccent: string;
  projectIcon: string;
  version: string;
  versionNumeric: [number, number, number];
  isBeta: boolean;
  tier: ReleaseTier;
  title: string;
  date: string; // YYYY-MM-DD
  bodyMarkdown: string;
  wordCount: number;
  searchText: string;
  commitsOnDate: number;
  commits: CommitRecord[];
  orderIndex: number;
}

export interface ActivityMonthProjectSlice {
  projectSlug: string;
  projectName: string;
  accent: string;
  commits: number;
  releases: number;
  estimatedHours: number;
}

export interface ActivityMonth {
  month: string; // YYYY-MM
  label: string; // e.g. "Aug 2026"
  totalCommits: number;
  totalReleases: number;
  totalEstimatedHours: number;
  activeDays: number;
  projects: ActivityMonthProjectSlice[];
}

export interface BuildersClock {
  hourlyCommits: number[]; // length 24, index = local hour 0..23
  peakHour: number;
  peakHourCommits: number;
  nightSharePct: number; // 21:00 - 04:59
  longestStreakDays: number;
  longestStreakRange: string;
  totalDiaryWords: number;
  averageEntryWords: number;
}

export interface VolumeTotals {
  projectCount: number;
  releaseCount: number;
  milestoneCount: number;
  majorCount: number;
  commitCount: number;
  activeDays: number;
  sessionCount: number;
  estimatedHours: number;
  earliestDate: string;
  latestDate: string;
}

export interface JournalManifest {
  generatedAt: string;
  sessionModel: {
    gapMinutes: number;
    leadInMinutes: number;
  };
  pinnedEntries: string[];
  totals: VolumeTotals;
  buildersClock: BuildersClock;
  projects: ProjectSummary[];
  activityByMonth: ActivityMonth[];
  entries: JournalEntry[];
}
