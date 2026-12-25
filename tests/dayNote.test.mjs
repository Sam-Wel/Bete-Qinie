import test from "node:test";
import assert from "node:assert/strict";
import { buildNote, dueRows, DEFAULT_TIME, NOTE_TIMES, dueVerbsOf, nextLessonOf, pickProgress, safeNoteUrl, isDue, localParts, pushEndpoint, wordOfRow, fatherOf, LATE_MINUTES } from "../src/lib/dayNote.js";
import { zikirFor } from "../src/lib/zikirCore.js";
import { zikirToday } from "../src/lib/zikirToday.js";
import CALENDAR from "../src/data/calendar.json";

const row = (o = {}) => ({ endpoint: "e1", send_at: "07:00:00", tz: "Africa/Addis_Ababa", last_sent_on: null, ...o });
// 2026-12-24 04:30 UTC = 07:30 in Addis (UTC+3)
const NOW = new Date(Date.UTC(2026, 11, 24, 4, 30));

test("local parts follow the time zone", () => {
  assert.deepEqual(localParts(NOW, "Africa/Addis_Ababa"), { day: "2026-12-24", minutes: 450 });
  assert.deepEqual(localParts(NOW, "America/Los_Angeles"), { day: "2026-12-23", minutes: 20 * 60 + 30 });
  assert.equal(localParts(NOW, "Not/AZone").day, "2026-12-24"); // bad tz falls back to UTC
});

test("due once the local time has passed, not before", () => {
  assert.equal(isDue(row(), NOW), true);
  assert.equal(isDue(row({ send_at: "08:00" }), NOW), false);
  assert.equal(isDue(row({ tz: "America/Los_Angeles" }), NOW), false); // 20:30 the evening before
  assert.equal(isDue(row({ tz: "America/Los_Angeles", send_at: "20:00" }), NOW), true);
});

test("never two a day: last_sent_on today blocks, yesterday does not", () => {
  assert.equal(isDue(row({ last_sent_on: "2026-12-24" }), NOW), false);
  assert.equal(isDue(row({ last_sent_on: "2026-12-23" }), NOW), true);
  const later = new Date(NOW.getTime() + 15 * 60000);
  assert.equal(isDue(row({ last_sent_on: localParts(NOW, "Africa/Addis_Ababa").day }), later), false);
});

test("too late: a note is skipped, not sent hours after its time", () => {
  const evening = new Date(Date.UTC(2026, 11, 24, 4, 0) + (LATE_MINUTES + 60) * 60000);
  assert.equal(isDue(row({ send_at: "07:00" }), evening), false);
});

test("dueRows drops not-due rows and repeated endpoints", () => {
  const rows = [row(), row(), row({ endpoint: "e2", send_at: "09:00" }), row({ endpoint: "e3", last_sent_on: "2026-12-24" }), row({ endpoint: "e4", send_at: "bad" })];
  assert.deepEqual(dueRows(rows, NOW).map((r) => r.endpoint), ["e1"]);
});

const lexRow = {
  headword: "ተሐገዘ",
  senses: [{ gloss: { ti: [{ text: "ተሓጋገዘ" }], am: [{ text: "ተረዳዳ" }], en: [{ text: "to help each other" }] }, examples: [{ reference: "Acts 27:17", bible: { match: "full", am: { text: "x" } } }] }],
};
const saints = { commemorated: ["ቂርቆስ", "ኢየሉጣ", "ሚናስ", "አራተኛ"], feasts: ["በዓል"] };

test("note text in each language, meaning in the user's language", () => {
  const w = (lang) => wordOfRow(lexRow, lang);
  assert.equal(w("en").meaning, "to help each other");
  assert.equal(w("am").meaning, "ተረዳዳ");
  const en = buildNote({ lang: "en", word: w("en"), saints, show: { word: true, saints: true } });
  assert.equal(en.title, "ተሐገዘ · to help each other");
  assert.equal(en.body, "Word of the day, from Acts 27:17. Today the Church remembers ቂርቆስ, ኢየሉጣ and ሚናስ: something to write your ቅኔ about.\nYour ግሲ study is waiting.");
  assert.equal(en.url, "/");
  const ti = buildNote({ lang: "ti", word: w("ti"), saints, show: { word: true, saints: true } });
  assert.match(ti.title, /ተሐገዘ · ተሓጋገዘ/);
  assert.match(ti.body, /ካብ Acts 27:17/);
  const am = buildNote({ lang: "am", word: w("am"), saints, show: { word: true, saints: true } });
  assert.match(am.body, /ዛሬ ቤተ ክርስቲያን/);
});

test("toggles decide what is in the note; nothing to say means no note", () => {
  const word = wordOfRow(lexRow, "en");
  assert.equal(buildNote({ word, saints, show: { word: false, saints: true } }).title, "ቤተ ቅኔ");
  assert.doesNotMatch(buildNote({ word, saints, show: { word: true, saints: false } }).body, /Church/);
  assert.equal(buildNote({ word, saints, show: {} }), null);
  assert.equal(buildNote({ word: null, saints: { commemorated: [], feasts: [] }, show: { word: true, saints: true } }), null);
  const father = fatherOf({ title: "T", content: "<p>አንዱ።</p><p>ሁለት።</p><p>ሦስት።</p>" });
  assert.deepEqual(father.lines, ["አንዱ።", "ሁለት።"]);
  assert.match(buildNote({ father, show: { fathers: true } }).body, /^From the fathers, T: አንዱ። ሁለት።\n[^\n]+$/);
});

test("the server's saints (zikirFor with the data passed in) are the app's", () => {
  const d = new Date(2026, 11, 24, 12);
  assert.deepEqual(zikirFor(CALENDAR, d, 2), zikirToday(d, 2));
});

test("only browser push services are sent to", () => {
  assert.equal(pushEndpoint("https://fcm.googleapis.com/fcm/send/abc"), true);
  assert.equal(pushEndpoint("https://web.push.apple.com/QW"), true);
  assert.equal(pushEndpoint("http://fcm.googleapis.com/x"), false);
  assert.equal(pushEndpoint("https://127.0.0.1:9001/x"), false);
  assert.equal(pushEndpoint("https://169.254.169.254/x"), false);
  assert.equal(pushEndpoint("https://[::1]/x"), false);
  assert.equal(pushEndpoint("https://localhost/x"), false);
  assert.equal(pushEndpoint("https://a.b.com:8443/x"), false);
  assert.equal(pushEndpoint("not a url"), false);
});

test("the default time is 6:00 and is one of the choices", () => {
  assert.equal(DEFAULT_TIME, "06:00");
  assert.ok(NOTE_TIMES.includes(DEFAULT_TIME));
});

test("a tap opens only known places", () => {
  for (const ok of ["/", "/today", "/agebab?l=arist", "/agebab?l=qine"]) assert.equal(safeNoteUrl(ok), ok);
  for (const bad of ["https://evil.example/", "//evil.example", "/\\evil", "javascript:alert(1)", "/agebab?l=../x", "/agebab?l=a&x=1", "/account", "", null, undefined, "/today/../x"]) assert.equal(safeNoteUrl(bad), "/");
});

const OUTLINE = [{ lessons: [{ id: "a", n: 1, title: "A", ready: true }, { id: "b", n: 2, title: "B", ready: true, name: { en: "Bee" } }, { id: "c", n: 3, title: "C", ready: false }] }];

test("next lesson skips lessons with a best score and lessons not ready", () => {
  assert.equal(nextLessonOf(OUTLINE, {})?.id, "a");
  assert.equal(nextLessonOf(OUTLINE, { a: { score: 1, total: 2 } })?.id, "b");
  assert.equal(nextLessonOf(OUTLINE, { a: {}, b: {} }), null);
  assert.equal(nextLessonOf(OUTLINE, undefined)?.id, "a");
});

test("progress line: due verbs first, then the next lesson, else general; signed out is general", () => {
  const lesson = nextLessonOf(OUTLINE, { a: {} });
  assert.deepEqual(pickProgress({ dueVerbs: 12, lesson }, "en"), { line: "12 verbs to review.", url: "/today" });
  assert.equal(pickProgress({ dueVerbs: 1, lesson }, "en").line, "1 verb to review.");
  assert.deepEqual(pickProgress({ dueVerbs: 0, lesson }, "en"), { line: "Next in አገባብ: lesson 2, Bee.", url: "/agebab?l=b" });
  assert.match(pickProgress({ dueVerbs: null, lesson }, "ti").line, /2/);
  assert.equal(pickProgress({ dueVerbs: 0, lesson: { id: "a", n: 1, title: "A" } }, "am").url, "/agebab?l=a");
  assert.deepEqual(pickProgress({ dueVerbs: 0, lesson: null }, "en"), { line: "Your ግሲ study is waiting.", url: "/" });
  assert.deepEqual(pickProgress(null, "en"), { line: "Your ግሲ study is waiting.", url: "/" });
  assert.equal(pickProgress({ dueVerbs: 0, lesson: { id: "../x", n: 1, title: "A" } }).url, "/");
});

test("the note carries the progress line and url, and stays small", () => {
  const word = wordOfRow(lexRow, "en");
  const n = buildNote({ word, saints, show: { word: true, saints: true }, progress: { dueVerbs: 5, lesson: null } });
  assert.equal(n.url, "/today");
  assert.match(n.body, /\n5 verbs to review\.$/);
  assert.ok(Buffer.byteLength(JSON.stringify(n)) < 1500);
});

test("due verbs use the app's review rule (rows from word_progress)", () => {
  const now = new Date(2026, 11, 24, 6);
  const day = 864e5;
  const r = (id, o) => ({ word_id: id, seen: 3, correct: 2, streak: 1, box: 2, last_correct: true, last_seen_at: new Date(+now - 5 * day).toISOString(), last_wrong_at: null, due_at: null, saved: false, study: null, ...o });
  const rows = [r(1, { due_at: new Date(+now - day).toISOString() }), r(2, { due_at: new Date(+now + 3 * day).toISOString() }), r(3, { due_at: new Date(+now - 2 * day).toISOString() }), r(4, { seen: 0, box: 0, due_at: null })];
  assert.equal(dueVerbsOf(rows, now), 2);
  assert.equal(dueVerbsOf([], now), 0);
});
