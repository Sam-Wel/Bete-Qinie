// Builds the አገባብ page's data from data/grammar/agebab (the book ቅኔ አገባብ ና ተገብሮ ና ገቢር):
//   src/data/agebab.json          the book's parts and lessons in its order, and the glossary of its
//                                 terms and labels; imported by the page
//   public/agebab/<lesson>.json   one written lesson, fetched when it is opened: its blocks, its
//                                 examples word by word with their labels read, its pages as printed
// It stops on anything it cannot vouch for: a quote, example, lead or Amharic translation that is not
// on the page it names, a label it cannot read, text without ትግርኛ, አማርኛ and English.
// Run after any change there:          node scripts/make-agebab-data.mjs
// Every label in the book, read or not: node scripts/make-agebab-data.mjs --labels
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeLexicon, parseLabel, splitLabelled } from "./agebabLabels.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "data/grammar/agebab");
const OUT_DATA = path.join(ROOT, "src/data/agebab.json");
const OUT_LESSONS = path.join(ROOT, "public/agebab");
const LANGS = ["en", "ti", "am"];

const read = (p) => JSON.parse(fs.readFileSync(path.join(SRC, p), "utf8"));
const glossary = read("glossary.json");
const structure = read("structure.json");
// Check one lesson only (fleet job agebab): node scripts/make-agebab-data.mjs --only <lesson id>
// It reads that lesson and the terms it proposes in glossary-add/<id>.json, and writes nothing.
const ONLY = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
if (ONLY && fs.existsSync(path.join(SRC, `glossary-add/${ONLY}.json`))) {
  const add = read(`glossary-add/${ONLY}.json`);
  glossary.terms.push(...(add.terms || []));
  for (const k of ["particles", "meanings"]) glossary.label_parts[k].push(...((add.label_parts || {})[k] || []));
}
const lex = makeLexicon(glossary);

// the copy, page by page, without its front matter
const PAGES = {};
for (const f of fs.readdirSync(path.join(SRC, "pages")).filter((f) => /^\d{3}\.md$/.test(f))) {
  PAGES[Number(f.slice(0, 3))] = fs.readFileSync(path.join(SRC, "pages", f), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
}
// other books that enrich the lessons: data/grammar/<source>/pages/NNN.md (Vision text, as read).
// A block or example with "source": "<id>" is checked against that book instead.
const OTHER = {};
for (const src of ["felege-gis", "goha-tsibah", "qine-qunqune"]) {
  const dir = path.join(SRC, "..", src, "pages");
  OTHER[src] = {};
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => /^\d{3}\.md$/.test(f))) OTHER[src][Number(f.slice(0, 3))] = fs.readFileSync(path.join(dir, f), "utf8");
}
const squash = (s) => s.replace(/\s+/g, " ").trim();
// bold, underline and colour off, the lines run together; the raised labels stay
const plain = (s) => squash(s.replace(/\*\*/g, "").replace(/<\/?u>/g, "").replace(/<span[^>]*>|<\/span>/g, ""));
// a page and the next, for what runs over a page break
const onPage = (page, source) => {
  if (source && source !== "agebab") {
    const B = OTHER[source];
    if (!B) return "";
    return squash(`${B[page] || ""}\n${B[page + 1] || ""}`);
  }
  return plain(`${PAGES[page] || ""}\n${PAGES[page + 1] || ""}`);
};

const problems = [];
const problem = (where, what) => problems.push(`${where}: ${what}`);
const has3 = (obj) => !!obj && LANGS.every((l) => typeof obj[l] === "string" && obj[l].trim() !== "");

// --labels: how many of the book's labels can be read
if (process.argv.includes("--labels")) {
  const unread = new Map();
  let total = 0;
  for (const text of Object.values(PAGES)) {
    for (const line of text.split("\n")) {
      const words = splitLabelled(plain(line));
      const plainWords = words.map((w) => w.w);
      words.forEach((w, k) => {
        if (!w.label) return;
        total++;
        if (!parseLabel(w.label, plainWords, lex, k)) unread.set(w.label, (unread.get(w.label) || 0) + 1);
      });
    }
  }
  const missed = [...unread.values()].reduce((a, b) => a + b, 0);
  console.log(`${total} labels, ${total - missed} read, ${missed} not (${unread.size} distinct):`);
  for (const [label, count] of [...unread].sort((a, b) => b[1] - a[1])) console.log(`  ${count}\t${label}`);
  process.exit(0);
}

// ---- the outline: the book's parts and their lessons, numbered in the book's order
const written = new Set(fs.readdirSync(path.join(SRC, "lessons")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)));
let number = 0;
const outline = structure.parts.map((part) => {
  if (!has3(part.name)) problem(`structure.json ${part.id}`, "name without the three languages");
  return {
    id: part.id,
    name: part.name,
    pages: part.pages,
    lessons: part.lessons.map((l) => ({ id: l.id, n: ++number, title: l.title, pages: l.pages, ready: written.has(l.id), ...(l.source && { source: l.source }) })),
  };
});
const listed = outline.flatMap((p) => p.lessons);
for (const id of written) if (!listed.some((l) => l.id === id)) problem(`lessons/${id}.json`, "not in structure.json");

// ---- a lesson's blocks
function readExample(item, page, where, source) {
  source = item.source || source;
  if (source && source !== "agebab") {
    // an example from another book: the line and its book translation (am or ti) as that book has them; no raised labels
    const text = onPage(page, source);
    if (!text) problem(where, `no page ${page} of ${source}`);
    if (!item.printed || !text.includes(squash(item.printed))) problem(where, `the line is not on ${source} p${page} as given: ${item.printed}`);
    for (const k of ["am", "ti_book"]) {
      // the book's rendering may stand on another page (e.g. its Tigrinya and Amharic chapters): am_page / ti_book_page
      const at = item[`${k}_page`] ? onPage(item[`${k}_page`], source) : text;
      if (item[k] && !at.includes(squash(item[k]))) problem(where, `the ${k} is not on ${source} p${item[`${k}_page`] || page}: ${item[k]}`);
    }
    if (!item.en) problem(where, "no English translation");
    const { printed, ...rest } = item;
    return { ...rest, source, page, words: squash(printed || "").split(" ").map((w) => ({ w })) };
  }
  if (!PAGES[page]) {
    problem(where, `no page ${page}`);
    return null;
  }
  const text = onPage(page);
  if (!item.printed || !text.includes(squash(item.printed))) problem(where, `the line is not on p${page} as given: ${item.printed}`);
  if (item.am && !text.includes(squash(item.am))) problem(where, `the Amharic is not on p${page}: ${item.am}`);
  if (item.lead && !text.includes(squash(item.lead))) problem(where, `the lead is not on p${page}: ${item.lead}`);
  if (!item.en) problem(where, "no English translation");
  const words = splitLabelled(item.printed || "");
  const plainWords = words.map((w) => w.w);
  words.forEach((w, k) => {
    if (!w.label) return;
    const parts = parseLabel(w.label, plainWords, lex, k);
    if (!parts) problem(where, `cannot read the label ${w.label} on ${w.w}`);
    w.parts = parts || [];
  });
  const { printed, ...rest } = item;
  return { ...rest, page, words };
}

function readBlock(block, lesson, where) {
  switch (block.type) {
    case "book":
      if (!onPage(block.page, block.source).includes(squash(block.text))) problem(where, `the quote is not on ${block.source || ""} p${block.page}: ${block.text.slice(0, 50)}…`);
      return block;
    case "text":
    case "note":
      if (!has3(block)) problem(where, `${block.type} without ትግርኛ, አማርኛ and English`);
      return block;
    case "table":
      for (const c of block.columns) if (typeof c !== "string" && !has3(c)) problem(where, "a column heading without the three languages");
      for (const row of block.rows) {
        if (row.length !== block.columns.length) problem(where, `a row of ${row.length} cells under ${block.columns.length} columns`);
        row.forEach((cell, i) => {
          if (typeof cell !== "string" && !has3(cell)) problem(where, "a cell without the three languages");
          if (!(block.quote || []).includes(i)) return;
          const pages = block.pages || (block.page ? [block.page] : lesson.pages);
          if (!pages.some((p) => onPage(p, block.source).includes(squash(cell)))) problem(where, `the cell is not on p${pages.join(", ")}: ${cell}`);
        });
      }
      return block;
    case "examples":
      return { ...block, items: block.items.map((item, i) => readExample(item, item.page || block.page, `${where}, example ${i + 1}`, block.source)).filter(Boolean) };
    default:
      problem(where, `unknown block type ${block.type}`);
      return block;
  }
}

// A line of the copy as runs of text with their look: {t, b: bold, u: underlined, c: colour, s: raised}
function runs(line) {
  const out = [];
  const st = { b: 0, u: 0, c: "", s: 0 };
  const push = (t) => {
    if (!t) return;
    const prev = out[out.length - 1];
    if (prev && prev.b === st.b && prev.u === st.u && prev.c === st.c && prev.s === st.s) prev.t += t;
    else out.push({ t, ...st });
  };
  const re = /\*\*|<u>|<\/u>|<span style="color:(#[0-9a-f]{6})">|<\/span>|<sup>|<\/sup>/g;
  let last = 0;
  let m;
  while ((m = re.exec(line))) {
    push(line.slice(last, m.index));
    if (m[0] === "**") st.b = st.b ? 0 : 1;
    else if (m[0] === "<u>") st.u = 1;
    else if (m[0] === "</u>") st.u = 0;
    else if (m[0] === "</span>") st.c = "";
    else if (m[0] === "<sup>") st.s = 1;
    else if (m[0] === "</sup>") st.s = 0;
    else st.c = m[1];
    last = re.lastIndex;
  }
  push(line.slice(last));
  // only what is set, to keep the file small
  return out.map(({ t, b, u, c, s }) => ({ t, ...(b && { b }), ...(u && { u }), ...(c && { c }), ...(s && { s }) }));
}

// What other books add to a lesson: enrich/<source>/<name>.json =
// {lesson, source, sections: [{...section, after?: "<section id>"}], questions?: [...]}.
// Each added section is marked with its book; its quotes and examples are checked against that book.
const ENRICH = {};
const enrichDir = path.join(SRC, "enrich");
if (fs.existsSync(enrichDir)) {
  for (const src of fs.readdirSync(enrichDir)) {
    const dir = path.join(enrichDir, src);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
      const add = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      const source = add.source || src;
      if (!add.lesson) { problems.push(`enrich/${src}/${f}: no lesson`); continue; }
      (ENRICH[add.lesson] ||= []).push({ ...add, source, file: `enrich/${src}/${f}` });
    }
  }
}
const QUOTED = new Set(["book", "table", "examples"]);
function withEnrich(lesson) {
  const adds = ENRICH[lesson.id] || [];
  if (!adds.length) return lesson;
  const sections = [...lesson.sections];
  const questions = [...(lesson.questions || [])];
  for (const add of adds) {
    for (const sec of add.sections || []) {
      const { after, ...rest } = sec;
      const blocks = (rest.blocks || []).map((b) => (QUOTED.has(b.type) && !b.source && !b.mine ? { ...b, source: add.source } : b));
      const placed = { ...rest, id: rest.id || `${add.source}-${sections.length}`, source: add.source, blocks };
      const at = after ? sections.findIndex((x) => x.id === after) : -1;
      if (after && at < 0) problems.push(`${add.file}: no section ${after} in lessons/${lesson.id}.json`);
      if (at >= 0) {
        // after that section and after anything already added behind it
        let k = at + 1;
        while (k < sections.length && sections[k].source && sections[k].after === after) k++;
        sections.splice(k, 0, { ...placed, after });
      } else sections.push(placed);
    }
    questions.push(...(add.questions || []));
  }
  const ids = new Set();
  for (const x of sections) { if (ids.has(x.id)) problems.push(`lessons/${lesson.id}.json: two sections with id ${x.id}`); ids.add(x.id); }
  return { ...lesson, sections: sections.map(({ after, ...x }) => x), questions };
}

const lessons = [];
for (const meta of listed.filter((l) => l.ready && (!ONLY || l.id === ONLY))) {
  const raw = read(`lessons/${meta.id}.json`);
  // a lesson taught from another book only: its pages are that book's, its quotes are checked there
  const lesson = withEnrich(raw.source ? { ...raw, sections: raw.sections.map((s) => ({ ...s, source: raw.source, blocks: s.blocks.map((b) => (QUOTED.has(b.type) && !b.source && !b.mine ? { ...b, source: raw.source } : b)) })) } : raw);
  const where = `lessons/${meta.id}.json`;
  if (lesson.id !== meta.id) problem(where, `its id is ${lesson.id}`);
  if (!lesson.pages?.length) problem(where, "no pages");
  if (!has3(lesson.name)) problem(where, "name without the three languages");
  if (!has3(lesson.summary)) problem(where, "summary without the three languages");
  const sections = lesson.sections.map((s) => {
    if (!has3(s.name)) problem(`${where} ${s.id}`, "name without the three languages");
    return { ...s, blocks: s.blocks.map((b, i) => readBlock(b, lesson, `${where} ${s.id}, block ${i + 1}`)) };
  });
  lessons.push({
    id: lesson.id,
    n: meta.n,
    title: lesson.title,
    name: lesson.name,
    pages: lesson.pages,
    summary: lesson.summary,
    sections,
    questions: lesson.questions || [],
    ...(lesson.source && { source: lesson.source }),
    printed: lesson.pages.map((p) => ({ page: p, lines: ((lesson.source ? OTHER[lesson.source]?.[p] : PAGES[p]) || "").trimEnd().split("\n").map(runs) })),
  });
}

// ---- the books' own exercise questions: data/grammar/<source>/exercises/*.json, choice and match items,
// attached to their lesson as book_questions (open questions are left out for now)
const EXERCISES = path.join(SRC, "..");
for (const src of fs.readdirSync(EXERCISES).sort()) {
  const dir = path.join(EXERCISES, src, "exercises");
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const where = `${src}/exercises/${f}`;
    const file = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    for (const it of file.items || []) {
      if (it.kind !== "choice" && it.kind !== "match") continue;
      const at = `${where} ${it.id}`;
      if (!listed.some((l) => l.id === it.lesson)) { problem(at, `unknown lesson ${it.lesson}`); continue; }
      if (!Array.isArray(it.choices) || it.choices.length < 2) { problem(at, "no choices"); continue; }
      if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= it.choices.length) { problem(at, `answer ${it.answer} out of range`); continue; }
      if (!it.q) { problem(at, "no question text"); continue; }
      const lesson = lessons.find((l) => l.id === it.lesson);
      if (!lesson) continue; // not built in this run
      (lesson.book_questions ||= []).push({
        id: it.id, kind: it.kind, n: it.n, page: it.page, source: file.source || src,
        q: it.q, context: it.context || "", choices: it.choices, answer: it.answer, en: it.en || "",
      });
    }
  }
}

// ---- the glossary
const ids = new Set();
for (const t of glossary.terms) {
  if (ids.has(t.id)) problem(`glossary ${t.id}`, "two terms with this id");
  ids.add(t.id);
  if (!t.en) problem(`glossary ${t.id}`, "no English");
  if (!glossary.groups.some((g) => g.id === t.group)) problem(`glossary ${t.id}`, `unknown group ${t.group}`);
}
for (const g of glossary.groups) if (!has3(g)) problem(`glossary group ${g.id}`, "without the three languages");
for (const l of lessons)
  for (const s of l.sections)
    for (const b of s.blocks)
      for (const item of b.items || [])
        for (const w of item.words)
          for (const p of w.parts || []) for (const id of [p.t, p.ofTerm].filter(Boolean)) if (!ids.has(id)) problem(`lessons/${l.id}.json`, `label part ${id} is not in the glossary`);

if (ONLY) {
  const mine = problems.filter((p) => p.includes(`lessons/${ONLY}.json`) || p.startsWith("glossary"));
  if (!lessons.length) mine.push(`lessons/${ONLY}.json: missing, or not in structure.json`);
  if (mine.length) { console.error(`${mine.length} problem(s):\n${mine.map((p) => `  ${p}`).join("\n")}`); process.exit(1); }
  console.log(`lessons/${ONLY}.json OK`);
  process.exit(0);
}
if (problems.length) {
  console.error(`${problems.length} problem(s); nothing written:\n${problems.map((p) => `  ${p}`).join("\n")}`);
  process.exit(1);
}

const terms = glossary.terms.map(({ id, group, name, labels, pages, en, ti, am, unsure, question }) => ({
  id, group, name, labels, pages, en, ti, am, ...(unsure && { unsure }), ...(question && { question }),
}));
// each written lesson's name and version in the outline: the page asks for <lesson>.json?v=<version>,
// so a corrected lesson is never served from an old cache
for (const l of lessons) {
  const meta = listed.find((x) => x.id === l.id);
  meta.name = l.name;
  meta.v = crypto.createHash("sha1").update(JSON.stringify(l)).digest("hex").slice(0, 10);
}
fs.writeFileSync(OUT_DATA, `${JSON.stringify({ outline, groups: glossary.groups.map(({ id, en, ti, am }) => ({ id, en, ti, am })), terms })}\n`);
fs.mkdirSync(OUT_LESSONS, { recursive: true });
for (const f of fs.readdirSync(OUT_LESSONS)) if (!lessons.some((l) => `${l.id}.json` === f)) fs.rmSync(path.join(OUT_LESSONS, f));
for (const l of lessons) fs.writeFileSync(path.join(OUT_LESSONS, `${l.id}.json`), `${JSON.stringify(l)}\n`);
const size = (p) => `${Math.round(fs.statSync(p).size / 1024)} KB`;
console.log(`${listed.length} lessons in the outline, ${lessons.length} written; ${terms.length} terms`);
console.log(`  ${path.relative(ROOT, OUT_DATA)} ${size(OUT_DATA)}`);
for (const l of lessons) console.log(`  public/agebab/${l.id}.json ${size(path.join(OUT_LESSONS, `${l.id}.json`))}`);
