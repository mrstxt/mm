/**
 * POST /api/ask — задать вопрос агенту YAQIN
 *
 * Body: { "question": "Как получить пособие?" }
 * Response: { ok, answer, language, articles, relatedArticles, ... }
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Yaqin } from "../src/index.ts";
import path from "node:path";

const knowledgeDir = path.resolve(process.cwd(), "knowledge");
const yaqin = new Yaqin({ knowledgeDir, enableLogging: true });
yaqin.load();

export default function handler(req: VercelRequest, res: VercelResponse) {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { question, topicId, language } = req.body ?? {};

  // Быстрый ответ по теме (из quick reply)
  if (topicId) {
    const result = yaqin.askByTopic(topicId, language ?? "ru");
    return res.json(result);
  }

  // Обычный вопрос
  if (!question || typeof question !== "string") {
    return res.status(400).json({
      error: "Поле 'question' обязательно (строка, макс. 400 символов)",
    });
  }

  const result = yaqin.ask(question);
  return res.json(result);
}
