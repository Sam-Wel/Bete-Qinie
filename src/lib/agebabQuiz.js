// The አገባብ quiz: questions made from a lesson's own examples, table and glossary terms.
// Pure, so it can be tested: no React, no storage. A question is
//   { id, lesson, kind, ...prompt data, choices: [4 keys], display: {key: value}, answer: key }
// where a choice key is shown as pick(display[key], lang) (a string, or {en, ti, am}).
// Ids are stable ("maesarya:ex1.0.2:w3:label") so a missed question can be rebuilt later.

const KINDS = ["label", "meaning", "term", "table", "book"];
const CHOICES = 4;
export const MIN_QUESTIONS = 4; // a lesson with fewer buildable questions gets no quiz

const termsOf = (glossary) => (Array.isArray(glossary) ? glossary : glossary?.terms || []);
const text = (v) => (typeof v === "string" ? v : v?.en || "");

export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// a meaning cut to its first clause: at ';', ':', '. ' or ' (' (and the Ge'ez ፤ ።), at most ~70 characters, on a word boundary
export function shortMeaning(str, max = 70) {
  let s = String(str || "").trim();
  const cut = s.search(/[;:፤።]|\.\s| \(/);
  if (cut > 0) s = s.slice(0, cut);
  s = s.trim();
  if (s.length > max) {
    const at = s.lastIndexOf(" ", max);
    s = s.slice(0, at > max / 2 ? at : max).trim();
  }
  return s.replace(/[,،፣\s]+$/, "");
}

const LANGS = ["en", "ti", "am"];
// what a choice reads in each language (a string is the same in all of them); a missing language reads as English
const shownIn = (v) => {
  const o = typeof v === "string" ? { en: v } : v || {};
  return Object.fromEntries(LANGS.map((l) => [l, o[l] || o.en || ""]));
};
const sameShown = (a, b) => {
  const x = shownIn(a), y = shownIn(b);
  return LANGS.some((l) => x[l] && x[l] === y[l]);
};

// answer + 3 distractors, none equal to the answer or to each other (`same`, on keys). `tiers` are lists of keys,
// nearest kind first: a later tier is used only when the earlier ones run short. null if there are not enough.
function pickChoices(answer, tiers, rng, same = (a, b) => a === b) {
  const out = [];
  for (const tier of tiers) {
    for (const c of shuffle(tier, rng)) {
      if (same(c, answer) || out.some((o) => same(o, c))) continue;
      out.push(c);
      if (out.length === CHOICES - 1) return shuffle([answer, ...out], rng);
    }
  }
  return null;
}

function examplesOf(lesson) {
  const out = [];
  (lesson.sections || []).forEach((s, si) =>
    s.blocks.forEach((b, bi) => {
      if (b.type === "examples") b.items.forEach((item, ii) => out.push({ ref: `ex${si}.${bi}.${ii}`, item }));
    }),
  );
  return out;
}

const exampleData = (item) => ({ lead: item.lead, am: item.am, en: item.en, page: item.page, words: item.words });

function labelQuestions(lesson, glossary, rng) {
  const exs = examplesOf(lesson);
  const terms = termsOf(glossary);
  const groupOf = Object.fromEntries(terms.map((t) => [t.id, t.group]));
  // what kind of label it is: the glossary group of its parts (a role, a particle...) and how many parts it has
  const kind = {};
  for (const e of exs) for (const w of e.item.words) {
    if (w.label && !kind[w.label]) kind[w.label] = { group: (w.parts || []).map((p) => groupOf[p.t] || "").join("+"), n: (w.parts || []).length };
  }
  for (const t of terms) for (const l of [t.name, ...(t.labels || [])]) if (l && !kind[l]) kind[l] = { group: t.group || "", n: 1 };
  const lessonLabels = [...new Set(exs.flatMap((e) => e.item.words.map((w) => w.label).filter(Boolean)))];
  const glossaryLabels = [...new Set(terms.flatMap((t) => [t.name, ...(t.labels || [])]).filter(Boolean))];
  const out = [];
  for (const { ref, item } of exs) {
    item.words.forEach((w, k) => {
      if (!w.label) return;
      const me = kind[w.label];
      const sameKind = (l) => kind[l].group === me.group;
      const tiers = [
        lessonLabels.filter((l) => sameKind(l) && kind[l].n === me.n),
        lessonLabels.filter(sameKind),
        lessonLabels,
        glossaryLabels.filter(sameKind),
        glossaryLabels,
      ];
      const choices = pickChoices(w.label, tiers, rng);
      if (!choices) return;
      out.push({
        id: `${lesson.id}:${ref}:w${k}:label`, lesson: lesson.id, kind: "label",
        example: exampleData(item), target: k, choices, display: Object.fromEntries(choices.map((c) => [c, c])), answer: w.label,
      });
    });
  }
  return out;
}

// an example's translation in each language: the book's own Tigrinya / Amharic where it has one, else English
// some translations start with the example's grammar tag ("ካዕብ, ተገብሮ: …"): drop it, or the tag gives the answer away
const untag = (t) => (typeof t === "string" ? t.replace(/^[\u1200-\u137F][^:]{0,30}:\s*/, "") : t);
const meaningOf = (item) => ({ en: untag(item.en), ti: untag(item.ti_book || item.en), am: untag(item.am || item.en) });

function meaningQuestions(lesson, rng) {
  const exs = examplesOf(lesson).filter((e) => e.item.en && e.item.words.length > 1);
  const byEn = Object.fromEntries(exs.map((x) => [x.item.en, meaningOf(x.item)]));
  const same = (a, b) => sameShown(byEn[a], byEn[b]);
  const out = [];
  for (const e of exs) {
    const choices = pickChoices(e.item.en, [exs.map((x) => x.item.en)], rng, same);
    if (!choices) continue;
    out.push({
      id: `${lesson.id}:${e.ref}:meaning`, lesson: lesson.id, kind: "meaning",
      example: exampleData(e.item), choices, display: Object.fromEntries(choices.map((c) => [c, byEn[c]])), answer: e.item.en,
    });
  }
  return out;
}

function termQuestions(lesson, glossary, rng) {
  const terms = termsOf(glossary).filter((t) => t.en);
  const byId = Object.fromEntries(terms.map((t) => [t.id, t]));
  const full = (t) => shownIn({ en: t.en, ti: t.ti, am: t.am });
  const short = (t) => Object.fromEntries(Object.entries(full(t)).map(([l, v]) => [l, shortMeaning(v)]));
  const shortOf = Object.fromEntries(terms.map((t) => [t.id, short(t)]));
  const used = new Set();
  for (const e of examplesOf(lesson)) for (const w of e.item.words) for (const p of w.parts || []) if (byId[p.t]) used.add(p.t);
  const same = (a, b) => sameShown(shortOf[a], shortOf[b]);
  const out = [];
  for (const id of used) {
    const g = byId[id].group;
    const ids = terms.map((t) => t.id);
    const tiers = [
      ids.filter((i) => byId[i].group === g && used.has(i)),
      ids.filter((i) => byId[i].group === g),
      ids.filter((i) => used.has(i)),
      ids,
    ];
    const choices = pickChoices(id, tiers, rng, same);
    if (!choices) continue;
    out.push({
      id: `${lesson.id}:tm.${id}:term`, lesson: lesson.id, kind: "term",
      termId: id, name: byId[id].name, choices, display: Object.fromEntries(choices.map((c) => [c, shortOf[c]])),
      detail: Object.fromEntries(choices.map((c) => [c, full(byId[c])])), answer: id,
    });
  }
  return out;
}

function tableQuestions(lesson, rng) {
  const out = [];
  (lesson.sections || []).forEach((s, si) =>
    s.blocks.forEach((b, bi) => {
      if (b.type !== "table") return;
      // a row: its Ge'ez cell, and the meaning (the last cell that is {en, ti, am}); wrong choices come from the same column only
      const rows = b.rows
        .map((row, ri) => {
          let col = -1;
          row.forEach((c, i) => { if (c && typeof c === "object") col = i; });
          return { key: `r${ri}`, ri, col, geez: row.find((c, i) => typeof c === "string" && text(b.columns[i]) !== ""), meaning: col >= 0 ? row[col] : null };
        })
        .filter((r) => r.geez && r.meaning);
      const of = Object.fromEntries(rows.map((r) => [r.key, r]));
      const same = (a, b2) => sameShown(of[a].meaning, of[b2].meaning);
      for (const r of rows) {
        const choices = pickChoices(r.key, [rows.filter((x) => x.col === r.col).map((x) => x.key)], rng, same);
        if (!choices) continue;
        out.push({
          id: `${lesson.id}:tb${si}.${bi}.${r.ri}:table`, lesson: lesson.id, kind: "table",
          cell: r.geez, choices, display: Object.fromEntries(choices.map((c) => [c, of[c].meaning])), answer: r.key,
        });
      }
    }),
  );
  return out;
}

// the book's own exercise questions: choices keep the printed order (some say "ለ እና ሐ"), a choice key is its index
const LETTERS = ["ሀ", "ለ", "ሐ", "መ", "ሠ", "ረ"];
function bookQuestions(lesson) {
  return (lesson.book_questions || []).map((it) => {
    const choices = it.choices.map((_, i) => String(i));
    return {
      id: `${lesson.id}:${it.id}:book`, lesson: lesson.id, kind: "book",
      n: it.n, match: it.kind === "match", page: it.page, source: it.source, context: it.context || "", q: it.q, hint: it.en || "",
      choices, display: Object.fromEntries(choices.map((c, i) => [c, `${LETTERS[i] || i + 1}/ ${it.choices[i]}`])), answer: String(it.answer),
    };
  });
}

// every question the lesson can make, with fresh random choices
export function allQuestions(lesson, glossary, rng = Math.random) {
  return {
    label: labelQuestions(lesson, glossary, rng),
    meaning: meaningQuestions(lesson, rng),
    term: termQuestions(lesson, glossary, rng),
    table: tableQuestions(lesson, rng),
    book: bookQuestions(lesson),
  };
}

// n questions: about half "label", the rest mixed from the other kinds, in random order
export function buildQuiz(lesson, glossary, { n = 10, rng = Math.random } = {}) {
  const pools = Object.fromEntries(Object.entries(allQuestions(lesson, glossary, rng)).map(([k, v]) => [k, shuffle(v, rng)]));
  const picked = pools.book.splice(0); // the book's own drill: all of it
  const take = (kind) => {
    const q = pools[kind].shift();
    if (q) picked.push(q);
    return !!q;
  };
  for (let i = 0; i < Math.ceil(n / 2) && picked.length < n; i++) take("label");
  const others = KINDS.slice(1).filter((k) => k !== "book");
  for (let i = 0; picked.length < n && others.some((k) => pools[k].length); i++) take(others[i % others.length]);
  for (const k of KINDS.filter((k) => k !== "book")) while (picked.length < n && take(k));
  return shuffle(picked, rng);
}

// questions again from saved mistake ids, with fresh choices; ones that cannot be rebuilt are dropped
export function buildReview(mistakes, lessonsById, glossary, { rng = Math.random } = {}) {
  const made = {};
  const out = [];
  for (const m of mistakes) {
    const lesson = lessonsById[m.lesson];
    if (!lesson) continue;
    made[m.lesson] ||= Object.values(allQuestions(lesson, glossary, rng)).flat();
    const q = made[m.lesson].find((x) => x.id === m.id);
    if (q) out.push(q);
  }
  return out;
}
