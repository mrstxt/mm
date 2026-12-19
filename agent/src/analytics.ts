/**
 * YAQIN Analytics — сбор, хранение и анализ статистики.
 */

// ─── Типы ───────────────────────────────────────────────────

export interface QueryLog {
  timestamp: number;
  question: string;
  language: string;
  direction?: string;
  topicId?: string;
  ok: boolean;
  error?: string;
  responseTime: number;
  fuzzy: boolean;
}

export interface FeedbackEntry {
  timestamp: number;
  sessionId: string;
  messageId: number;
  rating: "up" | "down";
  comment?: string;
}

// ─── In-memory storage ──────────────────────────────────────

const queryLogs: QueryLog[] = [];
const feedbackEntries: FeedbackEntry[] = [];

// Максимум 10000 записей
const MAX_LOGS = 10_000;

function trimLogs() {
  if (queryLogs.length > MAX_LOGS) {
    queryLogs.splice(0, queryLogs.length - MAX_LOGS);
  }
  if (feedbackEntries.length > MAX_LOGS) {
    feedbackEntries.splice(0, feedbackEntries.length - MAX_LOGS);
  }
}

// ─── Query logging ──────────────────────────────────────────

export function logQuery(entry: Omit<QueryLog, "timestamp">): QueryLog {
  const log: QueryLog = { ...entry, timestamp: Date.now() };
  queryLogs.push(log);
  trimLogs();
  return log;
}

// ─── Feedback ───────────────────────────────────────────────

export function addFeedback(
  entry: Omit<FeedbackEntry, "timestamp">,
): FeedbackEntry {
  const fb: FeedbackEntry = { ...entry, timestamp: Date.now() };
  feedbackEntries.push(fb);
  trimLogs();
  return fb;
}

// ─── Analytics getters ───────────────────────────────────────

function filterByPeriod<T extends { timestamp: number }>(
  entries: T[],
  period: string,
): T[] {
  const now = Date.now();
  const ms: Record<string, number> = {
    hour: 3_600_000,
    day: 86_400_000,
    week: 604_800_000,
    month: 2_592_000_000,
  };
  const window = ms[period] || ms.day;
  return entries.filter((e) => now - e.timestamp < window);
}

export function getQueryAnalytics(period = "day") {
  const filtered = filterByPeriod(queryLogs, period);

  return {
    total: filtered.length,
    successful: filtered.filter((q) => q.ok).length,
    failed: filtered.filter((q) => !q.ok).length,
    successRate: filtered.length > 0
      ? Math.round((filtered.filter((q) => q.ok).length / filtered.length) * 100)
      : 0,
    avgResponseTime: filtered.length > 0
      ? Math.round(
          filtered.reduce((sum, q) => sum + q.responseTime, 0) /
            filtered.length,
        )
      : 0,
    byLanguage: countBy(filtered, "language"),
    byDirection: countBy(filtered, "direction"),
    byError: countBy(
      filtered.filter((q) => !q.ok),
      "error",
    ),
    fuzzyUsed: filtered.filter((q) => q.fuzzy).length,
  };
}

export function getFeedbackStats(period = "day") {
  const filtered = filterByPeriod(feedbackEntries, period);
  const ups = filtered.filter((f) => f.rating === "up").length;
  const downs = filtered.filter((f) => f.rating === "down").length;

  return {
    total: filtered.length,
    up: ups,
    down: downs,
    nps: ups + downs > 0
      ? Math.round(((ups - downs) / (ups + downs)) * 100)
      : 0,
    satisfactionRate: ups + downs > 0
      ? Math.round((ups / (ups + downs)) * 100)
      : 0,
    recentComments: filtered
      .filter((f) => f.comment)
      .slice(-5)
      .map((f) => ({ rating: f.rating, comment: f.comment })),
  };
}

export function getPopularQuestions(limit = 10) {
  const counts = new Map<string, number>();
  for (const log of queryLogs) {
    const key = log.question.toLowerCase().trim().slice(0, 100);
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }));
}

export function getUnresolvedQuestions(limit = 10) {
  const counts = new Map<string, number>();
  for (const log of queryLogs) {
    if (!log.ok && log.error === "no_match") {
      const key = log.question.toLowerCase().trim().slice(0, 100);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }));
}

export function getDirectionStats() {
  const counts = new Map<string, { total: number; success: number }>();

  for (const log of queryLogs) {
    const dir = log.direction || "unknown";
    const existing = counts.get(dir) || { total: 0, success: 0 };
    existing.total++;
    if (log.ok) existing.success++;
    counts.set(dir, existing);
  }

  return [...counts.entries()].map(([direction, stats]) => ({
    direction,
    ...stats,
    successRate: stats.total > 0
      ? Math.round((stats.success / stats.total) * 100)
      : 0,
  }));
}

// ─── Helpers ────────────────────────────────────────────────

function countBy<T>(arr: T[], key: keyof T): Record<string, number> {
  const result: Record<string, number> = {};
  for (const item of arr) {
    const val = String(item[key] || "unknown");
    result[val] = (result[val] || 0) + 1;
  }
  return result;
}
