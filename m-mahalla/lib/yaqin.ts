import { SERVICES } from "./data";

export const FIXED_YAQIN_TOPICS = [
  "benefit_1017",
  "inson",
  "status",
  "neighbor_help",
  "accessible_map",
  "legal_search",
] as const;

export type FixedYaqinTopic = (typeof FIXED_YAQIN_TOPICS)[number];
export type ServiceTopic = `service:${string}`;
export type YaqinTopic = FixedYaqinTopic | ServiceTopic;

const SERVICE_TOPIC_BY_FIXED: Partial<Record<FixedYaqinTopic, string>> = {
  benefit_1017: "child-benefit-1017",
  inson: "inson-center",
  status: "baraka-social",
  neighbor_help: "elder-help",
  accessible_map: "ramp-check",
};

const FIXED_SERVICE_IDS = new Set(Object.values(SERVICE_TOPIC_BY_FIXED));
export const SERVICE_YAQIN_TOPICS = SERVICES
  .filter((service) => !FIXED_SERVICE_IDS.has(service.id))
  .map((service) => `service:${service.id}` as const);

export const ALL_YAQIN_TOPICS: YaqinTopic[] = [
  ...FIXED_YAQIN_TOPICS,
  ...SERVICE_YAQIN_TOPICS,
];

export const MAX_YAQIN_QUESTION_LENGTH = 400;
export const MAX_YAQIN_BODY_BYTES = 8_192;

const FIXED_PATTERNS: Record<FixedYaqinTopic, RegExp> = {
  benefit_1017:
    /nafaqa|nafaqasi|bola\s*puli|bolalar\s*nafaqasi|moddiy yordam|бола\s*пули|нафака|моддий\s*ёрдам|пособи|детск\w* выплат|материальн\w* помощ|соц\w* выплат/i,
  inson: /\binson\b|инсон|ijtimoiy markaz|ижтимоий\s*марказ|инсон\s*маркази|социальн\w* центр|соцработник|соцработниц/i,
  status: /baraka|ariza\w* status|status\w* ariza|ариза\w*\s*холат|заявк\w* статус|статус\w* заявк/i,
  neighbor_help:
    /qo['’`]?shni yordam|qo['’`]?shni.*yordam|yo['’`]?l-yo['’`]?lakay|volonter|ko['’`]?ngilli|қўшни.*ёрдам|йўл-йўлакай|кўнгилли|сосед[^\s]* помощ|помощ[ь]? сосед|волонтёр|волонтер/i,
  accessible_map:
    /pandus|пандус|aravacha|арвача|коляск|to['’`]?siq|тўсиқ|препятств|безбарьер|доступн.*(?:вход|путь)|accessible route|kirish.*yo['’`]?l|маршрут.*доступ|karta|xarita|карта/i,
  legal_search:
    /lex\.uz|qonun|qonunchilik|normativ hujjat|farmon|kodeks|modda|қонун|қонунчилик|фармон|кодекс|модда|закон|законодательств|нормативн.*акт|постановлен|указ|статья/i,
};

const SERVICE_PATTERNS: Record<string, RegExp> = {
  "pharmacy-order": /dorixona|apteka|аптек|pharmacy|dori olib|лекарств\w*.*забрат/i,
  polyclinic: /poliklinik|поликлиник|shifokor|врач|mutaxassis qabuli|qabulga yozil|запись.*врач|записаться.*при[её]м/i,
  "home-care": /uyda parvarish|uyda qarov|qariga qarash|уход на дому|уход за пожил|сиделк/i,
  companion: /hamrohlik|kuzatib bor|сопровожд|сопроводить/i,
  "rent-subsidy": /ijara|uy-joy yordami|uy-joy subsid|kvartira|аренд|жиль[её]|жилищн\w* помощ|субсиди\w* жиль/i,
  "job-center": /bandlik markazi|ishga joylash|ish top|ваканси|найти работу|ищу работу|трудоустрой|центр занятости|поиск работ/i,
  ishvaqt: /ishvaqt|ish vaqti|smena|сменно\w* работ|гибк\w* график/i,
  "mahalla-appeal": /mahallaga murojaat|mahalla xodim|murojaat.*mahalla|обращен.*махалл|сотрудник.*махалл/i,
  announcements: /e['’`]?lon|объявлен|xabar.*mahalla|новост.*махалл|so['’`]?rovnoma|(?:^|[^а-яё])опрос(?:$|[^а-яё])/i,
};

const normalizeText = (value: string) =>
  value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[ʻ’‘`´]/g, "'")
    .replace(/ё/g, "е");

export function serviceIdForTopic(topic: YaqinTopic): string | null {
  if (topic.startsWith("service:")) return topic.slice("service:".length);
  if (FIXED_YAQIN_TOPICS.includes(topic as FixedYaqinTopic)) {
    return SERVICE_TOPIC_BY_FIXED[topic as FixedYaqinTopic] ?? null;
  }
  return null;
}

export function isYaqinTopic(value: unknown): value is YaqinTopic {
  return typeof value === "string" && ALL_YAQIN_TOPICS.includes(value as YaqinTopic);
}

export function getYaqinTopicOptions() {
  const fixed = FIXED_YAQIN_TOPICS.map((id) => ({
    id,
    description: {
      benefit_1017: "Child benefit or material assistance application (service 1017).",
      inson: "Find information about an Inson social service center.",
      status: "How to check an application in Baraka; never infer a person's status.",
      neighbor_help: "Request or offer a safe, coordinator-reviewed neighbor/volunteer task.",
      accessible_map: "Accessible route, ramp, entrance, map barrier, or nearby institution.",
      legal_search: "A question about a law, decree, regulation, article, or legal basis; route to Lex.uz search without giving legal advice.",
    }[id],
  }));
  const services = SERVICES
    .filter((service) => !FIXED_SERVICE_IDS.has(service.id))
    .map((service) => ({
      id: `service:${service.id}`,
      description: `${service.name.uz} / ${service.name.ru}. ${service.forWhom.uz} / ${service.forWhom.ru}.`,
    }));
  return [...fixed, ...services];
}

export function validateYaqinQuestion(value: unknown):
  | { ok: true; text: string }
  | { ok: false; reason: "empty" | "too_long" | "not_text" } {
  if (typeof value !== "string") return { ok: false, reason: "not_text" };
  const text = value.trim();
  if (!text) return { ok: false, reason: "empty" };
  if (text.length > MAX_YAQIN_QUESTION_LENGTH) return { ok: false, reason: "too_long" };
  return { ok: true, text };
}

const SENSITIVE_PATTERNS = [
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  /(?:\+?\d[\d\s().-]{8,}\d)/,
  /\b(?:JSHSHIR|PINFL|ЖШШИР|ПИНФЛ)\b[^\d]{0,8}\d{14}\b/i,
  /\b\d{14}\b/,
  /(?:passport|pasport|паспорт)\s*(?:raqami|номер|no\.?|№)?\s*[:#-]?\s*[A-ZА-ЯЁ]{0,3}\s*\d{5,}/i,
  /(?:mening|мой|моя)\s+(?:aniq\s+)?(?:manzil|адрес)\s*[:№-]/i,
  /(?:мой диагноз|у меня диагноз|мне поставили диагноз|ташхисим|tashxisim|mening tashxisim)\s*[:№-]?\s*\S+/i,
];

export function containsSensitiveYaqinData(text: string): boolean {
  const normalized = normalizeText(text);
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function buildLexSearchUrl(query: string, lang: "uz" | "ru") {
  const url = new URL(`/${lang}/search/all`, "https://lex.uz");
  url.searchParams.set("query", query.slice(0, MAX_YAQIN_QUESTION_LENGTH));
  return url.toString();
}

export function classifyYaqinOffline(text: string): YaqinTopic[] {
  const normalized = normalizeText(text);
  const matched = new Set<YaqinTopic>();

  for (const topic of FIXED_YAQIN_TOPICS) {
    if (FIXED_PATTERNS[topic].test(normalized)) matched.add(topic);
  }

  for (const [serviceId, pattern] of Object.entries(SERVICE_PATTERNS)) {
    if (pattern.test(normalized)) matched.add(`service:${serviceId}`);
  }

  // Avoid returning both a specialized curated intent and its duplicate service card.
  for (const topic of matched) {
    const coveredId = topic.startsWith("service:")
      ? null
      : SERVICE_TOPIC_BY_FIXED[topic as FixedYaqinTopic];
    if (coveredId) matched.delete(`service:${coveredId}`);
  }

  return [...matched].slice(0, 3);
}

export function createFixedWindowRateLimiter(limit: number, windowMs: number, maxKeys = 5_000) {
  const windows = new Map<string, { count: number; resetsAt: number }>();
  let calls = 0;

  return (key: string, now = Date.now()) => {
    let window = windows.get(key);
    if (!window || window.resetsAt <= now) {
      window = { count: 0, resetsAt: now + windowMs };
      windows.set(key, window);
    }
    window.count += 1;
    calls += 1;

    if (calls % 128 === 0 || windows.size > maxKeys) {
      for (const [entryKey, entry] of windows) {
        if (entry.resetsAt <= now) windows.delete(entryKey);
      }
    }

    return {
      allowed: window.count <= limit,
      retryAfter: Math.max(1, Math.ceil((window.resetsAt - now) / 1_000)),
    };
  };
}
