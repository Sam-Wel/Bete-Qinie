// Builds public/zikir-days/<month>-<day>.json: the ስንክሳር and the ግጻዌ readings for each day
// of the year, one small file per day, which ዝክረ ዕለት fetches only for the day it shows.
//
// Source: the two books as read by Google Vision OCR and organised by day in the
// tewahedo-ocr project (../tewahedo-ocr/organized, or BOOKS_DIR=…):
//   ስንክሳር_by_day.json                                 (ስንክሳር, Asmara 1991 ዓ.ም.)
//   እርም_ግጻዌ_ዘመምህር_አሚናዳብ_አፈ_ጉባኤ_readings.json     (ግጻዌ ዘመምህር አሚናዳብ አፈ ጉባኤ, its calendar)
//   እርም_ግጻዌ_ዘመምህር_አሚናዳብ_አፈ_ጉባኤ_special.json      (the same book after ጳጕሜን: its movable days and
//                                                    its Sundays → public/zikir-days/special.json; which
//                                                    day each belongs to is src/lib/gitsaweSpecial.js)
// Run after either changes: node scripts/make-zikir-days.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BOOKS = process.env.BOOKS_DIR || path.join(ROOT, "..", "tewahedo-ocr", "organized");
const OUT = path.join(ROOT, "public", "zikir-days");

const SINKSAR_FILE = path.join(BOOKS, "ስንክሳር_by_day.json");
const GITSAWE_FILE = path.join(BOOKS, "እርም_ግጻዌ_ዘመምህር_አሚናዳብ_አፈ_ጉባኤ_readings.json");
const SPECIAL_FILE = path.join(BOOKS, "እርም_ግጻዌ_ዘመምህር_አሚናዳብ_አፈ_ጉባኤ_special.json");
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

const MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጕሜን"];
const MONTH_RE = MONTHS.join("|");
const monthNo = (name) => MONTHS.indexOf(name) + 1 || null;
// the calendar part of the ግጻዌ ends here; after it come the movable fasts and feasts
const GITSAWE_CALENDAR_LAST_PAGE = 353;

// ---------------------------------------------------------------- ስንክሳር

// "በስመ አብ ወወልድ ወመንፈስ ቅዱስ ፩ዱ አምላክ አመ ፲ወ፩ ለወርኀ ጥር": the day's opening; the card shows the date
const OPENING = new RegExp(
  "^በስመ\\s*[አኣ]ብ\\s*ወወልድ\\s*ወመንፈስ\\s*ቅዱስ\\s*[፩1](?:ዱ)?\\s*አምላክ\\s*[፡።፤፣,]?\\s*" +
    `(?:[አኣ]መ\\s*\\S+\\s*ለ\\s*(?:ወርኀ\\s*)?(?:${MONTH_RE})\\s*[።፡]?\\s*)?`,
);

function titleOf(paras) {
  const t = paras[0]?.text || "";
  const m = /(በዛቲ\s*ዕለት.*?)(?:[።፤]|$)/.exec(t);
  let s = (m ? m[1] : t.split("።")[0]).trim();
  if (s.length > 150) s = `${s.slice(0, s.lastIndexOf(" ", 150))} …`;
  return s;
}

// a ሰላም hymn as lines; "።" ends a stanza. Lines end in ፤ or ፣ (some months use ፡)
function stanzas(text) {
  const seps = (text.match(/[፤፣]/g) || []).length >= 3 ? "፤፣" : "፤፣፡";
  const lines = text.split(new RegExp(`(?<=[${seps}።])\\s*`)).map((x) => x.trim()).filter(Boolean);
  const out = [[]];
  for (const line of lines) {
    out[out.length - 1].push(line);
    if (line.endsWith("።")) out.push([]);
  }
  // a word or two left after the last "።" is the first word of the next page, not a verse
  const last = out[out.length - 1];
  if (out.length > 1 && last.length === 1 && !/[፤፣፡።]$/.test(last[0]) && last[0].split(/\s+/).length <= 2) out.pop();
  return out.filter((s) => s.length);
}

function sinksarDay(day) {
  const items = [];
  day.commemorations.forEach((c, i) => {
    let paras = c.text.map((p) => ({ n: typeof p.verse === "number" ? p.verse : null, text: p.text }));
    if (i === 0 && paras.length) {
      paras[0] = { ...paras[0], text: paras[0].text.replace(OPENING, "").trim() };
      if (!paras[0].text) paras = paras.slice(1);
    }
    paras = paras.filter((p) => /[ሀ-ፚ]/.test(p.text));
    if (!paras.length && !c.salam.length) return;
    items.push({ title: titleOf(paras) || c.title, paras: paras.map((p) => [p.n, p.text]), salam: c.salam.map(stanzas) });
  });
  return { pages: day.printed_pages, items };
}

// ---------------------------------------------------------------- ግጻዌ

const SERVICES = [["ነግህ", "morning"], ["ቅዳሴ", "liturgy"], ["ሠርክ", "evening"]];

function gitsaweDay(entry) {
  const rows = [];
  for (const r of entry.readings) {
    const lines = r.text.map((x) => x.trim()).filter((x) => (x.match(/[ሀ-ፚ]/g) || []).length >= 2);
    if (!r.ref && !lines.length) continue; // a reading's label with nothing beside it
    if (!r.ref && !r.kind) {
      // a line without a reference beside it: the reading above continues; a stray at the top is dropped
      if (rows.length && lines.length) rows[rows.length - 1].lines.push(...lines);
      continue;
    }
    const row = { service: SERVICES.find(([g]) => g === r.service)?.[1] || null, kind: r.kind || "", ref: r.ref, lines };
    if (r.section) row.section = r.section; // a station of the ሆሳዕና procession, "እምድኅረ ቍርባን"
    rows.push(row);
  }
  const services = SERVICES.map(([geez, id]) => ({ id, geez, rows: rows.filter((r) => r.service === id) })).filter((s) => s.rows.length);
  const loose = rows.filter((r) => !r.service);
  if (loose.length) (services[0] || services[services.push({ id: "morning", geez: "ነግህ", rows: [] }) - 1]).rows.unshift(...loose);
  for (const s of services) for (const r of s.rows) delete r.service;
  return { title: entry.title, pages: entry.pages, services };
}

// ---------------------------------------------------------------- write

const sinksar = read(SINKSAR_FILE);
const gitsawe = read(GITSAWE_FILE);
const days = new Map();
const at = (m, d) => {
  const key = `${m}-${d}`;
  if (!days.has(key)) days.set(key, { sinksar: null, gitsawe: null });
  return days.get(key);
};

for (const day of sinksar) at(monthNo(day.month), day.day).sinksar = sinksarDay(day);

const unclear = [];
for (const e of gitsawe) {
  if (e.pages[0] > GITSAWE_CALENDAR_LAST_PAGE || !monthNo(e.month)) continue;
  if (!e.day) {
    unclear.push(`${e.month} (pages ${e.pages.join("–")})`);
    continue;
  }
  const slot = at(monthNo(e.month), e.day);
  if (slot.gitsawe) throw new Error(`ግጻዌ gives ${e.month} ${e.day} twice`);
  slot.gitsawe = gitsaweDay(e);
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
let bytes = 0;
let largest = ["", 0];
for (const [key, value] of days) {
  const json = JSON.stringify(value);
  fs.writeFileSync(path.join(OUT, `${key}.json`), json);
  bytes += Buffer.byteLength(json);
  if (Buffer.byteLength(json) > largest[1]) largest = [key, Buffer.byteLength(json)];
}

// the movable days and the Sundays, one file: { id: { part, heading, pages, note?, regular?, sameAs?, sameAsService?, services } }
const special = {};
for (const e of read(SPECIAL_FILE)) {
  const { services } = gitsaweDay(e);
  special[e.id] = { part: e.part, heading: e.heading, pages: e.pages, ...(e.note ? { note: e.note } : {}),
    ...(e.regular ? { regular: true } : {}), ...(e.sameAs ? { sameAs: e.sameAs } : {}),
    // "ዘቅዳሴ የትንሣኤን ምንባብ በል": only that service's readings are the other entry's
    ...(e.sameAsService ? { sameAsService: SERVICES.find(([geez]) => geez === e.sameAsService)[1] } : {}), services };
}
const specialJson = JSON.stringify(special);
fs.writeFileSync(path.join(OUT, "special.json"), specialJson);

const withS = [...days.values()].filter((d) => d.sinksar).length;
const withG = [...days.values()].filter((d) => d.gitsawe).length;
const missingG = [];
for (let m = 1; m <= 13; m++) {
  for (let d = 1; d <= (m === 13 ? 6 : 30); d++) if (!days.get(`${m}-${d}`)?.gitsawe) missingG.push(`${MONTHS[m - 1]} ${d}`);
}
console.log(`${days.size} days → public/zikir-days (${(bytes / 1024).toFixed(0)} KB, largest ${largest[0]} ${(largest[1] / 1024).toFixed(0)} KB)`);
console.log(`ስንክሳር: ${withS} days · ግጻዌ: ${withG} days; no ግጻዌ for: ${missingG.join(", ") || "none"}`);
console.log(`ግጻዌ after ጳጕሜን: ${Object.keys(special).length} entries → special.json (${(Buffer.byteLength(specialJson) / 1024).toFixed(0)} KB)`);
if (unclear.length) console.log(`ግጻዌ entries whose day number could not be read (left out): ${unclear.join("; ")}`);
