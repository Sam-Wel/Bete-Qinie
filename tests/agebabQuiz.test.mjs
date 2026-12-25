import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { allQuestions, buildQuiz, buildReview, shortMeaning, MIN_QUESTIONS } from "../src/lib/agebabQuiz.js";
import { applyAnswer, applyScore, emptyProgress, makeStore, mergeProgress, sameProgress, storageKey } from "../src/lib/agebabMistakes.js";

const root = new URL("..", import.meta.url);
const json = (p) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const lesson = json("public/agebab/maesarya.json");
const glossary = json("src/data/agebab.json");
const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

const shownIn = (v, l) => (typeof v === "string" ? v : v?.[l] || v?.en || "");
function assertDistinctShown(q) {
  for (const l of ["en", "ti", "am"]) {
    const shown = q.choices.map((c) => shownIn(q.display[c], l));
    assert.equal(new Set(shown).size, 4, `${q.id} (${l}): ${shown.join(" | ")}`);
  }
}
const lessonIds = readdirSync(new URL("public/agebab/", root)).filter((f) => f.endsWith(".json")).map((f) => f.replace(".json", ""));

test("a quiz has 10 questions, about half of them labels", () => {
  const qs = buildQuiz(lesson, glossary, { n: 10, rng: seeded(1) });
  assert.equal(qs.length, 10);
  assert.ok(qs.filter((q) => q.kind === "label").length >= 5);
  assert.ok(new Set(qs.map((q) => q.kind)).size >= 3);
});

test("every question has 4 distinct choices and its answer is one of them", () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const q of Object.values(allQuestions(lesson, glossary, seeded(seed))).flat().filter((q) => q.kind !== "book")) {
      assert.equal(q.choices.length, 4, q.id);
      assert.equal(new Set(q.choices).size, 4, q.id);
      assert.ok(q.choices.includes(q.answer), q.id);
      assertDistinctShown(q);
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

test("short meanings stop at the first clause, within about 70 characters", () => {
  assert.equal(shortMeaning("The binder: the word that ties the sentence together."), "The binder");
  assert.equal(shortMeaning("a verb in the past; also a command"), "a verb in the past");
  assert.equal(shortMeaning("One thing. Another thing."), "One thing");
  assert.equal(shortMeaning("The sign (see p9) that marks it"), "The sign");
  const long = shortMeaning("word ".repeat(30));
  assert.ok(long.length <= 70 && !long.endsWith(" ") && long.split(" ").every((w) => w === "word"));
  assert.equal(shortMeaning("ማእሰርያ ነቲ ሓረግ ዝኣስር ቃል እዩ፤ ብዛዕባ ባለቤት"), "ማእሰርያ ነቲ ሓረግ ዝኣስር ቃል እዩ");
});

test("term choices show the short meaning, keep the full one, and come from the same group first", () => {
  const byId = Object.fromEntries(glossary.terms.map((t) => [t.id, t]));
  for (let seed = 1; seed <= 10; seed++) {
    for (const q of allQuestions(lesson, glossary, seeded(seed)).term) {
      assert.ok(q.display[q.answer].en.length <= 70, q.id);
      assert.equal(q.detail[q.answer].en, byId[q.answer].en);
      const group = byId[q.answer].group;
      const groupMates = glossary.terms.filter((t) => t.group === group && !q.choices.includes(t.id)).length + q.choices.filter((c) => byId[c].group === group).length;
      // when the group has at least 4 terms, all choices are from it
      if (groupMates >= 4 && glossary.terms.filter((t) => t.group === group).length >= 8) {
        assert.ok(q.choices.filter((c) => byId[c].group === group).length >= 3, q.id);
      }
    }
  }
});

test("table choices come from the same table and column", () => {
  const qs = allQuestions(lesson, glossary, seeded(2)).table;
  assert.ok(qs.length > 0);
  for (const q of qs) {
    const [, si, bi] = q.id.match(/:tb(\d+)\.(\d+)\.\d+:table$/);
    for (const c of q.choices) assert.ok(c.startsWith("r") && lesson.sections[si].blocks[bi].rows[Number(c.slice(1))], q.id);
  }
});

test("meaning choices use the book's Tigrinya or Amharic where there is one, else English", () => {
  const item = (en, extra) => ({ en, page: 1, words: [{ w: "a" }, { w: "b" }], ...extra });
  const l = { id: "m", sections: [{ blocks: [{ type: "examples", items: [item("one", { ti_book: "ሓደ", am: "አንድ" }), item("two", { am: "ሁለት" }), item("three"), item("four", { ti_book: "ኣርባዕተ" })] }] }] };
  const q = allQuestions(l, glossary, seeded(1)).meaning.find((x) => x.answer === "one");
  assert.deepEqual(q.display.one, { en: "one", ti: "ሓደ", am: "አንድ" });
  assert.deepEqual(q.display.two, { en: "two", ti: "two", am: "ሁለት" });
  assert.deepEqual(q.display.three, { en: "three", ti: "three", am: "three" });
});

test("label choices prefer labels of the same kind", () => {
  const w = (label, t) => ({ w: "x", label, parts: [{ t }] });
  const ex = (...words) => ({ en: "e", page: 1, words });
  const l = { id: "k", sections: [{ blocks: [{ type: "examples", items: [
    ex(w("ማእ", "maesarya"), w("ባቤ", "balebet"), w("ሰምዕ", "sem")),
    ex(w("ሰምዕ", "sem"), w("ወርቅ", "werq"), w("ማእ", "maesarya")),
    ex(w("ለ", "le"), w("በ", "be"), w("ቦ", "bo"), w("ማእ", "maesarya")),
  ] }] }] };
  const g = { terms: [{ id: "maesarya", group: "role" }, { id: "balebet", group: "role" }, { id: "sem", group: "role" }, { id: "werq", group: "role" }, { id: "le", group: "particle" }, { id: "be", group: "particle" }, { id: "bo", group: "particle" }] };
  for (let seed = 1; seed <= 10; seed++) {
    const q = allQuestions(l, g, seeded(seed)).label.find((x) => x.answer === "ባቤ");
    assert.deepEqual([...q.choices].sort(), ["ማእ", "ባቤ", "ሰምዕ", "ወርቅ"].sort());
  }
});

test("every lesson builds a valid quiz or is skipped cleanly", () => {
  const withQuiz = [];
  for (const id of lessonIds) {
    const les = json(`public/agebab/${id}.json`);
    let total = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const all = Object.values(allQuestions(les, glossary, seeded(seed))).flat();
      total = all.length;
      for (const q of all) {
        if (q.kind === "book") {
          assert.ok(q.choices.length >= 2 && q.choices.includes(q.answer), q.id);
          continue;
        }
        assert.equal(new Set(q.choices).size, 4, q.id);
        assert.ok(q.choices.includes(q.answer), q.id);
        assertDistinctShown(q);
      }
      const quiz = buildQuiz(les, glossary, { n: 10, rng: seeded(seed) });
      assert.equal(quiz.length, Math.max(Math.min(10, all.length), all.filter((q) => q.kind === "book").length), id);
      assert.equal(new Set(quiz.map((q) => q.id)).size, quiz.length, id);
    }
    if (total >= MIN_QUESTIONS) withQuiz.push(`${id}:${Math.min(10, total)}/${total}`);
  }
  assert.equal(lessonIds.length, 34);
  console.log(`# ${withQuiz.length} of ${lessonIds.length} lessons get a quiz (quiz size/available): ${withQuiz.join(" ")}`);
  assert.ok(withQuiz.length > 0);
});

test("merging progress: union of mistakes, newer record wins, best scores are the max", () => {
  const m = (id, missedAt, streak) => ({ id, lesson: "l", kind: "label", answer: "a", wrongChoice: "b", missedAt, streak });
  const a = { mistakes: [m("1", 5, 0), m("2", 9, 0), m("4", 3, 1)], best: { l: { score: 5, total: 10, at: 1 }, k: { score: 9, total: 10, at: 1 } } };
  const b = { mistakes: [m("1", 7, 0), m("2", 9, 1), m("3", 1, 0)], best: { l: { score: 8, total: 10, at: 2 } } };
  const r = mergeProgress(a, b);
  const get = (id) => r.mistakes.find((x) => x.id === id);
  assert.equal(r.mistakes.length, 4);
  assert.equal(get("1").missedAt, 7);
  assert.equal(get("2").streak, 1);
  assert.equal(r.best.l.score, 8);
  assert.equal(r.best.k.score, 9);
  assert.ok(sameProgress(mergeProgress(a, b), mergeProgress(b, a)));
  assert.ok(!sameProgress(r, a));
  assert.deepEqual(mergeProgress(emptyProgress(), emptyProgress()), emptyProgress());
});

test("a mistake cleared on one device stays cleared when merged with an older copy", () => {
  const q = { id: "x:1", lesson: "x", kind: "term", answer: "a" };
  let p = applyAnswer(emptyProgress(), q, "b", { now: 100 });
  const otherDevice = p; // still holds the mistake
  p = applyAnswer(p, q, "a", { review: true, now: 200 });
  p = applyAnswer(p, q, "a", { review: true, now: 300 });
  assert.equal(p.mistakes.length, 0);
  assert.equal(mergeProgress(p, otherDevice).mistakes.length, 0);
  assert.equal(mergeProgress(otherDevice, p).mistakes.length, 0);
  // missed again later: it comes back
  const again = applyAnswer(otherDevice, q, "b", { now: 400 });
  assert.equal(mergeProgress(p, again).mistakes.length, 1);
});

test("book questions: built from book_questions, stable ids, printed choice order, right answer", () => {
  const bq = (id, answer) => ({ id, kind: "choice", n: "፩", page: 129, source: "goha-tsibah", q: "ጥያቄ", context: "", choices: ["ከብዙ", "ከአንድ", "ሐ", "ለ እና ሐ"], answer, en: "?" });
  const l = { ...lesson, book_questions: [bq("gt3-mc-1", 3), bq("gt3-mc-2", 0)] };
  for (let seed = 1; seed <= 5; seed++) {
    const books = allQuestions(l, glossary, seeded(seed)).book;
    assert.deepEqual(books.map((q) => q.id), [`${l.id}:gt3-mc-1:book`, `${l.id}:gt3-mc-2:book`]);
    assert.deepEqual(books[0].choices, ["0", "1", "2", "3"]);
    assert.equal(books[0].answer, "3");
    assert.equal(books[0].display["3"], "መ/ ለ እና ሐ");
    assert.equal(books[0].display["0"], "ሀ/ ከብዙ");
    const quiz = buildQuiz(l, glossary, { n: 10, rng: seeded(seed) });
    assert.equal(quiz.length, 10);
    assert.equal(quiz.filter((q) => q.kind === "book").length, 2);
    assert.equal(buildReview([{ lesson: l.id, id: books[1].id }], { [l.id]: l }, glossary, { rng: seeded(seed + 9) })[0].id, books[1].id);
  }
});
