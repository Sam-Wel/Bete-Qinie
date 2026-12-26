import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { bank, seeded } from "./helpers.mjs";
import {
  HEAD_ORDER,
  LOOK_ALIKE,
  bookGloss,
  dayVerse,
  glossesOf,
  headTableWord,
  withHeadTable,
  buildLexicon,
  formParts,
  formsByName,
  headItems,
  headPattern,
  headQuestion,
  headsOf,
  headMarks,
  foldGeez,
  meaningItems,
  isRightHead,
  linkToBank,
  pickBalanced,
  isDailyLimit,
  wordKind,
  isDraft,
  creditLabel,
  creditsOf,
  newSearchRows,
} from "../src/lib/lexicon.js";

// A slice of the real data-v0.3.0 release (all 8 heads, words the verbs fixture
// also has, ሠየበ printed under two heads, ለሕሐ with an open question), in the shape
// of the lexicon_current_words view.
const fixture = JSON.parse(readFileSync(new URL("./fixtures/lexicon.json", import.meta.url), "utf8"));
const lexicon = buildLexicon(fixture.rows, fixture.heads);
const links = linkToBank(lexicon, bank);
const items = headItems(lexicon, links);

test("a word's heads come in head order with the book's mark", () => {
  assert.deepEqual(headsOf(lexicon.byId.shayaba), [
    { head: "ቀተለ", mark: "ቀ·ተ" },
    { head: "ቀደሰ", mark: "ቀ·ደ" },
  ]);
});

test("the book's Amharic gloss is there when the app has no meaning", () => {
  assert.equal(bookGloss(lexicon.byId.shayaba), "ሸበተ የሰው ብቻ");
});

test("lexicon words link to the app's verbs by spelling", () => {
  const appWords = new Set(bank.words.map((e) => e.word));
  const expected = lexicon.words.filter((w) => w.spellings.some((s) => appWords.has(s))).length;
  assert.equal(Object.keys(links).length, expected);
  for (const [id, entry] of Object.entries(links)) assert.ok(lexicon.byId[id].spellings.includes(entry.word));
});

test("words with open questions are not asked", () => {
  assert.ok(lexicon.byId.lahha.openQuestions.length > 0);
  assert.equal(items.some((i) => i.lexId === "lahha"), false);
  for (const i of items) assert.equal(i.word.openQuestions.length, 0);
});

test("a spelling printed under two heads accepts both", () => {
  const twoHeads = items.find((i) => i.key === "shayaba:ሠየበ");
  assert.deepEqual(twoHeads.answers, ["ቀተለ", "ቀደሰ"]);
  assert.deepEqual(items.find((i) => i.key === "shayaba:ሤበ").answers, ["ቀተለ"]);

  const q = headQuestion(twoHeads, "hard", seeded(3));
  assert.equal(q.options.length, 8);
  assert.ok(isRightHead(q, q.options.indexOf("ቀተለ")));
  assert.ok(isRightHead(q, q.options.indexOf("ቀደሰ")));
  assert.equal(isRightHead(q, q.options.indexOf("ባረከ")), false);
});

test("easy never pairs look-alikes; medium always does; exactly one option is right", () => {
  const random = seeded(7);
  for (const item of items.filter((i) => i.answers.length === 1)) {
    const easy = headQuestion(item, "easy", random);
    assert.equal(easy.options.length, 4);
    assert.equal(new Set(easy.options).size, 4);
    assert.equal(easy.options.filter((_, i) => isRightHead(easy, i)).length, 1);
    const twin = LOOK_ALIKE[item.answers[0]];
    if (twin) {
      assert.equal(easy.options.includes(twin), false, `${item.form}: easy shows the look-alike ${twin}`);
      const medium = headQuestion(item, "medium", random);
      assert.ok(medium.options.includes(twin), `${item.form}: medium leaves out the look-alike ${twin}`);
      assert.equal(medium.options.length, 4);
    }
    assert.ok(easy.options.every((h) => HEAD_ORDER.includes(h)));
  }
});

test("rounds have no repeats and today's words come first", () => {
  const random = seeded(11);
  const round = pickBalanced(items, 10, random);
  assert.equal(round.length, 10);
  assert.equal(new Set(round.map((i) => i.lexId)).size, 10);

  const linked = items.filter((i) => i.entry);
  const prefer = new Set(linked.slice(0, 3).map((i) => i.entry.id));
  const withToday = pickBalanced(items, 10, seeded(5), prefer);
  for (const id of prefer) assert.ok(withToday.some((i) => i.entry?.id === id));
});

test("rare heads come up more often than their share of the verbs", () => {
  const common = Array.from({ length: 90 }, (_, n) => ({ lexId: `a${n}`, answers: ["ቀተለ"], entry: null }));
  const rare = Array.from({ length: 10 }, (_, n) => ({ lexId: `b${n}`, answers: ["ጦመረ"], entry: null }));
  const random = seeded(21);
  let rareCount = 0;
  let total = 0;
  for (let round = 0; round < 300; round++) {
    const picked = pickBalanced([...common, ...rare], 5, random);
    rareCount += picked.filter((i) => i.answers[0] === "ጦመረ").length;
    total += picked.length;
  }
  const share = rareCount / total;
  assert.ok(share > 0.15 && share < 0.4, `ጦመረ share ${share.toFixed(2)} (10% of the verbs; √-weighting aims at ~25%)`);
});

test("a head's pattern comes from the head tables", () => {
  assert.deepEqual(headPattern(lexicon, "ቀተለ").map((s) => s.forms), [["ቀተለ"], ["ይቀትል"], ["ይቅትል"], ["ቀቲል", "ቀቲሎት"]]);
  assert.deepEqual(headPattern(lexicon, "ቀደሰ").map((s) => s.forms[0]), ["ቀደሰ", "ይቄድስ", "ይቀድስ", "ቀድሶ"]);
  assert.deepEqual(headPattern(lexicon, "nope"), []);
});

test("forms are grouped by name in ርባታ order", () => {
  const groups = formsByName([
    { form: "ሥዩብ", slot: "wusta_m_sg", traditional_name: "ውስጠ ዘ" },
    { form: "ሠየበ", slot: "perfect", traditional_name: "ሓላፊ አንቀጽ" },
    { form: "ሠያብ", slot: "wusta_m_sg", traditional_name: "ውስጠ ዘ" },
    { form: "መሠይብ", slot: "baed_qitsl", traditional_name: "ባዕድ ቅጽል" },
    { form: "ሥዩባት", slot: "wusta_f_pl", traditional_name: "ውስጠ ዘ" },
  ]);
  assert.deepEqual(groups.map((g) => g.slot), ["perfect", "wusta_m_sg", "wusta_f_pl", "baed_qitsl"]);
  assert.deepEqual(groups[1].forms, ["ሥዩብ", "ሠያብ"]);
  assert.equal(groups[2].label, "ውስጠ ዘ · ለሴት በብዙ");
});

test("every form gets a Ge'ez name, and the ርባታ splits into its three parts", () => {
  const forms = [
    { form: "ሐረመ", slot: "perfect", traditional_name: "ሓላፊ አንቀጽ" },
    { form: "የሐርም", slot: "imperfect", traditional_name: null },
    { form: "ሕሩም", slot: "wusta_m_sg", traditional_name: "ውስጠ ዘ" },
    { form: "ሐረምት", slot: "medbel", traditional_name: "መድበል" },
  ];
  const groups = formsByName(forms);
  assert.equal(groups[1].label, "ካልአይ አንቀጽ");
  assert.ok(groups.every((g) => /[ሀ-፿]/.test(g.label)), "no slot key leaks in as a label");
  assert.deepEqual(formParts(forms).map((p) => [p.key, p.groups.map((g) => g.slot)]), [
    ["verb", ["perfect", "imperfect"]],
    ["wusta", ["wusta_m_sg"]],
    ["noun", ["medbel"]],
  ]);
});

test("isDailyLimit recognises the database's daily-limit error only", () => {
  assert.equal(isDailyLimit({ message: "lexicon_daily_limit" }), true);
  assert.equal(isDailyLimit({ message: "lexicon_sign_in_required" }), false);
  assert.equal(isDailyLimit(null), false);
});

// The word of the day (Dec 19 2026): one example with a fully matched Bible passage, and
// meanings from the first sense that has each language.
test("dayVerse picks a fully matched passage, in the chosen language when there is one", () => {
  const ex = (text, match, ti, am) => ({ text, bible: { match, ...(ti ? { ti: { text: ti } } : {}), ...(am ? { am: { text: am } } : {}) } });
  const word = {
    senses: [
      { examples: [ex("ሀ", "part", "ትግ", "አማ"), { text: "ለ" }] },
      { examples: [ex("ሐ", "full", null, "አማ ሐ"), ex("መ", "full", "ትግ መ", null)] },
    ],
  };
  assert.equal(dayVerse(word, "am").text, "ሐ");
  assert.equal(dayVerse(word, "ti").text, "መ");
  assert.equal(dayVerse(word, "en").text, "ሐ"); // no English passage: the first full match
  assert.equal(dayVerse({ senses: [{ examples: [ex("ሀ", "part", "ትግ")] }] }, "ti"), null);
  assert.equal(dayVerse(null, "ti"), null);
});

test("glossesOf takes each language from the first sense that has it", () => {
  const word = {
    senses: [
      { gloss: { am: [{ text: " ሰበረ " }, { text: "ሰበረ" }], en: [] } },
      { gloss: { ti: [{ text: "ሰበረ" }], en: [{ text: "to break" }] } },
    ],
  };
  assert.deepEqual(glossesOf(word), { ti: ["ሰበረ"], am: ["ሰበረ"], en: ["to break"] });
  assert.deepEqual(glossesOf({}), { ti: [], am: [], en: [] });
});

test("a head verb's card shows its head table as the ርባታ, and the books' other forms apart", () => {
  const lexicon = buildLexicon([], [
    { head: "ቀተለ", slots: [{ slot: "perfect", forms: ["ቀተለ"] }, { slot: "imperfect", forms: ["ይቀትል"] }, { slot: "nus", forms: [] }] },
  ]);
  assert.equal(headTableWord(lexicon, "ሰበረ"), null);
  assert.equal(headTableWord(null, "ቀተለ"), null);
  const table = headTableWord(lexicon, " ቀተለ ");
  assert.deepEqual(table.forms, [{ form: "ቀተለ", slot: "perfect" }, { form: "ይቀትል", slot: "imperfect" }]);
  assert.deepEqual(table.heads, [{ class: "ቀተለ", book_label: null }]);
  // No lexicon word: the table alone. A word of that head: the table first. Another head: as it is.
  assert.deepEqual(withHeadTable([], table), [table]);
  const mine = { id: "qatala", heads: [{ class: "ቀተለ", book_label: "ርእስ" }], forms: [{ form: "ቀተለ", slot: "perfect" }, { form: "ቀታሊ", slot: "baed_qitsl" }] };
  const other = { id: "qattala", heads: [{ class: "ቀደሰ" }], forms: [] };
  const [a, b] = withHeadTable([mine, other], table);
  assert.deepEqual(a.forms, table.forms);
  assert.deepEqual(a.bookForms, [{ form: "ቀታሊ", slot: "baed_qitsl" }]);
  assert.equal(b, other);
  assert.equal(withHeadTable([mine], null)[0], mine);
});

test("a head verb's own head comes first among its heads", () => {
  assert.deepEqual(headsOf({ headword: "ቀደሰ", heads: [{ class: "ቀተለ" }, { class: "ቀደሰ", book_label: "ርእሰ" }] }), [
    { head: "ቀደሰ", mark: "ርእሰ" },
    { head: "ቀተለ", mark: null },
  ]);
  assert.deepEqual(headsOf({ headword: "ጸብሐ", heads: [{ class: "ቀደሰ" }, { class: "ቀተለ" }] }).map((h) => h.head), ["ቀተለ", "ቀደሰ"]);
});

test("headMarks: only the marks over the spelling looked up, letters that sound alike as one", () => {
  const lahasa = { headword: "ለሐሰ", heads: [{ form: "ለሐሰ", class: "ቀተለ" }, { form: "ልሕሰ", class: "ክህለ" }] };
  assert.deepEqual(headMarks(lahasa, "ልሕሰ"), ["ክ·ህ"]);
  assert.deepEqual(headMarks(lahasa, "ለሐሰ"), ["ቀ·ተ"]);
  assert.deepEqual(headMarks(lahasa, "ለሀሰ"), ["ቀ·ተ"]);
  assert.deepEqual(headMarks(lahasa, "ሌላ"), ["ቀ·ተ", "ክ·ህ"]);
  assert.deepEqual(headMarks(lahasa), ["ቀ·ተ", "ክ·ህ"]);
  assert.equal(foldGeez("ኀበነ"), foldGeez("ሐበነ"));
  assert.equal(foldGeez("ዐሠፀ"), "አሰጸ");
});

test("meaningItems: the book's senses, then the app's meanings no sense gives", () => {
  const senses = [
    { n: 1, gloss: { am: [{ text: "አመሰገነ" }], ti: [{ text: "ኣመስገነ" }], en: [{ text: "to praise" }] }, examples: [{ text: "x" }] },
    { n: 2, gloss: { am: [{ text: "ቀደሰ" }], en: [{ text: "to sanctify" }] } },
    { n: 4, gloss: { en: [{ text: "to consecrate, choose" }] } },
  ];
  const app = { am: ["አመሰገነ"], ti: ["ኣመስገነ", "ተደፋፈረ"], en: ["sanctify", "praise", "consecrate", "be bold"] };
  const items = meaningItems(senses, app);
  assert.deepEqual(items.map((i) => i.n), [1, 2, 4, null]);
  assert.equal(items[0].gloss.ti, "ኣመስገነ");
  assert.equal(items[0].examples.length, 1);
  assert.deepEqual(items[3], { n: null, gloss: { ti: "ተደፋፈረ", am: "", en: "be bold" }, examples: [], app: true });
  // Nothing new in the app's list: no extra item. Sound-alike letters count as one.
  assert.equal(meaningItems(senses, { am: ["አመሰገነ"], ti: ["ኣመስገነ"] }).length, 3);
  assert.equal(meaningItems([{ n: 1, gloss: { am: [{ text: "ኀደረ" }] } }], { am: ["ሐደረ"] }).length, 1);
  // No senses: the app's meanings are the one item, not marked.
  assert.deepEqual(meaningItems([], { en: ["cover"], ti: ["ለበጠ", "ሸለመ"] }), [
    { n: 1, gloss: { ti: "ለበጠ፣ ሸለመ", am: "", en: "cover" }, examples: [], app: false },
  ]);
  assert.deepEqual(meaningItems([], {}), []);
});

test("wordKind: pos, roots and draft for a non-verb; null for a verb", () => {
  const noun = {
    heads: [],
    senses: [
      {
        n: 1,
        gloss: { am: [{ text: "ቂል", draft: true }], ti: [], en: [] },
        pos: "adjective",
        root: [{ id: "abda", headword: "አብደ" }],
        draft: true,
      },
    ],
  };
  assert.deepEqual(wordKind(noun), { pos: "adjective", roots: [{ id: "abda", headword: "አብደ" }], draft: true });
  assert.equal(wordKind({ heads: [{ class: "ቀተለ" }], senses: noun.senses }), null);
  assert.equal(wordKind({ heads: [], senses: [{ n: 1, gloss: {} }] }), null);
  assert.deepEqual(wordKind({ heads: [], senses: [{ pos: "noun", gloss: {} }] }), { pos: "noun", roots: [], draft: false });
});

test("meaningItems marks draft meanings, leaves verbs unchanged", () => {
  const [a, b] = meaningItems([
    { n: 1, gloss: { am: [{ text: "ቂል", draft: true }] } },
    { n: 2, gloss: { am: [{ text: "ሰው" }] } },
  ]);
  assert.equal(a.draft, true);
  assert.ok(!("draft" in b));
  assert.equal(isDraft({ gloss: { en: [{ text: "x", draft: true }] } }), true);
});

test("a book gloss is credited to its book and page", () => {
  assert.equal(creditLabel({ book: "book-4", page: 123 }, "am"), "ኪዳነ ወልድ · ገ. 123");
  assert.equal(creditLabel({ book: "book-5", page: 9 }, "en"), "ምእላደ ቃላት · p. 9");
  assert.equal(creditLabel({ book: "book-4" }, "ti"), "ኪዳነ ወልድ");
  assert.equal(creditLabel({ book: "nope" }, "ti"), null);
  const list = [
    { text: "a", src: "book", book: "book-4", page: 1 },
    { text: "b", src: "book", book: "book-4", page: 1 },
    { text: "c", src: "claude", draft: true },
  ];
  assert.deepEqual(creditsOf(list), [{ book: "book-4", page: 1 }]);
  const [item] = meaningItems([{ n: 1, gloss: { am: list } }]);
  assert.deepEqual(item.credit.am, [{ book: "book-4", page: 1 }]);
  assert.deepEqual(item.credit.ti, []);
});

test("search rows already shown, sound-alike spellings too, are left out", () => {
  const rows = [{ headword: "ሐበነ" }, { headword: "ቀደሰ" }, { headword: "ቀደሰ" }];
  assert.deepEqual(newSearchRows(rows, ["ኀበነ"]), [{ headword: "ቀደሰ" }]);
});

test("meaningItems: draft tag per language, never on a book gloss", () => {
  const [it] = meaningItems([{ n: 1, draft: true, gloss: { am: [{ text: "መአብስ", src: "book", book: "book-4" }], ti: [{ text: "ናብ ሓጢኣት", src: "claude", draft: true }], en: [{ text: "one who causes sin", src: "claude", draft: true }] } }]);
  assert.equal(it.draftLang.am, false);
  assert.equal(it.draftLang.ti, true);
  assert.equal(it.draftLang.en, true);
});
