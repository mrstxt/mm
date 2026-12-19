import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_YAQIN_TOPICS,
  buildLexSearchUrl,
  classifyYaqinOffline,
  containsSensitiveYaqinData,
  createFixedWindowRateLimiter,
  isYaqinTopic,
  serviceIdForTopic,
  validateYaqinQuestion,
} from "../../m-mahalla/lib/yaqin";

test("builds Lex.uz-only, language-specific search URLs with an encoded query", () => {
  const url = new URL(buildLexSearchUrl("Qaysi qonun? & boshqa savol", "uz"));
  assert.equal(url.origin, "https://lex.uz");
  assert.equal(url.pathname, "/uz/search/all");
  assert.equal(url.searchParams.get("query"), "Qaysi qonun? & boshqa savol");
});

test("recognizes benefits in Uzbek Latin, Uzbek Cyrillic, and Russian", () => {
  assert.deepEqual(classifyYaqinOffline("Bola puli uchun qayerga ariza topshiraman?"), ["benefit_1017"]);
  assert.deepEqual(classifyYaqinOffline("Где подать заявление на детское пособие?"), ["benefit_1017"]);
  assert.deepEqual(classifyYaqinOffline("Бола пули учун аризани қаерга бераман?"), ["benefit_1017"]);
});

test("returns multiple relevant topics without duplicating curated service cards", () => {
  assert.deepEqual(
    classifyYaqinOffline("Где центр Инсон и как оформить детское пособие?"),
    ["benefit_1017", "inson"],
  );
  assert.deepEqual(classifyYaqinOffline("Как проверить заявку в Baraka?"), ["status"]);
  assert.deepEqual(classifyYaqinOffline("Qaysi qonun bu masalani tartibga soladi?"), ["legal_search"]);
  assert.deepEqual(classifyYaqinOffline("Какой закон регулирует этот вопрос?"), ["legal_search"]);
  assert.deepEqual(classifyYaqinOffline("Можете найти это на Lex.uz?"), ["legal_search"]);
});

test("routes platform catalogue needs to the right service or platform section", () => {
  assert.deepEqual(classifyYaqinOffline("Уход на дому для пожилого человека"), ["service:home-care"]);
  assert.deepEqual(classifyYaqinOffline("Keksaga uyda parvarish kerak"), ["service:home-care"]);
  assert.deepEqual(classifyYaqinOffline("Где посмотреть пандус и доступный вход?"), ["accessible_map"]);
  assert.deepEqual(classifyYaqinOffline("Yo'l va xarita"), ["accessible_map"]);
  assert.deepEqual(classifyYaqinOffline("Нужна помощь соседей"), ["neighbor_help"]);
  assert.deepEqual(classifyYaqinOffline("Ищу работу, куда обратиться?"), ["service:job-center"]);
  assert.deepEqual(classifyYaqinOffline("Где ближайшая аптека?"), ["service:pharmacy-order"]);
  assert.deepEqual(classifyYaqinOffline("Запись к врачу в поликлинику"), ["service:polyclinic"]);
  assert.deepEqual(classifyYaqinOffline("Нужна помощь с арендой квартиры"), ["service:rent-subsidy"]);
  assert.deepEqual(classifyYaqinOffline("Как написать обращение в махаллю?"), ["service:mahalla-appeal"]);
  assert.equal(serviceIdForTopic("accessible_map"), "ramp-check");
  assert.equal(serviceIdForTopic("neighbor_help"), "elder-help");
});

test("rejects unsupported model topic IDs and validates question size", () => {
  assert.equal(isYaqinTopic("service:not-a-real-service"), false);
  assert.equal(ALL_YAQIN_TOPICS.includes("service:job-center"), true);
  assert.deepEqual(validateYaqinQuestion("  Help please  "), { ok: true, text: "Help please" });
  assert.deepEqual(validateYaqinQuestion("  "), { ok: false, reason: "empty" });
  assert.deepEqual(validateYaqinQuestion("x".repeat(401)), { ok: false, reason: "too_long" });
});

test("detects personal identifiers before sending and allows ordinary service queries", () => {
  assert.equal(containsSensitiveYaqinData("Мой телефон +998 90 123 45 67"), true);
  assert.equal(containsSensitiveYaqinData("JSHSHIR 12345678901234"), true);
  assert.equal(containsSensitiveYaqinData("Мой диагноз: asthma"), true);
  assert.equal(containsSensitiveYaqinData("Bolalar nafaqasiga qayerdan ariza beraman?"), false);
});

test("limits requests per caller and resets a caller's window", () => {
  const limit = createFixedWindowRateLimiter(2, 1_000);
  assert.deepEqual(limit("resident-a", 0), { allowed: true, retryAfter: 1 });
  assert.deepEqual(limit("resident-a", 100), { allowed: true, retryAfter: 1 });
  assert.deepEqual(limit("resident-a", 200), { allowed: false, retryAfter: 1 });
  assert.deepEqual(limit("resident-b", 200), { allowed: true, retryAfter: 1 });
  assert.deepEqual(limit("resident-a", 1_000), { allowed: true, retryAfter: 1 });
});
