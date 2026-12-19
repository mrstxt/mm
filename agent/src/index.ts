/**
 * YAQIN — главный модуль.
 * Классификатор + база знаний + генератор ответов + логирование + сезонность.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyBest, classifyQuestion } from "./classifier.js";
import type { ClassificationResult } from "./classifier.js";
import {
  loadKnowledgeBase,
  searchArticles,
  findArticleById,
  findRelatedArticles,
} from "./knowledge.js";
import type { Article } from "./knowledge.js";
import {
  formatResponse,
  formatMultiResponse,
  formatClarification,
  formatQuickReplies,
  formatSeasonalReplies,
  getNoAnswerMessage,
  getSensitiveDataMessage,
} from "./responder.js";
import type { QuickReply, ClarificationOption } from "./responder.js";
import { detectLanguage, getSeasonalTopics } from "./utils.js";
import type { Language } from "./utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = path.resolve(__dirname, "..", "knowledge");

// ─── Типы ───────────────────────────────────────────────────

export interface AskResult {
  ok: boolean;
  answer: string;
  topics: ClassificationResult[];
  articles: Article[];
  relatedArticles: Article[];
  language: Language;
  quickReplies: QuickReply[];
  isClarification: boolean;
  clarificationOptions: ClarificationOption[];
  error?: string;
  /** Для логирования */
  meta?: {
    queryLength: number;
    classificationTime: number;
    searchTime: number;
    fuzzyUsed: boolean;
  };
}

export interface YaqinConfig {
  knowledgeDir?: string;
  maxQuestionLength?: number;
  maxAnswerLength?: number;
  minConfidence?: number;
  clarificationThreshold?: number;
  enableLogging?: boolean;
  logCallback?: (entry: LogEntry) => void;
}

export interface LogEntry {
  timestamp: string;
  question: string;
  language: Language;
  topics: ClassificationResult[];
  articles: Article[];
  ok: boolean;
  error?: string;
  fuzzyUsed: boolean;
}

const DEFAULT_CONFIG: Required<YaqinConfig> = {
  knowledgeDir: KNOWLEDGE_DIR,
  maxQuestionLength: 400,
  maxAnswerLength: 1500,
  minConfidence: 0.05,
  clarificationThreshold: 0.15,
  enableLogging: true,
  logCallback: defaultLogger,
};

// ─── Логирование ────────────────────────────────────────────

const queryLog: LogEntry[] = [];

function defaultLogger(entry: LogEntry) {
  queryLog.push(entry);
  // В продакшене — запись в БД/файл
}

/**
 * Возвращает статистику запросов.
 */
export function getQueryStats(): {
  total: number;
  byLanguage: Record<string, number>;
  byDirection: Record<string, number>;
  unresolved: number;
} {
  const byLanguage: Record<string, number> = {};
  const byDirection: Record<string, number> = {};
  let unresolved = 0;

  for (const entry of queryLog) {
    byLanguage[entry.language] = (byLanguage[entry.language] || 0) + 1;
    if (!entry.ok) unresolved++;
    for (const topic of entry.topics) {
      byDirection[topic.direction] = (byDirection[topic.direction] || 0) + 1;
    }
  }

  return { total: queryLog.length, byLanguage, byDirection, unresolved };
}

/** Возвращает топ запросов без ответа */
export function getUnresolvedQueries(): string[] {
  return queryLog
    .filter((e) => !e.ok && e.error === "no_match")
    .map((e) => e.question)
    .slice(-20);
}

// ─── Валидация ──────────────────────────────────────────────

export function containsSensitiveData(text: string): boolean {
  const patterns = [
    /(?:\+?\d[\d\s\-().]{7,}\d)/,
    /\d{14}/,
    /[A-Z]{2}\d{7,9}/i,
    /диагноз/i,
    /ЖШШРИ/i,
    /ИНН/i,
  ];
  return patterns.some((p) => p.test(text));
}

export function validateQuestion(
  text: string,
  maxLength: number,
): { ok: boolean; text?: string; reason?: string } {
  const trimmed = text.trim();
  if (!trimmed) return { ok: false, reason: "empty" };
  if (trimmed.length > maxLength) return { ok: false, reason: "too_long" };
  if (containsSensitiveData(trimmed)) return { ok: false, reason: "sensitive" };
  return { ok: true, text: trimmed };
}

// ─── Основной класс ─────────────────────────────────────────

export class Yaqin {
  private config: Required<YaqinConfig>;
  private articles: Article[] = [];
  private loaded = false;

  constructor(config: YaqinConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  load(): void {
    this.articles = loadKnowledgeBase(this.config.knowledgeDir);
    this.loaded = true;
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  articleCount(): number {
    return this.articles.length;
  }

  /**
   * Обрабатывает вопрос пользователя.
   */
  ask(question: string): AskResult {
    if (!this.loaded) this.load();

    const language = detectLanguage(question);
    const startTime = performance.now();

    // Результат по умолчанию
    const result: AskResult = {
      ok: false,
      answer: "",
      topics: [],
      articles: [],
      relatedArticles: [],
      language,
      quickReplies: [],
      isClarification: false,
      clarificationOptions: [],
    };

    // 1. Валидация
    const validation = validateQuestion(question, this.config.maxQuestionLength);

    if (!validation.ok) {
      if (validation.reason === "sensitive") {
        result.answer = getSensitiveDataMessage({ language, question });
        result.error = "sensitive";
      } else if (validation.reason === "empty") {
        result.answer = language === "uz-latn"
          ? "Iltimos, savol bering."
          : language === "uz-cyrl"
          ? "Илтимос, савол беринг."
          : "Пожалуйста, задайте вопрос.";
        result.error = "empty";
      } else {
        result.answer = language === "uz-latn"
          ? `Savol juda uzun (maksimum ${this.config.maxQuestionLength} belgi).`
          : language === "uz-cyrl"
          ? `Савол жуда узун (максимум ${this.config.maxQuestionLength} белги).`
          : `Вопрос слишком длинный (максимум ${this.config.maxQuestionLength} символов).`;
        result.error = "too_long";
      }
      this.log(result, question, startTime);
      return result;
    }

    // 2. Классификация
    const classStart = performance.now();
    const topics = classifyQuestion(validation.text!);
    const best = classifyBest(validation.text!, this.config.minConfidence);
    const classTime = performance.now() - classStart;

    result.topics = topics;

    // 2a. Уточняющий вопрос при низкой уверенности
    if (!best || best.confidence < this.config.clarificationThreshold) {
      if (topics.length >= 2) {
        // Есть несколько вариантов — предлагаем уточнить
        const options: ClarificationOption[] = topics.slice(0, 4).map((t) => {
          const article = findArticleById(this.articles, t.topicId);
          return {
            label: article
              ? `${article.title}`
              : t.topicId,
            topicId: t.topicId,
          };
        });

        result.isClarification = true;
        result.clarificationOptions = options;
        result.answer = formatClarification(options, language);
        result.error = "needs_clarification";
        this.log(result, question, startTime);
        return result;
      }

      // Нет вариантов — нет ответа
      result.answer = getNoAnswerMessage({ language, question });
      result.error = "no_match";
      result.quickReplies = this.getQuickReplies(language);
      this.log(result, question, startTime);
      return result;
    }

    // 3. Поиск по базе знаний
    const searchStart = performance.now();
    const directArticle = findArticleById(this.articles, best.topicId);
    const searchResults = searchArticles(this.articles, validation.text!, 5);
    const searchTime = performance.now() - searchStart;

    const fuzzyUsed = searchResults.some((r) => r.fuzzy);

    // Объединяем результаты
    const seen = new Set<string>();
    const matchedArticles: Article[] = [];

    if (directArticle) {
      matchedArticles.push(directArticle);
      seen.add(directArticle.id);
    }

    if (best.confidence < 0.3 && searchResults.length > 0) {
      const topScore = searchResults[0].score;
      for (const res of searchResults) {
        if (seen.has(res.article.id)) continue;
        if (res.score < topScore * 0.4) break;
        if (matchedArticles.length >= 2) break;
        matchedArticles.push(res.article);
        seen.add(res.article.id);
      }
    } else if (searchResults.length > 0) {
      const topScore = searchResults[0].score;
      for (const res of searchResults) {
        if (seen.has(res.article.id)) continue;
        if (res.score < topScore * 0.7) break;
        if (matchedArticles.length >= 2) break;
        matchedArticles.push(res.article);
        seen.add(res.article.id);
      }
    }

    if (matchedArticles.length === 0) {
      result.answer = getNoAnswerMessage({ language, question });
      result.error = "no_article";
      result.quickReplies = this.getQuickReplies(language);
      this.log(result, question, startTime);
      return result;
    }

    // 4. Связанные статьи
    const related = findRelatedArticles(this.articles, matchedArticles[0], 2);
    result.relatedArticles = related;

    // 5. Формируем ответ
    const responseOptions = {
      maxLength: this.config.maxAnswerLength,
      includeDetails: false,
      question,
      language,
      showRelated: true,
      showFeedback: true,
    };

    result.ok = true;
    result.articles = matchedArticles;
    result.answer = matchedArticles.length === 1
      ? formatResponse(matchedArticles[0], responseOptions, related)
      : formatMultiResponse(matchedArticles, responseOptions);

    result.meta = {
      queryLength: validation.text!.length,
      classificationTime: Math.round(classTime * 100) / 100,
      searchTime: Math.round(searchTime * 100) / 100,
      fuzzyUsed,
    };

    this.log(result, question, startTime);
    return result;
  }

  /**
   * Ответ по конкретной теме (из quick reply или уточнения).
   */
  askByTopic(topicId: string, language: Language = "ru"): AskResult {
    if (!this.loaded) this.load();

    const article = findArticleById(this.articles, topicId);
    if (!article) {
      return {
        ok: false,
        answer: getNoAnswerMessage({ language }),
        topics: [],
        articles: [],
        relatedArticles: [],
        language,
        quickReplies: [],
        isClarification: false,
        clarificationOptions: [],
        error: "topic_not_found",
      };
    }

    const related = findRelatedArticles(this.articles, article, 2);

    return {
      ok: true,
      answer: formatResponse(article, { language, showRelated: true, showFeedback: true }, related),
      topics: [{ direction: article.direction as any, topicId, confidence: 1.0 }],
      articles: [article],
      relatedArticles: related,
      language,
      quickReplies: [],
      isClarification: false,
      clarificationOptions: [],
    };
  }

  // ─── Вспомогательные ──────────────────────────────────────

  /**
   * Генерирует быстрые кнопки (quick replies) с учётом сезонности.
   */
  private getQuickReplies(language: Language): QuickReply[] {
    const replies: QuickReply[] = [];

    // Сезонные
    const seasonal = getSeasonalTopics();
    replies.push(...formatSeasonalReplies(seasonal, language));

    // Популярные (всегда)
    const popular = [
      { topicId: "child-benefits", label_ru: "🍼 Детское пособие", label_uz: "🍼 Bola nafaqasi" },
      { topicId: "polyclinic", label_ru: "🏥 Запись к врачу", label_uz: "🏥 Shifokorga yozilish" },
      { topicId: "mahalla-appeal", label_ru: "🏘 Обращение в махаллю", label_uz: "🏘 Mahallaga murojaat" },
    ];

    for (const p of popular) {
      replies.push({
        label: language === "ru" ? p.label_ru : p.label_uz,
        topicId: p.topicId,
      });
    }

    return replies.slice(0, 6);
  }

  /**
   * Логирует запрос.
   */
  private log(result: AskResult, question: string, _startTime: number) {
    if (!this.config.enableLogging) return;

    this.config.logCallback({
      timestamp: new Date().toISOString(),
      question,
      language: result.language,
      topics: result.topics,
      articles: result.articles,
      ok: result.ok,
      error: result.error,
      fuzzyUsed: result.meta?.fuzzyUsed ?? false,
    });
  }
}

// ─── Ре-экспорт ─────────────────────────────────────────────

export { classifyBest, classifyQuestion } from "./classifier.js";
export type { ClassificationResult, Direction } from "./classifier.js";
export { loadKnowledgeBase, searchArticles, findArticleById, findRelatedArticles } from "./knowledge.js";
export type { Article } from "./knowledge.js";
export {
  formatResponse,
  formatMultiResponse,
  formatClarification,
  formatQuickReplies,
  formatSeasonalReplies,
  formatRelated,
  formatFeedbackPrompt,
  getNoAnswerMessage,
  getSensitiveDataMessage,
} from "./responder.js";
export type { QuickReply, ClarificationOption } from "./responder.js";
export {
  detectLanguage,
  getLocalizedSummary,
  getLocalizedTitle,
  transliterateUzToCyrillic,
  levenshteinDistance,
  fuzzySimilarity,
  fuzzyContains,
  getSeasonalTopics,
} from "./utils.js";
export type { Language } from "./utils.js";
