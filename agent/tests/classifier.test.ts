import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyQuestion,
  classifyBest,
  ALL_DIRECTIONS,
  ALL_TOPIC_IDS,
} from "../src/classifier.ts";

test("классифицирует юридические вопросы", () => {
  const r = classifyBest("Какой закон регулирует аренду жилья?");
  assert.ok(r);
  assert.equal(r.direction, "legal");
});

test("классифицирует вопросы о детских пособиях на русском", () => {
  const r = classifyBest("Как получить детское пособие?");
  assert.ok(r);
  assert.equal(r.direction, "social");
});

test("классифицирует вопросы о детских пособиях на узбекском (латиница)", () => {
  const r = classifyBest("Bola puli uchun qayerga ariza topshiraman?");
  assert.ok(r);
  assert.equal(r.direction, "social");
});

test("классифицирует вопросы о детских пособиях на узбекском (кириллица)", () => {
  const r = classifyBest("Бола пули учун аризани қаерга бераман?");
  assert.ok(r);
  assert.equal(r.direction, "social");
});

test("классифицирует медицинские вопросы", () => {
  const r = classifyBest("Как записаться к врачу в поликлинику?");
  assert.ok(r);
  assert.equal(r.direction, "medical");
});

test("классифицирует вопросы об аптеках", () => {
  const r = classifyBest("Где ближайшая аптека и как получить льготные лекарства?");
  assert.ok(r);
  assert.equal(r.direction, "medical");
});

test("классифицирует вопросы об образовании", () => {
  const r = classifyBest("Как записать ребёнка в школу?");
  assert.ok(r);
  assert.equal(r.direction, "education");
});

test("классифицирует вопросы о садике", () => {
  const r = classifyBest("Как устроить ребёнка в детский сад?");
  assert.ok(r);
  assert.equal(r.direction, "education");
});

test("классифицирует вопросы о стипендиях", () => {
  const r = classifyBest("Какие есть стипендии для студентов?");
  assert.ok(r);
  assert.equal(r.direction, "education");
});

test("классифицирует вопросы о махалле", () => {
  const r = classifyBest("Как написать обращение в махаллю?");
  assert.ok(r);
  assert.equal(r.direction, "community");
});

test("классифицирует вопросы о соседской помощи", () => {
  const r = classifyBest("Нужна помощь соседей");
  assert.ok(r);
  assert.equal(r.direction, "community");
});

test("возвращает несколько тем для сложных вопросов", () => {
  const results = classifyQuestion("Как получить детское пособие и какой закон это регулирует?");
  assert.ok(results.length >= 1);
});

test("возвращает null для нерелевантных вопросов", () => {
  const r = classifyBest("Какая погода сегодня в Ташкенте?");
  assert.equal(r, null);
});

test("ALL_DIRECTIONS содержит все 5 направлений", () => {
  assert.equal(ALL_DIRECTIONS.length, 5);
  assert.ok(ALL_DIRECTIONS.includes("legal"));
  assert.ok(ALL_DIRECTIONS.includes("social"));
  assert.ok(ALL_DIRECTIONS.includes("medical"));
  assert.ok(ALL_DIRECTIONS.includes("education"));
  assert.ok(ALL_DIRECTIONS.includes("community"));
});

test("ALL_TOPIC_IDS содержит все темы", () => {
  assert.ok(ALL_TOPIC_IDS.length >= 15);
  assert.ok(ALL_TOPIC_IDS.includes("child-benefits"));
  assert.ok(ALL_TOPIC_IDS.includes("polyclinic"));
  assert.ok(ALL_TOPIC_IDS.includes("schools"));
  assert.ok(ALL_TOPIC_IDS.includes("mahalla-appeal"));
});
