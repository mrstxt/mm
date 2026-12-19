/**
 * POST /api/chat — свободный диалог с AI (LLM)
 *
 * Если вопрос по базе знаний → использует базу.
 * Иначе → отвечает через LLM как обычный чат-бот.
 *
 * Body: {
 *   "message": "Привет, как дела?",
 *   "sessionId": "abc123",
 *   "language": "ru",
 *   "mode": "auto" | "ai" | "knowledge"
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
import { chatWithLLM, buildSystemPrompt } from "../src/llm.ts";
import path from "node:path";

const knowledgeDir = path.resolve(process.cwd(), "knowledge");
const yaqin = new Yaqin({ knowledgeDir, enableLogging: false });
yaqin.load();

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  if (!applyRateLimit(req, res, 15, 60_000)) return;

  const { message, language, mode = "auto" } = req.body ?? {};
  const sessionId = getOrCreateSessionId(req);
  const startTime = Date.now();

  if (!message || typeof message !== "string") {
    return res.status(400).json({
      error: "Поле 'message' обязательно (строка, макс. 2000 символов)",
    });
  }

  const text = message.trim().slice(0, 2000);
  const lang = language || "ru";
  addMessage(sessionId, "user", text);

  // Mode: auto — сначала база знаний, если не нашла → LLM
  // Mode: ai — сразу LLM
  // Mode: knowledge — только база знаний
  let answer = "";
  let source = "unknown";
  let topics: any[] = [];
  let articles: any[] = [];

  if (mode === "knowledge" || mode === "auto") {
    const kbResult = yaqin.ask(text);
    topics = kbResult.topics;
    articles = kbResult.articles;

    if (kbResult.ok) {
      answer = kbResult.answer;
      source = "knowledge";
    } else if (mode === "auto") {
      // База не нашла → LLM
      const history = getHistory(sessionId, 6);
      const llmResponse = await chatWithLLM(text, lang, history);
      answer = llmResponse.answer;
      source = "llm";
    } else {
      answer = kbResult.answer;
      source = "knowledge";
    }
  } else if (mode === "ai") {
    const history = getHistory(sessionId, 6);
    const llmResponse = await chatWithLLM(text, lang, history);
    answer = llmResponse.answer;
    source = "llm";
  }

  addMessage(sessionId, "assistant", answer);

  logQuery({
    question: text,
    language: lang,
    direction: topics[0]?.direction,
    topicId: topics[0]?.topicId,
    ok: true,
    responseTime: Date.now() - startTime,
    fuzzy: false,
  });

  return res.json({
    ok: true,
    answer,
    source,
    language: lang,
    sessionId,
    history: getHistory(sessionId, 10),
    topics,
  });
}
