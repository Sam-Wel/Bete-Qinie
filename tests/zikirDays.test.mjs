import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

// public/zikir-days/<month>-<day>.json, made by scripts/make-zikir-days.mjs: the ስንክሳር and the
// ግጻዌ readings ዝክረ ዕለት fetches for the day it shows.
const dir = new URL("../public/zikir-days/", import.meta.url);
const days = [];
for (let m = 1; m <= 13; m++) for (let d = 1; d <= (m === 13 ? 6 : 30); d++) days.push(`${m}-${d}`);
const read = (key) => JSON.parse(readFileSync(new URL(`${key}.json`, dir), "utf8"));

test("every day of the year has its file", () => {
  assert.deepEqual(days.filter((k) => !existsSync(new URL(`${k}.json`, dir))), []);
});

test("every day has a ስንክሳር with its commemorations", () => {
  for (const key of days) {
    const { sinksar } = read(key);
    assert.ok(sinksar?.items.length, `${key}: no commemorations`);
    for (const item of sinksar.items) {
      assert.ok(item.title, `${key}: a commemoration without its first sentence`);
      assert.ok(item.paras.every(([n, text]) => (n === null || Number.isInteger(n)) && text), `${key}: a bad paragraph`);
      assert.ok(item.salam.every((hymn) => hymn.every((stanza) => stanza.length)), `${key}: an empty ሰላም stanza`);
    }
  }
});

test("every day has its ግጻዌ readings, services in the order they are prayed", () => {
  const ORDER = ["morning", "liturgy", "evening"];
  for (const key of days) {
    const { gitsawe } = read(key);
    const ids = gitsawe.services.map((s) => s.id);
    assert.ok(ids.includes("liturgy"), `${key}: no readings for the ቅዳሴ`);
    assert.deepEqual(ids, ORDER.filter((id) => ids.includes(id)), `${key}: services out of order`);
    const liturgy = gitsawe.services.find((s) => s.id === "liturgy").rows.map((r) => r.kind);
    assert.ok(liturgy.some((k) => ["ጳውሎስ", "ሐዋርያ", "ግብረ ሐዋርያት"].includes(k)), `${key}: a ቅዳሴ without its epistles`);
  }
});
