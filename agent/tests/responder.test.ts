import assert from "node:assert/strict";
import test from "node:test";
import path from "node:path";
import { loadKnowledgeBase } from "../src/knowledge.ts";
import {
  formatResponse,
  formatMultiResponse,
  getNoAnswerMessage,
  getSensitiveDataMessage,
} from "../src/responder.ts";

const KNOWLEDGE_DIR = path.resolve(import.meta.dirname!, "..", "knowledge");

test("formatResponse включает заголовок и краткий ответ", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = articles.find((a) => a.id === "child-benefits")!;
  const response = formatResponse(article);

  assert.ok(response.includes("📋"));
  assert.ok(response.includes(article.title));
  assert.ok(response.length > 50);
});

test("formatResponse по умолчанию содержит весь краткий ответ (включая H3)", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = articles.find((a) => a.id === "child-benefits")!;

  const defaultResponse = formatResponse(article);

  // Должен содержать подзаголовки из краткого ответа
  assert.ok(defaultResponse.includes("Виды детских пособий"),
    "Should include H3 subsections from summary");
  assert.ok(defaultResponse.includes("Как оформить"),
    "Should include step-by-step section");
  // Должен быть достаточно длинным
  assert.ok(defaultResponse.length > 300,
    `Default response should be substantial, got ${defaultResponse.length} chars`);
});

test("formatResponse на узбекском латинице использует summary_uz", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = articles.find((a) => a.id === "child-benefits")!;
  const response = formatResponse(article, { language: "uz-latn" });

  assert.ok(response.includes(article.summary_uz!), "Response should contain summary_uz");
});

test("formatResponse на узбекском кириллице", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = articles.find((a) => a.id === "child-benefits")!;
  const response = formatResponse(article, { language: "uz-cyrl" });

  // Должна содержать кириллический текст
  assert.ok(/[ўқғҳ]/i.test(response) || /[а-я]/i.test(response),
    "Response should contain Cyrillic characters");
});

test("formatResponse без заголовка не содержит 📋", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = articles.find((a) => a.id === "polyclinic")!;
  const response = formatResponse(article, { showTitle: false });

  assert.ok(!response.includes("📋"));
});

test("formatResponse ограничивает длину", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const article = articles.find((a) => a.id === "legal-rights")!;
  const response = formatResponse(article, { maxLength: 300, includeDetails: true });

  assert.ok(response.length <= 300);
});

test("formatMultiResponse перечисляет несколько статей", () => {
  const articles = loadKnowledgeBase(KNOWLEDGE_DIR);
  const subset = articles.slice(0, 2);
  const response = formatMultiResponse(subset);

  assert.ok(response.includes("1."));
  assert.ok(response.includes("2."));
});

test("formatMultiResponse пустого массива возвращает сообщение", () => {
  const response = formatMultiResponse([]);
  assert.ok(response.includes("К сожалению"));
});

test("getNoAnswerMessage на узбекском", () => {
  const msgLatn = getNoAnswerMessage({ language: "uz-latn" });
  assert.ok(msgLatn.toLowerCase().includes("mahalla"));

  const msgCyr = getNoAnswerMessage({ language: "uz-cyrl" });
  assert.ok(msgCyr.toLowerCase().includes("маҳалла"));
});

test("getSensitiveDataMessage на узбекском", () => {
  const msgLatn = getSensitiveDataMessage({ language: "uz-latn" });
  assert.ok(msgLatn.includes("⚠️"));
  assert.ok(msgLatn.includes("shaxsiy"));

  const msgCyr = getSensitiveDataMessage({ language: "uz-cyrl" });
  assert.ok(msgCyr.includes("⚠️"));
  assert.ok(msgCyr.includes("шахсий"));
});

test("getNoAnswerMessage содержит рекомендации на русском", () => {
  const msg = getNoAnswerMessage();
  assert.ok(msg.includes("махаллинский комитет"));
  assert.ok(msg.includes("pm.gov.uz"));
});

test("getSensitiveDataMessage предупреждает о данных", () => {
  const msg = getSensitiveDataMessage();
  assert.ok(msg.includes("⚠️"));
  assert.ok(msg.includes("персональные данные"));
});
