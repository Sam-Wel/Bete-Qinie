// Builds src/data/calendar.json, the app's slim copy of the two calendar books:
//   data/calendar/wer-tarik/wer-tarik.json        (የወር ታሪክ: weekday, month-day and year stories)
//   data/calendar/sem-ena-werq/sem-ena-werq.json  (ሰምና ወርቅ: ወርቅ words and comparisons)
// Run it after either book changes: node scripts/make-calendar-data.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const wer = JSON.parse(fs.readFileSync(path.join(ROOT, "data/calendar/wer-tarik/wer-tarik.json"), "utf8"));
const sem = JSON.parse(fs.readFileSync(path.join(ROOT, "data/calendar/sem-ena-werq/sem-ena-werq.json"), "utf8"));

export const MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"];
// spellings the books use for the same months
const MONTH_ALIASES = { ሕዳር: 3, ህዳር: 3, ኅዳር: 3, ታህሣሥ: 4, ታህሳስ: 4, ታኅሳስ: 4, ታኅሣሥ: 4, ግንበት: 9, ግንቦት: 9 };
const monthIndex = (name) => (name ? MONTH_ALIASES[name] ?? MONTHS.indexOf(name) + 1 : 0) || null;
const NUMBER_WORDS = { አንድ: 1, ሁለት: 2, ሦስት: 3, አራት: 4, አምስት: 5 };

// ---- yearly feasts named inside the month-day entries: "የዓመቱ ጥቅምት ሃያ ሁለት ቀን ነው",
// "እረፍቱ ነሐሴ ሃያ አራት ቀን ነው", "የሞቱ ሚያዝያ ሃያ ሦስት ነው … ያሳየበት ሕዳር ሰባት ነው"
const MONTH_SPELLINGS = [
  [/^መስከረም$/, 1], [/^ጥቅምት$/, 2], [/^[ኅሕህ]ዳር$/, 3], [/^ታ[ኅህ][ሣሳ][ሥስ]$/, 4], [/^ጥር$/, 5], [/^የካቲት$/, 6],
  [/^መጋቢት$/, 7], [/^ሚያ[ዝዚ]ያ$/, 8], [/^ግን[ቦበ]ት$/, 9], [/^ሰኔ$/, 10], [/^ሐምሌ$/, 11], [/^ነሐሴ$/, 12], [/^ጳጉሜን?$/, 13],
];
const monthOf = (w) => MONTH_SPELLINGS.find(([re]) => re.test(w))?.[1] || null;
const TENS = { ዐሥራ: 10, አሥራ: 10, አስራ: 10, ዓሥራ: 10, ዐስራ: 10, ሃያ: 20, ሀያ: 20, ሠላሳ: 30, ሰላሳ: 30 };
const TEN = { ዐሥር: 10, ዐስር: 10, አሥር: 10, አስር: 10 };
const UNITS = { አንድ: 1, ሁለት: 2, ሁለተ: 2, ሦስት: 3, ሶስት: 3, አራት: 4, አምስት: 5, ስድስት: 6, ሰባት: 7, ስምንት: 8, ዘጠኝ: 9 };
// a day of the month at words[i], written in figures or words; returns [day, words used]
function readDay(words, i) {
  if (/^\d{1,2}$/.test(words[i] || "")) return [Number(words[i]), 1];
  if (TEN[words[i]]) return [10, 1];
  if (TENS[words[i]]) return UNITS[words[i + 1]] ? [TENS[words[i]] + UNITS[words[i + 1]], 2] : [TENS[words[i]], 1];
  if (UNITS[words[i]]) return [UNITS[words[i]], 1];
  return [0, 0];
}
// the words that bring in an entry's yearly day
const YEARLY_CUE = /^(የ[ዓአዐ]መቱ|የ[ዓአዐ]መታቸው|የሞቱ|[እዕ]ረፍቱም?|እረፈቱ|ልደቱ|ግን|ያሳየበት|የተዘራ)$/;
// "ልደቱ" only as "ጥንተ ልደቱ", "ግን" only as "የደነገገው ግን" (ባለ ወልድ, day 29)
const CUE_NEEDS = { ልደቱ: "ጥንተ", ግን: "የደነገገው" };
function yearlyDates(text) {
  const words = text.replace(/[።፡፣፤]/g, " ").split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < words.length - 2; i++) {
    if (!YEARLY_CUE.test(words[i]) || (CUE_NEEDS[words[i]] && words[i - 1] !== CUE_NEEDS[words[i]])) continue;
    const m = monthOf(words[i + 1]);
    if (!m) continue;
    // one stray word may sit between month and day ("የዓመቱ ጥቅምት አረጋዊ አሥራ አራት ነው")
    let [d, used] = readDay(words, i + 2);
    let skip = 0;
    if (!d) [d, used, skip] = [...readDay(words, i + 3), 1];
    if (!d || d > 30) continue;
    let end = i + 2 + skip + used;
    if (words[end] === "ቀን") end++;
    if (words[end] === "ነው") end++;
    const start = words[i] === "ግን" ? i - 2 : words[i - 1] === "ጥንተ" ? i - 1 : i;
    if (!out.some((x) => x.m === m && x.d === d)) out.push({ m, d, printed: words.slice(start, end).join(" ") });
  }
  return out;
}
// Entries whose text names no yearly day, with the day the church keeps for them
const CHURCH_YEARLY = {
  "day-01-04": [[9, 1]], //            ልደታ ለማርያም
  "day-03-01": [[4, 3]], //            በዓታ ለማርያም
  "day-05-02": [[11, 5]], //           ጴጥሮስ (በዓለ ሐዋርያት, ሐምሌ 5)
  "day-05-03": [[11, 5]], //           ጳውሎስ
  "day-06-01": [[3, 6]], //            ቍስቋም
  "day-07-01": [[5, 7], [11, 7]], //   ሥላሴ: ጥር 7 is the day of ሰናዖር, the story the book tells; ሐምሌ 7 is ቤተ አብርሃም
  "day-12-01": [[3, 12], [10, 12]], // ሚካኤል
  "day-19-01": [[4, 19], [11, 19]], // ገብርኤል
  "day-24-01": [[4, 24]], //           ተክለ ሃይማኖት's ልደት (ሰምና ወርቅ ፳፬ ቀን ታህሣሥ); his ዕረፍት is in the text
  "day-10-01": [[1, 17]], //           መስቀል: its text tells of ደመራ on መስከረም 16 and the feast on the 17th
};

// one የወር ታሪክ entry: the story, then what to tell for ቅኔ and what it is compared with
function werEntry(e) {
  const segs = (type) => e.segments.filter((s) => s.type === type).map((s) => s.text.trim()).filter(Boolean);
  return {
    id: e.id,
    title: e.title,
    story: segs("story").join("\n\n"),
    forQine: segs("for_qine"),
    compare: segs("comparison"),
    era: e.derived?.era || null,
    // the homeland reading sometimes runs on into "… የወንጌል ነው"; keep the place name
    homeland: [...new Set((e.derived?.homeland || []).map((h) => h.replace(/\s*የ?(ወንጌል|ኦሪት).*$/, "").trim()).filter(Boolean))],
    pages: e.pages,
  };
}
// Where the book's yearly day is a slip, the day the ስንክሳር gives instead. The card still quotes
// the book's line as printed, with the ስንክሳር's day beside it.
const YEARLY_FIXES = {
  // ያዕቆብ ወልደ ዘብዴዎስ: the book says "የአመቱ ሚያዝያ አስራ ስምንት"; the ስንክሳር and the book's own
  // day (17) give ሚያዝያ 17
  "day-17-02": [{ printed: [8, 18], synaxarium: [8, 17] }],
};
const withYearly = (e, entry) => {
  const annual = yearlyDates(e.text).map((x) => {
    const fix = (YEARLY_FIXES[e.id] || []).find((f) => f.printed[0] === x.m && f.printed[1] === x.d);
    return fix ? { ...x, m: fix.synaxarium[0], d: fix.synaxarium[1], synaxarium: true, source: "book" } : { ...x, source: "book" };
  });
  for (const [id, fixes] of Object.entries(YEARLY_FIXES)) {
    if (id === e.id && fixes.some((f) => !annual.some((x) => x.synaxarium && x.m === f.synaxarium[0] && x.d === f.synaxarium[1]))) {
      throw new Error(`YEARLY_FIXES for ${id} no longer matches the book's yearly line`);
    }
  }
  for (const [m, d] of CHURCH_YEARLY[e.id] || []) if (!annual.some((x) => x.m === m && x.d === d)) annual.push({ m, d, source: "church" });
  return { ...entry, annual };
};

// one ሰምና ወርቅ section: the ወርቅ words, then label → names
const semSection = (s) => ({
  id: s.id,
  heading: s.heading_as_printed,
  words: s.words,
  compare: s.comparisons.map((c) => ({ label: c.label, names: c.names })),
  pages: s.pages,
});

const weekdays = wer.parts.find((p) => p.id === "weekdays").entries.map((e) => ({ weekday: e.weekday, ...werEntry(e) }));

const monthDays = {};
for (let d = 1; d <= 30; d++) monthDays[d] = { wer: [], sem: [] };
for (const day of wer.parts.find((p) => p.id === "month").days) monthDays[day.day].wer.push(...day.entries.map((e) => withYearly(e, werEntry(e))));

// year feasts keyed "month-day" (month 1 = መስከረም)
const yearDays = {};
const addYear = (m, d, kind, item) => {
  const key = `${m}-${d}`;
  (yearDays[key] ||= { wer: [], sem: [] })[kind].push(item);
};
const werYear = wer.parts.find((p) => p.id === "year");
for (const e of werYear?.entries || []) {
  const date = e.year_date?.as_printed || "";
  const [mName, dWord] = date.split(/\s+/);
  const m = monthIndex(mName), d = NUMBER_WORDS[dWord];
  if (m && d) addYear(m, d, "wer", { ...werEntry(e), seeMonthDay: e.derived?.see_month_day || null });
}

// When each ሰምና ወርቅ section without a date is read: a season the church year works out
// (src/lib/churchYear.js names them) or a fixed span. Each Lent Sunday's ወርቅ serves its week;
// የፆም ፵ ወርቅ opens the fast, in the week of ዘወረደ. The three spans on p.25 come under
// "ዘፆም ፍልሰታ" (p.23), so they are days of ነሐሴ.
const SEASONAL_WHEN = {
  "የነነዌ ወርቅ": { period: "fast:nenewe" },
  "የፆም ፵ ወርቅ": { period: "week:zewerede" },
  "የቅድስት ወርቅ": { period: "week:qidist" },
  "ዘምኩራብ": { period: "week:mkurab" },
  "ዘመፃጉዕ": { period: "week:metsagu" },
  "ዘደብረ ዘይት": { period: "week:debreZeit" },
  "ዘገብርኄር": { period: "week:gebrHer" },
  "ዘኒቆዲሞስ": { period: "week:nikodimos" },
  "ዘሆሣዕና": { period: "feast:hosanna" },
  "ዘትንሣኤ": { period: "feast:tinsae" },
  "ዘዕርገት": { period: "feast:erget" },
  "ዘጰራቅሊጦስ": { period: "feast:peraklitos" },
  "የክረምት ወርቅ ፳፮ ሰኔ": { from: [10, 26], to: [10, 26] },
  "ዘጳጉሜን ፭ት ዕለት": { from: [13, 1], to: [13, 6] },
  "ከ ፩ ቀን ጀምሮ እስከ ፲፬ ቀን / ሐዋርያት": { from: [12, 1], to: [12, 14] },
  "ከ ፲፭ እስከ ፲፯ የሚ": { from: [12, 15], to: [12, 17] },
  "ከ ፲፮ እስከ ፳፩ የሚ": { from: [12, 16], to: [12, 21] },
  "የነቢያት ወርቅ": { period: "fast:nebiyat" },
  "የኢትዮጵያ ወርቅ": null, // no day of its own
};
// The year's ወርቅ has a few underlined phrases that are neither ወርቅ words nor comparison labels.
// Two start a section of their own inside another: ፳፩ መስከረም inside መስከረም ፲ ቀን (the words
// after it are ጉባኤ ኒቅያ's), and ዘሕማማት inside ዘሆሣዕና (the words after it are ሰሙነ ሕማማት's, not
// names compared under በአርምሞ). The rest are notes printed at a section's foot; ዘፆም ፍልሰታ, at the
// foot of ፲፱ ቀን ሐምሌ, heads the ነሐሴ sections after it. They are moved out of the word lists here;
// the book's own copy keeps them where they are printed.
const INNER_SECTIONS = {
  "year-01": { at: "፳፩ መስከረም", id: "year-01b", date: [1, 21] },
  "year-26": { at: "ዘሕማማት", id: "year-26b", when: { period: "week:himamat" } },
};
const FOOT_NOTES = {
  "year-01b": { note: "የዘመኑ ፅጌ እንደ ወሩ ነው" },
  "year-16": { note: "የኪዳነ ምሕረት እንደ ወሩ" },
  "year-33": { note: "አመ ፳ሁ ለሰኔ ህንፀተ ቤታ" },
  "year-37": { note: "ዘፆም ፍልሰታ", for: "year-38" },
};
const indexOfRun = (list, phrase) => {
  const w = phrase.split(" ");
  return list.findIndex((_, i) => list.slice(i, i + w.length).join(" ") === phrase);
};
// a section → [the part before `phrase`, a new section `id` headed `phrase` with what follows]
function splitSection(sec, phrase, id) {
  const len = phrase.split(" ").length;
  const i = indexOfRun(sec.words, phrase);
  if (i >= 0) {
    return [{ ...sec, words: sec.words.slice(0, i), compare: [] }, { ...sec, id, heading: phrase, words: sec.words.slice(i + len) }];
  }
  for (let c = 0; c < sec.compare.length; c++) {
    const j = indexOfRun(sec.compare[c].names, phrase);
    if (j < 0) continue;
    const head = { ...sec, compare: [...sec.compare.slice(0, c), { ...sec.compare[c], names: sec.compare[c].names.slice(0, j) }] };
    return [head, { ...sec, id, heading: phrase, words: sec.compare[c].names.slice(j + len), compare: sec.compare.slice(c + 1) }];
  }
  throw new Error(`ሰምና ወርቅ ${sec.id}: "${phrase}" is no longer in the section`);
}

const seasonal = [];
const yearPieces = []; // { sec, date: [month, day] } or { sec, when }
for (const part of sem.parts) {
  for (const s of part.sections) {
    if (part.id === "month") {
      if (s.day) monthDays[s.day].sem.push(semSection(s));
      continue;
    }
    const piece = { sec: semSection(s), date: s.day && monthIndex(s.month) ? [monthIndex(s.month), s.day] : null };
    const inner = INNER_SECTIONS[s.id];
    if (!inner) yearPieces.push(piece);
    else {
      const [head, rest] = splitSection(piece.sec, inner.at, inner.id);
      yearPieces.push({ ...piece, sec: head }, { sec: rest, date: inner.date || null, when: inner.when });
    }
  }
}
const notesFor = {};
for (const p of yearPieces) {
  const foot = FOOT_NOTES[p.sec.id];
  if (!foot) continue;
  const len = foot.note.split(" ").length;
  if (p.sec.words.slice(-len).join(" ") !== foot.note) throw new Error(`ሰምና ወርቅ ${p.sec.id}: "${foot.note}" is no longer at its foot`);
  (notesFor[foot.for || p.sec.id] ||= []).push(foot.note);
  p.sec = { ...p.sec, words: p.sec.words.slice(0, -len) };
}
for (const p of yearPieces) {
  const sec = notesFor[p.sec.id] ? { ...p.sec, notes: notesFor[p.sec.id] } : p.sec;
  delete notesFor[p.sec.id];
  if (p.date) addYear(p.date[0], p.date[1], "sem", sec);
  else {
    // Lent Sundays, the seasons, the prophets, Ethiopia, ጳጉሜን
    const when = p.when !== undefined ? p.when : SEASONAL_WHEN[sec.heading];
    if (when === undefined) throw new Error(`ሰምና ወርቅ section "${sec.heading}" has no entry in SEASONAL_WHEN`);
    seasonal.push({ ...sec, when });
  }
}
if (Object.keys(notesFor).length) throw new Error(`ሰምና ወርቅ notes with no section: ${Object.keys(notesFor).join(", ")}`);

// ---- ታሪከ በዓል: short histories of the yearly feasts, the movable feasts of the Lord and the
// named Sundays (data/calendar/feast-stories.md), each with what to tell for ቅኔ and what it is
// compared with, as the የወር ታሪክ gives them for its saints. A fixed feast is keyed "month-day";
// a movable one by the church-year period it is kept in ("feast:tinsae", "week:zewerede"), which
// src/lib/churchYear.js works out: a Sunday of ዐቢይ ጾም names its week, so its story serves the
// week, as its ሰምና ወርቅ does. A source is a web page ("- [label](url)") or a page of the books
// ("- ሰምና ወርቅ ገጽ ፲፭ …"), which has no url.
const MOVABLE_STORIES = {
  ስብከት: "feast:sibket",
  ብርሃን: "feast:birhan",
  ኖላዊ: "feast:nolawi",
  "ጾመ ነነዌ": "fast:nenewe",
  ዘወረደ: "week:zewerede",
  ቅድስት: "week:qidist",
  ምኩራብ: "week:mkurab",
  መጻጉዕ: "week:metsagu",
  "ደብረ ዘይት": "week:debreZeit",
  "ገብር ኄር": "week:gebrHer",
  ኒቆዲሞስ: "week:nikodimos",
  ሆሳዕና: "feast:hosanna",
  "ጸሎተ ሐሙስ": "feast:tselotHamus",
  ስቅለት: "feast:siqlet",
  "ቀዳም ሥዑር": "feast:qedamSiur",
  ትንሣኤ: "feast:tinsae",
  "ዳግም ትንሣኤ": "feast:dagmTinsae",
  ዕርገት: "feast:erget",
  ጰራቅሊጦስ: "feast:peraklitos",
};
// "### ለቅኔ የሚያስነግረው" is followed by paragraphs; "### የሚነጻጸሩት" by one "- " line each
const STORY_PARTS = { "ለቅኔ የሚያስነግረው": "forQine", "የሚነጻጸሩት": "compare" };
const feastStories = {};
{
  const text = fs.readFileSync(path.join(ROOT, "data/calendar/feast-stories.md"), "utf8");
  for (const block of text.split(/^## /m).slice(1)) {
    const [heading, ...lines] = block.split("\n");
    const [when, ...rest] = heading.trim().split(" · ");
    const title = rest.join(" · ").trim();
    const m = /^(\S+)\s+(\d{1,2})$/.exec(when);
    const month = m && monthIndex(m[1]);
    const day = m && Number(m[2]);
    const key = m ? (month && day && day <= 30 && !(month === 13 && day > 6) ? `${month}-${day}` : null) : MOVABLE_STORIES[when];
    if (!key || !title) throw new Error(`feast-stories.md: bad heading "## ${heading}"`);
    const story = { title, paragraphs: [], sources: [], forQine: [], compare: [] };
    let part = "story";
    let para = [];
    const endPara = () => {
      if (para.length) (part === "story" ? story.paragraphs : story.forQine).push(para.join(" "));
      para = [];
    };
    for (const raw of lines) {
      const line = raw.trim();
      const sub = /^### (.+)$/.exec(line);
      if (sub) {
        endPara();
        part = STORY_PARTS[sub[1].trim()];
        if (!part) throw new Error(`feast-stories.md: "${heading}": unknown part "### ${sub[1]}"`);
      } else if (part === "compare") {
        if (line.startsWith("- ")) story.compare.push(line.slice(2).trim());
        else if (line) throw new Error(`feast-stories.md: "${heading}": each comparison is a "- " line: ${line}`);
      } else {
        const web = part === "story" && /^- \[(.+)\]\((https?:\/\/\S+)\)$/.exec(line);
        const book = part === "story" && !web && /^- ((?:ሰምና ወርቅ|የወር ታሪክ) .+)$/.exec(line);
        if (web) story.sources.push({ label: web[1], url: web[2] });
        else if (book) story.sources.push({ label: book[1] });
        else if (line.startsWith("- ")) throw new Error(`feast-stories.md: "${heading}": a "- " line here must be a link or a book page: ${line}`);
        else if (line) para.push(line);
        else endPara();
      }
    }
    endPara();
    if (!story.sources.some((s) => s.url) || !story.paragraphs.length || !story.forQine.length || !story.compare.length) {
      throw new Error(`feast-stories.md: "${heading}" needs a web source, a story, ለቅኔ የሚያስነግረው and የሚነጻጸሩት`);
    }
    (feastStories[key] ||= []).push(story);
  }
}

const out = {
  note: "Generated by scripts/make-calendar-data.mjs from data/calendar/. Do not edit by hand.",
  sources: { werTarik: "የወር ታሪክ", semEnaWerq: "ሰምና ወርቅ" },
  months: MONTHS,
  weekdays,
  monthDays,
  yearDays,
  seasonal,
  feastStories,
};
const file = path.join(ROOT, "src/data/calendar.json");
fs.writeFileSync(file, JSON.stringify(out) + "\n");
const n = (o) => Object.values(o).reduce((a, x) => a + x.wer.length + x.sem.length, 0);
console.log(`wrote ${path.relative(ROOT, file)}: ${(fs.statSync(file).size / 1024).toFixed(0)} KB; weekdays ${weekdays.length}, month items ${n(monthDays)}, year feasts ${Object.keys(yearDays).length} dates, seasonal ${seasonal.length}, feast stories ${Object.keys(feastStories).length}`);
