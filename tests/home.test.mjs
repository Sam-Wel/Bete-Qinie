import test from "node:test";
import assert from "node:assert/strict";
import { bank } from "./helpers.mjs";
import { BLOCKS, DEFAULT_PREFS, moveBlock, normalizePrefs, parsePrefs, toggleBlock, visibleBlocks } from "../src/lib/homePrefs.js";
import { fathersPick, masteryLevels, mistakesByLesson, nextLesson, pathStats, pathWindow, qineToday, reviewMinutes, weekDays } from "../src/lib/homeWeek.js";
import { agebabToday, activeDays, dayKey, lastDays, parseLog, record, streaks } from "../src/lib/activity.js";
import { zikirToday } from "../src/lib/zikirToday.js";

const NOW = new Date(2026, 11, 24, 10).getTime(); // Dec 24 2026, a Thursday
const at = (daysAgo, hour = 9) => new Date(2026, 11, 24 - daysAgo, hour).getTime();
const day = (daysAgo) => new Date(2026, 11, 24 - daysAgo).getTime();

test("home prefs: no ቅኔ-per-day goal is kept", () => {
  assert.deepEqual(Object.keys(DEFAULT_PREFS).sort(), ["hidden", "order"]);
  assert.equal("qinePerDay" in normalizePrefs({ qinePerDay: 3 }), false);
});

test("home prefs: unknown blocks go, missing ones join the end, no repeats", () => {
  const p = normalizePrefs({ order: ["days", "nope", "days", "today"], hidden: ["today", "nope", "today"] });
  assert.deepEqual(p.order.slice(0, 2), ["days", "today"]);
  assert.equal(new Set(p.order).size, BLOCKS.length);
  assert.deepEqual(p.hidden, ["today"]);
  assert.deepEqual(normalizePrefs(null), DEFAULT_PREFS);
});

test("home prefs: hide, show and move keep every block's place", () => {
  let p = toggleBlock(DEFAULT_PREFS, "word");
  assert.ok(!visibleBlocks(p).includes("word"));
  p = moveBlock(p, "word", -1);
  assert.equal(p.order.indexOf("word"), BLOCKS.indexOf("word") - 1);
  p = toggleBlock(p, "word");
  assert.ok(visibleBlocks(p).includes("word"));
  assert.equal(moveBlock(DEFAULT_PREFS, BLOCKS[0], -1), DEFAULT_PREFS); // the top one cannot go higher
  assert.equal(moveBlock(DEFAULT_PREFS, BLOCKS.at(-1), 1), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs("not json"), DEFAULT_PREFS);
});

test("ቅኔ written today counts only the person's own posts of today", () => {
  const posts = [
    { id: 1, user_id: "me", created_date: new Date(at(0)).toISOString() },
    { id: 2, user_id: "me", created_date: new Date(at(1)).toISOString() },
    { id: 3, user_id: "other", created_date: new Date(at(0)).toISOString() },
  ];
  assert.equal(qineToday(posts, "me", NOW), 1);
  assert.equal(qineToday(posts, null, NOW), 0);
  assert.equal(qineToday(null, "me", NOW), 0);
});

test("the fathers' pick is the same all day and only public posts are used", () => {
  const posts = [{ id: "b", is_public: true }, { id: "a", is_public: true }, { id: "c", is_public: false }];
  assert.equal(fathersPick(posts, NOW).id, fathersPick(posts, NOW + 3600e3).id);
  assert.ok(fathersPick(posts, NOW).is_public);
  assert.equal(fathersPick([{ id: "x", is_public: false }], NOW), null);
});

test("the next lesson is the first ready one with no score; the path window follows it", () => {
  const outline = [{ lessons: Array.from({ length: 12 }, (_, i) => ({ id: `l${i + 1}`, n: i + 1, title: `T${i + 1}`, ready: i !== 3 })) }];
  const best = { l1: { score: 8, total: 10 }, l2: { score: 6, total: 10 }, l3: { score: 9, total: 10 } };
  assert.equal(nextLesson(outline, best).id, "l5"); // l4 is not ready
  const w = pathWindow(outline, best, 7);
  assert.equal(w.length, 7);
  assert.equal(w.find((m) => m.state === "current").id, "l5");
  assert.ok(w.filter((m) => m.state === "done").every((m) => best[m.id]));
  assert.deepEqual(pathStats(outline, best), { done: 3, total: 11, best: { score: 9, total: 10 } });
  const all = Object.fromEntries(outline[0].lessons.map((l) => [l.id, { score: 5, total: 10 }]));
  assert.equal(nextLesson(outline, all), null);
  assert.ok(pathWindow(outline, all, 7).every((m) => m.state === "done"));
  assert.equal(pathStats(outline, {}).best, null);
});

test("mastery levels add up to the bank and follow the box rules", () => {
  const [a, b, c, d] = bank.words;
  const stats = {
    [a.id]: { seen: 5, correct: 5, box: 5, lastCorrect: true },
    [b.id]: { seen: 4, correct: 4, box: 3, lastCorrect: true },
    [c.id]: { seen: 2, correct: 1, box: 1, lastCorrect: true },
    [d.id]: { seen: 2, correct: 1, box: 2, lastCorrect: false },
  };
  const m = masteryLevels(bank, stats);
  assert.equal(m.mastered, 1);
  assert.equal(m.known, 1);
  assert.equal(m.learning, 2); // learning plus the one missed last time
  assert.equal(m.mastered + m.known + m.learning + m.new, m.total);
  assert.equal(m.met, m.total - m.new);
  assert.equal(masteryLevels(bank, {}).met, 0);
});

test("review time is a rough, rounded-up estimate", () => {
  assert.equal(reviewMinutes(0, 0), 0);
  assert.equal(reviewMinutes(1, 0), 1);
  assert.equal(reviewMinutes(23, 3), 6);
  assert.deepEqual(mistakesByLesson([{ lesson: "a" }, { lesson: "b" }, { lesson: "b" }]), [{ lesson: "b", count: 2 }, { lesson: "a", count: 1 }]);
});

test("activity: days come only from dated records and the log", () => {
  const stats = { 1: { lastSeen: at(2), study: { learned: day(5) } }, 2: { study: null } };
  const progress = { best: { l1: { at: at(1), score: 8, total: 10 } }, mistakes: [{ missedAt: at(3) }] };
  const posts = [{ created_date: new Date(at(0)).toISOString() }];
  const log = { [dayKey(at(7))]: ["verbs"] };
  const days = activeDays({ stats, progress, ownPosts: posts, log });
  assert.deepEqual(days, [7, 5, 3, 2, 1, 0].map(day));
  const week = lastDays({ stats, progress, ownPosts: posts, log }, 8, NOW);
  assert.equal(week.length, 8);
  assert.equal(week.at(-1).qine, true);
  assert.equal(week.at(-1).level, 1);
  assert.equal(week[0].verbs, true); // from the log
  assert.equal(week[3].level, 0); // 4 days ago: nothing known, so nothing shown
});

test("activity: nothing at all means a zero streak, signed out too", () => {
  const empty = lastDays({}, 35, NOW);
  assert.equal(empty.length, 35);
  assert.ok(empty.every((d) => d.level === 0));
  assert.deepEqual(streaks(activeDays({}), NOW), { current: 0, best: 0, todayDone: false });
  assert.equal(agebabToday({}, NOW), "none");
});

test("streak: today counts, yesterday keeps it alive, a gap ends it, best is the longest run", () => {
  assert.equal(streaks([0, 1, 2].map(day), NOW).current, 3);
  assert.equal(streaks([1, 2, 3].map(day), NOW).current, 3); // today still open
  assert.equal(streaks([1, 2, 3].map(day), NOW).todayDone, false);
  assert.equal(streaks([2, 3].map(day), NOW).current, 0);
  const s = streaks([0, 1, 5, 6, 7, 8].map(day), NOW);
  assert.deepEqual([s.current, s.best], [2, 4]);
});

test("streak: any one of verbs, አገባብ or ቅኔ is enough, in any order", () => {
  for (const data of [
    { stats: { 1: { lastSeen: at(0) } } },
    { progress: { best: { l1: { at: at(0), score: 1, total: 4 } }, mistakes: [] } },
    { ownPosts: [{ created_date: new Date(at(0)).toISOString() }] },
    { log: { [dayKey(NOW)]: ["lesson"] } },
  ]) assert.equal(streaks(activeDays(data), NOW).current, 1);
});

test("አገባብ ring: half for a lesson only opened, full once a quiz is done", () => {
  let log = record({}, "lesson", NOW);
  assert.equal(agebabToday({ log }, NOW), "opened");
  log = record(log, "quiz", NOW);
  assert.equal(agebabToday({ log }, NOW), "done");
  assert.equal(agebabToday({ progress: { best: { l1: { at: at(0), score: 5, total: 10 } }, mistakes: [] } }, NOW), "done");
  assert.equal(record(log, "lesson", NOW), log); // nothing new, same object
  assert.equal(record(log, "bogus", NOW), log);
});

test("the activity log survives bad stored text", () => {
  assert.deepEqual(parseLog("garbage"), {});
  assert.deepEqual(parseLog('{"2026-12-24":["verbs","x"],"bad":["verbs"]}'), { "2026-12-24": ["verbs"] });
});

test("the week map and today's saints use real data", () => {
  assert.equal(weekDays({ now: NOW }).length, 7);
  const z = zikirToday(new Date(NOW));
  assert.ok(z.eth.month >= 1 && Array.isArray(z.ideas) && z.ideas.length <= 2);
});
