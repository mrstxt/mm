import assert from "node:assert/strict";
import test from "node:test";
import {
  logQuery,
  addFeedback,
  getQueryAnalytics,
  getFeedbackStats,
  getPopularQuestions,
  getUnresolvedQuestions,
  getDirectionStats,
} from "../src/analytics.ts";

test("logQuery сохраняет запросы", () => {
  const entry = logQuery({
    question: "Как получить пособие?",
    language: "ru",
    direction: "social",
    topicId: "child-benefits",
    ok: true,
    responseTime: 15,
    fuzzy: false,
  });

  assert.ok(entry.timestamp > 0);
  assert.equal(entry.question, "Как получить пособие?");
  assert.equal(entry.ok, true);
});

test("addFeedback сохраняет отзывы", () => {
  const entry = addFeedback({
    sessionId: "test-session",
    messageId: 1,
    rating: "up",
    comment: "Отлично!",
  });

  assert.ok(entry.timestamp > 0);
  assert.equal(entry.rating, "up");
});

test("getQueryAnalytics возвращает статистику", () => {
  const stats = getQueryAnalytics("day");

  assert.ok(typeof stats.total === "number");
  assert.ok(typeof stats.successRate === "number");
  assert.ok(stats.successRate >= 0 && stats.successRate <= 100);
  assert.ok(typeof stats.byLanguage === "object");
});

test("getFeedbackStats возвращает NPS", () => {
  const stats = getFeedbackStats("day");

  assert.ok(typeof stats.total === "number");
  assert.ok(typeof stats.up === "number");
  assert.ok(typeof stats.down === "number");
  assert.ok(typeof stats.nps === "number");
  assert.ok(stats.nps >= -100 && stats.nps <= 100);
});

test("getPopularQuestions возвращает топ вопросов", () => {
  const popular = getPopularQuestions(5);
  assert.ok(Array.isArray(popular));
});

test("getUnresolvedQuestions возвращает нерешённые", () => {
  const unresolved = getUnresolvedQuestions(5);
  assert.ok(Array.isArray(unresolved));
});

test("getDirectionStats возвращает статистику по направлениям", () => {
  const stats = getDirectionStats();
  assert.ok(Array.isArray(stats));
});
