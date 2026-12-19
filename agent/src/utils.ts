/**
 * YAQIN Utilities — определение языка, транслитерация, нечёткий поиск.
 */

export type Language = "ru" | "uz-latn" | "uz-cyrl";

// ─── Определение языка ──────────────────────────────────────

/**
 * Определяет язык вопроса пользователя.
 */
export function detectLanguage(text: string): Language {
  const normalized = text.trim();

  // 1. Проверяем кириллицу
  const hasCyrillic = /[а-яё]/i.test(normalized);
  if (hasCyrillic) {
    if (/[ўқғҳ]/i.test(normalized)) return "uz-cyrl";

    const russianWords = [
      "как", "что", "где", "когда", "куда", "кому", "котор", "какой",
      "зачем", "почему", "можно", "нужно", "надо", "если", "или",
      "для", "при", "через", "после", "перед", "между",
      "является", "быть", "будет", "было", "были",
      "этот", "эта", "это", "эти", "тот", "та", "те",
      "мой", "твой", "наш", "ваш", "его", "её",
    ];
    const lower = normalized.toLowerCase();
    const russianHits = russianWords.filter((w) => lower.includes(w)).length;

    if (russianHits >= 1) return "ru";
    return "uz-cyrl";
  }

  // 2. Проверяем узбекскую латиницу
  const uzLatinSignals = ["oʻ", "gʻ", "sh", "ch", "ng", "o'", "g'"];
  const lower = normalized.toLowerCase();
  if (uzLatinSignals.some((s) => lower.includes(s))) return "uz-latn";

  const uzWords = [
    "qayer", "qanday", "qachon", "nima", "uchun", "kerak",
    "bo'la", "qilish", "beraman", "topshiraman", "murojaat",
    "yordam", "bo'lsa", "bo'ladi", "mumkin",
    "qayerga", "qaerda", "qancha", "necha", "bolalar",
    "mahalla", "mahalliy", "qaysi", "qonun", "masalani",
    "tartibga", "soladi", "bilan", "shifokor",
    "nafaqa", "ariza", "poliklinika", "bogcha",
  ];
  if (uzWords.some((w) => lower.includes(w))) return "uz-latn";

  return "ru";
}

// ─── Транслитерация ─────────────────────────────────────────

const UZ_LAT_TO_CYR: Array<[string, string]> = [
  ["sh", "ш"],
  ["ch", "ч"],
  ["ng", "нг"],
  ["yo", "ё"],
  ["ya", "я"],
  ["yu", "ю"],
  ["ye", "е"],
  ["oʻ", "ў"],
  ["gʻ", "ғ"],
  ["o'", "ў"],
  ["g'", "ғ"],
  ["a", "а"],
  ["b", "б"],
  ["d", "д"],
  ["e", "е"],
  ["f", "ф"],
  ["g", "г"],
  ["h", "ҳ"],
  ["i", "и"],
  ["j", "ж"],
  ["k", "к"],
  ["l", "л"],
  ["m", "м"],
  ["n", "н"],
  ["o", "о"],
  ["p", "п"],
  ["q", "қ"],
  ["r", "р"],
  ["s", "с"],
  ["t", "т"],
  ["u", "у"],
  ["v", "в"],
  ["x", "х"],
  ["y", "й"],
  ["z", "з"],
  ["ʻ", "ъ"],
  ["'", "ъ"],
];

export function transliterateUzToCyrillic(text: string): string {
  const urlPattern = /\b[a-zA-Z][\w.-]+\.[a-z]{2,}\b/g;
  const placeholders: Array<[string, string]> = [];
  let safe = text.replace(urlPattern, (match) => {
    const key = `§${placeholders.length}§`;
    placeholders.push([key, match]);
    return key;
  });

  for (const [lat, cyr] of UZ_LAT_TO_CYR) {
    safe = safe.replaceAll(lat, cyr);
    safe = safe.replaceAll(lat.toUpperCase(), cyr.toUpperCase());
  }

  for (const [key, original] of placeholders) {
    safe = safe.replaceAll(key, original);
  }

  if (safe.length > 0 && text[0] === text[0].toUpperCase()) {
    safe = safe[0].toUpperCase() + safe.slice(1);
  }
  return safe;
}

// ─── Нечёткий поиск (Levenshtein) ───────────────────────────

/**
 * Расстояние Левенштейна между двумя строками.
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;

  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0),
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // удаление
        dp[i][j - 1] + 1, // вставка
        dp[i - 1][j - 1] + cost, // замена
      );
    }
  }

  return dp[m][n];
}

/**
 * Нормализованное сходство (0–1) между двумя строками.
 * 1 = идентичны, 0 = полностью разные.
 */
export function fuzzySimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(a.toLowerCase(), b.toLowerCase()) / maxLen;
}

/**
 * Проверяет, содержит ли текст подстроку с нечётким совпадением.
 */
export function fuzzyContains(
  text: string,
  pattern: string,
  threshold = 0.7,
): boolean {
  const lower = text.toLowerCase();
  const patLower = pattern.toLowerCase();

  // Точное совпадение
  if (lower.includes(patLower)) return true;

  // Нечёткое: проверяем окна в тексте
  const words = lower.split(/\s+/);
  const patWords = patLower.split(/\s+/);

  if (patWords.length === 1) {
    // Одно слово — ищем похожее
    return words.some((w) => fuzzySimilarity(w, patLower) >= threshold);
  }

  // Несколько слов — проверяем последовательные окна
  for (let i = 0; i <= words.length - patWords.length; i++) {
    const window = words.slice(i, i + patWords.length).join(" ");
    if (fuzzySimilarity(window, patLower) >= threshold) return true;
  }

  return false;
}

// ─── Локализованные ответы ──────────────────────────────────

/**
 * Получает краткий ответ на нужном языке.
 */
export function getLocalizedSummary(
  article: {
    summary: string;
    summary_uz?: string;
    summary_uzc?: string;
  },
  language: Language,
): string {
  switch (language) {
    case "uz-latn":
      return article.summary_uz || article.summary;
    case "uz-cyrl":
      if (article.summary_uzc) return article.summary_uzc;
      if (article.summary_uz) return transliterateUzToCyrillic(article.summary_uz);
      return article.summary;
    default:
      return article.summary;
  }
}

/**
 * Получает заголовок на нужном языке.
 */
export function getLocalizedTitle(
  article: {
    title: string;
    title_uz?: string;
  },
  language: Language,
): string {
  if (language === "uz-latn" && article.title_uz) return article.title_uz;
  if (language === "uz-cyrl" && article.title_uz) {
    return transliterateUzToCyrillic(article.title_uz);
  }
  return article.title;
}

// ─── Сезонность ─────────────────────────────────────────────

export interface SeasonalTopic {
  topicId: string;
  months: number[]; // 1-12
  label_ru: string;
  label_uz: string;
}

export const SEASONAL_TOPICS: SeasonalTopic[] = [
  { topicId: "subsidies", months: [11, 12, 1, 2], label_ru: "💡 Субсидия на отопление", label_uz: "💡 Isitish subsidiyasi" },
  { topicId: "events", months: [3], label_ru: "🌸 Навруз — мероприятия", label_uz: "🌸 Navruz tadbirlari" },
  { topicId: "schools", months: [6, 7, 8], label_ru: "🎒 Запись в школу", label_uz: "🎒 Maktabga yozilish" },
  { topicId: "kindergarten", months: [5, 6, 7], label_ru: "👶 Запись в детский сад", label_uz: "👶 Bog'chaga yozilish" },
  { topicId: "scholarships", months: [6, 7, 8], label_ru: "🎓 Стипендии и гранты", label_uz: "🎓 Stipendiyalar va grantlar" },
  { topicId: "first-aid", months: [6, 7, 8], label_ru: "☀️ Первая помощь при жаре", label_uz: "☀️ Issiqda birinchi yordam" },
];

/**
 * Возвращает сезонные рекомендации для текущего месяца.
 */
export function getSeasonalTopics(month?: number): SeasonalTopic[] {
  const currentMonth = month ?? new Date().getMonth() + 1;
  return SEASONAL_TOPICS.filter((t) => t.months.includes(currentMonth));
}
