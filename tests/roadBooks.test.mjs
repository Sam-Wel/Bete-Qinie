// The lessons of the "Start here" road name no book and no page to a learner (Samuel, Dec 29 2026).
// What is about the books themselves carries "refs": true and shows only to admins and editors.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { stripHeadingRefs, stripPageRefs } from "../src/lib/bookRefs.js";
import { ROAD } from "../src/lib/road.js";

const json = (p) => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const LANGS = ["en", "ti", "am"];
const NAMES = /ፈለገ ?ግስ|ጎሐ|ቍንቍኔ|የኔታ ዕዝራ|\bbooks?\b|\bauthors?\b|\bas printed\b|\bOCR\b|issues\.md|\bp(?:ages?|p?\.)? ?\d|መጽሓፍ|መጽሐፍ|መጽሐፉ|መጻሕፍ|ደራሲ|ገጽ ?[0-9፩-፼]|\bchapter\b|ምዕራፍ|\bissue\b|agebab-|\bprinted\b|ገ[0-9]/i;
// not a source: the Bible, and the word መጽሐፍ 'book' that one lesson puts through the ten persons
const ordinary = (s) => s.replace(/መጽሓፍ ቅዱስ|መጽሐፍ ቅዱስ/g, "");
const tenPersons = (b) => /መጽሐፍ \('book'\)/.test(b.en || "") || (b.columns || []).some((c) => /'his\/your … book'/.test(c?.en || ""));

function shown(lesson) {
  const out = [];
  const add = (at, v, strip) => {
    for (const l of LANGS) if (typeof v?.[l] === "string") out.push([`${lesson.id} ${at} ${l}`, strip(v[l])]);
  };
  add("name", lesson.name, stripHeadingRefs);
  add("summary", lesson.summary, stripPageRefs);
  for (const s of lesson.sections.filter((x) => !x.refs)) {
    add(s.id, s.name, stripHeadingRefs);
    add(`${s.id} title`, { en: s.title }, stripHeadingRefs);
    s.blocks.forEach((b, i) => {
      if (b.refs || b.question || tenPersons(b)) return;
      if (b.type === "text" || b.type === "note") add(`${s.id}/${i}`, b, stripPageRefs);
      for (const it of b.type === "examples" ? b.items : []) add(`${s.id}/${i}`, { en: it.en }, stripPageRefs);
      if (b.type !== "table") return;
      for (const c of [...b.columns, ...b.rows.flat()]) add(`${s.id}/${i}`, c, stripPageRefs);
    });
  }
  return out;
}

const lessons = ROAD.filter((s) => s.lesson).map((s) => json(`public/agebab/${s.lesson}.json`));

test("the road's lessons name no book to a learner", () => {
  assert.equal(lessons.length, 6);
  const found = lessons.flatMap(shown).filter(([, v]) => NAMES.test(ordinary(v)));
  assert.deepEqual(found, []);
});

test("nor do the terms behind their labels", () => {
  const found = json("src/data/agebab.json").terms.flatMap((t) => LANGS.map((l) => [`${t.id} ${l}`, stripPageRefs(t[l] || "")])).filter(([, v]) => NAMES.test(v));
  assert.deepEqual(found, []);
});

test("no section is left empty for a learner, and the book's view is kept for admins", () => {
  for (const l of lessons) for (const s of l.sections.filter((x) => !x.refs)) assert.ok(s.blocks.some((b) => !b.refs && !b.question), `${l.id} ${s.id}`);
  assert.ok(lessons.some((l) => l.sections.some((s) => s.refs || s.blocks.some((b) => b.refs))));
});

test("the page hides what is marked, and its own words name no book", () => {
  const src = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const page = src("src/app/(app)/agebab.jsx");
  for (const line of ["if (block.refs && !showRefs) return null;", ".filter((s) => showRefs || !s.refs)", "<BookRef><Printed pages={lesson.data.printed} /></BookRef>", "item.issue && showRefs", "block.mine && showRefs"])
    assert.ok(page.includes(line), line);
  const words = src("src/i18n/agebab.js").split("\n");
  for (const key of ["agebab.quiz.askLabel", "agebab.label", "agebab.noLabel"]) {
    const line = words.find((l) => l.includes(`"${key}"`));
    assert.ok(line, key);
    assert.doesNotMatch(line.slice(line.indexOf("{")), NAMES, key);
  }
});
