/**
 * GET /api/history?sessionId=xxx — история диалога
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getHistory, applyRateLimit, getOrCreateSessionId } from "../src/middleware.ts";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed. Use GET." });
  }

  if (!applyRateLimit(req, res, 30, 60_000)) return;

  const sessionId = (req.query.sessionId as string) || getOrCreateSessionId(req);
  const limit = Math.min(Number(req.query.limit) || 20, 50);

  return res.json({
    sessionId,
    messages: getHistory(sessionId, limit),
  });
}
