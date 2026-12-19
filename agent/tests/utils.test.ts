import assert from "node:assert/strict";
import test from "node:test";
import {
  detectLanguage,
  getLocalizedSummary,
  getLocalizedTitle,
  transliterateUzToCyrillic,
  levenshteinDistance,
  fuzzySimilarity,
  fuzzyContains,
  getSeasonalTopics,
} from "../src/utils.ts";

// ─── detectLanguage ──────────────────────────────────────────

test("определяет русский язык", () => {
  assert.equal(detectLanguage("Как получить пособие?"), "ru");
  assert.equal(detectLanguage("Где ближайшая аптека?"), "ru");
});

test("определяет узбекский латиницу", () => {
  assert.equal(detectLanguage("Bola puli uchun qayerga ariza topshiraman?"), "uz-latn");
  assert.equal(detectLanguage("Qaysi qonun bu masalani tartibga soladi?"), "uz-latn");
});

test("определяет узбекский кириллицу", () => {
  assert.equal(detectLanguage("Бола пули учун қаерга мурожаат қиламан?"), "uz-cyrl");
  assert.equal(detectLanguage("Қайси қонун бу масалани тартибга солади?"), "uz-cyrl");
});

test("кириллица без специфичных букв = русский", () => {
  assert.equal(detectLanguage("Как записаться к врачу?"), "ru");
});

// ─── Levenshtein / Fuzzy ────────────────────────────────────

test("levenshteinDistance: идентичные строки = 0", () => {
  assert.equal(levenshteinDistance("hello", "hello"), 0);
});

test("levenshteinDistance: одна замена = 1", () => {
  assert.equal(levenshteinDistance("cat", "bat"), 1);
});

test("levenshteinDistance: пустая строка", () => {
  assert.equal(levenshteinDistance("", "abc"), 3);
  assert.equal(levenshteinDistance("abc", ""), 3);
});

test("fuzzySimilarity: идентичные = 1", () => {
  assert.equal(fuzzySimilarity("test", "test"), 1);
});

test("fuzzySimilarity: похожие > 0.7", () => {
  assert.ok(fuzzySimilarity("поликлиника", "полеклинека") > 0.7);
});

test("fuzzyContains: находит с опечаткой", () => {
  assert.ok(fuzzyContains("Я хочу в полеклинку", "поликлиника", 0.7));
});

test("fuzzyContains: находит точное совпадение", () => {
  assert.ok(fuzzyContains("Как получить пособие?", "пособие"));
});

test("fuzzyContains: не находит нерелевантное", () => {
  assert.equal(fuzzyContains("Какая погода?", "поликлиника", 0.7), false);
});

test("fuzzyContains: опечатка в узбекском", () => {
  assert.ok(fuzzyContains("Bala nafaqasi kerak", "bola", 0.7));
});

// ─── Транслитерация ─────────────────────────────────────────

test("транслитерирует узбекскую латиницу в кириллицу", () => {
  assert.equal(transliterateUzToCyrillic("Bola nafaqasi"), "Бола нафақаси");
});

test("транслитерирует oʻ → ў и gʻ → ғ", () => {
  assert.equal(transliterateUzToCyrillic("oʻzbek"), "ўзбек");
  assert.equal(transliterateUzToCyrillic("gʻoya"), "ғоя");
});

test("транслитерирует sh → ш и ch → ч", () => {
  assert.equal(transliterateUzToCyrillic("shifokor"), "шифокор");
  assert.equal(transliterateUzToCyrillic("chipta"), "чипта");
});

test("защищает URL при транслитерации", () => {
  const result = transliterateUzToCyrillic("my.gov.uz orqali murojaat qiling");
  assert.ok(result.includes("my.gov.uz"), `URL should be preserved: ${result}`);
});

// ─── Локализованные ответы ──────────────────────────────────

test("getLocalizedSummary: ru → summary", () => {
  const article = { summary: "Русский", summary_uz: "O'zbekcha" };
  assert.equal(getLocalizedSummary(article, "ru"), "Русский");
});

test("getLocalizedSummary: uz-latn → summary_uz", () => {
  const article = { summary: "Русский", summary_uz: "O'zbekcha" };
  assert.equal(getLocalizedSummary(article, "uz-latn"), "O'zbekcha");
});

test("getLocalizedTitle: uz-latn → title_uz", () => {
  const article = { title: "Русский заголовок", title_uz: "O'zbek sarlavha" };
  assert.equal(getLocalizedTitle(article, "uz-latn"), "O'zbek sarlavha");
});

test("getLocalizedTitle: ru → title", () => {
  const article = { title: "Русский заголовок", title_uz: "O'zbek sarlavha" };
  assert.equal(getLocalizedTitle(article, "ru"), "Русский заголовок");
});

// ─── Сезонность ─────────────────────────────────────────────

test("getSeasonalTopics: декабрь возвращает отопление", () => {
  const topics = getSeasonalTopics(12);
  assert.ok(topics.some((t) => t.topicId === "subsidies"));
});

test("getSeasonalTopics: март возвращает Навруз", () => {
  const topics = getSeasonalTopics(3);
  assert.ok(topics.some((t) => t.topicId === "events"));
});

test("getSeasonalTopics: июнь возвращает школу и садик", () => {
  const topics = getSeasonalTopics(6);
  assert.ok(topics.some((t) => t.topicId === "schools"));
  assert.ok(topics.some((t) => t.topicId === "kindergarten"));
});
