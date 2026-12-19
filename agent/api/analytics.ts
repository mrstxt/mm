/**
 * GET /api/analytics — аналитика использования агента
 *
 * Query params:
 *   ?period=day|week|month (default: day)
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyRateLimit } from "../src/middleware.ts";
import {
  getQueryAnalytics,
  getFeedbackStats,
  getPopularQuestions,
  getUnresolvedQuestions,
  getDirectionStats,
} from "../src/analytics.ts";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed. Use GET." });
  }

  if (!applyRateLimit(req, res, 30, 60_000)) return;

  const period = (req.query.period as string) || "day";

  return res.json({
    period,
    queries: getQueryAnalytics(period),
    feedback: getFeedbackStats(period),
    popularQuestions: getPopularQuestions(10),
    unresolvedQuestions: getUnresolvedQuestions(10),
    directions: getDirectionStats(),
    timestamp: new Date().toISOString(),
  });
}
