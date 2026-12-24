import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { allQuestions, buildQuiz, buildReview } from "../src/lib/agebabQuiz.js";
import { applyAnswer, applyScore, emptyProgress, makeStore, storageKey } from "../src/lib/agebabMistakes.js";

const root = new URL("..", import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const lesson = json("public/agebab/maesarya.json");
const glossary = json("src/data/agebab.json");
const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

test("a quiz has 10 questions, about half of them labels", () => {
  const qs = buildQuiz(lesson, glossary, { n: 10, rng: seeded(1) });
  assert.equal(qs.length, 10);
  assert.ok(qs.filter((q) => q.kind === "label").length >= 5);
  assert.ok(new Set(qs.map((q) => q.kind)).size >= 3);
});

test("every question has 4 distinct choices and its answer is one of them", () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const q of Object.values(allQuestions(lesson, glossary, seeded(seed))).flat()) {
      assert.equal(q.choices.length, 4, q.id);
      assert.equal(new Set(q.choices).size, 4, q.id);
      assert.ok(q.choices.includes(q.answer), q.id);
      // distinct as shown, too: no two choices read the same
      const shown = q.choices.map((c) => JSON.stringify(q.kind === "term" ? q.display[c].en : q.display[c]));
      assert.equal(new Set(shown.map((s) => (q.kind === "table" ? JSON.parse(s)?.en ?? s : s))).size, 4, q.id);
    }
  }
});

test("ids are stable across runs and unique within a lesson", () => {
  const ids = (seed) => Object.values(allQuestions(lesson, glossary, seeded(seed))).flat().map((q) => q.id).sort();
  assert.deepEqual(ids(1), ids(2));
  assert.equal(new Set(ids(1)).size, ids(1).length);
  assert.match(ids(1).find((id) => id.endsWith(":label")), /^maesarya:ex\d+\.\d+\.\d+:w\d+:label$/);
});

test("a label question is a labelled word, and its choices are labels", () => {
  const q = allQuestions(lesson, glossary, seeded(3)).label[0];
  assert.equal(q.answer, q.example.words[q.target].label);
});

test("a short lesson falls back to the glossary for distractors", () => {
  const tiny = { id: "x", sections: [{ blocks: [{ type: "examples", items: [{ en: "a", page: 1, words: [{ w: "ኣ", label: "ማእ" }, { w: "ብ", label: "ባቤ" }] }] }] }] };
  const [q] = allQuestions(tiny, glossary, seeded(1)).label;
  assert.equal(q.choices.length, 4);
  assert.ok(q.choices.includes("ማእ"));
});

test("a review rebuilds the missed questions by id, with the same answers", () => {
  const qs = buildQuiz(lesson, glossary, { n: 10, rng: seeded(5) });
  const mistakes = qs.slice(0, 4).map((q) => ({ id: q.id, lesson: "maesarya" }));
  const again = buildReview(mistakes, { maesarya: lesson }, glossary, { rng: seeded(9) });
  assert.deepEqual(again.map((q) => q.id), qs.slice(0, 4).map((q) => q.id));
  assert.deepEqual(again.map((q) => q.answer), qs.slice(0, 4).map((q) => q.answer));
  assert.deepEqual(buildReview([{ id: "nope", lesson: "maesarya" }, { id: "a", lesson: "other" }], { maesarya: lesson }, glossary), []);
});

test("mistakes: a wrong answer adds it, a repeat resets its streak, two right in review clear it", () => {
  const q = { id: "maesarya:ex0.0.0:w0:label", lesson: "maesarya", kind: "label", answer: "ማእ" };
  let p = emptyProgress();
  p = applyAnswer(p, q, "ባቤ", { now: 1 });
  assert.deepEqual(p.mistakes, [{ id: q.id, lesson: "maesarya", kind: "label", wrongChoice: "ባቤ", answer: "ማእ", missedAt: 1, streak: 0 }]);
  p = applyAnswer(p, q, "ማእ", { review: true });
  assert.equal(p.mistakes[0].streak, 1);
  p = applyAnswer(p, q, "ሰምዕ", { now: 2 }); // wrong again: streak back to 0, still one record
  assert.equal(p.mistakes.length, 1);
  assert.equal(p.mistakes[0].streak, 0);
  p = applyAnswer(p, q, "ማእ", { review: true });
  p = applyAnswer(p, q, "ማእ", { review: true });
  assert.deepEqual(p.mistakes, []);
});

test("a right answer outside review changes nothing", () => {
  const q = { id: "a", lesson: "l", kind: "label", answer: "x" };
  const p = applyAnswer(emptyProgress(), q, "y");
  assert.equal(applyAnswer(p, q, "x"), p);
  assert.equal(applyAnswer(p, q, "x").mistakes[0].streak, 0);
});

test("the best score per lesson only goes up", () => {
  let p = applyScore(emptyProgress(), "maesarya", 6, 10);
  p = applyScore(p, "maesarya", 4, 10);
  assert.equal(p.best.maesarya.score, 6);
  p = applyScore(p, "maesarya", 9, 10);
  assert.equal(p.best.maesarya.score, 9);
});

test("the store keeps progress under a key per user, and 'anon' without one", async () => {
  const mem = new Map();
  const storage = { getItem: async (k) => mem.get(k) ?? null, setItem: async (k, v) => void mem.set(k, v) };
  assert.equal(storageKey(undefined), "agebab.progress.v1.anon");
  const a = makeStore(storage, "u1");
  await a.save(applyScore(emptyProgress(), "maesarya", 7, 10));
  assert.equal((await a.load()).best.maesarya.score, 7);
  assert.deepEqual(await makeStore(storage, undefined).load(), emptyProgress());
});
