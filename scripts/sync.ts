import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import type {
  ActivityMonth,
  BuildersClock,
  CommitRecord,
  JournalEntry,
  JournalManifest,
  ProjectSummary,
  ReleaseTier,
} from "../src/lib/types";

interface ProjectRegistryEntry {
  slug?: string;
  displayName?: string;
  tagline?: string;
  accent?: string;
  icon?: string;
  enabled?: boolean;
  manualHoursOffset?: number;
  repoPath?: string;
}

interface RegistryConfig {
  workspaceRoot: string;
  ignoreDirs: string[];
  sessionModel: {
    gapMinutes: number;
    leadInMinutes: number;
  };
  pinnedEntries?: string[];
  projects: Record<string, ProjectRegistryEntry>;
}

const FALLBACK_ACCENTS = [
  "#1C4ED8",
  "#0F766E",
  "#9F1D35",
  "#B47A1E",
  "#4F46E5",
  "#D95D24",
  "#0369A1",
  "#6D28D9",
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleCase(folder: string): string {
  return folder
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseBetaBuild(versionStr: string): number {
  const match = versionStr.match(/\b(?:beta|alpha|rc)\s*(\d+)\b/i);
  return match ? Number.parseInt(match[1], 10) : 0;
}

function compareSameProjectEntriesDesc(
  a: { versionNumeric: [number, number, number]; isBeta: boolean; version: string; orderIndex: number },
  b: { versionNumeric: [number, number, number]; isBeta: boolean; version: string; orderIndex: number }
): number {
  if (a.versionNumeric[0] !== b.versionNumeric[0]) {
    return b.versionNumeric[0] - a.versionNumeric[0];
  }
  if (a.versionNumeric[1] !== b.versionNumeric[1]) {
    return b.versionNumeric[1] - a.versionNumeric[1];
  }
  if (a.isBeta !== b.isBeta) {
    return a.isBeta ? 1 : -1; // Graduated stable vX.Y.0 beats vX.Y.0 BETA N / vX.Y.Z BETA
  }
  if (a.versionNumeric[2] !== b.versionNumeric[2]) {
    return b.versionNumeric[2] - a.versionNumeric[2];
  }
  const betaDiff = parseBetaBuild(b.version) - parseBetaBuild(a.version);
  if (betaDiff !== 0) return betaDiff;
  return a.orderIndex - b.orderIndex;
}

function parseSemver(versionStr: string): {
  numeric: [number, number, number];
  isBeta: boolean;
  tier: ReleaseTier;
} {
  const isBeta = /\b(beta|alpha|rc)\b/i.test(versionStr);
  const match = versionStr.match(/v?(\d+)\.(\d+)(?:\.(\d+))?/i);
  const major = match ? Number.parseInt(match[1], 10) : 0;
  const minor = match ? Number.parseInt(match[2], 10) : 0;
  const patch = match && match[3] ? Number.parseInt(match[3], 10) : 0;

  let tier: ReleaseTier = "patch";
  if (major >= 1 && minor === 0 && patch === 0 && !isBeta) {
    tier = "major";
  } else if (patch === 0) {
    tier = "minor";
  } else {
    tier = "patch";
  }

  return {
    numeric: [major, minor, patch],
    isBeta,
    tier,
  };
}

function cleanBodyMarkdown(rawLines: string[]): string {
  const filtered: string[] = [];
  for (const line of rawLines) {
    const trimmed = line.trim();
    if (
      trimmed === "</details>" ||
      trimmed.startsWith("<details") ||
      trimmed.startsWith("<summary") ||
      trimmed === "</summary>"
    ) {
      continue;
    }
    filtered.push(line);
  }

  // Trim leading/trailing blank lines and standalone horizontal rules
  while (
    filtered.length > 0 &&
    (filtered[0].trim() === "" || filtered[0].trim() === "---")
  ) {
    filtered.shift();
  }
  while (
    filtered.length > 0 &&
    (filtered[filtered.length - 1].trim() === "" ||
      filtered[filtered.length - 1].trim() === "---")
  ) {
    filtered.pop();
  }

  return filtered.join("\n").trim();
}

function stripMarkdownForSearch(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_>#~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(text: string): number {
  const cleaned = stripMarkdownForSearch(text);
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function parseChangelogFile(
  filePath: string,
  projectMeta: {
    slug: string;
    displayName: string;
    accent: string;
    icon: string;
  },
  commitsByDate: Map<string, CommitRecord[]>
): JournalEntry[] {
  const raw = fs.readFileSync(filePath, "utf-8");
  const lines = raw.split(/\r?\n/);

  interface RawSection {
    heading: string;
    bodyLines: string[];
    zoneIsBeta: boolean;
    fileOrder: number;
  }

  const sections: RawSection[] = [];
  let current: RawSection | null = null;
  let zoneIsBeta = false;
  let orderCounter = 0;

  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      if (current) {
        sections.push(current);
        current = null;
      }
      zoneIsBeta = /beta|iterative/i.test(line);
      continue;
    }

    if (/^###\s+/.test(line)) {
      if (current) {
        sections.push(current);
      }
      current = {
        heading: line.replace(/^###\s+/, "").trim(),
        bodyLines: [],
        zoneIsBeta,
        fileOrder: orderCounter++,
      };
      continue;
    }

    if (current) {
      current.bodyLines.push(line);
    }
  }

  if (current) {
    sections.push(current);
  }

  // Detect whether entries in this file are chronological (oldest-first) or reverse (newest-first)
  const parsedWithOrder: JournalEntry[] = [];

  for (const sec of sections) {
    const heading = sec.heading;
    const dateMatch = heading.match(/—\s*\*(\d{4}-\d{2}-\d{2})\*\s*$/);
    const fallbackDateMatch = heading.match(/(\d{4}-\d{2}-\d{2})/);
    const date = dateMatch
      ? dateMatch[1]
      : fallbackDateMatch
      ? fallbackDateMatch[1]
      : "2026-01-01";

    const withoutDate = heading
      .replace(/\s*—\s*\*\d{4}-\d{2}-\d{2}\*\s*$/, "")
      .trim();

    // Split into left (app + version) and right (title) on first em-dash
    const dashParts = withoutDate.split(/\s+—\s+/);
    const leftPart = dashParts[0] ?? withoutDate;
    const titlePart =
      dashParts.length > 1 ? dashParts.slice(1).join(" — ").trim() : withoutDate;

    const versionMatch = leftPart.match(
      /(v\d+\.\d+(?:\.\d+)?(?:\s+(?:BETA|ALPHA|RC)(?:\s*\d+)?)?)/i
    );
    const version = versionMatch
      ? versionMatch[1].replace(/\s+/g, " ").trim()
      : "v0.1.0";

    const semver = parseSemver(version);
    const isBeta = semver.isBeta || sec.zoneIsBeta;
    const bodyMarkdown = cleanBodyMarkdown(sec.bodyLines);
    const wordCount = countWords(bodyMarkdown);
    const searchText = stripMarkdownForSearch(
      `${projectMeta.displayName} ${version} ${titlePart} ${bodyMarkdown}`
    ).toLowerCase();

    const id = `${projectMeta.slug}-${date}-${slugify(version)}-${sec.fileOrder}`;

    const dayCommits = commitsByDate.get(date) ?? [];

    parsedWithOrder.push({
      id,
      projectSlug: projectMeta.slug,
      projectName: projectMeta.displayName,
      projectAccent: projectMeta.accent,
      projectIcon: projectMeta.icon,
      version,
      versionNumeric: semver.numeric,
      isBeta,
      tier: semver.tier,
      title: titlePart,
      date,
      bodyMarkdown,
      wordCount,
      searchText,
      commitsOnDate: dayCommits.length,
      commits: dayCommits,
      orderIndex: sec.fileOrder,
    });
  }

  // If file is written oldest-first (first entry date < last entry date), flip orderIndex so newer appears first
  if (parsedWithOrder.length > 1) {
    const firstDate = parsedWithOrder[0].date;
    const lastDate = parsedWithOrder[parsedWithOrder.length - 1].date;
    if (firstDate < lastDate) {
      const maxIdx = parsedWithOrder.length - 1;
      for (const entry of parsedWithOrder) {
        entry.orderIndex = maxIdx - entry.orderIndex;
      }
    }
  }

  return parsedWithOrder;
}

interface GitStats {
  hasGit: boolean;
  commitCount: number;
  activeDaysSet: Set<string>;
  commitsByDate: Map<string, CommitRecord[]>;
  hourlyCommits: number[];
  sessionCount: number;
  estimatedHours: number;
  hoursByMonth: Map<string, number>;
  commitsByMonth: Map<string, number>;
  daysByMonth: Map<string, Set<string>>;
  firstDate: string | null;
  lastDate: string | null;
}

function inspectGitRepo(
  repoDir: string,
  gapMinutes: number,
  leadInMinutes: number
): GitStats {
  const empty: GitStats = {
    hasGit: false,
    commitCount: 0,
    activeDaysSet: new Set(),
    commitsByDate: new Map(),
    hourlyCommits: new Array(24).fill(0),
    sessionCount: 0,
    estimatedHours: 0,
    hoursByMonth: new Map(),
    commitsByMonth: new Map(),
    daysByMonth: new Map(),
    firstDate: null,
    lastDate: null,
  };

  if (!fs.existsSync(path.join(repoDir, ".git"))) {
    return empty;
  }

  let output = "";
  try {
    output = execFileSync(
      "git",
      ["-C", repoDir, "log", "--reverse", "--format=%ct|%cs|%h|%aI|%s"],
      { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
  } catch {
    return { ...empty, hasGit: true };
  }

  if (!output) {
    return { ...empty, hasGit: true };
  }

  const rows = output
    .split(/\r?\n/)
    .map((line) => {
      const parts = line.split("|");
      const tsStr = parts[0] ?? "";
      const dateStr = parts[1] ?? "";
      const hash = parts[2] ?? "";
      const isoAuthor = parts[3] ?? "";
      const subject = parts.slice(4).join("|").trim();
      return {
        ts: Number.parseInt(tsStr, 10),
        date: dateStr,
        hash,
        isoAuthor,
        subject,
      };
    })
    .filter((r) => Number.isFinite(r.ts) && Boolean(r.date))
    .sort((a, b) => a.ts - b.ts);

  if (rows.length === 0) {
    return { ...empty, hasGit: true };
  }

  const activeDaysSet = new Set<string>();
  const commitsByDate = new Map<string, CommitRecord[]>();
  const commitsByMonth = new Map<string, number>();
  const daysByMonth = new Map<string, Set<string>>();
  const hourlyCommits = new Array<number>(24).fill(0);

  for (const row of rows) {
    activeDaysSet.add(row.date);

    // Extract local wall-clock hour & HH:MM directly from author ISO timestamp (e.g. 2026-08-10T23:14:02+08:00)
    const timeMatch = row.isoAuthor.match(/T(\d{2}):(\d{2})/);
    const hour = timeMatch ? Number.parseInt(timeMatch[1], 10) : 0;
    const timeLabel = timeMatch ? `${timeMatch[1]}:${timeMatch[2]}` : "00:00";
    if (hour >= 0 && hour < 24) {
      hourlyCommits[hour] += 1;
    }

    if (!commitsByDate.has(row.date)) commitsByDate.set(row.date, []);
    commitsByDate.get(row.date)!.push({
      hash: row.hash,
      timestamp: row.isoAuthor,
      timeLabel,
      subject: row.subject,
    });

    const month = row.date.slice(0, 7);
    commitsByMonth.set(month, (commitsByMonth.get(month) ?? 0) + 1);
    if (!daysByMonth.has(month)) daysByMonth.set(month, new Set());
    daysByMonth.get(month)!.add(row.date);
  }

  // Cluster commits into Coding Sessions
  const gapSec = gapMinutes * 60;
  const leadInHours = leadInMinutes / 60;
  const hoursByMonth = new Map<string, number>();

  let sessionStart = rows[0].ts;
  let sessionEnd = rows[0].ts;
  let sessionMonth = rows[0].date.slice(0, 7);
  let sessionCount = 1;
  let totalHours = 0;

  const commitSession = (start: number, end: number, month: string) => {
    const durationHours = (end - start) / 3600 + leadInHours;
    totalHours += durationHours;
    hoursByMonth.set(month, (hoursByMonth.get(month) ?? 0) + durationHours);
  };

  for (let i = 1; i < rows.length; i++) {
    const curr = rows[i];
    if (curr.ts - sessionEnd <= gapSec) {
      sessionEnd = curr.ts;
    } else {
      commitSession(sessionStart, sessionEnd, sessionMonth);
      sessionStart = curr.ts;
      sessionEnd = curr.ts;
      sessionMonth = curr.date.slice(0, 7);
      sessionCount++;
    }
  }
  commitSession(sessionStart, sessionEnd, sessionMonth);

  return {
    hasGit: true,
    commitCount: rows.length,
    activeDaysSet,
    commitsByDate,
    hourlyCommits,
    sessionCount,
    estimatedHours: Number(totalHours.toFixed(1)),
    hoursByMonth,
    commitsByMonth,
    daysByMonth,
    firstDate: rows[0].date,
    lastDate: rows[rows.length - 1].date,
  };
}

function computeLongestStreak(daysSet: Set<string>): {
  days: number;
  range: string;
} {
  const sorted = Array.from(daysSet).sort();
  if (sorted.length === 0) return { days: 0, range: "" };

  let bestLen = 1;
  let bestStart = sorted[0];
  let bestEnd = sorted[0];
  let curLen = 1;
  let curStart = sorted[0];

  const dayMs = 86400 * 1000;
  for (let i = 1; i < sorted.length; i++) {
    const prev = Date.parse(`${sorted[i - 1]}T00:00:00Z`);
    const curr = Date.parse(`${sorted[i]}T00:00:00Z`);
    if (Math.round((curr - prev) / dayMs) === 1) {
      curLen++;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
        bestEnd = sorted[i];
      }
    } else {
      curLen = 1;
      curStart = sorted[i];
    }
  }

  return {
    days: bestLen,
    range: bestStart === bestEnd ? bestStart : `${bestStart} → ${bestEnd}`,
  };
}

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(year, (month || 1) - 1, 1));
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function findChangelogInDir(dirPath: string): string | null {
  const candidates = [
    path.join(dirPath, ".agents", "CHANGELOG.md"),
    path.join(dirPath, "CHANGELOG.md"),
    path.join(dirPath, "docs", "CHANGELOG.md"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function main() {
  const folioRoot = path.resolve(process.cwd());
  const registryPath = path.join(folioRoot, "folio.projects.json");
  const config: RegistryConfig = JSON.parse(
    fs.readFileSync(registryPath, "utf-8")
  );

  const workspaceRoot = path.resolve(folioRoot, config.workspaceRoot);
  const ignoreSet = new Set(config.ignoreDirs);

  // Discover candidate project folders from workspaceRoot
  const discoveredFolders = fs
    .readdirSync(workspaceRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .filter((name) => !ignoreSet.has(name));

  // Merge any external repoPath entries declared in registry
  const folderSet = new Set(discoveredFolders);
  for (const key of Object.keys(config.projects)) {
    if (config.projects[key].enabled !== false) {
      folderSet.add(key);
    }
  }

  const projects: ProjectSummary[] = [];
  const allEntries: JournalEntry[] = [];
  const globalActiveDays = new Set<string>();
  const globalMonthDays = new Map<string, Set<string>>();
  const globalHourlyCommits = new Array<number>(24).fill(0);

  // Track month slices across all projects
  const monthMap = new Map<
    string,
    Map<
      string,
      {
        projectSlug: string;
        projectName: string;
        accent: string;
        commits: number;
        releases: number;
        estimatedHours: number;
      }
    >
  >();

  const ensureMonthSlice = (
    month: string,
    proj: { slug: string; displayName: string; accent: string }
  ) => {
    if (!monthMap.has(month)) monthMap.set(month, new Map());
    const projMap = monthMap.get(month)!;
    if (!projMap.has(proj.slug)) {
      projMap.set(proj.slug, {
        projectSlug: proj.slug,
        projectName: proj.displayName,
        accent: proj.accent,
        commits: 0,
        releases: 0,
        estimatedHours: 0,
      });
    }
    return projMap.get(proj.slug)!;
  };

  let accentCursor = 0;

  for (const folderName of Array.from(folderSet).sort()) {
    const reg = config.projects[folderName];
    if (reg && reg.enabled === false) continue;

    const projectDir = reg?.repoPath
      ? path.resolve(folioRoot, reg.repoPath)
      : path.join(workspaceRoot, folderName);

    if (!fs.existsSync(projectDir)) continue;

    const changelogPath = findChangelogInDir(projectDir);
    if (!changelogPath) continue;

    const slug = reg?.slug ?? slugify(folderName);
    const displayName = reg?.displayName ?? titleCase(folderName);
    const tagline =
      reg?.tagline ?? "Personal project tracked in the Folio Volume.";
    const accent =
      reg?.accent ?? FALLBACK_ACCENTS[accentCursor++ % FALLBACK_ACCENTS.length];
    const iconBase = (reg?.icon ?? `/icons/${slug}.png`).replace(/\.(png|svg|jpg|jpeg|webp)$/i, "");
    const iconExts = [".png", ".webp", ".jpeg", ".jpg", ".svg"];
    let icon = "/icons/folio.png";
    for (const ext of iconExts) {
      const candidate = `${iconBase}${ext}`;
      const onDisk = path.join(folioRoot, "public", candidate.replace(/^\//, ""));
      if (fs.existsSync(onDisk)) {
        icon = candidate;
        break;
      }
    }

    const gitStats = inspectGitRepo(
      projectDir,
      config.sessionModel.gapMinutes,
      config.sessionModel.leadInMinutes
    );

    for (let h = 0; h < 24; h++) {
      globalHourlyCommits[h] += gitStats.hourlyCommits[h];
    }

    const entries = parseChangelogFile(
      changelogPath,
      { slug, displayName, accent, icon },
      gitStats.commitsByDate
    );

    if (entries.length === 0) continue;

    // Sort this project's entries newest-first to read latest version & bounds
    const sortedProjectEntries = [...entries].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return compareSameProjectEntriesDesc(a, b);
    });

    const allDatesForProject = [
      ...entries.map((e) => e.date),
      ...(gitStats.firstDate ? [gitStats.firstDate] : []),
      ...(gitStats.lastDate ? [gitStats.lastDate] : []),
    ].sort();

    // Ensure non-git release days still count as active days
    const projectActiveDays = new Set(gitStats.activeDaysSet);
    for (const e of entries) {
      projectActiveDays.add(e.date);
      const month = e.date.slice(0, 7);
      const slice = ensureMonthSlice(month, { slug, displayName, accent });
      slice.releases += 1;
      if (!globalMonthDays.has(month)) globalMonthDays.set(month, new Set());
      globalMonthDays.get(month)!.add(e.date);
    }

    for (const day of projectActiveDays) {
      globalActiveDays.add(day);
    }

    for (const [month, commits] of gitStats.commitsByMonth.entries()) {
      const slice = ensureMonthSlice(month, { slug, displayName, accent });
      slice.commits += commits;
    }

    for (const [month, hours] of gitStats.hoursByMonth.entries()) {
      const slice = ensureMonthSlice(month, { slug, displayName, accent });
      slice.estimatedHours = Number((slice.estimatedHours + hours).toFixed(1));
    }

    for (const [month, days] of gitStats.daysByMonth.entries()) {
      if (!globalMonthDays.has(month)) globalMonthDays.set(month, new Set());
      for (const d of days) globalMonthDays.get(month)!.add(d);
    }

    const manualOffset = reg?.manualHoursOffset ?? 0;
    const estimatedHours = Number(
      (gitStats.estimatedHours + manualOffset).toFixed(1)
    );

    const milestoneCount = entries.filter(
      (e) => e.tier === "major" || e.tier === "minor"
    ).length;

    projects.push({
      slug,
      folderName,
      displayName,
      tagline,
      accent,
      icon,
      latestVersion: sortedProjectEntries[0].version,
      latestDate: allDatesForProject[allDatesForProject.length - 1],
      firstDate: allDatesForProject[0],
      releaseCount: entries.length,
      milestoneCount,
      commitCount: gitStats.commitCount,
      activeDays: projectActiveDays.size,
      sessionCount: gitStats.sessionCount,
      estimatedHours,
      hasGit: gitStats.hasGit,
      changelogPath: path.relative(workspaceRoot, changelogPath),
    });

    allEntries.push(...entries);
  }

  // Sort projects by latestDate descending, then releaseCount descending
  projects.sort((a, b) => {
    if (a.latestDate !== b.latestDate) {
      return b.latestDate.localeCompare(a.latestDate);
    }
    return b.releaseCount - a.releaseCount;
  });

  // Sort unified timeline newest-first
  allEntries.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    if (a.projectSlug === b.projectSlug) {
      return compareSameProjectEntriesDesc(a, b);
    }
    return a.projectName.localeCompare(b.projectName);
  });

  // Build continuous month range from earliest to latest month
  const sortedMonths = Array.from(monthMap.keys()).sort();
  const fullMonths: string[] = [];
  if (sortedMonths.length > 0) {
    const [startY, startM] = sortedMonths[0].split("-").map(Number);
    const [endY, endM] = sortedMonths[sortedMonths.length - 1]
      .split("-")
      .map(Number);
    let y = startY;
    let m = startM;
    while (y < endY || (y === endY && m <= endM)) {
      fullMonths.push(`${y}-${String(m).padStart(2, "0")}`);
      m++;
      if (m > 12) {
        m = 1;
        y++;
      }
    }
  }

  const activityByMonth: ActivityMonth[] = fullMonths.map((month) => {
    const slices = Array.from(monthMap.get(month)?.values() ?? []).sort(
      (a, b) =>
        b.commits + b.releases * 5 - (a.commits + a.releases * 5)
    );
    const totalCommits = slices.reduce((sum, s) => sum + s.commits, 0);
    const totalReleases = slices.reduce((sum, s) => sum + s.releases, 0);
    const totalEstimatedHours = Number(
      slices.reduce((sum, s) => sum + s.estimatedHours, 0).toFixed(1)
    );
    const activeDays = globalMonthDays.get(month)?.size ?? 0;

    return {
      month,
      label: formatMonthLabel(month),
      totalCommits,
      totalReleases,
      totalEstimatedHours,
      activeDays,
      projects: slices,
    };
  });

  const allDates = allEntries.map((e) => e.date).sort();
  const totals = {
    projectCount: projects.length,
    releaseCount: allEntries.length,
    milestoneCount: allEntries.filter(
      (e) => e.tier === "major" || e.tier === "minor"
    ).length,
    majorCount: allEntries.filter((e) => e.tier === "major").length,
    commitCount: projects.reduce((sum, p) => sum + p.commitCount, 0),
    activeDays: globalActiveDays.size,
    sessionCount: projects.reduce((sum, p) => sum + p.sessionCount, 0),
    estimatedHours: Number(
      projects.reduce((sum, p) => sum + p.estimatedHours, 0).toFixed(1)
    ),
    earliestDate: allDates[0] ?? "",
    latestDate: allDates[allDates.length - 1] ?? "",
  };

  // Compute Builder's Clock & Diary Word-Count telemetry
  let peakHour = 0;
  let peakHourCommits = 0;
  let nightCommits = 0;
  const totalClockCommits = globalHourlyCommits.reduce((s, n) => s + n, 0);
  for (let h = 0; h < 24; h++) {
    if (globalHourlyCommits[h] > peakHourCommits) {
      peakHourCommits = globalHourlyCommits[h];
      peakHour = h;
    }
    if (h >= 21 || h <= 4) {
      nightCommits += globalHourlyCommits[h];
    }
  }
  const streak = computeLongestStreak(globalActiveDays);
  const totalDiaryWords = allEntries.reduce((sum, e) => sum + e.wordCount, 0);
  const buildersClock: BuildersClock = {
    hourlyCommits: globalHourlyCommits,
    peakHour,
    peakHourCommits,
    nightSharePct:
      totalClockCommits > 0
        ? Math.round((nightCommits / totalClockCommits) * 100)
        : 0,
    longestStreakDays: streak.days,
    longestStreakRange: streak.range,
    totalDiaryWords,
    averageEntryWords:
      allEntries.length > 0 ? Math.round(totalDiaryWords / allEntries.length) : 0,
  };

  const manifest: JournalManifest = {
    generatedAt: new Date().toISOString(),
    sessionModel: config.sessionModel,
    pinnedEntries: Array.isArray(config.pinnedEntries) ? config.pinnedEntries : [],
    totals,
    buildersClock,
    projects,
    activityByMonth,
    entries: allEntries,
  };

  const outPath = path.join(folioRoot, "src", "data", "journal.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + "\n", "utf-8");

  console.log(
    `[folio sync] Indexed ${totals.projectCount} projects, ${totals.releaseCount} journal entries (${totals.milestoneCount} milestones), ${totals.commitCount} commits, ~${totals.estimatedHours}h est. -> src/data/journal.json`
  );
}

main();
