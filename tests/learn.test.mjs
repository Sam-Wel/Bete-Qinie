// ትምህርት: every answer of a measure lesson is worked out again from the form's own table.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { COURSES, LESSON_BY_ID } from "../src/data/learn.js";
import { STRINGS, translate } from "../src/i18n/index.js";
import { agebabToday, dayMarks, dayKey, record } from "../src/lib/activity.js";
import { READINGS, afterAnswer, allowed, buildCells, buildPractice, doneCount, fillText, finishLesson, fits, isCellRight, nextLesson, parseLearn, partOf, tableQuestions } from "../src/lib/learn.js";

const BET = JSON.parse(fs.readFileSync(new URL("../src/data/bet.json", import.meta.url), "utf8"));
const LANGS = ["en", "ti", "am"];
const lessons = COURSES.flatMap((c) => c.lessons.map((l) => ({ c, l, form: BET.types.find((t) => t.id === c.form) })));
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// every {en, ti, am} in a lesson
function texts(o, at = "", out = []) {
  if (Array.isArray(o)) o.forEach((v, i) => texts(v, `${at}/${i}`, out));
  else if (o && typeof o === "object") {
    if (LANGS.some((l) => typeof o[l] === "string")) out.push([at, o]);
    for (const [k, v] of Object.entries(o)) if (v && typeof v === "object") texts(v, `${at}/${k}`, out);
  }
  return out;
}

test("every right and wrong answer agrees with the form's table", () => {
  let checked = 0;
  for (const { l, form } of lessons) for (const q of l.questions) {
    if (q.kind !== "choose") continue;
    assert.ok(q.choices.some((c) => c.right), `${q.id} has no right answer`);
    if (!q.rule) continue;
    const after = q.rule.after && [q.rule.after[1], q.rule.after[2]];
    for (const c of q.choices) {
      const truth = q.rule.neverReading
        ? partOf(form, q.rule.part).never === c.reading
        : c.w ? fits(form, q.rule.part, c.w, after) : String(allowed(form, q.rule.part, q.rule.reading, after)) === String(c.n);
      assert.equal(Boolean(c.right), truth, `${q.id} ${JSON.stringify(c.w || c.n || c.reading)}`);
      checked++;
    }
  }
  assert.ok(checked > 40);
});

test("the words and their counts are those of the form's verses", () => {
  for (const { l, form } of lessons) {
    const words = form.examples.flatMap((e) => e.grid.flat()).map(String);
    for (const q of l.questions) {
      for (const c of q.choices || []) if (c.w) assert.ok(words.includes(String(c.w)), `${q.id} ${c.w}`);
      if (q.rule?.after?.[0]) assert.ok(words.includes(String(q.rule.after)), q.id);
    }
  }
});

test("the form's own verses obey its table", () => {
  for (const { form } of lessons.slice(0, 1)) for (const e of form.examples) for (const [a, b, c, d] of e.grid) {
    assert.ok(fits(form, "lead", a) && fits(form, "leadReply", b, a.slice(1)) && fits(form, "rhyme", c) && fits(form, "rhymeReply", d, c.slice(1)), a[0]);
  }
});

test("everything is in three languages, every name filled in, and no book is named", () => {
  for (const { c, l } of lessons) for (const [at, o] of [...texts(l, l.id), ...texts({ title: c.title, needs: c.needs }, c.id)]) for (const lang of LANGS) {
    assert.ok(o[lang]?.trim(), `${at} ${lang}`);
    const shown = fillText(o[lang], (k) => translate(lang, k), lang);
    assert.doesNotMatch(shown, /[{}]|part\.|nibab\./, `${at} ${lang}`);
    assert.doesNotMatch(shown, /ቍንቍኔ|ጎሐ|ፈለገ|ሞያ|\bbook|መጽሓፍ|መጽሐፍ|ገጽ/, `${at} ${lang}`);
  }
});

test("a wrong choice always says why", () => {
  for (const { l } of lessons) for (const q of l.questions) for (const c of q.choices || []) if (!c.right) assert.ok(LANGS.every((x) => c.why?.[x]), q.id);
});

test("table cells: four different choices, one right", () => {
  const { form } = lessons[0];
  for (let s = 1; s < 60; s++) for (const q of buildCells(form, 6, seeded(s))) {
    assert.equal(new Set(q.choices.map(String)).size, 4, q.id);
    assert.equal(q.choices.filter((c) => isCellRight(q, c)).length, 1, q.id);
  }
  assert.equal(tableQuestions(form).filter((q) => !q.answer).length, 2);
  for (const q of tableQuestions(form)) assert.ok(READINGS.includes(q.reading));
});

test("a miss comes back at the end; a finished lesson is kept", () => {
  assert.deepEqual(afterAnswer(["a", "b"], false), ["b", "a"]);
  assert.deepEqual(afterAnswer(["b", "a"], true), ["a"]);
  const order = { kind: "order" };
  assert.deepEqual(afterAnswer([order, "a"], false, false), ["a", order]);
  assert.deepEqual(afterAnswer([order, "a"], false, true), ["a"]);
  const { c, l, form } = lessons[5];
  assert.equal(buildPractice(l, form, seeded(3)).length, 7);
  const s = finishLesson(parseLearn(null), "Z1.1", 2, "2027-01-01");
  assert.equal(nextLesson(c, s.done).id, "Z1.2");
  assert.equal(doneCount(c, parseLearn(JSON.stringify(s)).done), 1);
  assert.equal(new Set(lessons.flatMap((x) => x.l.questions.map((q) => q.id))).size, lessons.flatMap((x) => x.l.questions).length);
  assert.equal(LESSON_BY_ID["Z1.6"].n, 6);
});

test("አማርኛ prefixes never meet another የ once the names are filled in", () => {
  const BAD = /[ለበከየ]የ(ቤት|መነሻ|[፩-፼])|የከ/;
  for (const { l } of lessons) for (const [at, o] of texts(l, l.id)) assert.doesNotMatch(fillText(o.am, (k) => translate("am", k), "am"), BAD, at);
  for (const key of Object.keys(STRINGS).filter((k) => k.startsWith("bet.after."))) {
    const after = translate("am", key);
    assert.doesNotMatch(translate("am", "bet.after", { what: after }), BAD, key);
    assert.doesNotMatch(translate("am", "learn.cellAfter", { part: translate("am", "part.rhymeReply"), after, reading: "ተነሽ" }), BAD, key);
  }
});

test("a finished lesson lights the day but is not taken for an አገባብ lesson", () => {
  const now = Date.now();
  const log = record({}, "learn", now);
  assert.deepEqual(log, { [dayKey(now)]: ["learn"] });
  assert.equal(agebabToday({ log }, now), agebabToday({ log: {} }, now));
});

test("a cell teachers differ on is never asked", () => {
  const { l, form } = lessons[5];
  const q = l.questions.find((x) => x.kind === "cells");
  assert.ok(tableQuestions(form).some((c) => c.id === q.except[0]));
  for (let s = 1; s < 80; s++) assert.ok(!buildPractice(l, form, seeded(s)).some((c) => q.except.includes(c.id)));
});
