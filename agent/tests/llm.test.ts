import assert from "node:assert/strict";
import test from "node:test";
import { buildSystemPrompt } from "../src/llm.ts";

test("buildSystemPrompt: русский содержит роль и контекст", () => {
  const prompt = buildSystemPrompt("ru");
  assert.ok(prompt.includes("YAQIN"));
  assert.ok(prompt.includes("русский"));
  assert.ok(prompt.includes("махалл"));
  assert.ok(prompt.includes("Узбекистан"));
  assert.ok(prompt.includes("my.gov.uz"));
});

test("buildSystemPrompt: узбекский латиница", () => {
  const prompt = buildSystemPrompt("uz-latn");
  assert.ok(prompt.includes("lotin"));
  assert.ok(prompt.includes("YAQIN"));
});

test("buildSystemPrompt: узбекский кириллица", () => {
  const prompt = buildSystemPrompt("uz-cyrl");
  assert.ok(prompt.includes("кирилл"));
  assert.ok(prompt.includes("YAQIN"));
});

test("buildSystemPrompt: содержит правила", () => {
  const prompt = buildSystemPrompt("ru");
  assert.ok(prompt.includes("кратким"));
  assert.ok(prompt.includes("НЕ выдумывай"));
  assert.ok(prompt.includes("персональные данные"));
});
