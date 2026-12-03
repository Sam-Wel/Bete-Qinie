// Build sem-ena-werq/sem-ena-werq.json from the page files in sem-ena-werq/pages/.
// The page files are the word-for-word copy; this file only organises them:
//   - sections start at each "## … ቀን" heading (or another heading) and run across page breaks;
//   - underlined phrases that start with በ are comparison labels (በሞት, በጌጋይና ኃጉል …); the words after a
//     label, up to the next label, are the names compared under it;
//   - the words before a section's first label are its ወርቅ word list;
//   - small words typed above the line (<sup>) stay in place and are also listed in `raised`.
// structure.json (optional) holds manual decisions: part boundaries, extra entry titles, label fixes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..", "sem-ena-werq");
const PAGES = path.join(ROOT, "pages");
const structPath = path.join(ROOT, "structure.json");
const struct = fs.existsSync(structPath) ? JSON.parse(fs.readFileSync(structPath, "utf8")) : {};
const warnings = [];

const GEEZ = { "፩": 1, "፪": 2, "፫": 3, "፬": 4, "፭": 5, "፮": 6, "፯": 7, "፰": 8, "፱": 9, "፲": 10, "፳": 20, "፴": 30, "፵": 40, "፶": 50, "፷": 60, "፸": 70, "፹": 80, "፺": 90 };
const geezNum = (s) => { let n = 0; for (const ch of s) { if (!(ch in GEEZ)) return null; n += GEEZ[ch]; } return n || null; };
const MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ሕዳር", "ህዳር", "ታኅሣሥ", "ታህሣሥ", "ታህሳስ", "ታኅሳስ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ግንበት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"];
const M_RE = MONTHS.join("|");
// day headings: ፩ ቀን · ፫ቀን · ካልዕ ፰ ቀን · መስከረም ፲ ቀን · ፲፬ ቀን ጥቅምት · ፲፱ቀን ታህሣሥ
const DAY_RE = new RegExp(`^(?:(ካልዕ)\\s+)?(?:(${M_RE})\\s+)?([፩-፼]+)\\s*ቀን(?:\\s+(${M_RE}))?$`);
const strip = (s) => s.replace(/<\/?(u|sup)>/g, "");

// ---- read pages
const files = fs.readdirSync(PAGES).filter((f) => /^\d{3}\.md$/.test(f)).sort();
const pages = files.map((f) => {
  const raw = fs.readFileSync(path.join(PAGES, f), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${f}: no front matter`);
  const meta = Object.fromEntries(m[1].split("\n").map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const rows = []; let n = 0;
  for (const line of m[2].split("\n")) {
    const t = line.trim();
    if (!t) continue;
    if (t === "* * *") rows.push({ k: "rule" });
    else if (t.startsWith("## ")) rows.push({ k: "h", text: t.slice(3) });
    else rows.push({ k: "l", n: ++n, text: t });
  }
  return { page: Number(meta.pdf_page), page_number: meta.page_number, rows };
});

// ---- tokenise one printed line into words with flags; each <u>…</u> gets its own run id
let runSeq = 0;
function tokenise(text, page, line) {
  const toks = []; let u = null, sup = false, cur = null;
  const flush = () => { if (cur && cur.text) toks.push(cur); cur = null; };
  for (let i = 0; i < text.length;) {
    if (text.startsWith("<u>", i)) { u = ++runSeq; i += 3; continue; }
    if (text.startsWith("</u>", i)) { u = null; i += 4; continue; }
    if (text.startsWith("<sup>", i)) { sup = true; i += 5; continue; }
    if (text.startsWith("</sup>", i)) { sup = false; i += 6; continue; }
    const ch = text[i++];
    if (/\s/.test(ch)) { flush(); continue; }
    if (!cur) cur = { text: "", u: null, sup: false, page, line };
    cur.text += ch;
    if (u) cur.u = u;
    if (sup) cur.sup = true;
  }
  flush();
  return toks;
}

// ---- walk the pages into parts and sections
// structure.json "splits": {page, at, closing: true} = from this line on, the lines close the current part;
// {page, at, starts_part: {id, title}} = a new part begins with this line; its lines up to the first heading are its opening.
const splits = struct.splits || [];
const parts = [];
let part = null, sec = null, mode = null;   // mode: "opening" | "closing" | null (inside a section)
const newPart = (p) => { part = { id: p.id, title: p.title, why: p.why, opening: [], closing: [], sections: [] }; parts.push(part); sec = null; mode = "opening"; };
newPart(struct.first_part || { id: "month", title: "የወር ወርቅ" });
let lastWasHeading = false;
for (const p of pages) {
  for (const r of p.rows) {
    if (r.k === "rule") continue;
    if (r.k === "h") {
      const text = strip(r.text);
      if (lastWasHeading && sec && !sec.lines.length) { sec.heading_as_printed += " / " + text; continue; }   // a heading printed on two lines
      const m = text.match(DAY_RE);
      sec = { heading_as_printed: text, ...(r.text.includes("<u>") ? { heading_underlined: true } : {}),
              day: m ? geezNum(m[3]) : null, month: m ? (m[2] || m[4] || null) : null, second: !!(m && m[1]), pages: [p.page], lines: [] };
      if (!m && part.id === "month") warnings.push(`p${p.page}: heading "${text}" is not a day heading`);
      part.sections.push(sec); mode = null; lastWasHeading = true;
      continue;
    }
    lastWasHeading = false;
    const sp = splits.find((s) => s.page === p.page && strip(r.text).startsWith(s.at));
    if (sp && sp.starts_part) newPart({ ...sp.starts_part, why: sp.why });
    else if (sp && sp.closing) { mode = "closing"; sec = null; part.closing_why = sp.why; }
    const line = { page: p.page, line: r.n, text: r.text };
    if (mode) { part[mode].push(line); continue; }
    if (!sec.pages.includes(p.page)) sec.pages.push(p.page);
    sec.lines.push(line);
  }
}
const sections = parts.flatMap((pt) => pt.sections.map((s, i) => Object.assign(s, { part: pt.id, index: i + 1 })));

// ---- labels: underlined runs that start with በ; a run that ends a line with …ና continues on the next line's first run
function runsOf(tokens) {
  const runs = []; const byId = new Map();
  tokens.forEach((t, i) => {
    if (!t.u) return;
    if (!byId.has(t.u)) { const r = { id: t.u, idx: [] }; byId.set(t.u, r); runs.push(r); }
    byId.get(t.u).idx.push(i);
  });
  return runs;
}
const runText = (tokens, r) => r.idx.map((i) => tokens[i].text).join(" ");

// first pass: collect every underlined label text, to recognise the same label when it is printed without underline
const knownLabels = new Set();
for (const s of sections) {
  const toks = s.lines.flatMap((l) => tokenise(l.text, l.page, l.line));
  for (const r of runsOf(toks)) { const t = strip(runText(toks, r)); if (t.startsWith("በ")) knownLabels.add(t); }
}
// merged labels across a line break (በጌጋይና + ኃጉል) are added in the second pass

for (const [k, s] of sections.entries()) {
  const toks = s.lines.flatMap((l) => tokenise(l.text, l.page, l.line));
  let runs = runsOf(toks);
  // an underline that covers a label after another word (ተገፍኦ በድቀት, በብርሃን ከማሁ በሕይወት) splits at each word starting with በ
  runs = runs.flatMap((r) => {
    const parts = []; let cur = [];
    r.idx.forEach((i, j) => { if (j > 0 && toks[i].text.startsWith("በ") && !toks[r.idx[j - 1]].text.endsWith("ና") && cur.length) { parts.push(cur); cur = []; } cur.push(i); });
    parts.push(cur);
    return parts.map((idx, j) => { const id = j === 0 ? r.id : ++runSeq; for (const i of idx) toks[i].u = id; return { id, idx }; });
  });
  for (const j of struct.join_runs || []) {
    const ai = runs.findIndex((r) => r.idx.some((i) => toks[i].page === j.page && toks[i].line === j.line) && toks[r.idx[r.idx.length - 1]].line === j.line
      && !toks.some((t, k) => k > r.idx[r.idx.length - 1] && t.page === j.page && t.line === j.line));
    if (ai < 0 || ai + 1 >= runs.length) continue;
    const a = runs[ai], b = runs[ai + 1];
    if (toks[b.idx[0]].line !== j.line + 1 && toks[b.idx[0]].page === j.page) continue;
    a.idx.push(...b.idx); for (const k of b.idx) toks[k].u = a.id; runs.splice(ai + 1, 1); knownLabels.add(runText(toks, a));
  }
  // merge a line-final run ending in ና with the next line's first run (the underline continues on the next line)
  for (let i = 0; i + 1 < runs.length; i++) {
    const a = runs[i], b = runs[i + 1];
    const lastA = toks[a.idx[a.idx.length - 1]], firstB = toks[b.idx[0]];
    const aText = runText(toks, a);
    const lineEnd = a.idx[a.idx.length - 1] + 1 === b.idx[0] && (lastA.page !== firstB.page || lastA.line !== firstB.line);
    if (lineEnd && aText.startsWith("በ") && aText.endsWith("ና")) {
      a.idx.push(...b.idx); for (const j of b.idx) toks[j].u = a.id; runs.splice(i + 1, 1); knownLabels.add(runText(toks, a)); i--;
    }
  }
  const labelAt = new Map(); // token index -> {len, text, underlined}
  for (const r of runs) {
    const t = runText(toks, r);
    if (!t.startsWith("በ")) continue;
    const split = (struct.label_splits || {})[t];
    const len = split ? split.label_words : r.idx.length;
    labelAt.set(r.idx[0], { len, text: r.idx.slice(0, len).map((i) => toks[i].text).join(" "), underlined: true });
  }
  const firstLabel = Math.min(...[...labelAt.keys(), Infinity]);
  // the same label words printed without underline: labels of two or more words anywhere,
  // one-word labels only after the section's first underlined label (a single በ… word may be an ordinary word)
  const known = [...knownLabels].map((t) => { const sp = (struct.label_splits || {})[t]; return t.split(" ").slice(0, sp ? sp.label_words : undefined); })
    .filter((kw, i, all) => all.findIndex((o) => o.join(" ") === kw.join(" ")) === i).sort((a, b) => b.length - a.length);
  for (let i = 0; i < toks.length; i++) {
    if (labelAt.has(i)) { i += labelAt.get(i).len - 1; continue; }
    if (toks[i].u) continue;
    for (const kw of known) {
      if (kw.length < 2 && i <= firstLabel) continue;
      if (kw.every((w, j) => toks[i + j] && !toks[i + j].u && toks[i + j].text === w)) {
        labelAt.set(i, { len: kw.length, text: kw.join(" "), underlined: false }); i += kw.length - 1; break;
      }
    }
  }
  // a one-word label ending in ና (በጌጋይና) may need the next word (በጌጋይና ኃጉል); a date label takes a following ቀን
  for (const [i, L] of labelAt) {
    const next = toks[i + L.len];
    if (!next || labelAt.has(i + L.len)) continue;
    const isDate = MONTHS.some((m) => L.text.includes(m));
    // only when the two words are underlined together somewhere in the book (በጌጋይና ኃጉል), not for a word that simply ends in ና (በደመና)
    if ((L.len === 1 && L.text.endsWith("ና") && knownLabels.has(L.text + " " + next.text)) || (isDate && next.text === "ቀን")) { L.text += " " + next.text; L.len += 1; L.joined_next = true; }
  }
  const words = [], comparisons = [];
  let cur = null;
  for (let i = 0; i < toks.length; i++) {
    const L = labelAt.get(i);
    if (L) {
      cur = { label: L.text, underlined: L.underlined, ...(L.joined_next ? { last_word_not_underlined: true } : {}), date: MONTHS.some((m) => L.text.includes(m)), at: { page: toks[i].page, line: toks[i].line }, names: [] };
      comparisons.push(cur); i += L.len - 1; continue;
    }
    (cur ? cur.names : words).push(toks[i].text);
  }
  const labelRunIds = new Set(runs.filter((r) => runText(toks, r).startsWith("በ")).map((r) => r.id));
  s.id = s.part === "month" ? `month-${String(s.day ?? 0).padStart(2, "0")}${s.second ? "b" : ""}` : `${s.part}-${String(s.index).padStart(2, "0")}`;
  s.text = s.lines.map((l) => strip(l.text)).join(" ");
  s.text_marked = s.lines.map((l) => l.text).join(" ");
  s.words = words;
  s.raised = toks.filter((t) => t.sup).map((t) => t.text);
  s.marked = runs.filter((r) => !labelRunIds.has(r.id)).map((r) => runText(toks, r));
  s.comparisons = comparisons;
  comparisons.forEach((c, j) => {
    if (c.names.length) return;
    if (comparisons[j + 1]) c.names_shared_with_next = true;   // በብርሃን ከማሁ | በሕይወት: the names after the second label serve both
    else warnings.push(`${s.id}: label ${c.label} has no names after it`);
  });
}

// ---- parts: opening and closing lines become text blocks
const block = (lines) => (lines.length ? { pages: [...new Set(lines.map((l) => l.page))], text: lines.map((l) => strip(l.text)).join(" "), lines } : null);
const partsOut = parts.map((p) => ({ id: p.id, title: p.title, ...(p.why ? { part_from: p.why } : {}),
  ...(p.opening.length ? { opening: block(p.opening) } : {}), ...(p.closing.length ? { closing: block(p.closing), closing_from: p.closing_why } : {}),
  sections: p.sections }));

const labelIndex = {};
for (const s of sections) for (const c of s.comparisons) (labelIndex[c.label] ||= []).push(s.id);

const out = {
  book: "ሰምና ወርቅ",
  source: { pdf: "ሰምና ወርቅ copy.pdf", pages_copied: pages.map((p) => p.page), note: "Photos of a typed book, one per PowerPoint slide; each photo carries its page number in green." },
  conventions: {
    page_files: "pages/NNN.md keep the typed line breaks. <u> = underlined, [x] = a letter hidden (e.g. under a pen blot) and supplied, [?] = uncertain reading. Small words typed above the line are written in place at the same size (Samuel, Dec 3 2026); <sup> would mark them if ever needed. Readers' pen corrections are taken only where Samuel said so; pen notes are not copied. issues.md records every decision.",
    parts: "የወር ወርቅ (the month, days ፩–፴), then የዓመት ወርቅ (the year: dated feasts, the Lent Sundays, the seasons, the prophets, Ethiopia). Each part has an opening line and a closing title; structure.json marks where they are.",
    sections: "A section runs from one heading to the next, across page breaks. day/month are read from headings such as ፲፬ ቀን ጥቅምት; other headings (ዘምኩራብ, የነቢያት ወርቅ) have day null. A heading printed on two lines is joined with ' / '.",
    words: "Words before the section's first comparison label: the ወርቅ word list for the day.",
    comparisons: "An underlined phrase starting with በ is a label (in what the saint is compared); the words after it, up to the next label, are the names compared. underlined:false = the same label words printed without underline. date:true = the label is a date.",
    raised: "Words marked <sup> in the page files (none since Samuel asked for normal size).",
    marked: "Underlined phrases that are not labels (titles, numbers).",
  },
  parts: partsOut,
  label_index: labelIndex,
};
fs.writeFileSync(path.join(ROOT, "sem-ena-werq.json"), JSON.stringify(out, null, 2) + "\n");

console.log(`pages ${pages.map((p) => p.page).join(",")}`);
for (const p of partsOut) console.log(`PART ${p.id} ${p.title}: opening "${p.opening?.text || ""}" · closing "${p.closing?.text || ""}" · ${p.sections.length} sections`);
for (const s of sections) console.log(`  ${s.id.padEnd(10)} ${s.heading_as_printed.slice(0, 22).padEnd(22)} pages ${s.pages.join(",").padEnd(8)} words ${String(s.words.length).padStart(3)}  labels ${s.comparisons.map((c) => c.label + (c.underlined ? "" : "*")).join(" | ")}`);
console.log(`${sections.length} sections, ${sections.reduce((n, s) => n + s.comparisons.length, 0)} comparison groups, ${Object.keys(labelIndex).length} distinct labels`);
if (warnings.length) { console.log("WARNINGS:"); for (const w of warnings) console.log("  " + w); }
