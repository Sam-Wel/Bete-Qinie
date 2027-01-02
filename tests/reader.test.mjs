// ንባበ ቅኔ: the notes agree with the verses, and nothing is shown that nothing stands behind.
import assert from "node:assert/strict";
import test from "node:test";
import { CAVEATS, NOTES } from "../src/data/reader.js";
import { translate } from "../src/i18n/index.js";
import { buildPractice } from "../src/lib/learn.js";
import { VERSES, VERSE_BY_ID, explained, layout, readKey, stepsOf, verseOf } from "../src/lib/reader.js";

const LANGS = ["en", "ti", "am"];
const BOOK = /ቍንቍኔ|ጎሐ|ፈለገ ግ|ሞያ|\bbook|መጽሓ[ፍፉ]|መጽሐ[ፍፉ]|ገጽ [0-9፩-፼]/;
function texts(o, at = "", out = []) {
  if (Array.isArray(o)) o.forEach((v, i) => texts(v, `${at}/${i}`, out));
  else if (o && typeof o === "object") {
    if (LANGS.some((l) => typeof o[l] === "string")) out.push([at, o]);
    else for (const [k, v] of Object.entries(o)) texts(v, `${at}/${k}`, out);
  }
  return out;
}

test("the words of the notes are the words of the verse, in order", () => {
  for (const [id, n] of Object.entries(NOTES)) {
    const v = VERSE_BY_ID[id];
    assert.ok(v, id);
    const rows = layout(v);
    assert.deepEqual(rows.map((r) => r.flat().map((w) => w.g).join(" ")), v.lines, id);
    assert.deepEqual(rows.flat(2).map((w) => w.i), n.words.map((_, i) => i), id);
    if (v.ex.grid) assert.deepEqual(n.words.map((w) => w.g), v.ex.grid.flat().map((c) => c[0]), id);
    // each ሙያ is of a piece of its own word (መንፈቅ stands in the verse as መንፈቀ)
    for (const w of n.words) for (const m of w.muya) assert.ok(w.g.includes(m.g.slice(0, -1) || m.g), `${id} ${m.g}`);
    assert.ok(n.words.some((w) => w.side === "sem") && n.words.some((w) => w.side === "werq"), id);
  }
});

test("everything is in three languages and no book is named", () => {
  for (const [id, n] of Object.entries(NOTES)) for (const [at, o] of texts({ ...n, ref: undefined, zema: undefined }, id)) for (const l of LANGS) {
    assert.ok(o[l]?.trim(), `${at} ${l}`);
    assert.doesNotMatch(o[l], BOOK, `${at} ${l}`);
    if (l === "am") assert.doesNotMatch(o[l], /[ለበከየ]የ(ቤት|መነሻ|[፩-፼])|የከ/, at);
  }
  for (const v of VERSES) for (const [at, o] of texts({ tr: v.ex.tr, sem: v.ex.sem, werq: v.ex.werq, caveat: v.caveat || {} }, v.id)) for (const l of LANGS) {
    assert.ok(o[l]?.trim(), `${at} ${l}`);
    assert.doesNotMatch(o[l], BOOK, `${at} ${l}`);
  }
  for (const id of Object.keys(CAVEATS)) assert.ok(VERSE_BY_ID[id], id);
  for (const n of Object.values(NOTES)) for (const l of LANGS) assert.notEqual(translate(l, n.why.title), n.why.title);
});

test("the questions have one right answer and every wrong one says why", () => {
  const ids = [];
  for (const n of Object.values(NOTES)) {
    assert.equal(buildPractice(n).length, 3);
    for (const q of n.questions) {
      ids.push(q.id);
      assert.equal(q.choices.filter((c) => c.right).length, 1, q.id);
      for (const c of q.choices) if (!c.right) assert.ok(LANGS.every((l) => c.why[l]), q.id);
    }
  }
  assert.equal(new Set(ids).size, ids.length);
});

test("a step is there only when something stands behind it", () => {
  assert.equal(VERSES.length, 17);
  assert.equal(new Set(VERSES.map(readKey)).size, 17);
  assert.deepEqual(stepsOf(VERSE_BY_ID["geez-gubae-qana.0"]), ["words", "muya", "wax", "story", "measure", "ask"]);
  assert.deepEqual(stepsOf(VERSE_BY_ID["ezl-gubae-qana.0"]), ["words", "muya", "wax", "story", "ask"]);
  assert.deepEqual(stepsOf(VERSE_BY_ID["mibezhu.0"]), ["meaning", "story"]);
  const bare = { ...VERSE_BY_ID["mibezhu.0"], ex: { lines: ["ሀ"], tr: {} } };
  assert.ok(!explained(bare));
  assert.deepEqual(stepsOf(bare), ["meaning"]);
  assert.equal(verseOf(VERSES[3].ex), VERSES[3]);
  for (const v of VERSES) for (const s of stepsOf(v)) for (const l of LANGS) assert.notEqual(translate(l, `read.step.${s}`), `read.step.${s}`);
});
