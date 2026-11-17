import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { STRINGS, translate } from "../src/i18n/index.js";

const LANGS = ["en", "ti", "am"];
const holes = (v) => (typeof v === "string" ? [...v.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : null);
const ETHIOPIC = /[ሀ-፿]/;

test("every string has ትግርኛ, አማርኛ and English, of the same kind", () => {
  for (const [key, entry] of Object.entries(STRINGS)) {
    for (const lang of LANGS) assert.ok(entry[lang] != null, `${key} has no ${lang}`);
    const kinds = LANGS.map((l) => (Array.isArray(entry[l]) ? "array" : typeof entry[l]));
    assert.ok(kinds.every((k) => k === kinds[0]), `${key}: ${kinds.join(" / ")}`);
    if (Array.isArray(entry.en)) for (const l of ["ti", "am"]) assert.equal(entry[l].length, entry.en.length, `${key}: ${l} has ${entry[l].length} points, en ${entry.en.length}`);
  }
});

test("placeholders match in every language", () => {
  for (const [key, entry] of Object.entries(STRINGS)) {
    const en = holes(entry.en);
    if (!en) continue;
    for (const l of ["ti", "am"]) assert.deepEqual(holes(entry[l]), en, `${key} (${l})`);
  }
});

test("ትግርኛ and አማርኛ are written in fidel", () => {
  for (const [key, entry] of Object.entries(STRINGS)) {
    for (const l of ["ti", "am"]) {
      const v = typeof entry[l] === "function" ? entry[l]({ n: 2, count: 2, total: 3, a: 1, b: 2 }) : [].concat(entry[l]).join(" ");
      assert.ok(ETHIOPIC.test(v), `${key} (${l}) has no Ethiopic: ${v}`);
    }
  }
});

test("translate fills placeholders and falls back to English", () => {
  assert.equal(translate("am", "nav.backTo", { page: "ዛሬ" }), "ወደ ዛሬ ይመለሱ");
  assert.equal(translate("xx", "common.gotIt"), "Got it");
  assert.equal(translate("ti", "no.such.key"), "no.such.key");
  assert.equal(translate("en", "badge.toDo", { n: 3 }), "3 to do");
});

test("every key is used somewhere in the app", () => {
  const files = [];
  (function walk(dir) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(jsx?|mjs)$/.test(f) && !p.includes("/i18n/")) files.push(readFileSync(p, "utf8"));
    }
  })(new URL("../src", import.meta.url).pathname);
  const source = files.join("\n");
  // Keys built from a prefix in code (theme.${key}, help.${route}…) count as used.
  const dynamic = [...source.matchAll(/`([a-zA-Z.]+)\.\$\{/g)].map((m) => `${m[1]}.`);
  const unused = Object.keys(STRINGS).filter((k) => !source.includes(`"${k}"`) && !dynamic.some((p) => k.startsWith(p)));
  assert.deepEqual(unused, []);
});
