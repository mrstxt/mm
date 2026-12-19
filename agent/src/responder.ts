/**
 * YAQIN Responder — форматирование ответов, уточнения, кнопки, связанные статьи.
 */

import type { Article } from "./knowledge.js";
import {
  detectLanguage,
  getLocalizedSummary,
  getLocalizedTitle,
} from "./utils.js";
import type { Language, SeasonalTopic } from "./utils.js";

// ─── Типы ───────────────────────────────────────────────────

export interface QuickReply {
  label: string;
  topicId: string;
}

export interface ClarificationOption {
  label: string;
  topicId: string;
}

export interface ResponseOptions {
  maxLength?: number;
  includeDetails?: boolean;
  showTitle?: boolean;
  language?: Language;
  question?: string;
  showRelated?: boolean;
  showFeedback?: boolean;
}

// ─── Основные форматы ───────────────────────────────────────

/**
 * Формирует ответ на основе статьи.
 */
export function formatResponse(
  article: Article,
  options: ResponseOptions = {},
  relatedArticles?: Article[],
): string {
  const maxLength = options.maxLength ?? 1500;
  const includeDetails = options.includeDetails ?? false;
  const showTitle = options.showTitle ?? true;
  const language = options.language ?? (options.question ? detectLanguage(options.question) : "ru");
  const showRelated = options.showRelated ?? true;
  const showFeedback = options.showFeedback ?? true;

  const parts: string[] = [];

  // Заголовок на нужном языке
  if (showTitle) {
    const title = getLocalizedTitle(article, language);
    parts.push(`📋 ${title}`);
    parts.push("");
  }

  // Краткий ответ на нужном языке
  const summary = getLocalizedSummary(article, language);
  parts.push(summary);

  // Подробности (только для русского и если явно запрошены)
  if (includeDetails && language === "ru" && article.details) {
    const currentLen = parts.join("\n").length;
    const remaining = maxLength - currentLen - 50;
    if (article.details.length <= remaining) {
      parts.push("");
      parts.push(article.details);
    } else {
      const truncated = article.details.slice(0, Math.max(remaining - 30, 100));
      const lastBreak = truncated.lastIndexOf("\n");
      parts.push("");
      parts.push(truncated.slice(0, lastBreak > 0 ? lastBreak : undefined));
      parts.push("...");
    }
  }

  // Для нерусских языков — пометка
  if (language !== "ru" && article.summary_uz) {
    parts.push("");
    if (language === "uz-latn") {
      parts.push("_(Batafsil ma'lumot uchun rus tilida ham mavjud)_");
    } else if (language === "uz-cyrl") {
      parts.push("_(Батафсил маълумот учун рус тилида ҳам мавжуд)_");
    }
  }

  // Дата обновления
  if (article.updatedAt) {
    parts.push("");
    const dateStr = new Date(article.updatedAt).toLocaleDateString("ru-RU", {
      year: "numeric",
      month: "long",
    });
    if (language === "ru") {
      parts.push(`_🕐 Обновлено: ${dateStr}_`);
    }
  }

  // Связанные статьи
  if (showRelated && relatedArticles && relatedArticles.length > 0) {
    parts.push("");
    parts.push(formatRelated(relatedArticles, language));
  }

  // Обратная связь
  if (showFeedback) {
    parts.push("");
    parts.push(formatFeedbackPrompt(language));
  }

  return parts.join("\n").slice(0, maxLength);
}

/**
 * Формирует ответ из нескольких статей.
 */
export function formatMultiResponse(
  articles: Article[],
  options: ResponseOptions = {},
): string {
  if (articles.length === 0) return getNoAnswerMessage(options);
  if (articles.length === 1) return formatResponse(articles[0], options);

  const language = options.language ?? (options.question ? detectLanguage(options.question) : "ru");
  const maxLength = options.maxLength ?? 1500;
  const parts: string[] = [];

  const header = language === "uz-latn"
    ? "Sizning savolingizga quyidagi mavzular mos kelishi mumkin:"
    : language === "uz-cyrl"
    ? "Сизнинг саволингизга қуйидаги мавзулар мос келиши мумкин:"
    : "Возможно, вам подойдёт одна из этих тем:";

  parts.push(header);
  parts.push("");

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    const title = getLocalizedTitle(article, language);
    const summary = getLocalizedSummary(article, language);
    parts.push(`**${i + 1}. ${title}**`);
    parts.push(summary);
    if (i < articles.length - 1) parts.push("");
  }

  return parts.join("\n").slice(0, maxLength);
}

// ─── Уточняющие вопросы ─────────────────────────────────────

/**
 * Форматирует уточняющий вопрос с вариантами.
 */
export function formatClarification(
  options_: ClarificationOption[],
  language: Language,
): string {
  const parts: string[] = [];

  const header = language === "uz-latn"
    ? "Savolingizni aniqlashtira olasizmi?"
    : language === "uz-cyrl"
    ? "Саволингизни аниқлаштира оласизми?"
    : "Уточните, пожалуйста, ваш вопрос:";

  parts.push(`🤔 ${header}`);
  parts.push("");

  for (let i = 0; i < options_.length; i++) {
    parts.push(`${i + 1}. ${options_[i].label}`);
  }

  parts.push("");
  const footer = language === "uz-latn"
    ? "Raqamni yozing yoki savolingizni batafsilroq tushuntiring."
    : language === "uz-cyrl"
    ? "Рақамни ёзинг ёки саволингизни батафсилроқ тушунтиринг."
    : "Напишите номер или опишите вопрос подробнее.";

  parts.push(`_${footer}_`);

  return parts.join("\n");
}

// ─── Быстрые кнопки ─────────────────────────────────────────

/**
 * Форматирует быстрые кнопки (quick replies).
 */
export function formatQuickReplies(
  replies: QuickReply[],
  language: Language,
): string {
  const parts: string[] = [];

  const header = language === "uz-latn"
    ? "Sizni qiziqtirgan mavzuni tanlang:"
    : language === "uz-cyrl"
    ? "Сизни қизиқтирган мавзуни танланг:"
    : "Выберите интересующую тему:";

  parts.push(header);
  parts.push("");

  for (const reply of replies) {
    parts.push(`• ${reply.label}`);
  }

  return parts.join("\n");
}

/**
 * Генерирует сезонные quick replies.
 */
export function formatSeasonalReplies(
  topics: SeasonalTopic[],
  language: Language,
): QuickReply[] {
  return topics.map((t) => ({
    label: language === "ru" ? t.label_ru : t.label_uz,
    topicId: t.topicId,
  }));
}

// ─── Связанные статьи ───────────────────────────────────────

/**
 * Форматирует блок связанных статей.
 */
export function formatRelated(
  articles: Article[],
  language: Language,
): string {
  const parts: string[] = [];

  const header = language === "uz-latn"
    ? "📎 Bog'liq mavzular:"
    : language === "uz-cyrl"
    ? "📎 Боғлиқ мавзулар:"
    : "📎 Также может быть полезно:";

  parts.push(header);

  for (const article of articles) {
    const title = getLocalizedTitle(article, language);
    parts.push(`• ${title}`);
  }

  return parts.join("\n");
}

// ─── Обратная связь ─────────────────────────────────────────

/**
 * Форматирует запрос обратной связи.
 */
export function formatFeedbackPrompt(language: Language): string {
  if (language === "uz-latn") {
    return "_Javob foydali bo'ldimi? 👍 Ha / 👎 Yo'q_";
  }
  if (language === "uz-cyrl") {
    return "_Жавоб фойдали бўлдими? 👍 Ҳа / 👎 Йўқ_";
  }
  return "_Ответ был полезен? 👍 Да / 👎 Нет_";
}

// ─── Сообщения ──────────────────────────────────────────────

export function getNoAnswerMessage(options?: ResponseOptions): string {
  const language = options?.language ?? (options?.question ? detectLanguage(options.question) : "ru");

  if (language === "uz-latn") {
    return [
      "Afsuski, bu savolga hozircha javobim yo'q.",
      "",
      "Mahalla qo'mitasiga murojaat qilishingizni maslahat beraman:",
      "- Mahalla raisi",
      "- Huquqshunos maslahatchi",
      "- Ijtimoiy xodim",
      "",
      "Shuningdek:",
      "- Qo'ng'iroq qiling: 1000 (koll-markaz)",
      "- Prezident Virtual qabulxonasi: pm.gov.uz",
    ].join("\n");
  }

  if (language === "uz-cyrl") {
    return [
      "Афсуски, бу саволга ҳозирча жавобим йўқ.",
      "",
      "Маҳалла қўмитасига мурожаат қилишингизни маслаҳат бераман:",
      "- Маҳалла раиси",
      "- Ҳуқуқшунос маслаҳатчи",
      "- Ижтимоий ходим",
      "",
      "Шунингдек:",
      "- Қўнғироқ қилинг: 1000 (колл-марказ)",
      "- Президент Виртуал қабулхонаси: pm.gov.uz",
    ].join("\n");
  }

  return [
    "К сожалению, у меня пока нет ответа на этот вопрос.",
    "",
    "Рекомендую обратиться в махаллинский комитет — там вам помогут:",
    "- Председатель махалли",
    "- Юрист-консультант",
    "- Социальный работник",
    "",
    "Также вы можете:",
    "- Позвонить на горячую линию: 1000 (колл-центр)",
    "- Обратиться через Виртуальную приёмную Президента: pm.gov.uz",
  ].join("\n");
}

export function getSensitiveDataMessage(options?: ResponseOptions): string {
  const language = options?.language ?? (options?.question ? detectLanguage(options.question) : "ru");

  if (language === "uz-latn") {
    return [
      "⚠️ Diqqat! Xabaringizda shaxsiy ma'lumotlar bor.",
      "",
      "Iltimos, chat orqali yubormang:",
      "- Pasport yoki JShSHIR raqami",
      "- Telefon raqami",
      "- Tashxislar va tibbiy ma'lumotlar",
      "- Aniq yashash manzili",
      "",
      "Masalangizni hal qilish uchun shaxsan mahalla qo'mitasiga yoki Ijtimoiy xizmatlar markaziga murojaat qiling.",
    ].join("\n");
  }

  if (language === "uz-cyrl") {
    return [
      "⚠️ Диққат! Хабарингизда шахсий маълумотлар бор.",
      "",
      "Илтимос, чат орқали юборманг:",
      "- Паспорт ёки ЖШШРИ рақами",
      "- Телефон рақами",
      "- Ташхислар ва тиббий маълумотлар",
      "- Аниқ яшаш манзили",
      "",
      "Масалангизни ҳал қилиш учун шахсан маҳалла қўмитасига ёки Ижтимоий хизматлар марказига мурожаат қилинг.",
    ].join("\n");
  }

  return [
    "⚠️ Внимание! В вашем сообщении обнаружены персональные данные.",
    "",
    "Пожалуйста, не отправляйте через чат:",
    "- Номер паспорта или ИНН (ЖШШРИ)",
    "- Номер телефона",
    "- Диагнозы и медицинскую информацию",
    "- Точный адрес проживания",
    "",
    "Для решения вашего вопроса обратитесь лично в махаллинский комитет или в Центр социальных услуг.",
  ].join("\n");
}
