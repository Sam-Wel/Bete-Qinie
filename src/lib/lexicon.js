// The Ge'ez lexicon in the app: verbs with the head (ርእስ) they follow, read from
// the book's printed class marks, and their printed forms with ርባታ slots. The data
// comes from a "core" release of ~/Projects/geez-lexicon (see supabase/lexicon.sql,
// supabase/lexicon_lockdown.sql and scripts/import-lexicon.mjs). Pure functions, like verbQuiz.js, so they can be tested.

import { shuffle } from "./verbQuiz";

// The 8 head verbs (አርእስት), grouped so look-alikes sit together. The book counts
// six heads: ቀደሰ is a branch of ቀተለ and ማህረከ of ተንበለ.
export const HEAD_ORDER = ["ቀተለ", "ቀደሰ", "ተንበለ", "ማህረከ", "ባረከ", "ሴሰየ", "ክህለ", "ጦመረ"];

// Heads that are hard to tell apart: ቀተለ and ቀደሰ are spelled the same and differ
// only in the doubled middle letter; ማህረከ is the long-ā branch of ተንበለ.
export const LOOK_ALIKE = { ቀተለ: "ቀደሰ", ቀደሰ: "ቀተለ", ተንበለ: "ማህረከ", ማህረከ: "ተንበለ" };

// ርባታ slots in teaching order (as in the lexicon's arist.json).
export const SLOT_ORDER = [
  "perfect", "imperfect", "zend", "tezaz", "nus", "boz",
  "wusta_m_sg", "wusta_m_pl", "wusta_f_sg", "wusta_f_pl",
  "baed_qitsl", "medbel", "sabi_zer", "baed_zer", "zemed_zer", "tire_zer", "tire_mielad", "mielad", "plural",
];

// The slots shown as a head's pattern: ቀተለ · ይቀትል · ይቅትል · ቀቲል.
export const PATTERN_SLOTS = ["perfect", "imperfect", "zend", "nus"];

const clean = (text) => (text || "").trim();

// One word from the database functions (lexicon_word, lexicon_head_quiz, lexicon_links):
// { lex_id, headword, spellings, heads, senses, open_questions, forms? }.
export function wordFromRow(r) {
  return {
    id: r.lex_id,
    headword: clean(r.headword),
    spellings: [...new Set([r.headword, ...(r.spellings || [])].map(clean).filter(Boolean))],
    heads: (r.heads || []).filter((h) => h && h.class),
    senses: r.senses || [],
    openQuestions: r.open_questions || [],
    forms: r.forms || [],
  };
}

// rows: database function rows (see wordFromRow); the words are only those the screen asked for.
// heads: the release's head tables [{ head, gloss, branch_of, book_labels, slots: [{ slot, name, forms, gloss }] }].
export function buildLexicon(rows, heads = []) {
  const words = rows.map(wordFromRow);
  const byId = Object.fromEntries(words.map((w) => [w.id, w]));
  const headTables = Object.fromEntries((heads || []).map((h) => [h.head, h]));
  return { words, byId, heads: headTables };
}

// The database raises 'lexicon_daily_limit' (supabase/lexicon_lockdown.sql) when a signed-in
// user has used the day's calls.
export const isDailyLimit = (error) => /lexicon_daily_limit/.test(String(error?.message ?? error ?? ""));

// The distinct heads of a word, in HEAD_ORDER, with the book's mark for each.
export function headsOf(word) {
  const seen = new Map();
  for (const h of word?.heads || []) {
    if (!seen.has(h.class)) seen.set(h.class, h.book_label || null);
  }
  // A head verb's own head first (ቀደሰ: ቀደሰ, then ቀተለ); the others in HEAD_ORDER.
  const own = clean(word?.headword);
  const order = HEAD_ORDER.includes(own) ? [own, ...HEAD_ORDER.filter((h) => h !== own)] : HEAD_ORDER;
  return order.filter((h) => seen.has(h)).map((head) => ({ head, mark: seen.get(head) }));
}

// A head's short mark, as the books print it small above a word (ቀተለ → ቀ·ተ).
const HEAD_MARK = { ቀተለ: "ቀ·ተ", ቀደሰ: "ቀ·ደ", ተንበለ: "ተ·ን", ማህረከ: "ማ·ህ", ባረከ: "ባ·ረ", ሴሰየ: "ሴ·ሰ", ክህለ: "ክ·ህ", ጦመረ: "ጦ·መ" };
// With the spelling that was looked up, only the marks the books print over that spelling
// (ልሕሰ: ክ·ህ, though its word ለሐሰ is ቀ·ተ); all of the word's marks when no row names it.
// Letters that sound alike count as one, as the lookup does (ሐበነ finds ኀበነ).
const FOLD = [[0x1210, 0x1200, 8], [0x1280, 0x1200, 8], [0x1220, 0x1230, 8], [0x12d0, 0x12a0, 7], [0x1340, 0x1338, 8]];
export function foldGeez(text) {
  return [...clean(text)].map((ch) => {
    const c = ch.codePointAt(0);
    const f = FOLD.find(([from, , n]) => c >= from && c < from + n);
    return f ? String.fromCodePoint(f[1] + c - f[0]) : ch;
  }).join("");
}
export function headMarks(word, spelling) {
  const want = spelling ? foldGeez(spelling) : "";
  const rows = (word?.heads || []).filter((h) => h.class && want && foldGeez(h.form) === want);
  const heads = headsOf(rows.length ? { ...word, heads: rows } : word);
  return heads.map((h) => HEAD_MARK[h.head]);
}

// The word page's one list of meanings: the book's senses, numbered as the book numbers them,
// each with its glosses ({ ti, am, en } as text) and its examples. The app's own meanings
// (`app`, language → list, from its word list) that no sense already gives come last, as one
// item marked `app`; with no senses they are the only item. Text compares with letters that
// sound alike as one, spaces and punctuation and a leading English "to" ignored.
const MEANING_LANGS = ["ti", "am", "en"];
const meaningKey = (text) =>
  foldGeez(text)
    .toLowerCase()
    .replace(/^to\s+/, "")
    .replace(/[\s()[\]፣፤,;:.!?\-–—]/g, "");
const glossText = (list, lang) =>
  [...new Set((list || []).map((g) => clean(typeof g === "string" ? g : g?.text)).filter(Boolean))].join(lang === "en" ? ", " : "፣ ");
// The short names the word card credits a book's gloss to (the About page lists them in full).
export const BOOK_NAMES = {
  "book-1": "መጽሐፈ ግስ ወሰዋስው",
  "book-2": "ፈለገ ግስ",
  "book-3": "ማር ይስሐቅ",
  "book-4": "ኪዳነ ወልድ",
  "book-5": "ምእላደ ቃላት",
};
// "ኪዳነ ወልድ · ገ. 123" (ገ. in Tigrinya and Amharic, p. in English); null for an unknown book.
export function creditLabel(credit, lang = "ti") {
  const name = BOOK_NAMES[credit?.book];
  if (!name) return null;
  const page = credit.page != null && credit.page !== "" ? `${lang === "en" ? "p." : "ገ."} ${credit.page}` : "";
  return page ? `${name} · ${page}` : name;
}
// The books a list of glosses comes from: [{ book, page? }], each once, in order.
export function creditsOf(list) {
  const seen = new Set();
  const out = [];
  for (const g of list || []) {
    if (!g || typeof g !== "object" || g.src !== "book" || !BOOK_NAMES[g.book]) continue;
    const key = `${g.book}|${g.page ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ book: g.book, ...(g.page != null ? { page: g.page } : {}) });
  }
  return out;
}
// The rows of a search that the first list doesn't already show (by headword, sound-alike
// letters as one), each headword once.
// A word's first meaning, in the app language when it has one.
export function firstGloss(word, lang) {
  for (const l of [lang, "ti", "am", "en"]) {
    for (const s of word?.senses || []) {
      const g = (s.gloss?.[l] || []).find((x) => x?.text);
      if (g) return g.text;
    }
  }
  return "";
}

export function newSearchRows(rows, shownHeadwords = []) {
  const seen = new Set(shownHeadwords.map((h) => foldGeez(h)));
  const out = [];
  for (const r of rows || []) {
    const key = foldGeez(r?.headword);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}
// A sense is a draft (Claude's meaning, not yet checked) when it or any of its glosses says so.
export const isDraft = (sense) =>
  Boolean(sense?.draft) || MEANING_LANGS.some((l) => (sense?.gloss?.[l] || []).some((g) => g && typeof g === "object" && g.draft));

// The parts of speech the non-verb words carry (i18n keys pos.<name>).
export const POS_LIST = ["noun", "adjective", "adverb", "phrase", "numeral", "pronoun", "preposition", "particle", "conjunction"];

// A non-verb word (no heads, senses with a part of speech): { pos, roots: [{ id, headword }],
// draft }. null for verbs and anything else, so verbs display as before.
export function wordKind(word) {
  if (!word || (word.heads || []).length) return null;
  const senses = word.senses || [];
  const pos = senses.map((s) => s?.pos).find((p) => POS_LIST.includes(p));
  if (!pos) return null;
  const roots = [];
  for (const s of senses)
    for (const r of s?.root || []) if (r?.headword && !roots.some((x) => x.headword === r.headword)) roots.push({ id: r.id ?? null, headword: r.headword });
  return { pos, roots, draft: senses.some(isDraft) };
}

function langDraft(sense, l) {
  const list = (sense?.gloss?.[l] || []).filter((g) => g && typeof g === "object" && g.text);
  if (!list.length) return false;
  return list.every((g) => g.draft) || (Boolean(sense?.draft) && !list.some((g) => g.src === "book" || g.src === "user"));
}

export function meaningItems(senses = [], app = {}) {
  const items = (senses || [])
    .map((s, i) => ({
      n: s.n ?? i + 1,
      gloss: Object.fromEntries(MEANING_LANGS.map((l) => [l, glossText(s.gloss?.[l], l)])),
      credit: Object.fromEntries(MEANING_LANGS.map((l) => [l, creditsOf(s.gloss?.[l])])),
      examples: s.examples || [],
      app: false,
      ...(isDraft(s) ? { draft: true } : {}),
      // Per language: true when every gloss shown in that language is Claude's draft (book meanings never say "draft").
      draftLang: Object.fromEntries(MEANING_LANGS.map((l) => [l, langDraft(s, l)])),
    }))
    .filter((it) => MEANING_LANGS.some((l) => it.gloss[l]) || it.examples.length);
  const known = new Set();
  for (const it of items)
    for (const l of MEANING_LANGS)
      for (const piece of [it.gloss[l], ...it.gloss[l].split(/[፣,;/]/)]) if (meaningKey(piece)) known.add(meaningKey(piece));
  const rest = Object.fromEntries(
    MEANING_LANGS.map((l) => [l, glossText((app?.[l] || []).filter((m) => meaningKey(m) && !known.has(meaningKey(m))), l)])
  );
  if (MEANING_LANGS.some((l) => rest[l])) items.push({ n: items.length ? null : 1, gloss: rest, examples: [], app: items.length > 0 });
  return items;
}

// The book's Amharic (or Tigrinya) gloss of a word, for when the app has no meaning of its own.
export function bookGloss(word, lang = "am") {
  for (const s of word?.senses || []) {
    const g = (s.gloss?.[lang] || [])[0];
    if (g?.text) return g.text;
  }
  return lang === "am" ? null : bookGloss(word, "am");
}

// A word's meanings as the word card takes them ({ ti: [...], am: [...], en: [...] }): each
// language's glosses from the first sense that has any. For the word of the day when the app
// has no verb with its spelling.
export function glossesOf(word) {
  const out = {};
  for (const lang of ["ti", "am", "en"]) {
    const sense = (word?.senses || []).find((s) => (s.gloss?.[lang] || []).some((g) => clean(g.text)));
    out[lang] = sense ? [...new Set(sense.gloss[lang].map((g) => clean(g.text)).filter(Boolean))] : [];
  }
  return out;
}

// The example the word of the day shows: the first, in the book's order, whose Bible passage
// matched in full, preferring one with the passage in `lang` (Tigrinya or Amharic).
export function dayVerse(word, lang) {
  const full = (word?.senses || [])
    .flatMap((s) => s.examples || [])
    .filter((x) => x?.bible?.match === "full" && (clean(x.bible.ti?.text) || clean(x.bible.am?.text)));
  return full.find((x) => clean(x.bible[lang]?.text)) || full[0] || null;
}

// lex id → the app's verb (bank entry) with the same spelling, for meanings and today's focus.
export function linkToBank(lexicon, bank) {
  if (!lexicon || !bank) return {};
  const bySpelling = {};
  for (const e of bank.words) bySpelling[e.word] = bySpelling[e.word] || e;
  const links = {};
  for (const w of lexicon.words) {
    const hit = w.spellings.map((s) => bySpelling[s]).find(Boolean);
    if (hit) links[w.id] = hit;
  }
  return links;
}

// One question per spelling the book prints with a head mark. A spelling printed under
// two heads accepts both. Words that still have open questions in the lexicon's review
// are left out, so only settled readings are asked.
export function headItems(lexicon, links = {}) {
  const items = [];
  for (const w of lexicon?.words || []) {
    if (w.openQuestions.length) continue;
    const bySpelling = new Map();
    for (const h of w.heads) {
      if (!HEAD_ORDER.includes(h.class)) continue;
      const form = clean(h.form) || w.headword;
      if (!bySpelling.has(form)) bySpelling.set(form, { classes: new Set(), mark: h.book_label || null });
      bySpelling.get(form).classes.add(h.class);
    }
    for (const [form, { classes, mark }] of bySpelling) {
      items.push({
        key: `${w.id}:${form}`,
        lexId: w.id,
        form,
        answers: HEAD_ORDER.filter((h) => classes.has(h)),
        mark,
        entry: links[w.id] || null,
        word: w,
      });
    }
  }
  return items;
}

// `count` questions with the heads evened out: each draw picks a head with weight
// √(its number of items), so ቀተለ (two thirds of all verbs) doesn't crowd out the rare
// heads, then an unused verb of that head. Items whose app verb is in `preferIds`
// (today's words) come first. No verb is asked twice in a round.
export function pickBalanced(items, count, random = Math.random, preferIds = null) {
  const picked = [];
  const used = new Set();
  const take = (item) => {
    if (item && !used.has(item.lexId)) {
      used.add(item.lexId);
      picked.push(item);
    }
  };
  if (preferIds) {
    for (const item of shuffle(items.filter((i) => i.entry && preferIds.has(i.entry.id)), random)) {
      if (picked.length >= count) break;
      take(item);
    }
  }
  const groups = {};
  for (const item of shuffle(items, random)) (groups[item.answers[0]] = groups[item.answers[0]] || []).push(item);
  while (picked.length < count) {
    const heads = Object.keys(groups).filter((h) => groups[h].some((i) => !used.has(i.lexId)));
    if (!heads.length) break;
    const weights = heads.map((h) => Math.sqrt(groups[h].length));
    let r = random() * weights.reduce((a, b) => a + b, 0);
    let k = 0;
    while (k < heads.length - 1 && r >= weights[k]) {
      r -= weights[k];
      k += 1;
    }
    take(groups[heads[k]].find((i) => !used.has(i.lexId)));
  }
  return shuffle(picked, random);
}

export const HEAD_DIFFICULTIES = [
  { key: "easy", label: "Easy", hint: "Four heads, never two look-alikes together." },
  { key: "medium", label: "Medium", hint: "Four heads, always with the answer's look-alike (ቀተለ/ቀደሰ, ተንበለ/ማህረከ)." },
  { key: "hard", label: "Hard", hint: "All eight heads." },
];

// The options for one item. Exactly one option is right, except on hard, where all
// eight heads are shown and a spelling read under two heads accepts either.
export function headQuestion(item, difficulty = "easy", random = Math.random) {
  const answer = item.answers[0];
  let options;
  if (difficulty === "hard") {
    options = [...HEAD_ORDER];
  } else {
    const twin = LOOK_ALIKE[answer];
    const withTwin = difficulty === "medium" && twin && !item.answers.includes(twin);
    const pool = HEAD_ORDER.filter((h) => !item.answers.includes(h) && h !== twin);
    options = shuffle([answer, ...(withTwin ? [twin] : []), ...shuffle(pool, random).slice(0, withTwin ? 2 : 3)], random);
  }
  return { item, options, answerIndex: options.indexOf(answer) };
}

export const isRightHead = (question, index) => index >= 0 && question.item.answers.includes(question.options[index]);

// A head's pattern for the answer screen: [{ slot, name, forms }].
export function headPattern(lexicon, head) {
  const table = lexicon?.heads?.[head];
  if (!table) return [];
  return PATTERN_SLOTS.map((slot) => table.slots.find((s) => s.slot === slot))
    .filter((s) => s && s.forms?.length)
    .map((s) => ({ slot: s.slot, name: s.name, forms: s.forms }));
}

// A head verb's own ርባታ: its table in the release (Samuel's tables, geez-lexicon
// arist/arist.json), shaped like a lexicon_word word so the card shows it with the same chip
// and panel. null when the spelling is not one of the 8 heads.
export function headTableWord(lexicon, spelling) {
  const table = lexicon?.heads?.[clean(spelling)];
  if (!table) return null;
  return {
    id: `head:${table.head}`,
    headword: table.head,
    spellings: [table.head],
    heads: [{ class: table.head, book_label: null }],
    senses: [],
    openQuestions: [],
    forms: (table.slots || []).flatMap((s) => (s.forms || []).map((form) => ({ form, slot: s.slot }))),
  };
}

// A head verb's card: its ርባታ is its head table (for ቀተለ, books 2 and 3 agree with the table:
// Q0074); the forms its lexicon word's books print besides (another form, or the same one in
// another slot) come after as bookForms, under their own heading. With no lexicon word, the
// table alone. Words of other heads, spelled the same, are left as they are.
export function withHeadTable(words, table) {
  if (!table) return words;
  if (!words.length) return [table];
  const key = (f) => `${f.slot}|${f.form}`;
  const inTable = new Set(table.forms.map(key));
  return words.map((w) =>
    headsOf(w).some((h) => h.head === table.headword)
      ? { ...w, forms: table.forms, bookForms: (w.forms || []).filter((f) => !inTable.has(key(f))) }
      : w
  );
}

const WUSTA_NAMES = { wusta_m_sg: "ውስጠ ዘ", wusta_m_pl: "ውስጠ ዘ · በብዙ", wusta_f_sg: "ውስጠ ዘ · ለሴት", wusta_f_pl: "ውስጠ ዘ · ለሴት በብዙ" };

// Each slot's name as the lexicon's ርባታ table gives it (geez-lexicon arist/arist.json),
// so a form whose book printed no name still gets a Ge'ez one, never the slot key.
export const SLOT_NAMES = {
  perfect: "ሓላፊ አንቀጽ",
  imperfect: "ካልአይ አንቀጽ",
  zend: "ዘንድ አንቀጽ",
  tezaz: "ትእዛዝ",
  nus: "ንኡስ አንቀጽ",
  boz: "ቦ ዘዓንቀጽ",
  ...WUSTA_NAMES,
  baed_qitsl: "ባዕድ ቅጽል",
  medbel: "መድበል",
  sabi_zer: "ሳቢ ዘር",
  baed_zer: "ባዕድ ዘር",
  zemed_zer: "ዘመድ ዘር",
  tire_zer: "ጥሬ ዘር",
  tire_mielad: "ጥሬ ምእላድ",
  mielad: "ምእላድ",
  plural: "በብዙ",
};

// The ርባታ in three parts: the verb's own forms, the ውስጠ ዘ participles, and the nouns.
export const SLOT_PARTS = [
  { key: "verb", label: "አንቀጽ", slots: ["perfect", "imperfect", "zend", "tezaz", "nus", "boz"] },
  { key: "wusta", label: "ውስጠ ዘ", slots: ["wusta_m_sg", "wusta_m_pl", "wusta_f_sg", "wusta_f_pl"] },
  { key: "noun", label: "ቅጽል ወዘር", slots: ["baed_qitsl", "medbel", "sabi_zer", "baed_zer", "zemed_zer", "tire_zer", "tire_mielad", "mielad", "plural"] },
];

// formsByName's groups split into SLOT_PARTS (empty parts left out; unknown slots go last
// as a part of their own): [{ key, label, groups }].
export function formParts(forms) {
  const groups = formsByName(forms);
  const parts = SLOT_PARTS.map((p) => ({ key: p.key, label: p.label, groups: groups.filter((g) => p.slots.includes(g.slot)) }));
  const known = new Set(SLOT_PARTS.flatMap((p) => p.slots));
  const rest = groups.filter((g) => !known.has(g.slot));
  if (rest.length) parts.push({ key: "other", label: "", groups: rest });
  return parts.filter((p) => p.groups.length);
}

// A word's printed forms grouped for display, in ርባታ order:
// [{ slot, label, forms: [text] }]. forms: a word's forms (lexicon_word), ordered by n.
export function formsByName(forms) {
  const groups = new Map();
  for (const f of forms || []) {
    const key = f.slot || "other";
    if (!groups.has(key)) groups.set(key, { slot: key, label: SLOT_NAMES[key] || f.traditional_name || f.book_label || key, forms: [] });
    const g = groups.get(key);
    if (!g.forms.includes(f.form)) g.forms.push(f.form);
  }
  const rank = (slot) => (SLOT_ORDER.includes(slot) ? SLOT_ORDER.indexOf(slot) : SLOT_ORDER.length);
  return [...groups.values()].sort((a, b) => rank(a.slot) - rank(b.slot));
}
