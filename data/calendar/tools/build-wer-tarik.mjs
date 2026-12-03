// Builds wer-tarik.json from the page transcriptions in ../wer-tarik/pages.
// The page files are the source of truth (exactly as printed); this only organises them.
// usage: node build-wer-tarik.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', 'wer-tarik');
const structure = JSON.parse(fs.readFileSync(path.join(ROOT, 'structure.json'), 'utf8'));

const ORDINALS = ['አንደኛ', 'ሁለተኛ', 'ሦስተኛ', 'አራተኛ', 'አምስተኛ', 'ስድስተኛ', 'ሰባተኛ', 'ስምንተኛ', 'ዘጠነኛ', 'አሥረኛ',
  'አሥራ አንደኛ', 'አሥራ ሁለተኛ', 'አሥራ ሦስተኛ', 'አሥራ አራተኛ', 'አሥራ አምስተኛ', 'አሥራ ስድስተኛ', 'አሥራ ሰባተኛ', 'አሥራ ስምንተኛ', 'አሥራ ዘጠነኛ', 'ሃያኛ',
  'ሃያ አንደኛ', 'ሃያ ሁለተኛ', 'ሃያ ሦስተኛ', 'ሃያ አራተኛ', 'ሃያ አምስተኛ', 'ሃያ ስድስተኛ', 'ሃያ ሰባተኛ', 'ሃያ ስምንተኛ', 'ሃያ ዘጠነኛ', 'ሠላሳኛ'];
const fold = (s) => s.replace(/[ሠ]/g, 'ሰ').replace(/[ሦሶ]/g, 'ሶ').replace(/[ሥ]/g, 'ስ').replace(/[ኀኃ]/g, 'ሀ').replace(/ሐ/g, 'ሀ').replace(/ሃ/g, 'ሀ').replace(/\s+/g, ' ').trim();
const ORD_FOLDED = ORDINALS.map(fold);
const dayNumber = (heading) => {
  const f = fold(heading);
  const i = ORD_FOLDED.indexOf(f);
  if (i >= 0) return i + 1;
  const m = f.match(/^(\d+)\s*ኛ$/);
  return m ? Number(m[1]) : null;
};

// After day ፩ the book prints no day headings: a new day starts inside the first line of an entry,
// e.g. "በሁለት ቀንም ጴጥሮስ…", "በሦስት ማርያም…", "በአምስት ቀን…". Map those cardinal words to day numbers.
const ONES = { 'አንድ': 1, 'ሁለት': 2, 'ሦስት': 3, 'ሶስት': 3, 'ሥስት': 3, 'አራት': 4, 'አምስት': 5, 'ስድስት': 6, 'ሰባት': 7, 'ስምንት': 8, 'ዘጠኝ': 9 };
const TENS = { 'ዐሥር': 10, 'ዐስር': 10, 'ዐሥራ': 10, 'ዐስራ': 10, 'ዓሥር': 10, 'ዓስር': 10, 'ዓሥራ': 10, 'ዓስራ': 10, 'አሥር': 10, 'አስር': 10, 'አሥራ': 10, 'አስራ': 10, 'ሃያ': 20, 'ሀያ': 20, 'ሐያ': 20, 'ሠላሳ': 30, 'ሰላሳ': 30, 'ሠላሣ': 30 };
function openingDay(firstLine) {
  const t = firstLine.replace(/<\/?u>/g, '').replace(/\[\?\]/g, '').replace(/[[\]]/g, '').trim();  // [በአ]ሥራ -> በአሥራ
  // "በአሥራ ሰባት ቀን …" — or, rarely, with no በ: "ዐሥራ ሰባት አባ ገሪማ ይውላል" (p47). Without በ only a tens
  // word counts, so an entry opening "ሁለተኛ …" (second commemoration) is never read as a day.
  let m = t.match(/^በ(\S+)(?:\s+(\S+))?/);
  if (!m) {
    const n = t.match(/^(\S+)\s+(\S+)/);
    if (n && TENS[n[1]] != null) m = n; else return null;
  }
  const w1 = m[1].replace(/(ኛ|ኛው|ኛዉ|ም|ቀን)$/, '');
  const w2 = (m[2] || '').replace(/(ኛ|ቀን|ቀንም|ም)$/, '');
  if (/^\d+$/.test(w1)) return Number(w1);
  if (ONES[w1]) return ONES[w1];
  if (TENS[w1] != null) return TENS[w1] + (ONES[w2] || 0);
  return null;
}

const stripTags = (s) => s.replace(/<\/?u>/g, '').replace(/<sup>(.*?)<\/sup>/g, '$1');

// ---- 1. read pages -> event stream -------------------------------------------------------
const files = fs.readdirSync(path.join(ROOT, 'pages')).filter((f) => /^\d{3}\.md$/.test(f)).sort();
const events = [];
const pageMeta = [];
for (const f of files) {
  const raw = fs.readFileSync(path.join(ROOT, 'pages', f), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`bad front matter in ${f}`);
  const meta = Object.fromEntries(m[1].split('\n').map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  const page = Number(meta.pdf_page);
  pageMeta.push({ pdf_page: page, printed_page: Number(meta.printed_page), running_head: meta.running_head });
  const lines = m[2].split('\n');
  lines.forEach((line, i) => {
    const t = line.trim();
    if (!t) return;
    if (t === '* * *') events.push({ type: 'sep', page });
    else if (t.startsWith('## ')) events.push({ type: 'heading', page, text: t.slice(3).trim() });
    else events.push({ type: 'line', page, line: i + 1, text: t });
  });
}

// ---- 2. manual splits (structure.json) -----------------------------------------------------
for (const s of structure.splits || []) {
  const idxs = events.map((e, i) => (e.type === 'line' && e.page === s.page && e.text.includes(s.at) ? i : -1)).filter((i) => i >= 0);
  if (!idxs.length) throw new Error(`split anchor not found: ${JSON.stringify(s)}`);
  const i = s.occurrence === 'last' ? idxs[idxs.length - 1] : idxs[0];
  const e = events[i];
  const cut = s.occurrence === 'last' ? e.text.lastIndexOf(s.at) : e.text.indexOf(s.at);
  const before = e.text.slice(0, cut).trim();
  const after = e.text.slice(cut).trim();
  const repl = [];
  if (before) repl.push({ ...e, text: before });
  repl.push({ type: 'sep', page: e.page, synthetic: true, why: s.why });
  if (s.starts_day) repl.push({ type: 'day', page: e.page, day: s.starts_day, why: s.why });
  if (s.starts_part) {
    if (s.starts_part !== 'year') throw new Error(`starts_part must be "year": ${JSON.stringify(s)}`);
    repl.push({ type: 'part', page: e.page, id: s.starts_part, why: s.why });
  }
  if (s.closing) repl.push({ type: 'closing', page: e.page, why: s.why });
  repl.push({ ...e, text: after });
  events.splice(i, 1, ...repl);
}

// ---- 3. group into parts / days / entries ---------------------------------------------------
const parts = [];
let part = { id: 'weekdays', title: 'የዕለት ታሪክ', entries: [] };
parts.push(part);
let day = null;
let entry = null;
let mode = null;  // 'opening' / 'closing': lines belong to the part's opening or closing prayer, not to an entry
const headingLog = [];
const dayWarnings = [];
const newEntry = (heading, page) => {
  entry = { heading, lines: [] };
  (day ? day.entries : part.entries).push(entry);
};
for (const e of events) {
  if (e.type === 'heading') {
    mode = null;
    const clean = stripTags(e.text);
    if (clean === 'የወር ታሪክ') {
      part = { id: 'month', title: 'የወር ታሪክ', heading_as_printed: e.text, days: [] };
      parts.push(part); day = null; entry = null;
      headingLog.push(`p${e.page} PART  ${clean}`);
      continue;
    }
    if (clean === 'የዓመት ታሪክ') {
      part = { id: 'year', title: 'የዓመት ታሪክ', heading_as_printed: e.text, entries: [] };
      parts.push(part); day = null; entry = null;
      headingLog.push(`p${e.page} PART  ${clean}`);
      continue;
    }
    const n = part.id === 'month' ? dayNumber(clean) : null;
    if (n) {
      day = { id: `day-${String(n).padStart(2, '0')}`, day: n, heading_as_printed: e.text, day_from: 'heading', entries: [] };
      part.days.push(day); entry = null;
      headingLog.push(`p${e.page} DAY   ${clean} -> ${n}`);
      continue;
    }
    if (part.id === 'month') {
      const next = events.slice(events.indexOf(e) + 1).find((x) => x.type === 'line');
      const d = next ? openingDay(next.text) : null;
      const current = day ? day.day : 0;
      if (d && d !== current) {
        if (d !== current + 1) dayWarnings.push(`p${e.page} "${clean}": opening says day ${d} but the previous day was ${current}`);
        day = { id: `day-${String(d).padStart(2, '0')}`, day: d, heading_as_printed: null, day_from: `opening words "${next.text.split(/\s+/).slice(0, 3).join(' ')}"`, entries: [] };
        part.days.push(day); entry = null;
        headingLog.push(`p${e.page} DAY   ${d} (from opening words)`);
      }
    }
    headingLog.push(`p${e.page} ENTRY ${clean}`);
    newEntry(e.text, e.page);
    continue;
  }
  if (e.type === 'sep') { entry = null; mode = null; continue; }
  // The year part has no printed heading (p88: only the running head changes); structure.json marks its start.
  if (e.type === 'part') {
    part = { id: 'year', title: 'የዓመት ታሪክ', heading_as_printed: null, part_from: `structure.json split: ${e.why}`, opening: [], entries: [] };
    parts.push(part); day = null; entry = null; mode = 'opening';
    headingLog.push(`p${e.page} PART  ${part.title} (structure.json split)`);
    continue;
  }
  if (e.type === 'closing') {
    part.closing = []; entry = null; mode = 'closing';
    headingLog.push(`p${e.page} CLOSE ${part.title} (structure.json split)`);
    continue;
  }
  if (e.type === 'day') {
    const current = day ? day.day : 0;
    if (e.day !== current + 1) dayWarnings.push(`p${e.page} split: starts day ${e.day} but the previous day was ${current}`);
    day = { id: `day-${String(e.day).padStart(2, '0')}`, day: e.day, heading_as_printed: null, day_from: `structure.json split: ${e.why}`, entries: [] };
    part.days.push(day); entry = null;
    headingLog.push(`p${e.page} DAY   ${e.day} (structure.json split)`);
    continue;
  }
  if (mode) { part[mode].push({ page: e.page, line: e.line, text: e.text }); continue; }
  if (!entry) newEntry(null, e.page);
  entry.lines.push({ page: e.page, line: e.line, text: e.text });
}

// ---- 4. enrich each entry --------------------------------------------------------------------
const LABELS = [
  { type: 'for_qine', re: /(?:ለ|በ)?ቅኔ\s+የሚ(?:ያ)?ስነግ(?:ረውም|ረው|ሩት|ር)/g },
  { type: 'comparison', re: /የሚያነጻጸሩት|የሚያነፃፀሩት|የሚያነጻጸራቸው|የሚያነፃፀራቸው|የሚያነጻጽረው|የሚያነፃፅረው|የሚነጻጸራቸው|የሚነፃፀራቸው|የሚነጻጸሯቸው|የሚነፃፀሯቸው|የሚነጻጸሩት|የሚነፃፀሩት|የሚነጻጸረው|የሚነፃፀረው|የሚነጸጸሩት|ንጽጽራቸው|ንፅፅራቸው|ንፅፅር|ንጽጽር/g },
];
const BOOKS = 'ዘፍ|ዘጸ|ዘፀ|ዘሌ|ዘኁ|ዘዳ|ኢያ|መሳ|ሩት|ሳሙ|ነገ|ዜና|ዕዝ|ነህ|አስ|ኢዮብ|መዝ|ምሳ|መክ|መኃ|ኢሳ|ኤር|ሰቆ|ሕዝ|ዳን|ሆሴ|ኢዩ|አሞ|አብ|ዮናስ|ዮና|ሚክ|ናሆ|ዕን|ሶፎ|ሐጌ|ዘካ|ሚል|ማቴ|ማር|ሉቃ|ዮሐ|ሐዋ|ሮሜ|ቆሮ|ገላ|ኤፌ|ፊል|ቆላ|ተሰ|ጢሞ|ቲቶ|ዕብ|ያዕ|ጴጥ|ይሁዳ|ይሁ|ሄኖክ|ጦቢያ|ጦብያ|ጦቢት|ዮዲት|ሲራክ|ባሮክ|ኩፋሌ|ራእ|መቃ\\s*፡?\\s*ቀዳ|መቃ';
// [prefix like 1ኛ / 2ተኛ / መጽ / መዕ] BOOK [ምዕ] ፡ chapter ÷ verse.
// The lookbehind rejects a preceding Ge'ez letter (so ጥር inside ሲፈጥር never matches) but allows ። and ፡ before a book name.
// also "የዮሐ.ወ 1÷44" (John's gospel) and "የሐዋ.ስ 8÷26" (Acts): a የ prefix and a .ወ / .ስ suffix
const REF_RE = new RegExp(`(?<![\\u1200-\\u135A])የ?((?:\\d+(?:ኛ|ተኛ)\\s+)?(?:(?:መጽ|መዕ)\\s+)?(?:${BOOKS})(?:\\.(?:ወ|ስ))?(?:\\s+ምዕ)?)[\\s፡-]*(\\d+)\\s*([÷፥:+])\\s*(\\d+(?:-\\d+)?)`, 'g');
// A day number after a month name: "ዐሥራ ሦስት", "ሃያ", "ሦስት", "13", or an ordinal ("ሃያኛው").
// Only number words: "ጥቅምት አረጋዊ አሥራ አራት" or "የሰኔ ጎልጎታ" (a prayer's name) must not become dates.
const NOT_LETTER = '(?![\\u1200-\\u135A])';
const DAYNUM = `(?:(?:${Object.keys(TENS).join('|')})${NOT_LETTER}(?:\\s+(?:${Object.keys(ONES).join('|')})${NOT_LETTER})?|(?:${Object.keys(ONES).join('|')})${NOT_LETTER}|\\d+|[\\u1200-\\u135A]+ኛ(?:ው)?${NOT_LETTER})`;
const MONTHS = 'መስከረም|ጥቅምት|ኅዳር|ህዳር|ሕዳር|ታኅሣሥ|ታህሳስ|ጥር|የካቲት|መጋቢት|ሚያዝያ|ሚያዚያ|ግንቦት|ሰኔ|ሐምሌ|ነሐሴ|ጳጉሜ';

function enrich(en, id, fallbackTitle, titleSource) {
  const spans = [];
  for (const l of en.lines) {
    const last = spans[spans.length - 1];
    if (last && last.page === l.page) last.text_marked += ' ' + l.text;
    else spans.push({ page: l.page, text_marked: l.text });
  }
  spans.forEach((s) => { s.text = stripTags(s.text_marked); });
  const text_marked = spans.map((s) => s.text_marked).join(' ');
  const text = stripTags(text_marked);

  const hits = [];
  for (const L of LABELS) for (const m of text.matchAll(L.re)) hits.push({ type: L.type, index: m.index, label: m[0] });
  hits.sort((a, b) => a.index - b.index);
  const segments = [];
  const story = text.slice(0, hits.length ? hits[0].index : text.length).trim();
  if (story) segments.push({ type: 'story', text: story });
  hits.forEach((h, i) => {
    const end = i + 1 < hits.length ? hits[i + 1].index : text.length;
    segments.push({ type: h.type, label_as_printed: h.label, text: text.slice(h.index + h.label.length, end).trim() });
  });

  const underlined = [...text_marked.matchAll(/<u>(.*?)<\/u>/g)].map((m) => m[1]);
  const opening = text_marked.startsWith('<u>') ? underlined[0] : null;

  const refs = [...text.matchAll(REF_RE)].map((m) => ({
    as_printed: m[0].trim(), book_as_printed: m[1].replace(/\s+/g, ' ').trim(), chapter: Number(m[2]), verse: m[4],
  }));
  // ስንክ / ስክ / ስንክሳር / ስንክእሳር pointers, with an optional month (full or short, e.g. መስ / መስ.) and day: "ስንክ መስ 1", "ስክ መስ. 18", "ስንክ 15", "ስንክሳር"
  const synaxarium = [...text.matchAll(new RegExp(`(?<![\\u1200-\\u135A])(?:ስንክ(?:ሳር|እሳር)?|ስክ)(?![\\u1200-\\u135A])(?:\\s+(${MONTHS}|[\\u1200-\\u135A]{2,3}(?=\\.?\\s*\\d))\\.?)?(?:\\s*(\\d+))?`, 'g'))]
    .map((m) => ({ as_printed: m[0].trim(), month_abbr: m[1] || null, day: m[2] ? Number(m[2]) : null }));
  const dates = [...new Set([...text.matchAll(new RegExp(`(?<![\\u1200-\\u135A])[በየ]?((?:${MONTHS})\\s+(?:${DAYNUM})(?:\\s+ቀን)?)`, 'g'))].map((m) => m[1].replace(/[።፡]+$/, '')))];
  const era = /[የዘበ]ኦሪት\s+(?:ነው|ናቸው|ናት)/.test(text) ? 'ኦሪት' : /[የዘበ]ወንጌል\s+(?:ነው|ናቸው|ናት)/.test(text) ? 'ወንጌል' : null;
  // whole word አገሩ (not በየአገሩም), then a place name of at most four words before ነው
  const homeland = [...text.matchAll(/(?<![\u1200-\u135A])(?:አ|ሀ|ሃ)ገሩ(?:ም)?\s+((?:\S+\s+){0,3}?\S+)\s+ነው/g)].map((m) => m[1]);

  // year part: "ታሪኩም ከወሩ ታሪክ ከመጀመሪያው ቀን ተመልከት" = see day 1 of the month part
  const see = text.match(/ከወሩ\s+ታሪክ\s+ከ(\S+?)ው?\s+ቀን\s+ተመልከት/);
  const see_month_day = see ? (see[1] === 'መጀመሪያ' ? 1 : dayNumber(see[1])) : null;

  const pages = [...new Set(en.lines.map((l) => l.page))];
  return {
    id,
    title: en.heading ? stripTags(en.heading) : fallbackTitle,
    title_source: en.heading ? 'heading' : titleSource,
    heading_as_printed: en.heading,
    pages,
    opening_line: opening,
    segments,
    underlined,
    derived: { refs, synaxarium, dates, era, homeland, see_month_day },
    text,
    text_marked,
    spans: spans.map(({ page, text, text_marked }) => ({ page, text, text_marked })),
  };
}

// a part's opening or closing prayer, kept apart from the entries
const block = (lines) => {
  const text_marked = lines.map((l) => l.text).join(' ');
  return { pages: [...new Set(lines.map((l) => l.page))], text: stripTags(text_marked), text_marked };
};

const out = { parts: [] };
for (const p of parts) {
  if (p.id === 'weekdays') {
    out.parts.push({
      id: p.id, title: p.title,
      entries: p.entries.map((en, i) => ({ weekday: i + 1, ...enrich(en, `weekday-${i + 1}`, structure.weekday_names[i] ?? null, 'weekday-order') })),
    });
  } else if (p.id === 'month') {
    out.parts.push({
      id: p.id, title: p.title, heading_as_printed: p.heading_as_printed,
      ...(p.closing ? { closing: block(p.closing) } : {}),
      days: p.days.map((d) => ({
        id: d.id, day: d.day, heading_as_printed: d.heading_as_printed, day_from: d.day_from,
        entries: d.entries.map((en, i) => {
          const id = `${d.id}-${String(i + 1).padStart(2, '0')}`;
          return enrich(en, id, structure.unheaded_entry_labels?.[id] ?? null, 'manual');
        }),
      })),
    });
  } else {
    // Each year entry gets the date it falls on: from its own text ("መስከረም አንድ ቀን …"), or from the entry
    // before it when it only says "ሁለተኛ …" / "ሦስተኛ …" (another commemoration on the same date).
    let date = null;
    out.parts.push({
      id: p.id, title: p.title, heading_as_printed: p.heading_as_printed ?? null, part_from: p.part_from ?? null,
      ...(p.opening?.length ? { opening: block(p.opening) } : {}),
      note: 'The PDF ends with page 88, so only the first dates of the year part are here.',
      entries: p.entries.map((en, i) => {
        const id = `${p.id}-${i + 1}`;
        const label = structure.unheaded_entry_labels?.[id];
        const r = enrich(en, id, label ?? null, label ? 'manual' : 'none');
        date = r.derived.dates.length ? { as_printed: r.derived.dates[0], from: 'text' } : date && { as_printed: date.as_printed, from: 'previous entry' };
        return { ...r, year_date: date };
      }),
    });
  }
}

// last entry of the processed range continues on the next (not yet transcribed) page?
const lastPage = Math.max(...pageMeta.map((p) => p.pdf_page));
const allEntries = out.parts.flatMap((p) => p.entries ?? p.days.flatMap((d) => d.entries));
const tail = allEntries[allEntries.length - 1];
if (tail && lastPage < 88) tail.continues_after_page = lastPage;

const book = {
  book: {
    id: 'wer-tarik', title: 'የወር ታሪክ', source_pdf: 'የወር ታሪክ.pdf', pdf_pages: 88,
    pages_transcribed: pageMeta.map((p) => p.pdf_page),
    note: 'Phone scans (CamScanner). Text copied by reading each page image; Tesseract OCR was used only to check line order and catch skipped lines.',
  },
  conventions: {
    text: 'Exactly as printed: the book\'s own spelling, typos and abbreviations are kept.',
    underline: '<u>…</u> in text_marked = underlined in the book (often the ቅኔ labels and the line naming who is commemorated).',
    abbreviations: 'Where the book shortens a word with small raised letters (በህ + raised ም, ማር. + raised mark) the word is written out in full (Samuel, Dec 1 2026).',
    brackets: '[x] = letters not readable in the scan (ink blot, damage), supplied from context. [?] = uncertain reading, listed in issues.md.',
    verse_marks: 'Scripture references keep the printed mark: the book mostly prints ÷ where Ge\'ez uses ፥ (e.g. ማቴ 10÷1); a few use a colon. derived.refs gives chapter and verse as numbers.',
    segments: 'story = text before the first ቅኔ label; for_qine = after ለቅኔ የሚያስነግረው; comparison = after የሚነጻጸሩት / የሚያነጻጽረው / ንጽጽራቸው / ንፅፅር. Labels are kept as printed in label_as_printed.',
    derived: 'Everything under derived is found automatically in the printed text (references, ስንክሳር pointers, month dates, ኦሪት/ወንጌል, አገሩ, and see_month_day for the year part\'s "ታሪኩም ከወሩ ታሪክ ከ…ው ቀን ተመልከት") …). It is a convenience for linking, not part of the book.',
    opening_closing: 'The month part ends with a closing prayer and the year part starts with an opening prayer (p88). No heading marks them, so structure.json does; they are kept apart from the entries as closing / opening.',
  },
  pages: pageMeta,
  ...out,
};
fs.writeFileSync(path.join(ROOT, 'wer-tarik.json'), JSON.stringify(book, null, 2) + '\n');

console.log(headingLog.join('\n'));
if (dayWarnings.length) console.log('\nDAY WARNINGS:\n' + dayWarnings.join('\n'));
for (const p of out.parts) {
  const ens = p.entries ?? p.days.flatMap((d) => d.entries);
  console.log(`\n${p.title}: ${ens.length} entries`);
  for (const en of ens) {
    const segs = en.segments.map((s) => s.type[0]).join('');
    console.log(`  ${en.id.padEnd(10)} ${String(en.title).padEnd(18)} pages ${en.pages.join(',').padEnd(6)} segs ${segs.padEnd(5)} refs ${en.derived.refs.length} era ${en.derived.era ?? '-'} ${en.continues_after_page ? '(continues)' : ''}`);
  }
}
