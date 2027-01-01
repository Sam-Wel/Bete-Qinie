import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_TABLES, TYPE_KEYS, followOptions, leadOptions } from "../src/lib/keneMeters.js";
import { ruleFor } from "../src/lib/bet.js";
import { exampleForPoem, exampleLines, poemForExample } from "../src/lib/poems.js";
import { PART_KEYS } from "../src/lib/partNames.js";
import { STRINGS } from "../src/i18n/index.js";
import { POEM_STEP_ID, ROAD, decide, emptyRoad, noteCardDue, progressVerdict, roadNow, stepFor } from "../src/lib/road.js";
import { exampleState, typedOverExample } from "../src/lib/meaqeniExample.js";
import { stripHeadingRefs, stripPageRefs } from "../src/lib/bookRefs.js";

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const BET = json("../src/data/bet.json");
const AGEBAB = json("../src/data/agebab.json");

// every letter count /bet allows for a reading in a part, given the cell before it
const allowed = (type, cell, reading, prev) =>
  Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => {
    const row = [];
    if (prev) row[cell - 1] = ["x", ...prev];
    row[cell] = ["y", reading, n];
    return ruleFor(type, cell, row).fits;
  });
const bet = (reading) => (reading === "siyaf" ? "seyaf" : reading);

test("/bet and /meaqeni give the same ግእዝ ጉባኤ ቃና numbers", () => {
  const type = BET.types.find((t) => t.id === "geez-gubae-qana");
  for (const [side, first] of [["medeb", 0], ["mewqe", 2]]) {
    const table = DEFAULT_TABLES.qana[side];
    const leads = leadOptions(table);
    for (const lead of TYPE_KEYS) {
      assert.deepEqual(allowed(type, first, bet(lead)), leads[lead] ?? [], `${side} ${lead}`);
      for (const count of leads[lead] ?? []) {
        const follow = followOptions(table, lead, count);
        for (const next of TYPE_KEYS) {
          assert.deepEqual(allowed(type, first + 1, bet(next), [bet(lead), count]), follow[next] ?? [], `${side} ${lead} ${count} then ${next}`);
        }
      }
    }
  }
});

test("a ቅኔ is matched to its example on /bet, both ways", () => {
  const poem = { id: 74, content: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ ።<br />እኮኑ አጽባዕት እምነ አጽባዕት የዐቢ ፡፡" };
  const found = exampleForPoem(BET, poem.content);
  assert.equal(found.type.id, "geez-gubae-qana");
  assert.equal(poemForExample([{ id: 1, content: "ሌላ ቅኔ ።" }, poem], found.example).id, 74);
  assert.equal(exampleForPoem(BET, "ዝኾነ ካልእ ቅኔ እዚ ።"), null);
  assert.equal(exampleForPoem(BET, ""), null);
  // every example finds itself, and two that open alike are told apart by the rest
  for (const type of BET.types)
    for (const ex of type.examples || []) assert.ok(exampleForPoem(BET, exampleLines(ex).join("\n")), type.id);
});

test("every part name in the table has its three languages", () => {
  for (const key of Object.values(PART_KEYS)) assert.ok(STRINGS[`part.${key}`], key);
});

test("the road: ten steps, real lessons, the poem of ዜማ", () => {
  assert.equal(ROAD.length, 10);
  const ready = new Set(AGEBAB.outline.flatMap((p) => p.lessons).filter((l) => l.ready).map((l) => l.id));
  for (const s of ROAD) if (s.lesson) assert.ok(ready.has(s.lesson), s.lesson);
  const qine = readFileSync(new URL("../src/data/qine.js", import.meta.url), "utf8");
  assert.match(qine, new RegExp(`id: "rebi-segede"[^}]*blogId: ${POEM_STEP_ID}\\b`));
  assert.equal(stepFor("/agebab", { l: "sem-werq" }), "sem-werq");
  assert.equal(stepFor("/agebab", {}), null);
  assert.equal(stepFor("/bet", {}), "blocks");
  assert.equal(stepFor("/bet", { t: "geez-gubae-qana" }), "gubae");
  assert.equal(stepFor("/blog/74"), "poem");
  assert.equal(stepFor("/meaqeni"), "meaqeni");
});

test("the road is only for someone new, and stays theirs after step 1", () => {
  const fresh = decide(emptyRoad(), "anon", false);
  assert.equal(roadNow(fresh, "anon", {}).n, 1);
  assert.equal(decide(fresh, "anon", true), fresh); // decided once
  assert.equal(roadNow({ ...fresh, done: { qine: true } }, "anon", {}).n, 2);
  assert.equal(roadNow(fresh, "anon", { qine: { score: 5, total: 10 } }).n, 2);
  assert.equal(roadNow(fresh, "anon", { qine: {}, "some-other": {} }).n, 2); // "Next" leads off the road
  // signing in to an account with progress of its own gets the usual "Continue"
  assert.equal(roadNow(decide(fresh, "u1", true), "u1", {}), null);
  assert.equal(roadNow(fresh, "u1", {}), null); // not decided yet
  assert.equal(roadNow(decide(emptyRoad(), "anon", true), "anon", {}), null);
  assert.equal(roadNow({ started: { anon: true }, done: Object.fromEntries(ROAD.map((s) => [s.id, true])) }, "anon", {}), null);
});

test("page numbers are cut from prose for learners", () => {
  assert.equal(stripPageRefs("(ገጽ 292)።"), "።");
  assert.equal(stripPageRefs("in all (p292)."), "in all.");
  assert.equal(stripPageRefs("said of the subject (Mercurius is just, page 21) with no verb"), "said of the subject (Mercurius is just) with no verb");
  assert.equal(stripPageRefs("ሓረግ (ካብ ዕጣነ ሞገር ገጽ 295 ዝተወስደ)።"), "ሓረግ።");
  assert.equal(stripPageRefs("six (፮) letters"), "six (፮) letters");
  assert.equal(stripPageRefs("ዜማ ልክ (ካብ ጎሐ ጽባሕ ዘቅኔ)"), "ዜማ ልክ");
  const kept = "a time (ጎሐ ጽባሕ ዘቅኔ has ማድረጊያ 'ጊዜ')";
  assert.equal(stripPageRefs(kept), kept);
  for (const part of AGEBAB.outline) for (const l of ["en", "ti", "am"]) assert.doesNotMatch(stripPageRefs(part.name[l]), /ግስ\)|ዘቅኔ/);
});

test("a signed-in learner is judged only once every account read has succeeded", () => {
  const all = { words: true, lessons: true, posts: true };
  for (const miss of Object.keys(all)) assert.equal(progressVerdict({ signedIn: true, accountRead: { ...all, [miss]: false } }), null);
  assert.equal(progressVerdict({ signedIn: true, accountRead: all }), false);
  assert.equal(progressVerdict({ signedIn: true, accountRead: all, runs: [{ at: 1 }] }), true); // quiz only
  assert.equal(progressVerdict({ signedIn: false }), false);
  assert.equal(progressVerdict({ signedIn: false, draft: true }), true);
});

test("the morning-word card waits only for someone on the road", () => {
  const on = decide(emptyRoad(), "anon", false);
  assert.equal(noteCardDue(on, "anon", {}), false);
  assert.equal(noteCardDue({ ...on, done: { qine: true } }, "anon", {}), true);
  assert.equal(noteCardDue(decide(emptyRoad(), "u1", true), "u1", {}), true);
});

test("typing over the example keeps only the typed cell", () => {
  const cell = { type: null, count: null, text: "", skipped: false };
  const empty = [0, 1].map(() => ({ parts: [], slots: { s0: cell, s1: cell, s2: cell, s3: cell } }));
  assert.equal(exampleState(BET, empty)[1].slots.s0.text, "አኮኑ");
  const next = typedOverExample(empty, 0, "s1", "ቃለ");
  const words = next.flatMap((line) => Object.values(line.slots).map((v) => v.text));
  assert.deepEqual(words.filter(Boolean), ["ቃለ"]);
});

test("section headings lose their book's name, in the data as it is", () => {
  assert.equal(stripHeadingRefs("ፈለገ ግስ: the five voices"), "the five voices");
  assert.equal(stripHeadingRefs("በ: each reading (ጎሐ ጽባሕ ዘቅኔ)"), "በ: each reading");
  assert.equal(stripHeadingRefs("የበ ሙያ በቅኔ ቍንቍኔ"), "የበ ሙያ");
  assert.equal(stripHeadingRefs("The followers in ፈለገ ግስ"), "The followers");
});
