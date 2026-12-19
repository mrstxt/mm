/**
 * POST /api/learn — обучение агента через AI API (защищённый endpoint)
 *
 * Headers: Authorization: Bearer <API_AUTH_TOKEN>
 * Body: {
 *   "topic": "Как оформить инвалидность",
 *   "direction": "social",
 *   "details": "...",
 *   "language": "ru"
 * }
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { applyRateLimit, requireAuth } from "../src/middleware.ts";
import fs from "node:fs";
import path from "node:path";

const AI_API_URL = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
const AI_API_KEY = process.env.AI_API_KEY || "";
const AI_MODEL = process.env.AI_MODEL || "gpt-4o-mini";
const KNOWLEDGE_DIR = path.resolve(process.cwd(), "knowledge");

interface LearnRequest {
  topic: string;
  direction: "legal" | "social" | "medical" | "education" | "community";
  details?: string;
  language?: string;
}

interface GeneratedArticle {
  id: string;
  direction: string;
  title: string;
  title_uz: string;
  keywords: string[];
  summary: string;
  summary_uz: string;
  content: string;
}

async function generateArticle(req: LearnRequest): Promise<GeneratedArticle> {
  if (!AI_API_KEY) {
    throw new Error("AI_API_KEY не настроен.");
  }

  const prompt = `Ты — эксперт по социальным услугам и законодательству Узбекистана.
Сгенерируй статью для базы знаний AI-ассистента махалли.

Тема: ${req.topic}
Направление: ${req.direction}
${req.details ? `Дополнительная информация: ${req.details}` : ""}

Верни JSON:
{
  "id": "unique-english-id",
  "title": "Заголовок на русском",
  "title_uz": "Sarlavha o'zbekcha (lotin)",
  "keywords": ["ключ1", "keyword2", "калит3"],
  "summary": "Краткий ответ (3-5 предложений с конкретными шагами)",
  "summary_uz": "Qisqa javob o'zbekcha (3-5 gap)",
  "content": "Полный Markdown с ### подзаголовками, конкретными адресами, телефонами, суммами в UZS"
}

ВАЖНО: Включи конкретные данные:
- Адреса организаций в Ташкенте
- Телефоны горячих линий
- Суммы в узбекских сумах (UZS)
- Точные сроки рассмотрения`;

  const response = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: "Генерируй статьи для базы знаний. Отвечай только валидным JSON." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`AI API error (${response.status}): ${error}`);
  }

  const data = (await response.json()) as any;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI API вернул пустой ответ");
  return JSON.parse(content);
}

function saveArticle(article: GeneratedArticle): string {
  const dirPath = path.join(KNOWLEDGE_DIR, article.direction);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });

  const filePath = path.join(dirPath, `${article.id}.md`);
  const content = `---
id: ${article.id}
direction: ${article.direction}
title: "${article.title}"
title_uz: "${article.title_uz}"
keywords: [${article.keywords.map((k) => `"${k}"`).join(", ")}]
languages: [uz, ru]
summary_uz: "${article.summary_uz.replace(/"/g, '\\"')}"
updated_at: "${new Date().toISOString().split("T")[0]}"
---

## Краткий ответ

${article.summary}

${article.content}
`;

  fs.writeFileSync(filePath, content, "utf-8");
  return filePath;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  // Rate limiting: 5 запросов в минуту (для learn строже)
  if (!applyRateLimit(req, res, 5, 60_000)) return;

  // Авторизация
  if (!requireAuth(req, res)) return;

  const { topic, direction, details, language } = req.body ?? {};

  if (!topic) return res.status(400).json({ error: "Поле 'topic' обязательно" });

  const validDirections = ["legal", "social", "medical", "education", "community"];
  if (!direction || !validDirections.includes(direction)) {
    return res.status(400).json({
      error: `Поле 'direction' обязательно. Допустимые: ${validDirections.join(", ")}`,
    });
  }

  try {
    const article = await generateArticle({ topic, direction, details, language });
    const filePath = saveArticle(article);

    return res.json({
      ok: true,
      message: "Статья создана",
      article: { id: article.id, title: article.title, direction: article.direction },
      filePath: filePath.replace(process.cwd(), ""),
    });
  } catch (error: any) {
    return res.status(500).json({ ok: false, error: error.message });
  }
}
