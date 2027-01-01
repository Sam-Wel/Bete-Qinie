// Which days the learner was at work: the days behind the ጧፍ streak and the "Your days"
// map on the home page. A day is active if ANY ONE of these happened, in no set order:
//   verbs   words studied or reviewed (ዮም, ቀጸላ, a word quiz)
//   agebab  an አገባብ lesson opened or its quiz done, or a lesson of ትምህርት finished ("learn")
//   qine    a ቅኔ written (saved as one of the learner's own posts)
// Two sources, never a guess:
//  1. what the app already keeps with a date: word records (learned / moved / last answer),
//     finished word quizzes, አገባብ best scores and missed questions, the learner's own posts.
//     Word records keep only the latest answer per word, so an old day can be missing.
//  2. a small log of its own, written from now on (AsyncStorage, see src/hooks/useActivity.js),
//     which also remembers the days the sources above cannot (a lesson only opened).
// A day neither source knows is simply not active.

import { agebabDays, dayStart, qineDays, verbDays } from "./homeWeek";

export const ACTIVITY_KEY = "bete-qinie:activity:v1";
export const KINDS = ["verbs", "lesson", "quiz", "qine", "learn"]; // what the log can hold

const pad = (n) => String(n).padStart(2, "0");
export const dayKey = (time) => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// log: { "2026-12-24": ["verbs", "lesson"] }. Returns the same object when nothing is new.
export function record(log, kind, now = Date.now()) {
  if (!KINDS.includes(kind)) return log;
  const key = dayKey(now);
  const kinds = log?.[key] || [];
  if (kinds.includes(kind)) return log;
  return { ...(log || {}), [key]: [...kinds, kind] };
}

export function parseLog(text) {
  try {
    const raw = JSON.parse(text);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out = {};
    for (const [key, kinds] of Object.entries(raw)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Array.isArray(kinds)) out[key] = kinds.filter((k) => KINDS.includes(k));
    }
    return out;
  } catch {
    return {};
  }
}

const logged = (log, time, ...kinds) => (log?.[dayKey(time)] || []).some((k) => kinds.includes(k));

// Days of finished word quizzes (runs: [{ at }]).
export const runDays = (runs) => new Set((runs || []).map((r) => r?.at).filter(Number.isFinite).map(dayStart));

// What happened on one day: { verbs, agebab, qine } as true / false (qine is false, not
// unknown, when signed out: nobody's posts are known).
export function dayMarks(day, { stats, runs, progress, ownPosts, log, sets } = {}) {
  const s = sets || sources({ stats, runs, progress, ownPosts });
  return {
    verbs: s.verbs.has(day) || logged(log, day, "verbs"),
    agebab: s.agebab.has(day) || logged(log, day, "lesson", "quiz", "learn"),
    qine: Boolean(s.qine?.has(day)) || logged(log, day, "qine"),
  };
}

// the day sets from the saved data, built once and reused for every day
export function sources({ stats, runs, progress, ownPosts }) {
  const verbs = verbDays(stats);
  for (const d of runDays(runs)) verbs.add(d);
  return { verbs, agebab: agebabDays(progress), qine: qineDays(ownPosts) };
}

// The last `count` days, oldest first, today last: { day, verbs, agebab, qine, level }.
// level 0-3 is how many of the three kinds were done that day (the map's shade).
export function lastDays(data = {}, count = 35, now = Date.now()) {
  const sets = sources(data);
  const today = dayStart(now);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (count - 1 - i));
    const day = d.getTime();
    const marks = dayMarks(day, { ...data, sets });
    return { day, ...marks, level: Number(marks.verbs) + Number(marks.agebab) + Number(marks.qine) };
  });
}

// Every active day we know of, as a sorted list of day starts (the log's whole history and
// the sources', not only the last weeks) for the streak.
export function activeDays(data = {}) {
  const sets = sources(data);
  const all = new Set([...sets.verbs, ...sets.agebab, ...(sets.qine || [])]);
  for (const [key, kinds] of Object.entries(data.log || {})) {
    if (!kinds.length) continue;
    const [y, m, d] = key.split("-").map(Number);
    all.add(new Date(y, m - 1, d).getTime());
  }
  return [...all].sort((a, b) => a - b);
}

const nextDay = (time, n) => {
  const d = new Date(time);
  d.setDate(d.getDate() + n);
  return d.getTime();
};

// Days in a row counting back from today, or from yesterday while today is still open
// (the streak is not lost before the day ends), and the longest run ever known.
export function streaks(days, now = Date.now()) {
  const set = new Set(days);
  const today = dayStart(now);
  let cursor = set.has(today) ? today : nextDay(today, -1);
  let current = 0;
  while (set.has(cursor)) {
    current += 1;
    cursor = nextDay(cursor, -1);
  }
  let best = 0;
  let run = 0;
  let prev = null;
  for (const day of [...set].sort((a, b) => a - b)) {
    run = prev !== null && nextDay(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return { current, best, todayDone: set.has(today) };
}

// The አገባብ ring for today: "none", "opened" (a lesson opened, quiz not done: half) or "done".
export function agebabToday(data = {}, now = Date.now()) {
  const day = dayStart(now);
  const s = sources(data);
  if (s.agebab.has(day) || logged(data.log, day, "quiz")) return "done";
  return logged(data.log, day, "lesson") ? "opened" : "none";
}
