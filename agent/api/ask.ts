/**
 * POST /api/ask — задать вопрос агенту YAQIN
 *
 * Body: {
 *   "question": "Как получить пособие?",
 *   "topicId": "child-benefits",
 *   "language": "ru",
 *   "sessionId": "abc123"
 * }
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Yaqin } from "../src/index.ts";
import {
  applyRateLimit,
  getOrCreateSessionId,
  addMessage,
  getHistory,
} from "../src/middleware.ts";
import { logQuery } from "../src/analytics.ts";
import path from "node:path";

const knowledgeDir = path.resolve(process.cwd(), "knowledge");
const yaqin = new Yaqin({ knowledgeDir, enableLogging: false });
yaqin.load();

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  if (!applyRateLimit(req, res, 20, 60_000)) return;

  const { question, topicId, language } = req.body ?? {};
  const sessionId = getOrCreateSessionId(req);
  const startTime = Date.now();

  // Quick reply
  if (topicId) {
    const result = yaqin.askByTopic(topicId, language ?? "ru");
    addMessage(sessionId, "user", `[Тема: ${topicId}]`);
    addMessage(sessionId, "assistant", result.answer, topicId);

    logQuery({
      question: `[topic:${topicId}]`,
      language: language || "ru",
      direction: result.articles[0]?.direction,
      topicId,
      ok: result.ok,
      error: result.error,
      responseTime: Date.now() - startTime,
      fuzzy: false,
    });

    return res.json({ ...result, sessionId, history: getHistory(sessionId, 5) });
  }

  if (!question || typeof question !== "string") {
    return res.status(400).json({
      error: "Поле 'question' обязательно (строка, макс. 400 символов)",
    });
  }

  addMessage(sessionId, "user", question);
  const result = yaqin.ask(question);
  const topic = result.articles[0]?.id;
  addMessage(sessionId, "assistant", result.answer, topic);

  logQuery({
    question,
    language: result.language,
    direction: result.topics[0]?.direction,
    topicId: result.topics[0]?.topicId,
    ok: result.ok,
    error: result.error,
    responseTime: Date.now() - startTime,
    fuzzy: result.meta?.fuzzyUsed ?? false,
  });

  return res.json({ ...result, sessionId, history: getHistory(sessionId, 5) });
}
