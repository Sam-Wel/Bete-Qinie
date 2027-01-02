// ንባበ ቅኔ: which ቅኔ can be read step by step, and which steps each one has. Pure functions.
// A step is there only when something stands behind it: nothing is made up for a ቅኔ that has
// no explanation.
import BET from "../data/bet.json";
import { CAVEATS, NOTES } from "../data/reader.js";
import { exampleLines } from "./poems.js";

// pieces of a longer verse that is itself in the list
const CUT = ["waizema-meskot", "waizema-achir", "geez-itane-moger-asere-negashi", "ezl-itane-moger-asere-negashi"];
const clean = (line) => line.replace(/[፡።፤፥:]+\s*$/u, "").trim();

export const VERSES = BET.types.flatMap((type) => (CUT.includes(type.id) ? [] : (type.examples || []).map((ex, i) => {
  const id = `${type.id}.${i}`;
  const notes = NOTES[id] || null;
  const lines = exampleLines(ex).map(clean);
  // the opening words name a ቅኔ
  // "አንድ ሊቅ" is "a scholar", not a name
  return { id, type, ex, notes, lines, caveat: CAVEATS[id] || null, author: ex.author === "አንድ ሊቅ" ? null : ex.author, title: notes ? notes.words.slice(0, 2).map((w) => w.g).join(" ") : lines[0].split(/\s+/).slice(0, 3).join(" ").replace(/[!?፡፣]+$/, "") };
})));
export const VERSE_BY_ID = Object.fromEntries(VERSES.map((v) => [v.id, v]));
export const verseOf = (ex) => VERSES.find((v) => v.ex === ex) || null;

export const explained = (v) => Boolean(v.ex.sem && v.ex.werq);
// the steps after the guess, in order
export function stepsOf(v) {
  const n = v.notes;
  return [n ? "words" : "meaning", n && "muya", n && "wax", explained(v) && "story", v.ex.grid && "measure", n && "ask"].filter(Boolean);
}

// the words of a verse as they stand: lines → rows → words, each with its place in the whole
export function layout(v) {
  let at = 0;
  return v.notes.rows.map((rows) => rows.map((n) => v.notes.words.slice(at, at + n).map((w) => ({ ...w, i: at++ }))));
}

// where a finished ቅኔ is kept, beside the lessons
export const readKey = (v) => `read:${v.id}`;
