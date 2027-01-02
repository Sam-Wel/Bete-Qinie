// G2: the past of a verb, checked against the 80 forms printed in ፈለገ ግስ 637–638.
import assert from "node:assert/strict";
import test from "node:test";
import { QETELE } from "../src/data/learnQetele.js";
import { buildPractice } from "../src/lib/learn.js";
import { PERSONS, VERBS, askForm, askWho, buildForms, buildSpell, past, whoDid } from "../src/lib/pastTense.js";

const PRINTED = {
  ውእቱ: "ቀተለ ቀደሰ ተንበለ ማሕረከ ጦመረ ባረከ ክህለ ሴሰየ",
  ውእቶሙ: "ቀተሉ ቀደሱ ተንበሉ ማሕረኩ ጦመሩ ባረኩ ክህሉ ሴሰዩ",
  ይእቲ: "ቀተለት ቀደሰት ተንበለት ማሕረከት ጦመረት ባረከት ክህለት ሴሰየት",
  ውእቶን: "ቀተላ ቀደሳ ተንበላ ማሕረካ ጦመራ ባረካ ክህላ ሴሰያ",
  አንተ: "ቀተልከ ቀደስከ ተንበልከ ማሕረከ ጦመርከ ባረከ ክህልከ ሴሰይከ",
  አንትሙ: "ቀተልክሙ ቀደስክሙ ተንበልክሙ ማሕረክሙ ጦመርክሙ ባረክሙ ክህልክሙ ሴሰይክሙ",
  አንቲ: "ቀተልኪ ቀደስኪ ተንበልኪ ማሕረኪ ጦመርኪ ባረኪ ክህልኪ ሴሰይኪ",
  አንትን: "ቀተልክን ቀደስክን ተንበልክን ማሕረክን ጦመርክን ባረክን ክህልክን ሴሰይክን",
  አነ: "ቀተልኩ ቀደስኩ ተንበልኩ ማሕረኩ ጦመርኩ ባረኩ ክህልኩ ሴሰይኩ",
  ንሕነ: "ቀተልነ ቀደስነ ተንበልነ ማሕረክነ ጦመርነ ባረክነ ክህልነ ሴሰይነ",
};
const ALL = PERSONS.map((p) => p.id);
const LANGS = ["en", "ti", "am"];
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const whole = (o, at) => { for (const l of LANGS) { assert.ok(typeof o === "string" || o[l]?.trim(), at); assert.doesNotMatch(typeof o === "string" ? o : o[l], /undefined|\[object|፦ ፦|\.\.|።።/, at); } };

test("all 80 printed forms", () => {
  const verbs = PRINTED.ውእቱ.split(" ");
  assert.deepEqual(Object.keys(PRINTED), ALL);
  for (const p of ALL) assert.equal(verbs.map((v) => past(v, p)).join(" "), PRINTED[p], p);
  assert.deepEqual(whoDid("ባረከ", "ባረከ"), ["ውእቱ", "አንተ"]);
  assert.deepEqual(whoDid("ባረከ", "ባረኩ"), ["ውእቶሙ", "አነ"]);
  assert.equal(past("ሐነጸ", "አነ"), "ሐነጽኩ");
  assert.equal(past("ሰበከ", "አንትሙ"), "ሰበክሙ");
});

test("every made question is whole, and right about itself", () => {
  let s = 1;
  for (const v of Object.keys(VERBS)) for (const p of ALL) for (const ask of [askForm, askWho]) {
    const q = ask(v, p, ALL, seeded(++s));
    whole(q.prompt, q.id);
    const shown = q.choices.map((c) => JSON.stringify(c.text));
    assert.equal(new Set(shown).size, shown.length, q.id);
    assert.equal(q.choices.length >= 4, true, q.id);
    for (const c of q.choices) {
      whole(c.text, q.id);
      whole(c.why, q.id);
      if (ask === askForm) assert.equal(Boolean(c.right), c.text === past(v, p), q.id);
      else assert.equal(Boolean(c.right), past(v, c.text.en.split(" (")[0]) === past(v, p), q.id);
    }
    const sp = buildSpell({ id: "x", verb: v, person: p }, seeded(s));
    assert.equal(sp.given + sp.answer.join(""), past(v, p));
    assert.ok(sp.answer.every((ch) => sp.tray.includes(ch)) && sp.answer.length <= 3 && new Set(sp.tray).size === sp.tray.length, `${v} ${p}`);
    assert.equal(new Set(sp.answer).size, sp.answer.length);
    whole(sp.prompt, v); whole(sp.why, v);
  }
});

test("a sitting never asks the same form twice and is as long as the lesson says", () => {
  for (let s = 1; s < 60; s++) for (const l of QETELE.lessons) {
    const qs = buildPractice(l, undefined, seeded(s));
    const spelled = qs.filter((q) => q.kind === "spell").map((q) => q.given + q.answer.join(""));
    for (const q of qs) {
      assert.doesNotMatch(q.id, /^form:.*:ውእቱ$/, "the verb itself would be the answer");
      if (/^(form|who):/.test(q.id)) assert.ok(!spelled.includes(q.id.startsWith("who") ? q.id.split(":")[2] : past(...q.id.split(":").slice(1))), q.id);
    }
    assert.equal(qs.length, l.questions.reduce((n, q) => n + (q.kind === "forms" ? q.n : 1), 0), l.id);
    assert.equal(new Set(qs.map((q) => q.id)).size, qs.length, l.id);
  }
  assert.equal(new Set(buildForms({ verbs: ["ባረከ"], n: 8 }, seeded(5)).map((q) => q.id)).size, 8);
});
