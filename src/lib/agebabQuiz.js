// The አገባብ quiz: questions made from a lesson's own examples, table and glossary terms.
// Pure, so it can be tested: no React, no storage. A question is
//   { id, lesson, kind, ...prompt data, choices: [4 keys], display: {key: value}, answer: key }
// where a choice key is shown as pick(display[key], lang) (a string, or {en, ti, am}).
// Ids are stable ("maesarya:ex1.0.2:w3:label") so a missed question can be rebuilt later.

const KINDS = ["label", "meaning", "term", "table"];
const CHOICES = 4;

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

// answer + 3 distractors from `pool` (keys), none equal to the answer or to each other; null if short
function pickChoices(answer, pool, rng, same = (a, b) => a === b) {
  const out = [];
  for (const c of shuffle(pool, rng)) {
    if (same(c, answer) || out.some((o) => same(o, c))) continue;
    out.push(c);
    if (out.length === CHOICES - 1) break;
  }
  return out.length === CHOICES - 1 ? shuffle([answer, ...out], rng) : null;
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
  const lessonLabels = [...new Set(exs.flatMap((e) => e.item.words.map((w) => w.label).filter(Boolean)))];
  const glossaryLabels = [...new Set(termsOf(glossary).flatMap((t) => [t.name, ...(t.labels || [])]).filter(Boolean))];
  const out = [];
  for (const { ref, item } of exs) {
    item.words.forEach((w, k) => {
      if (!w.label) return;
      const choices = pickChoices(w.label, lessonLabels, rng) || pickChoices(w.label, [...lessonLabels, ...glossaryLabels], rng);
      if (!choices) return;
      out.push({
        id: `${lesson.id}:${ref}:w${k}:label`, lesson: lesson.id, kind: "label",
        example: exampleData(item), target: k, choices, display: Object.fromEntries(choices.map((c) => [c, c])), answer: w.label,
      });
    });
  }
  return out;
}

function meaningQuestions(lesson, rng) {
  const exs = examplesOf(lesson).filter((e) => e.item.en && e.item.words.length > 1);
  const shown = (e) => ({ en: e.item.en, am: e.item.am });
  const out = [];
  for (const e of exs) {
    const choices = pickChoices(e.item.en, exs.map((x) => x.item.en), rng);
    if (!choices) continue;
    const byEn = Object.fromEntries(exs.map((x) => [x.item.en, shown(x)]));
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
  const used = new Set();
  for (const e of examplesOf(lesson)) for (const w of e.item.words) for (const p of w.parts || []) if (byId[p.t]) used.add(p.t);
  const sameMeaning = (a, b) => byId[a].en === byId[b].en;
  const out = [];
  for (const id of used) {
    const choices = pickChoices(id, [...used], rng, sameMeaning) || pickChoices(id, terms.map((t) => t.id), rng, sameMeaning);
    if (!choices) continue;
    out.push({
      id: `${lesson.id}:tm.${id}:term`, lesson: lesson.id, kind: "term",
      termId: id, name: byId[id].name, choices, display: Object.fromEntries(choices.map((c) => [c, byId[c]])), answer: id,
    });
  }
  return out;
}

function tableQuestions(lesson, rng) {
  const out = [];
  (lesson.sections || []).forEach((s, si) =>
    s.blocks.forEach((b, bi) => {
      if (b.type !== "table") return;
      const rows = b.rows
        .map((row, ri) => ({ key: `r${ri}`, ri, geez: row.find((c, i) => typeof c === "string" && text(b.columns[i]) !== ""), meaning: [...row].reverse().find((c) => c && typeof c === "object") }))
        .filter((r) => r.geez && r.meaning);
      const same = (a, b2) => text(rows.find((r) => r.key === a).meaning) === text(rows.find((r) => r.key === b2).meaning);
      for (const r of rows) {
        const choices = pickChoices(r.key, rows.map((x) => x.key), rng, same);
        if (!choices) continue;
        out.push({
          id: `${lesson.id}:tb${si}.${bi}.${r.ri}:table`, lesson: lesson.id, kind: "table",
          cell: r.geez, choices, display: Object.fromEntries(choices.map((c) => [c, rows.find((x) => x.key === c).meaning])), answer: r.key,
        });
      }
    }),
  );
  return out;
}

// every question the lesson can make, with fresh random choices
export function allQuestions(lesson, glossary, rng = Math.random) {
  return {
    label: labelQuestions(lesson, glossary, rng),
    meaning: meaningQuestions(lesson, rng),
    term: termQuestions(lesson, glossary, rng),
    table: tableQuestions(lesson, rng),
  };
}

// n questions: about half "label", the rest mixed from the other kinds, in random order
export function buildQuiz(lesson, glossary, { n = 10, rng = Math.random } = {}) {
  const pools = Object.fromEntries(Object.entries(allQuestions(lesson, glossary, rng)).map(([k, v]) => [k, shuffle(v, rng)]));
  const picked = [];
  const take = (kind) => {
    const q = pools[kind].shift();
    if (q) picked.push(q);
    return !!q;
  };
  for (let i = 0; i < Math.ceil(n / 2); i++) take("label");
  const others = KINDS.slice(1);
  for (let i = 0; picked.length < n && others.some((k) => pools[k].length); i++) take(others[i % others.length]);
  for (const k of KINDS) while (picked.length < n && take(k));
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
