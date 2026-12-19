/**
 * POST /api/learn — обучение агента через AI API
 *
 * Принимает новую тему или данные, генерирует статью через AI и добавляет в базу знаний.
 *
 * Body: {
 *   "topic": "Как оформить инвалидность",
 *   "direction": "social",
 *   "details": "Дополнительная информация...",
 *   "language": "ru"
 * }
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";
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

/**
 * Генерирует статью через AI API.
 */
async function generateArticle(req: LearnRequest): Promise<GeneratedArticle> {
  if (!AI_API_KEY) {
    throw new Error("AI_API_KEY не настроен. Добавьте переменную окружения.");
  }

  const prompt = `Ты — эксперт по социальным услугам и законодательству Узбекистана.
Сгенерируй статью для базы знаний AI-ассистента махалли.

Тема: ${req.topic}
Направление: ${req.direction}
${req.details ? `Дополнительная информация: ${req.details}` : ""}

Верни JSON со следующими полями:
{
  "id": "уникальный-id-на-английском",
  "title": "Заголовок на русском",
  "title_uz": "Sarlavha o'zbekcha (lotin)",
  "keywords": ["ключевое1", "keyword2", "калит3"],
  "summary": "Краткий ответ на русском (3-5 предложений, конкретные шаги и информация)",
  "summary_uz": "Qisqa javob o'zbekcha lotin yozuvida (3-5 gap)",
  "content": "Полный текст статьи в Markdown с заголовками ### (шаги, виды, контакты)"
}

Требования:
- Конкретная информация: шаги, документы, сроки, адреса
- Дружелюбный тон, понятный обычному жителю
- На узбекском — латиница
- keywords: на русском И узбекском (оба алфавита)`;

  const response = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: "Ты генерируешь статьи для базы знаний. Отвечай только валидным JSON." },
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

  const data = await response.json() as any;
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("AI API вернул пустой ответ");
  }

  return JSON.parse(content);
}

/**
 * Сохраняет статью в базу знаний.
 */
function saveArticle(article: GeneratedArticle): string {
  const dirPath = path.join(KNOWLEDGE_DIR, article.direction);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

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

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
) {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { topic, direction, details, language } = req.body ?? {};

  if (!topic) {
    return res.status(400).json({ error: "Поле 'topic' обязательно" });
  }

  const validDirections = ["legal", "social", "medical", "education", "community"];
  if (!direction || !validDirections.includes(direction)) {
    return res.status(400).json({
      error: `Поле 'direction' обязательно. Допустимые: ${validDirections.join(", ")}`,
    });
  }

  try {
    // Генерируем статью через AI
    const article = await generateArticle({
      topic,
      direction,
      details,
      language,
    });

    // Сохраняем в базу знаний
    const filePath = saveArticle(article);

    return res.json({
      ok: true,
      message: "Статья успешно создана и добавлена в базу знаний",
      article: {
        id: article.id,
        title: article.title,
        direction: article.direction,
        keywords: article.keywords,
      },
      filePath: filePath.replace(process.cwd(), ""),
    });
  } catch (error: any) {
    return res.status(500).json({
      ok: false,
      error: error.message || "Ошибка генерации статьи",
    });
  }
}
