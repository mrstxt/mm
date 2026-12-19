/**
 * POST /api/feedback — сохранить обратную связь от пользователя
 *
 * Body: {
 *   "sessionId": "abc123",
 *   "messageId": 12345,
 *   "rating": "up" | "down",
 *   "comment": "optional comment"
 * }
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyRateLimit } from "../src/middleware.ts";
import { addFeedback, getFeedbackStats } from "../src/analytics.ts";

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  if (!applyRateLimit(req, res, 30, 60_000)) return;

  const { sessionId, messageId, rating, comment } = req.body ?? {};

  if (!rating || !["up", "down"].includes(rating)) {
    return res.status(400).json({
      error: "Поле 'rating' обязательно. Допустимые: 'up', 'down'",
    });
  }

  const entry = addFeedback({
    sessionId: sessionId || "anonymous",
    messageId: messageId || 0,
    rating,
    comment: comment || undefined,
  });

  return res.json({
    ok: true,
    message: rating === "up" ? "Спасибо за отзыв! 👍" : "Спасибо! Мы улучшим ответ. 👎",
    entry,
  });
}
