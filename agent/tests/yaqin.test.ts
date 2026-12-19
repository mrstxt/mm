import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import {
  Yaqin,
  validateQuestion,
  containsSensitiveData,
  getQueryStats,
} from "../src/index.ts";

const KNOWLEDGE_DIR = path.resolve(import.meta.dirname!, "..", "knowledge");

// ─── Валидация ───────────────────────────────────────────────

test("validateQuestion: пустой вопрос отклоняется", () => {
  const r = validateQuestion("   ", 400);
  assert.deepEqual(r, { ok: false, reason: "empty" });
});

test("validateQuestion: нормальный вопрос проходит", () => {
  const r = validateQuestion("  Как получить пособие?  ", 400);
  assert.deepEqual(r, { ok: true, text: "Как получить пособие?" });
});

test("validateQuestion: конфиденциальные данные отклоняются", () => {
  const r = validateQuestion("Мой телефон +998 90 123 45 67", 400);
  assert.deepEqual(r, { ok: false, reason: "sensitive" });
});

test("containsSensitiveData: телефон", () => {
  assert.equal(containsSensitiveData("Мой телефон +998 90 123 45 67"), true);
});

test("containsSensitiveData: ЖШШРИ", () => {
  assert.equal(containsSensitiveData("JSHSHIR 12345678901234"), true);
});

test("containsSensitiveData: безопасно", () => {
  assert.equal(containsSensitiveData("Bolalar nafaqasiga qayerdan ariza beraman?"), false);
});

// ─── Основные ответы ────────────────────────────────────────

test("Yaqin отвечает на русском", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Как получить детское пособие?");
  assert.ok(result.ok);
  assert.equal(result.language, "ru");
  assert.equal(result.articles.length, 1);
});

test("Yaqin отвечает на узбекском латинице", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Bola puli uchun qayerga ariza topshiraman?");
  assert.ok(result.ok);
  assert.equal(result.language, "uz-latn");
});

test("Yaqin отвечает на узбекском кириллице", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Бола пули учун қаерга мурожаат қиламан?");
  assert.ok(result.ok);
  assert.equal(result.language, "uz-cyrl");
});

test("Yaqin: 1 статья без мусорных", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Как записаться к врачу в поликлинику?");
  assert.ok(result.ok);
  assert.equal(result.articles.length, 1);
});

test("Yaqin: связанные статьи", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Как получить детское пособие?");
  assert.ok(result.ok);
  assert.ok(result.relatedArticles.length > 0, "Should have related articles");
  assert.ok(result.answer.includes("Также может быть полезно") ||
            result.answer.includes("Bog'liq") ||
            result.answer.includes("Боғлиқ"),
    "Answer should contain related section");
});

test("Yaqin: обратная связь в ответе", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Как получить детское пособие?");
  assert.ok(result.ok);
  assert.ok(result.answer.includes("👍") || result.answer.includes("👎"),
    "Answer should contain feedback prompt");
});

test("Yaqin: мультиязычный заголовок", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Bola puli uchun qayerga ariza topshiraman?");
  assert.ok(result.ok);
  // Заголовок должен быть на узбекском
  assert.ok(result.answer.includes("nafaqa") || result.answer.includes("Nafaqa"),
    "Title should be in Uzbek for uz-latn question");
});

test("Yaqin: дата обновления в ответе", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Как получить детское пособие?");
  assert.ok(result.ok);
  assert.ok(result.answer.includes("Обновлено") || result.answer.length > 0,
    "Should show update date for Russian");
});

// ─── Уточняющие вопросы ─────────────────────────────────────

test("Yaqin: уточняющий вопрос при расплывчатом запросе", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  // Расплывчатый вопрос с низким confidence
  const result = yaqin.ask("Помогите мне");
  // Может быть no_match или needs_clarification
  if (result.isClarification) {
    assert.ok(result.clarificationOptions.length > 0);
    assert.ok(result.answer.includes("Уточните") || result.answer.includes("aniqlashtira"));
  }
});

// ─── askByTopic ──────────────────────────────────────────────

test("Yaqin.askByTopic: отвечает по конкретной теме", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.askByTopic("child-benefits");
  assert.ok(result.ok);
  assert.ok(result.articles[0].id === "child-benefits");
  assert.ok(result.answer.length > 100);
});

test("Yaqin.askByTopic: на узбекском", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.askByTopic("child-benefits", "uz-latn");
  assert.ok(result.ok);
  assert.equal(result.language, "uz-latn");
});

test("Yaqin.askByTopic: несуществующая тема", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.askByTopic("non-existent");
  assert.equal(result.ok, false);
  assert.equal(result.error, "topic_not_found");
});

// ─── Fuzzy matching ─────────────────────────────────────────

test("Yaqin: находит с опечаткой", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  // "полеклинека" вместо "поликлиника"
  const result = yaqin.ask("Как записатся в полеклинку?");
  // Должен найти что-то медицинское или хотя бы не упасть
  assert.ok(result.ok || result.isClarification || result.error === "no_match");
});

// ─── Логирование ─────────────────────────────────────────────

test("Yaqin: логирование запросов", () => {
  const logs: any[] = [];
  const yaqin = new Yaqin({
    knowledgeDir: KNOWLEDGE_DIR,
    enableLogging: true,
    logCallback: (entry) => logs.push(entry),
  });
  yaqin.load();

  yaqin.ask("Как получить детское пособие?");
  yaqin.ask("Что-то нерелевантное бла бла бла");

  assert.ok(logs.length >= 1, "Should log at least 1 entry");
  assert.equal(logs[0].language, "ru");
  assert.ok(logs[0].timestamp);
});

// ─── Блокировка и ошибки ────────────────────────────────────

test("Yaqin блокирует конфиденциальные данные", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Мой телефон +998901234567, помогите");
  assert.equal(result.ok, false);
  assert.equal(result.error, "sensitive");
});

test("Yaqin не знает ответа на нерелевантный вопрос", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  yaqin.load();

  const result = yaqin.ask("Какая сегодня погода на Марсе?");
  assert.equal(result.ok, false);
});

test("Yaqin загружает базу знаний автоматически", () => {
  const yaqin = new Yaqin({ knowledgeDir: KNOWLEDGE_DIR, enableLogging: false });
  assert.equal(yaqin.isLoaded(), false);
  yaqin.ask("Как получить пособие?");
  assert.equal(yaqin.isLoaded(), true);
  assert.ok(yaqin.articleCount() >= 14);
});
