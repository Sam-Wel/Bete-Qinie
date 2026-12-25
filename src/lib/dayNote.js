import { toVerseLines } from "../util/renderBlogContent.js";
import { reviewPlan } from "./daily.js";
import { statFromRow, withDue } from "./verbQuiz.js";

// The day's note: one opt-in web push a day. Everything here is pure, so the app (the live
// preview on /day-note) and the sender (api/day-note.mjs) build the very same text, and so the
// rules ("never more than one a day") can be tested. Imports carry .js so plain Node loads it.

export const NOTE_TIMES = ["06:00", "07:00", "08:00", "09:00"];
export const DEFAULT_TIME = "06:00";
// A note is only sent within this many minutes after its time: if the schedule was down all
// morning, the day's note is skipped rather than arriving in the evening.
export const LATE_MINUTES = 180;

export const isTime = (v) => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const toMinutes = (v) => {
  const [h, m] = String(v).slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};
export const timeLabel = (v) => `${Number(String(v).slice(0, 2))}:${String(v).slice(3, 5)}`;

export function validTz(tz) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

// { day: "YYYY-MM-DD", minutes } as the clock reads in that time zone at that moment.
export function localParts(date, tz) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: validTz(tz), hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

// A row is due when its local time has reached send_at (and not passed it by LATE_MINUTES) and
// nothing was sent yet on its local day. last_sent_on is that local day once sent, so a second
// run of the schedule the same day finds nothing due.
export function isDue(row, now = new Date()) {
  if (!row || !isTime(String(row.send_at).slice(0, 5))) return false;
  const local = localParts(now, row.tz);
  if (row.last_sent_on && String(row.last_sent_on).slice(0, 10) >= local.day) return false;
  const since = local.minutes - toMinutes(row.send_at);
  return since >= 0 && since <= LATE_MINUTES;
}

// One row per push endpoint, and one note per user per day: if a person has several devices each
// gets the note once; a repeated endpoint is dropped.
export function dueRows(rows, now = new Date()) {
  const seen = new Set();
  return (rows || []).filter((r) => {
    if (!isDue(r, now) || seen.has(r.endpoint)) return false;
    seen.add(r.endpoint);
    return true;
  });
}

// Endpoints come from the browser through the app, so a person could store any address. The
// sender only posts to https addresses with a domain name (browser push services), never to an
// IP address or localhost.
export function pushEndpoint(endpoint) {
  try {
    const u = new URL(String(endpoint));
    const host = u.hostname.toLowerCase();
    if (u.protocol !== "https:" || u.username || u.password || (u.port && u.port !== "443")) return false;
    if (!host.includes(".") || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return false;
    if (/^[\d.]+$/.test(host) || host.startsWith("[")) return false;
    return true;
  } catch {
    return false;
  }
}

// ---- the "pick up where you left off" line ----

// Where a tap on the note may go: only these places (the sender puts one in the payload, the
// service worker opens it). Anything else falls back to the home page.
export function safeNoteUrl(url) {
  const u = String(url ?? "");
  return u === "/" || u === "/today" || /^\/agebab\?l=[a-z0-9_-]{1,40}$/i.test(u) ? u : "/";
}

// The next ready አገባብ lesson with no best score yet (the same rule as homeWeek.js nextLesson,
// which cannot be loaded by plain Node). outline: src/data/agebab.json's outline.
export function nextLessonOf(outline, best) {
  const lessons = (outline || []).flatMap((g) => g.lessons || []).filter((l) => l.ready);
  return lessons.find((l) => !best?.[l.id]) || null;
}

// How many verbs are due for review today, by the app's own rule (daily.js reviewPlan: the
// number the ዛሬ page offers). rows: one person's word_progress rows.
export function dueVerbsOf(rows, now = new Date()) {
  const stats = {};
  for (const r of rows || []) stats[r.word_id] = withDue(statFromRow(r));
  return reviewPlan(stats, now.getTime()).left;
}

// What the second line says and where a tap goes. progress: null for a signed-out device, else
// { dueVerbs: number | null, lesson: { id, n, title, name? } | null } from the account's data.
// Due verbs first, then the next አገባብ lesson, else a general nudge.
export function pickProgress(progress, lang = "en") {
  const l = ["ti", "am"].includes(lang) ? lang : "en";
  const due = progress?.dueVerbs;
  if (due > 0) return { line: pick(PROGRESS.due, l)(due), url: "/today" };
  const lesson = progress?.lesson;
  if (lesson?.id) {
    const title = clean(lesson.name?.[l]) || clean(lesson.title);
    return { line: pick(PROGRESS.lesson, l)(lesson.n, title), url: safeNoteUrl(`/agebab?l=${lesson.id}`) };
  }
  return { line: pick(PROGRESS.generic, l), url: "/" };
}

const clean = (t) => (t || "").replace(/\s+/g, " ").trim();

// The word of the day as a note says it, from lexicon_word_of_day's rows (or a lexicon word, same
// fields): { headword, meaning, reference }. The meaning is in the user's language, else the first
// language the word has a meaning in. The reference is the Bible passage of the day's verse.
export function wordOfRow(row, lang) {
  if (!row) return null;
  const senses = row.senses || [];
  const gloss = (l) => {
    const sense = senses.find((s) => (s.gloss?.[l] || []).some((g) => clean(g.text)));
    return sense ? [...new Set(sense.gloss[l].map((g) => clean(g.text)).filter(Boolean))].slice(0, 2) : [];
  };
  const l = [lang, "ti", "am", "en"].find((x) => x && gloss(x).length);
  const verse = senses
    .flatMap((s) => s.examples || [])
    .find((x) => x?.bible?.match === "full" && (clean(x.bible.ti?.text) || clean(x.bible.am?.text)));
  return { headword: clean(row.headword), meaning: l ? gloss(l).join("፣ ") : "", reference: clean(verse?.reference) };
}

// The fathers' ቅኔ for a note: its title and first two lines.
export const fatherOf = (post) => (post ? { title: clean(post.title), lines: toVerseLines(post.content).slice(0, 2) } : null);

const TEXT = {
  title: { en: "ቤተ ቅኔ", ti: "ቤተ ቅኔ", am: "ቤተ ቅኔ" },
  word: {
    en: (ref) => (ref ? `Word of the day, from ${ref}.` : "Word of the day."),
    ti: (ref) => (ref ? `ናይ ሎሚ ቃል፣ ካብ ${ref}።` : "ናይ ሎሚ ቃል።"),
    am: (ref) => (ref ? `የዛሬው ቃል፣ ከ${ref}።` : "የዛሬው ቃል።"),
  },
  saints: {
    en: (names) => `Today the Church remembers ${names}: something to write your ቅኔ about.`,
    ti: (names) => `ሎሚ ቤተ ክርስትያን እትዝክሮም: ${names}። ንቅኔኻ ዝኸውን ሓሳብ።`,
    am: (names) => `ዛሬ ቤተ ክርስቲያን የምታስባቸው: ${names}። ለቅኔዎ የሚሆን ሐሳብ።`,
  },
  feast: {
    en: (name) => `Today is ${name}.`,
    ti: (name) => `ሎሚ ${name} እዩ።`,
    am: (name) => `ዛሬ ${name} ነው።`,
  },
  father: {
    en: (title, lines) => `From the fathers, ${title}: ${lines.join(" ")}`,
    ti: (title, lines) => `ካብ ኣቦታት፣ ${title}: ${lines.join(" ")}`,
    am: (title, lines) => `ከአባቶች፣ ${title}: ${lines.join(" ")}`,
  },
};
// ትግርኛ/አማርኛ lines are drafts: written for meaning, awaiting Samuel's corrections.
const PROGRESS = {
  due: {
    en: (n) => (n === 1 ? "1 verb to review." : `${n} verbs to review.`),
    ti: (n) => `${n} ግሲ ንምድጋም ይጽበየካ ኣሎ።`,
    am: (n) => `${n} ግሦች ለመከለስ ይጠብቁዎታል።`,
  },
  lesson: {
    en: (n, title) => `Next in አገባብ: lesson ${n}, ${title}.`,
    ti: (n, title) => `ቀጻሊ ኣብ አገባብ: ${n}ይ ትምህርቲ፣ ${title}።`,
    am: (n, title) => `ቀጣዩ በአገባብ: ትምህርት ${n}፣ ${title}።`,
  },
  generic: { en: "Your ግሲ study is waiting.", ti: "ጽንዓት ግሲኻ ይጽበየካ ኣሎ።", am: "የግስ ጥናትዎ ይጠብቅዎታል።" },
};
const pick = (table, lang) => table[lang] || table.en;

export function joinNames(names, lang) {
  if (names.length < 2) return names[0] || "";
  if (lang === "en") return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return names.join("፣ ");
}

// { title, body } for one note, or null when the user's choices leave nothing to say (then nothing
// is sent). word: from wordOfRow. saints: { commemorated, feasts }. father: from fatherOf.
// show: { word, saints, fathers }. progress: see pickProgress; its line is the second line and
// its url where a tap goes. Never sent alone: with nothing else to say the result is null.
export function buildNote({ lang = "en", word = null, saints = null, father = null, show = {}, progress = null } = {}) {
  const l = ["ti", "am"].includes(lang) ? lang : "en";
  const body = [];
  let title = pick(TEXT.title, l);
  if (show.word && word?.headword) {
    title = word.meaning ? `${word.headword} · ${word.meaning}` : word.headword;
    body.push(pick(TEXT.word, l)(word.reference));
  }
  if (show.saints && saints) {
    const names = (saints.commemorated || []).slice(0, 3);
    if (names.length) body.push(pick(TEXT.saints, l)(joinNames(names, l)));
    else if (saints.feasts?.[0]) body.push(pick(TEXT.feast, l)(saints.feasts[0]));
  }
  if (show.fathers && father?.lines?.length) body.push(pick(TEXT.father, l)(father.title, father.lines));
  if (!body.length) return null;
  const next = pickProgress(progress, l);
  return { title, body: `${body.join(" ")}\n${next.line}`, url: next.url };
}
