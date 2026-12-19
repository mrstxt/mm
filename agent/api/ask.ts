/**
 * POST /api/ask — задать вопрос агенту YAQIN
 *
 * Body: {
 *   "question": "Как получить пособие?",
 *   "topicId": "child-benefits",     // optional (quick reply)
 *   "language": "ru",                 // optional
 *   "sessionId": "abc123"             // optional (для контекста)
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
import path from "node:path";

const knowledgeDir = path.resolve(process.cwd(), "knowledge");
const yaqin = new Yaqin({ knowledgeDir, enableLogging: true });
yaqin.load();

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  // Rate limiting: 20 запросов в минуту
  if (!applyRateLimit(req, res, 20, 60_000)) return;

  const { question, topicId, language } = req.body ?? {};
  const sessionId = getOrCreateSessionId(req);

  // Quick reply по теме
  if (topicId) {
    const result = yaqin.askByTopic(topicId, language ?? "ru");
    addMessage(sessionId, "user", `[Тема: ${topicId}]`);
    addMessage(sessionId, "assistant", result.answer, topicId);

    return res.json({
      ...result,
      sessionId,
      history: getHistory(sessionId, 5),
    });
  }

  if (!question || typeof question !== "string") {
    return res.status(400).json({
      error: "Поле 'question' обязательно (строка, макс. 400 символов)",
    });
  }

  // Сохраняем вопрос в сессию
  addMessage(sessionId, "user", question);

  const result = yaqin.ask(question);

  // Сохраняем ответ в сессию
  const topic = result.articles[0]?.id;
  addMessage(sessionId, "assistant", result.answer, topic);

  return res.json({
    ...result,
    sessionId,
    history: getHistory(sessionId, 5),
  });
}
