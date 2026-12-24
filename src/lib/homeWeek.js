// The numbers behind the home page, as pure functions: the last seven days, the next አገባብ
// lesson, today's ቅኔ count and the fathers' ቅኔ of the day. Only timestamps the app really
// keeps are used; a dot with no honest source is left out (null), never guessed.

import { stageCounts } from "./progress";

const DAY = 24 * 3600 * 1000;

export const dayStart = (time) => {
  const d = new Date(time);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// Days on which words were studied. The word records keep the day a word was learned or
// skipped, last moved up or dropped a box, and the time of its last answer. Older answers to
// a word are overwritten by newer ones, so a past day can be missing here; never invented.
export function verbDays(stats) {
  const days = new Set();
  for (const s of Object.values(stats || {})) {
    if (!s) continue;
    for (const k of ["learned", "skipped", "moved", "dropped"]) if (s.study?.[k]) days.add(dayStart(s.study[k]));
    if (s.lastSeen) days.add(dayStart(s.lastSeen));
  }
  return days;
}

// Days with an አገባብ quiz result: when a lesson's best score was set and when a mistake was
// missed. (A later, lower score does not replace the best, so it leaves no mark.)
export function agebabDays(progress) {
  const days = new Set();
  for (const r of Object.values(progress?.best || {})) if (r?.at) days.add(dayStart(r.at));
  for (const m of progress?.mistakes || []) if (m?.missedAt) days.add(dayStart(m.missedAt));
  return days;
}

// posts: the signed-in person's own posts, or null when signed out (nothing to count).
export function qineDays(posts) {
  if (!posts) return null;
  const days = new Set();
  for (const p of posts) {
    const at = Date.parse(p.created_date);
    if (Number.isFinite(at)) days.add(dayStart(at));
  }
  return days;
}

// The last `count` days, oldest first, today last: { day, verbs, agebab, qine } with qine
// null when it can't be known.
export function weekDays({ now = Date.now(), stats, progress, ownPosts, count = 7 } = {}) {
  const verbs = verbDays(stats);
  const agebab = agebabDays(progress);
  const qine = qineDays(ownPosts);
  const today = dayStart(now);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (count - 1 - i));
    const day = d.getTime();
    return { day, verbs: verbs.has(day), agebab: agebab.has(day), qine: qine ? qine.has(day) : null };
  });
}

// The first ready lesson (in the book's order) with no best score yet, or null when every
// ready lesson has one. outline: src/data/agebab.json's outline.
export function readyLessons(outline) {
  return (outline || []).flatMap((g) => g.lessons || []).filter((l) => l.ready);
}
export function nextLesson(outline, best) {
  return readyLessons(outline).find((l) => !best?.[l.id]) || null;
}

export const isOwn = (post, userId) => Boolean(userId) && post.user_id === userId;

// how many of the person's own posts were created on the same local day as `now`
export function qineToday(posts, userId, now = Date.now()) {
  const today = dayStart(now);
  return (posts || []).filter((p) => isOwn(p, userId) && dayStart(Date.parse(p.created_date)) === today).length;
}

// One public example a day, the same for everyone that day: by the day number, among the
// posts in a fixed order (by id), so a new post only changes the pick when it joins the list.
export function fathersPick(posts, now = Date.now()) {
  const elders = (posts || []).filter((p) => p.is_public === true).sort((a, b) => String(a.id).localeCompare(String(b.id)));
  if (!elders.length) return null;
  const d = new Date(now);
  const dayNumber = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  return elders[dayNumber % elders.length];
}

// ---- what the home page's verb bar, review card and grammar path show ----

// How many verbs are at each level, from the word records (stateOf in verbQuiz.js, the same
// stages as the ልህቀት page):
//   mastered  passed the 21-day review (box 5 or more)
//   known     box 3 or 4 and the last answer right
//   learning  begun but not yet known: in a daily set, boxes 1-2, or the last answer wrong
//   new       never studied
// met = every verb that is not new. total = the verbs in the bank.
export function masteryLevels(bank, stats) {
  const c = stageCounts(bank, stats || {});
  const learning = c.learning + c.shaky;
  return { mastered: c.mastered, known: c.known, learning, new: c.new, total: c.total, met: c.total - c.new };
}

// A rough time for the review: about 12 seconds a word and 20 a grammar question, rounded up.
// An estimate, shown with "~"; 0 when there is nothing to review.
export const reviewMinutes = (words, mistakes) => (words || mistakes ? Math.max(1, Math.ceil(((words || 0) * 12 + (mistakes || 0) * 20) / 60)) : 0);

// The missed questions grouped by lesson, most first: [{ lesson, count }].
export function mistakesByLesson(mistakes) {
  const counts = new Map();
  for (const m of mistakes || []) counts.set(m.lesson, (counts.get(m.lesson) || 0) + 1);
  return [...counts].map(([lesson, count]) => ({ lesson, count })).sort((a, b) => b.count - a.count);
}

// The lessons with a best score, and the best of those scores as { score, total } (null when none).
export function pathStats(outline, best) {
  const lessons = readyLessons(outline);
  const done = lessons.filter((l) => best?.[l.id]);
  let top = null;
  for (const l of done) {
    const r = best[l.id];
    if (!top || r.score / r.total >= top.score / top.total) top = { score: r.score, total: r.total };
  }
  return { done: done.length, total: lessons.length, best: top };
}

// The medallions around the current lesson: `size` lessons in book order, the current one in
// the middle where the path is long enough. state: done (has a score), current (the next one
// to do) or next. When every lesson is done, the last lessons show.
export function pathWindow(outline, best, size = 7) {
  const lessons = readyLessons(outline);
  if (!lessons.length) return [];
  const cur = nextLesson(outline, best);
  const at = cur ? lessons.findIndex((l) => l.id === cur.id) : lessons.length - 1;
  const count = Math.min(size, lessons.length);
  const start = Math.min(Math.max(0, at - Math.floor(count / 2)), lessons.length - count);
  return lessons.slice(start, start + count).map((l) => ({
    id: l.id,
    n: l.n,
    title: l.title,
    state: cur && l.id === cur.id ? "current" : best?.[l.id] ? "done" : "next",
  }));
}
