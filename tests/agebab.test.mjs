import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { makeLexicon, parseLabel, splitLabelled } from "../scripts/agebabLabels.mjs";
import { NAV_GROUPS, labItems } from "../src/lib/navigation.js";

const root = new URL("..", import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const glossary = json("data/grammar/agebab/glossary.json");
const data = json("src/data/agebab.json");
const lex = makeLexicon(glossary);
const read = (label, line) => parseLabel(label, line.split(" "), lex, -1);

test("a labelled line splits into words, each with the label printed after it", () => {
  assert.deepEqual(splitLabelled("ተባሕተወ<sup>ማእ</sup>መርቆሬዎስ<sup>ባለቤት ወርቅ</sup>ኣብ<sup>ሰምዕ</sup>"), [
    { w: "ተባሕተወ", label: "ማእ" },
    { w: "መርቆሬዎስ", label: "ባለቤት ወርቅ" },
    { w: "ኣብ", label: "ሰምዕ" },
  ]);
  // a word with no label, and a label wrapped onto the next line
  assert.deepEqual(splitLabelled("ኦ ዳዊት<sup>የዝርዝ</sup> <sup>ሰሚ</sup>"), [
    { w: "ኦ", label: null },
    { w: "ዳዊት", label: "የዝርዝሰሚ" },
  ]);
});

test("labels are read into roles, whose they are, and particles", () => {
  const line = "ይቤ በላዕኩ ኅብስተ ኣብርሃም";
  assert.deepEqual(read("ማእ", line), [{ t: "maesarya" }]);
  assert.deepEqual(read("ባለቤት ወርቅ", line), [{ t: "balebet" }, { t: "werq" }]);
  assert.deepEqual(read("የይቤተሳቢ", line), [{ t: "tesabi", of: "ይቤ" }]);
  // an abbreviated word, matched by its letters' rows (በላዕክ for በላዕኩ)
  assert.deepEqual(read("የበላዕክተደራጅ", line), [{ t: "tederagi", of: "በላዕኩ" }]);
  assert.deepEqual(read("ለወደቀበት ማድረጃ", line), [{ t: "wedeqebet", p: "ለ" }, { t: "madreja" }]);
  assert.deepEqual(read("የባቤ ሰሚ", line), [{ t: "semi", ofTerm: "balebet" }]);
  // the longer abbreviation wins: ኢየ(ሩሳሌም), not ኢ
  assert.deepEqual(read("የኢየቅ", "ኣሌ ለኪ ኢየሩሳሌም ዘ"), [{ t: "qitsil", of: "ኢየሩሳሌም" }]);
  assert.deepEqual(read("ና አስ", "እስመ እሙንቱ"), [{ m: "ና" }, { t: "asreji" }]);
  assert.equal(read("ዝዝዝ", line), null);
});

test("the built outline and lessons agree, and every label part is a glossary term", () => {
  const ids = new Set(data.terms.map((t) => t.id));
  assert.equal(ids.size, data.terms.length, "term ids are unique");
  const lessons = data.outline.flatMap((p) => p.lessons);
  assert.deepEqual(lessons.map((l) => l.n), lessons.map((_, i) => i + 1), "numbered in the book's order");
  const ready = lessons.filter((l) => l.ready);
  assert.ok(ready.length >= 2);
  for (const meta of ready) {
    const file = new URL(`public/agebab/${meta.id}.json`, root);
    assert.ok(existsSync(file), `${meta.id}.json is built`);
    const text = readFileSync(file, "utf8").trimEnd();
    assert.equal(createHash("sha1").update(text).digest("hex").slice(0, 10), meta.v, `${meta.id}: run node scripts/make-agebab-data.mjs`);
    const lesson = JSON.parse(text);
    for (const l of ["en", "ti", "am"]) assert.ok(lesson.summary[l] && lesson.name[l], `${meta.id} has its ${l} summary and name`);
    for (const s of lesson.sections)
      for (const b of s.blocks)
        for (const item of b.items || []) {
          assert.ok(item.en, `${meta.id}: an example without English`);
          for (const w of item.words) for (const p of w.parts || []) for (const id of [p.t, p.ofTerm].filter(Boolean)) assert.ok(ids.has(id), `${meta.id}: ${w.label} -> ${id}`);
        }
  }
});

test("the አገባብ menu entry shows only where ?lab=1 is on", () => {
  const learn = NAV_GROUPS.find((g) => g.items.some((i) => i.route === "agebab"));
  assert.ok(learn);
  assert.ok(!labItems(learn.items, { on: false }).some((i) => i.route === "agebab"));
  assert.ok(labItems(learn.items, { on: true }).some((i) => i.route === "agebab"));
  assert.equal(labItems(learn.items, { on: false }).length, learn.items.length - 1);
});
