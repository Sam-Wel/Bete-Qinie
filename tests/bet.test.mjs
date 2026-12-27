import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterMatches, blocksFor, readingOf, ruleFor, typeById, typesUsingBlock } from "../src/lib/bet.js";

const data = JSON.parse(readFileSync(new URL("../src/data/bet.json", import.meta.url), "utf8"));

test("lookups", () => {
  assert.equal(readingOf("seyaf").name, "ሰያፍ");
  assert.equal(readingOf("nope"), null);
  const gq = typeById("geez-gubae-qana");
  assert.equal(gq.units, 2);
  assert.deepEqual(blocksFor(gq).map((b) => b.id), ["gubae"]);
  assert.ok(typesUsingBlock("gubae").some((t) => t.id === "geez-gubae-qana"));
  assert.ok(typesUsingBlock("gubae").every((t) => t.ready));
});

test("afterMatches reads the previous cell", () => {
  assert.ok(afterMatches("tenesh", ["x", "tenesh", 3]));
  assert.ok(!afterMatches("tenesh", ["x", "tetay", 3]));
  assert.ok(afterMatches("tenesh-seyaf", ["x", "seyaf", 3]));
  assert.ok(!afterMatches("tenesh-seyaf", ["x", "wedaqi", 3]));
  assert.ok(afterMatches("tenesh5-seyaf6", ["x", "seyaf", 6]));
  assert.ok(!afterMatches("tenesh5-seyaf6", ["x", "seyaf", 5]));
  assert.ok(afterMatches("tenesh67-seyaf78", ["x", "tenesh", 7]));
  assert.ok(afterMatches("tenesh67-seyaf78", ["x", "seyaf", 8]));
  assert.ok(!afterMatches("tenesh67-seyaf78", ["x", "tenesh", 5]));
  assert.ok(afterMatches("tenesh3", ["x", "tenesh", 3]) && !afterMatches("tenesh3", ["x", "tetay", 3]));
  assert.ok(afterMatches("tenesh4", ["x", "tenesh", 4]) && afterMatches("tenesh5", ["x", "tenesh", 5]));
  assert.ok(afterMatches("tenesh67", ["x", "tenesh", 6]) && !afterMatches("tenesh67", ["x", "tenesh", 8]));
  assert.ok(!afterMatches("tenesh", null));
});

test("every cell of the ግእዝ ጉባኤ ቃና examples fits its rule", () => {
  const type = typeById("geez-gubae-qana");
  let cells = 0;
  for (const ex of type.examples) {
    for (const row of ex.grid) {
      row.forEach((cell, i) => {
        const rule = ruleFor(type, i, row);
        assert.ok(rule.range, `${cell[0]} has a range`);
        assert.ok(rule.fits, `${cell[0]} (${cell[1]}, ${cell[2]}) fits`);
        cells++;
      });
    }
  }
  assert.equal(cells, 16);
});

test("a cell outside its range does not fit; no range when nothing names it", () => {
  const type = typeById("geez-gubae-qana");
  assert.equal(ruleFor(type, 0, [["x", "tenesh", 6], ["y", "tenesh", 2], ["z", "tenesh", 5], ["w", "tenesh", 2]]).fits, false);
  const wedaqiFirst = [["a", "wedaqi", 2], ["b", "wedaqi", 3], ["c", "tenesh", 5], ["d", "tenesh", 3]];
  assert.equal(ruleFor(type, 1, wedaqiFirst).range, null); // never ወዳቂ after ወዳቂ
  assert.ok(data.types.filter((t) => t.ready).length >= 4);
});

test("teacher questions point at real forms and are numbered 1..n", () => {
  const ids = new Set(data.types.map((t) => t.id));
  data.review.items.forEach((q, i) => {
    assert.equal(q.n, i + 1);
    for (const id of q.types) assert.ok(ids.has(id), `question ${q.n}: unknown form ${id}`);
    assert.ok(q.q.en && q.chosen.en, `question ${q.n} needs text`);
  });
});

test("every form's links, readings and ranges are valid", () => {
  const ids = new Set(data.types.map((t) => t.id));
  const readings = new Set(data.readings.map((r) => r.id));
  const likes = (l) => (l ? [].concat(l) : []);
  for (const t of data.types) {
    assert.ok(t.ready, `${t.id} is ready`);
    for (const u of t.units_layout || []) {
      for (const l of likes(u.like)) assert.ok(ids.has(l), `${t.id}: like ${l}`);
      for (const p of u.parts || []) {
        for (const l of likes(p.like)) assert.ok(ids.has(l), `${t.id}: like ${l}`);
        for (const r of p.ranges || []) {
          assert.ok(r.r.every((x) => readings.has(x)), `${t.id}/${p.name}: readings`);
          assert.ok(r.n[0] <= r.n[1], `${t.id}/${p.name}: range`);
          if (Array.isArray(r.after)) assert.ok(r.after.every((x) => readings.has(x)), `${t.id}/${p.name}: after`);
        }
      }
    }
  }
  assert.ok(afterMatches(["tenesh", "seyaf"], ["x", "seyaf", 4]) && !afterMatches(["tetay"], ["x", "wedaqi", 3]));
});
