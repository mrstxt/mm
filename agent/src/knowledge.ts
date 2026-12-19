/**
 * YAQIN Knowledge Base — загрузка, поиск (включая нечёткий), хранение статей.
 */

import fs from "node:fs";
import path from "node:path";
import { fuzzyContains } from "./utils.ts";

export interface Article {
  id: string;
  direction: string;
  title: string;
  title_uz?: string;
  keywords: string[];
  languages: string[];
  summary: string;
  summary_uz?: string;
  summary_uzc?: string;
  details: string;
  raw: string;
  updatedAt?: string; // ISO date
  related?: string[]; // IDs связанных статей
}

// ─── Парсинг ────────────────────────────────────────────────

function parseFrontmatter(content: string): {
  meta: Record<string, string | string[]>;
  body: string;
} {
  const meta: Record<string, string | string[]> = {};
  let body = content;

  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta, body: content };

  body = match[2];
  for (const line of match[1].split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;

    const key = line.slice(0, colonIdx).trim();
    let value: string | string[] = line.slice(colonIdx + 1).trim();

    if (typeof value === "string" && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1);
    }
    if (typeof value === "string" && value.startsWith("[") && value.endsWith("]")) {
      value = value.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, ""));
    }

    meta[key] = value;
  }

  return { meta, body };
}

function extractSummary(body: string): string {
  const startMatch = body.match(/##\s*Краткий ответ\s*\n/);
  if (!startMatch) return "";

  const startIdx = startMatch.index! + startMatch[0].length;
  const rest = body.slice(startIdx);

  const nextH2 = rest.search(/\n## [^#]/);
  if (nextH2 === -1) return rest.trim();
  return rest.slice(0, nextH2).trim();
}

function extractDetails(body: string): string {
  const startMatch = body.match(/##\s*Краткий ответ\s*\n/);
  if (!startMatch) return "";

  const startIdx = startMatch.index! + startMatch[0].length;
  const rest = body.slice(startIdx);

  const nextH2 = rest.search(/\n## [^#]/);
  if (nextH2 === -1) return "";
  return rest.slice(nextH2).trim();
}

// ─── Загрузка ───────────────────────────────────────────────

export function loadArticle(filePath: string): Article {
  const content = fs.readFileSync(filePath, "utf-8");
  const { meta, body } = parseFrontmatter(content);

  return {
    id: (meta.id as string) || path.basename(filePath, ".md"),
    direction: (meta.direction as string) || "unknown",
    title: (meta.title as string) || "",
    title_uz: (meta.title_uz as string) || undefined,
    keywords: (meta.keywords as string[]) || [],
    languages: (meta.languages as string[]) || ["ru"],
    summary: extractSummary(body),
    summary_uz: (meta.summary_uz as string) || undefined,
    summary_uzc: (meta.summary_uzc as string) || undefined,
    details: extractDetails(body),
    raw: body,
    updatedAt: (meta.updated_at as string) || undefined,
    related: (meta.related as string[]) || undefined,
  };
}

export function loadKnowledgeBase(knowledgeDir: string): Article[] {
  const articles: Article[] = [];

  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name.endsWith(".md")) {
        articles.push(loadArticle(fullPath));
      }
    }
  }

  walk(knowledgeDir);
  return articles;
}

// ─── Поиск (точный + нечёткий) ──────────────────────────────

const STOPWORDS = new Set([
  "как", "что", "где", "когда", "куда", "кому", "какой", "какая",
  "для", "при", "через", "после", "перед", "между", "это", "все",
  "его", "она", "они", "мой", "мне", "нас", "ваш", "узнать",
  "получить", "найти", "сделать", "можно", "нужно", "надо",
  "qayer", "qanday", "qachon", "nima", "uchun", "kerak",
  "bilan", "qayerga", "qaerda",
]);

/**
 * Поиск по базе знаний: точное + нечёткое совпадение.
 */
export function searchArticles(
  articles: Article[],
  query: string,
  limit = 3,
): Array<{ article: Article; score: number; fuzzy: boolean }> {
  const normalized = query.toLowerCase().trim();
  const queryWords = normalized
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  const scored = articles.map((article) => {
    let score = 0;
    let isFuzzy = false;

    // 1. Точные совпадения в заголовке (высокий вес)
    for (const word of queryWords) {
      if (article.title.toLowerCase().includes(word)) {
        score += 4;
      }
      if (article.title_uz?.toLowerCase().includes(word)) {
        score += 4;
      }
    }

    // 2. Точные совпадения в keywords (средний вес)
    for (const kw of article.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        score += 3;
      }
    }

    // 3. Нечёткий поиск по keywords (для опечаток)
    if (score === 0) {
      for (const word of queryWords) {
        for (const kw of article.keywords) {
          if (fuzzyContains(word, kw, 0.7)) {
            score += 2;
            isFuzzy = true;
          }
        }
      }
    }

    // 4. Точные совпадения в тексте (низкий вес)
    for (const word of queryWords) {
      const bodyLower = article.raw.toLowerCase();
      const occurrences = (bodyLower.match(new RegExp(word, "g")) || []).length;
      score += Math.min(occurrences, 3) * 0.3;
    }

    // 5. Нечёткий поиск по тексту (только если ничего не нашли)
    if (score < 2) {
      for (const word of queryWords) {
        if (fuzzyContains(article.raw, word, 0.75)) {
          score += 1;
          isFuzzy = true;
        }
      }
    }

    return { article, score, fuzzy: isFuzzy };
  });

  return scored
    .filter((s) => s.score >= 2.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Возвращает статью по ID */
export function findArticleById(
  articles: Article[],
  id: string,
): Article | undefined {
  return articles.find((a) => a.id === id);
}

/** Возвращает статьи по направлению */
export function findArticlesByDirection(
  articles: Article[],
  direction: string,
): Article[] {
  return articles.filter((a) => a.direction === direction);
}

/**
 * Возвращает связанные статьи для данной статьи.
 * Использует поле related или ищет статьи того же направления.
 */
export function findRelatedArticles(
  articles: Article[],
  article: Article,
  limit = 2,
): Article[] {
  // Если есть явные related — используем их
  if (article.related && article.related.length > 0) {
    return article.related
      .map((id) => findArticleById(articles, id))
      .filter((a): a is Article => a !== undefined)
      .slice(0, limit);
  }

  // Иначе — статьи того же направления (кроме текущей)
  return articles
    .filter((a) => a.direction === article.direction && a.id !== article.id)
    .slice(0, limit);
}
