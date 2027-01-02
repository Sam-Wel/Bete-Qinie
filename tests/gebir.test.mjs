// The ገቢር of a noun: against the pairs printed in ነገረ ቅኔ 20–22 and ፈለገ ግስ 639–640.
import assert from "node:assert/strict";
import test from "node:test";
import { GEBIR } from "../src/data/learnGebir.js";
import { NOUNS, askGebir, askRole, buildMend, changes, gebir } from "../src/lib/gebir.js";
import { buildPractice } from "../src/lib/learn.js";

const PRINTED = "ከንቱ ከንቶ ኵሉ ኵሎ ባሕቲቱ ባሕቲቶ ብእሲ ብእሴ ከይሲ ከይሴ መሐሪ መሐሬ ሰብእ ሰብአ ቤት ቤተ ጥበብ ጥበበ ነቢይ ነቢየ ሰማዕት ሰማዕተ ደብተራ ደብተራ ሐራ ሐራ መከራ መከራ ቅዳሴ ቅዳሴ ስባሔ ስባሔ ዝማሬ ዝማሬ ከበሮ ከበሮ መሰንቆ መሰንቆ ዳዕሮ ዳዕሮ ፀሩ ፀሮ አንበሳ አንበሳ ቤቱ ቤቶ ማይ ማየ ኅብስት ኅብስተ ግብፅ ግብፀ ጽርዕ ጽርዐ ሕንድ ሕንደ ምስር ምስረ ቅምር ቅምረ".split(" ");
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const whole = (o) => { for (const l of ["en", "ti", "am"]) assert.ok(o[l]?.trim() && !/undefined/.test(o[l]), JSON.stringify(o)); };

test("the printed pairs", () => {
  for (let i = 0; i < PRINTED.length; i += 2) assert.equal(gebir(PRINTED[i]), PRINTED[i + 1]);
});

test("every made question is whole, with one right answer", () => {
  let s = 1;
  for (const w of Object.keys(NOUNS)) for (const q of [askGebir(w, seeded(++s)), askRole(w, w), askRole(w, gebir(w))]) {
    whole(q.prompt);
    assert.equal(q.choices.filter((c) => c.right).length, 1, q.id);
    assert.equal(new Set(q.choices.map((c) => JSON.stringify(c.text))).size, q.choices.length, q.id);
    for (const c of q.choices) whole(c.why);
    if (q.id.startsWith("gebir")) assert.ok(q.choices.length === 4 && q.choices.some((c) => c.text === w), q.id);
  }
  assert.ok(askRole("ብእሲ", "ብእሴ").choices[1].right && askRole("ብእሲ", "ብእሲ").choices[0].right && askRole("ከበሮ", "ከበሮ").choices[2].right);
});

test("a mended line is the lesson's own, and a sitting asks no word twice", () => {
  const mends = GEBIR.lessons.flatMap((l) => l.questions.filter((q) => q.kind === "mend"));
  assert.deepEqual(mends.map((q) => buildMend(q)).map((q) => q.given + q.answer.join("")), ["ድንግል ቀድሐት ማየ", "ሐነጸ ቤቶ", "ቀተለ ከይሴ", "በድንግል ተቀድሐ ማይ", "ጳውሎስ ሰበከ ወንጌለ"]);
  for (const q of mends) assert.ok(buildMend(q).tray.includes(buildMend(q).answer[0]) && NOUNS[q.word] && (q.want === "tegebro" || changes(q.word)));
  for (let s = 1; s < 60; s++) for (const l of GEBIR.lessons) {
    const qs = buildPractice(l, undefined, seeded(s));
    assert.equal(qs.length, l.questions.reduce((n, q) => n + (q.kind === "endings" ? q.n : 1), 0), l.id);
    assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
    const made = qs.filter((q) => /^(gebir|role):/.test(q.id)).map((q) => q.id.split(":")[1]);
    if (l.id === "G3.3") assert.ok(made.filter((w) => NOUNS[w] && !changes(w)).length >= 2, "two words that do not change");
  }
});
