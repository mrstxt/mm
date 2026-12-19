import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

/* agent/ — m-mahalla dan alohida deploy bo'ladi: nusxalar bir xil bo'lishi shart.
  farq chiqsa — m-mahalla/lib fayllarini agent/lib ga qayta nusxalang. */

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => readFileSync(path.join(here, rel), "utf8");

test("agent/lib/yaqin.ts m-mahalla/lib/yaqin.ts bilan bir xil", () => {
  assert.equal(read("../../agent/lib/yaqin.ts"), read("../../m-mahalla/lib/yaqin.ts"));
});

test("agent/lib/data.ts m-mahalla/lib/data.ts bilan bir xil", () => {
  assert.equal(read("../../agent/lib/data.ts"), read("../../m-mahalla/lib/data.ts"));
});
