// The lessons of ትምህርት (src/data/learn.js): pure functions, no React and no storage.
// Every count comes from the tables of ቅኔ ቤቶች (src/data/bet.json), so a lesson can never give
// another number than the form's own page.
import { toGeez } from "./geezNumerals.js";
import { buildEndings, buildMend } from "./gebir.js";
import { buildForms, buildSpell, past } from "./pastTense.js";

export const LEARN_KEY = "bete-qinie:learn:v1";
export const PART_ORDER = ["lead", "leadReply", "rhyme", "rhymeReply"];
export const READINGS = ["tenesh", "tetay", "seyaf", "wedaqi"];
const PART_NAMES = { lead: "መነሻ መደብ", leadReply: "የመነሻ መደብ ተቀባይ", rhyme: "የቤት መምቻ መደብ", rhymeReply: "የቤት መምቻ መደብ ተቀባይ" };

export const pick = (value, lang) => (typeof value === "string" ? value : (value && (value[lang] || value.en)) || "");
export const countLabel = ([a, b], lang) => {
  const n = (x) => (lang === "en" ? String(x) : toGeez(x));
  return a === b ? n(a) : `${n(a)}–${n(b)}`;
};

// {lead} {rhymeReply} {wedaqi} → the app's own names of parts and readings (src/i18n/parts.js);
// {3} {2-4} → numbers as the learner reads them
export function fillText(text, t, lang) {
  return String(text || "").replace(/\{(\w+(?:-\d+)?)\}/g, (whole, key) => {
    const num = key.match(/^(\d+)(?:-(\d+))?$/);
    if (num) return countLabel([Number(num[1]), Number(num[2] || num[1])], lang);
    if (PART_ORDER.includes(key)) return t(`part.${key}`);
    return READINGS.includes(key) ? t(`nibab.${key}`) : whole;
  });
}

// the measure of one part of a form whose ቤት are all alike: {ranges: [{after?, r, n}], never?}
export function partOf(form, part) {
  return form.units_layout[0].parts.find((p) => p.name === PART_NAMES[part]);
}

// "tenesh5-seyaf6" → does it speak of a ተነሽ of 5?
export function afterCovers(after, [reading, count]) {
  return after.split("-").some((piece) => {
    const m = piece.match(/^([a-z]+)(\d*)$/);
    return m[1] === reading && (!m[2] || m[2].includes(String(count)));
  });
}

// the counts a reading may have in a part (after: the word before it, [reading, count]), or null for never
export function allowed(form, part, reading, after) {
  const p = partOf(form, part);
  const range = (p.ranges || []).find((x) => x.r.includes(reading) && (!x.after || (after && afterCovers(x.after, after))));
  return p.never === reading || !range ? null : range.n;
}
export function fits(form, part, [, reading, count], after) {
  const n = allowed(form, part, reading, after);
  return Boolean(n && count >= n[0] && count <= n[1]);
}

// one question for every cell of the form's table: how many may this reading have here?
export function tableQuestions(form) {
  const out = [];
  for (const part of PART_ORDER) {
    const p = partOf(form, part);
    for (const x of p.ranges) for (const r of x.r) out.push({ id: `cell:${part}:${x.after || ""}:${r}`, kind: "cell", part, after: x.after, reading: r, answer: x.n });
    if (p.never) out.push({ id: `cell:${part}:never:${p.never}`, kind: "cell", part, reading: p.never, answer: null });
  }
  return out;
}
const same = (a, b) => (a && b ? a[0] === b[0] && a[1] === b[1] : a === b);
export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// n cells to fill, each with the answer and three other counts of the same table (nearest first)
// (except: cells on which teachers differ, never asked)
export function buildCells(form, n, rng = Math.random, except = []) {
  const all = tableQuestions(form).filter((q) => !except.includes(q.id));
  return shuffle(all, rng).slice(0, n).map((q) => {
    const choices = [q.answer];
    const pool = [...shuffle(all.filter((o) => o.part === q.part), rng), ...shuffle(all, rng)];
    for (const o of pool) if (choices.length < 4 && !choices.some((c) => same(c, o.answer))) choices.push(o.answer);
    return { ...q, choices: shuffle(choices, rng) };
  });
}
export const isCellRight = (q, c) => same(q.answer, c);

// the questions of one sitting: a lesson's own, its "cells" opened up
// and its "forms" and "spell" (verbs), "endings" and "mend" (nouns) made from the rules
export const buildPractice = (lesson, form, rng) => lesson.questions.flatMap((q) =>
  q.kind === "cells" ? buildCells(form, q.n, rng, q.except) : q.kind === "forms" ? buildForms(q, rng, lesson.questions.filter((x) => x.kind === "spell").map((x) => past(x.verb, x.person))) : q.kind === "spell" ? [buildSpell(q, rng)]
  : q.kind === "endings" ? buildEndings(q, rng, lesson.questions.filter((x) => x.kind === "mend").map((x) => x.word)) : q.kind === "mend" ? [buildMend(q, rng)] : [q]);

// a missed question comes back at the end of the same sitting until it is right; an ordering,
// or a matching, where one slip among many pieces is easy, comes back once at most (again: it already has)
export const afterAnswer = (queue, right, again) => (right || (again && ["order", "match"].includes(queue[0].kind)) ? queue.slice(1) : [...queue.slice(1), queue[0]]);

// May piece i be tapped next? orders: every accepted order of the pieces (ወይን ዮሐንስ or ዮሐንስ ወይን)
export const mayPlace = (orders, placed, i) => orders.some((o) => placed.every((p, k) => o[k] === p) && o[placed.length] === i);

// A line of the learner's own: each ሰም beside its ወርቅ, the ሰም's verb last. null until all five are there
export const MAKE_FIELDS = ["goldWho", "waxWho", "waxWhat", "goldWhat", "waxVerb"];
export function madeLine(fields) {
  const words = MAKE_FIELDS.map((f) => (fields?.[f] || "").trim());
  return words.every(Boolean) ? words.join(" ") : null;
}

// ---- what the learner has done: { done: { "Z1.1": { day, missed } }, made: { "Q1.11d": { goldWho, … } } }
export function parseLearn(text) {
  try {
    const raw = JSON.parse(text);
    return { done: { ...(raw?.done || {}) }, made: { ...(raw?.made || {}) } };
  } catch {
    return { done: {}, made: {} };
  }
}
export const finishLesson = (state, id, missed, day) => ({ ...state, done: { ...state.done, [id]: { day, missed } } });
export const keepMade = (state, id, fields) => ({ ...state, made: { ...state.made, [id]: fields } });
export const nextLesson = (course, done) => course.lessons.find((l) => !done[l.id]) || null;
// which courses stand open in the list: those begun and not finished, or else the first unfinished one
export function openCourses(courses, done) {
  const left = courses.filter((c) => nextLesson(c, done));
  const begun = left.filter((c) => doneCount(c, done));
  return begun.length ? begun : left.length ? left.slice(0, 1) : courses.slice(0, 1);
}
export const doneCount = (course, done) => course.lessons.filter((l) => done[l.id]).length;
