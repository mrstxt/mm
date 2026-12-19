/**
 * YAQIN Classifier — определяет направление и тему вопроса пользователя.
 * Работает оффлайн, без внешних API.
 */

export type Direction = "legal" | "social" | "medical" | "education" | "community";

export interface ClassificationResult {
  direction: Direction;
  topicId: string;
  confidence: number; // 0.0 – 1.0
}

/**
 * Ключевые слова для каждого направления и темы.
 * Чем больше совпадений — тем выше уверенность.
 */
const TOPIC_KEYWORDS: Record<string, { direction: Direction; keywords: string[] }> = {
  "legal-benefits": {
    direction: "legal",
    keywords: [
      "закон", "qonun", "қонун", "права", "huquq", "ҳуқуқ",
      "льгота", "льготы", "пособие", "nafaqa", "нафақа",
    ],
  },
  "legal-housing": {
    direction: "legal",
    keywords: [
      "жильё", "жилищ", "аренд", "квартир", "uy", "ijaraga", "kvartira",
      "уй", "ижара", "прописк",
    ],
  },
  "legal-rights": {
    direction: "legal",
    keywords: [
      "прав", "конституц", "жалоб", "обращен", "huquq", "fuqaro",
      "конститутс", "шикоят", "арз",
    ],
  },
  "child-benefits": {
    direction: "social",
    keywords: [
      "бола пули", "bola puli", "бола", "bola",
      "детское пособие", "детского пособия", "детских пособ",
      "пособие на реб", "пособие по уход", "пособие по рожд",
      "пособие", "пособия", "детское", "получить пособие",
      "nafaqa", "нафақа", "пули", "puli",
      "бола нафақа", "bolalar nafaqa",
    ],
  },
  "subsidies": {
    direction: "social",
    keywords: [
      "субсид", "помощ", "темир", "дафтар", "малообеспеч", "moddiy",
      "yordam", "subsidiya", "моддий", "ёрдам",
    ],
  },
  "pension": {
    direction: "social",
    keywords: [
      "пенси", "пенсион", "пожил", "pensiya", "qarilik", "қарилик",
      "пенсионер", "старост",
    ],
  },
  "polyclinic": {
    direction: "medical",
    keywords: [
      "поликлин", "врач", "запись к врачу", "запис к врач",
      "приём", "priyom", "poliklinika",
      "shifokor", "шифокор", "қабул", "qabul", "прием",
      "к терапевту", "к специалисту",
    ],
  },
  "pharmacy": {
    direction: "medical",
    keywords: [
      "аптек", "лекарств", "рецепт", "dorixona", "dori", "retsept",
      "аптека", "дори", "дори",
    ],
  },
  "first-aid": {
    direction: "medical",
    keywords: [
      "скор", "перв", "помощ", "травм", "ожог", "температур", "tez",
      "yordam", "тиббий", "tibbiy", "ёрдам",
    ],
  },
  "schools": {
    direction: "education",
    keywords: [
      "школ", "образован", "учёб", "учеб", "maktab", "ta'lim", "таълим",
      "o'qish", "ўқиш", "учител", "o'qituvchi",
    ],
  },
  "kindergarten": {
    direction: "education",
    keywords: [
      "садик", "сад ", "детский сад", "дошкольн", "bogcha", "богча",
      "бола bog", "мактабгача", "maktabgacha", "в сад", "в садик",
    ],
  },
  "scholarships": {
    direction: "education",
    keywords: [
      "стипенд", "грант", "университ", "студент", "stipendiya", "grant",
      "universitet", "talaba", "талаба",
    ],
  },
  "mahalla-appeal": {
    direction: "community",
    keywords: [
      "обращение в махалл", "махаллинский комитет", "mahalla qo'mita",
      "написать обращение", "махалл", "mahalla",
      "murojaat", "мурожаат", "председат",
      "арза",
    ],
  },
  "neighbor-help": {
    direction: "community",
    keywords: [
      "сосед", "помощ", "хашар", "qo'shni", "қўшни", "yordam",
      "волонтёр", "волонтер",
    ],
  },
  "events": {
    direction: "community",
    keywords: [
      "мероприят", "праздник", "собрание", "навруз", "tadbir",
      "bayram", "байрам", "yig'ilish", "йигилиш",
    ],
  },
};

/**
 * Классифицирует вопрос пользователя.
 * Возвращает массив возможных тем (от наиболее к наименее вероятной).
 */
export function classifyQuestion(
  question: string,
): ClassificationResult[] {
  const normalized = question.toLowerCase().trim();
  const results: ClassificationResult[] = [];

  for (const [topicId, topic] of Object.entries(TOPIC_KEYWORDS)) {
    let matches = 0;
    for (const kw of topic.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        matches++;
      }
    }

    if (matches > 0) {
      const confidence = Math.min(
        matches / topic.keywords.length * 2.5, // нормализация
        1.0,
      );
      results.push({
        direction: topic.direction,
        topicId,
        confidence: Math.round(confidence * 100) / 100,
      });
    }
  }

  // Сортируем по уверенности (убывание)
  results.sort((a, b) => b.confidence - a.confidence);
  return results;
}

/**
 * Возвращает лучшую тему или null, если ничего не подошло.
 */
export function classifyBest(
  question: string,
  minConfidence = 0.1,
): ClassificationResult | null {
  const results = classifyQuestion(question);
  if (results.length === 0) return null;
  if (results[0].confidence < minConfidence) return null;
  return results[0];
}

/** Все доступные направления */
export const ALL_DIRECTIONS: Direction[] = [
  "legal",
  "social",
  "medical",
  "education",
  "community",
];

/** Все ID тем */
export const ALL_TOPIC_IDS = Object.keys(TOPIC_KEYWORDS);
