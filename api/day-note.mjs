// Vercel serverless function: sends the day's note (one web push a day, opt-in).
// Called every 15 minutes by pg_cron (supabase/day_note.sql) with the header x-cron-secret.
//
// Environment: CRON_SECRET, SUPABASE_URL (or EXPO_PUBLIC_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY,
// VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT.
//
// The choosing and the text are the app's own code (src/lib/dayNote.js, zikirCore.js), so what is
// sent is what the preview on /day-note shows.
import { createRequire } from "node:module";
import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import * as webpush from "web-push";
import { buildNote, dueRows, dueVerbsOf, fatherOf, localParts, nextLessonOf, pushEndpoint, wordOfRow } from "../src/lib/dayNote.js";
import { zikirFor } from "../src/lib/zikirCore.js";

const require = createRequire(import.meta.url);
const CALENDAR = require("../src/data/calendar.json");
const AGEBAB_OUTLINE = require("../src/data/agebab.json").outline;

const same = (a, b) => {
  const x = Buffer.from(String(a ?? ""));
  const y = Buffer.from(String(b ?? ""));
  return x.length === y.length && timingSafeEqual(x, y);
};

// Everything outside (database, push service, clock) is passed in, so the picking can be run
// against a fake list: see runDayNote's callers below and scripts/day-note-dry-run.mjs.
// deadline: a Date.now() value after which no more rows are claimed (they stay due for the next
// run, LATE_MINUTES allowing), so the 30 s limit never kills a run between claiming and sending.
export async function runDayNote({ rows, now = new Date(), wordFor, fatherFor, progressFor = async () => new Map(), send, mark, remove, deadline = Infinity }) {
  const out = { due: 0, sent: 0, gone: 0, failed: 0, skipped: 0, left: 0 };
  const due = dueRows(rows, now);
  out.due = due.length;
  // user_id -> { dueVerbs, lesson } for the signed-in people due now; signed-out rows get none.
  // A failure here only costs the progress line its detail, never the note.
  let progress = new Map();
  try {
    progress = (await progressFor([...new Set(due.map((r) => r.user_id).filter(Boolean))], now)) || progress;
  } catch {
    /* generic line */
  }
  const words = new Map();
  let father;
  for (const [i, row] of due.entries()) {
    if (Date.now() >= deadline) {
      out.left = due.length - i; // not claimed: the next run sends them
      break;
    }
    const local = localParts(now, row.tz);
    const [y, m, d] = local.day.split("-").map(Number);
    const saints = zikirFor(CALENDAR, new Date(y, m - 1, d, 12), 2);
    let word = null;
    if (row.show_word) {
      const key = `${local.day}|${row.lang}`;
      if (!words.has(key)) words.set(key, await wordFor(local.day, row.lang));
      word = words.get(key);
    }
    if (row.show_fathers && father === undefined) father = (await fatherFor(local.day)) ?? null;
    const note = buildNote({
      lang: row.lang,
      word,
      saints,
      father: row.show_fathers ? father : null,
      show: { word: row.show_word, saints: row.show_saints, fathers: row.show_fathers },
      progress: row.user_id ? progress.get(row.user_id) ?? null : null,
    });
    if (!note) {
      await mark(row, local.day); // nothing to say today: counts as today's, no retry
      out.skipped++;
      continue;
    }
    // Claimed before sending: if the send dies half way, the person gets no note rather than two.
    // mark resolves false when the row could not be claimed (a database error, or another run
    // already marked it today); then nothing is sent, so a failed mark can never mean a repeat.
    if ((await mark(row, local.day)) === false) {
      out.failed++;
      continue;
    }
    const res = await send(row, JSON.stringify({ title: note.title, body: note.body, url: note.url, tag: `day-note-${local.day}` }));
    if (res === "ok") out.sent++;
    else if (res === "gone") {
      await remove(row);
      out.gone++;
    } else out.failed++;
  }
  return out;
}

const CHUNK = 25; // people per query: keeps each answer small
const WORD_COLS = "user_id,word_id,seen,correct,streak,box,last_correct,last_seen_at,last_wrong_at,due_at,saved";

// Reads the progress of everyone due, in bulk: a few queries per CHUNK people, never one per
// person, and stops asking after BUDGET_MS so the 30 s limit holds (the rest get the general line).
// word_progress is the verb review state (supabase/word_progress.sql), so due verbs are counted
// on the server with the app's own rule (dueVerbsOf). agebab_progress.data.best gives the lesson.
const BUDGET_MS = 15000;
export async function progressFor(db, userIds, now = new Date()) {
  const out = new Map();
  const started = Date.now();
  let withStudy = true;
  for (let i = 0; i < userIds.length && Date.now() - started < BUDGET_MS; i += CHUNK) {
    const ids = userIds.slice(i, i + CHUNK);
    const entry = new Map(ids.map((id) => [id, { dueVerbs: null, lesson: null }]));
    const { data: ag, error: agErr } = await db.from("agebab_progress").select("user_id,data").in("user_id", ids);
    if (!agErr) {
      const have = new Map((ag || []).map((r) => [r.user_id, r.data]));
      for (const id of ids) entry.get(id).lesson = nextLessonOf(AGEBAB_OUTLINE, have.get(id)?.best);
    }
    const byUser = new Map(ids.map((id) => [id, []]));
    let failed = false;
    for (let from = 0; !failed; from += 1000) {
      if (Date.now() - started >= BUDGET_MS) {
        failed = true; // out of time: these people get the general line
        break;
      }
      const cols = withStudy ? `${WORD_COLS},study` : WORD_COLS;
      let { data, error } = await db.from("word_progress").select(cols).in("user_id", ids).order("user_id").order("word_id").range(from, from + 999);
      if (error && withStudy) {
        withStudy = false; // supabase/daily_study.sql not run yet
        ({ data, error } = await db.from("word_progress").select(WORD_COLS).in("user_id", ids).order("user_id").order("word_id").range(from, from + 999));
      }
      if (error) failed = true;
      else {
        for (const r of data) byUser.get(r.user_id)?.push(r);
        if (data.length < 1000) break;
      }
    }
    if (!failed) for (const id of ids) entry.get(id).dueVerbs = dueVerbsOf(byUser.get(id), now);
    for (const [id, v] of entry) out.set(id, v);
  }
  return out;
}

function live() {
  const url = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
  const db = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  return {
    db,
    wordFor: async (day, lang) => {
      const { data, error } = await db.rpc("lexicon_word_of_day", { p_day: day });
      if (error || !data?.length) return null;
      // verbs only, like the app (lexicon.js wordKind): a row with no heads and a part of speech is a noun etc.
      const POS = ["noun", "adjective", "adverb", "phrase", "numeral", "pronoun", "preposition", "particle", "conjunction"];
      const notVerb = (r) => !(r.heads || []).filter((h) => h && h.class).length && (r.senses || []).some((x) => POS.includes(x?.pos));
      return wordOfRow(data.find((r) => !notVerb(r)), lang);
    },
    fatherFor: async (day) => {
      const { data } = await db.from("blog_posts").select("id,is_published").eq("is_public", true);
      const ids = (data || []).filter((p) => p.is_published !== false).map((p) => String(p.id)).sort((a, b) => a.localeCompare(b));
      if (!ids.length) return null;
      const n = Math.floor(Date.UTC(...day.split("-").map((v, i) => (i === 1 ? Number(v) - 1 : Number(v)))) / 864e5);
      const { data: post } = await db.from("blog_posts").select("id,title,content").eq("is_public", true).eq("id", ids[n % ids.length]).maybeSingle();
      return fatherOf(post);
    },
    progressFor: (userIds, now) => progressFor(db, userIds, now),
    send: async (row, payload) => {
      if (!pushEndpoint(row.endpoint)) return "gone"; // not a browser push service: never fetched, row removed
      try {
        await webpush.sendNotification({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } }, payload, { TTL: 6 * 3600, urgency: "normal", timeout: 5000 });
        return "ok";
      } catch (err) {
        return err?.statusCode === 404 || err?.statusCode === 410 ? "gone" : "failed";
      }
    },
    // Only claims a row not yet marked for that day, so two overlapping runs cannot both send.
    mark: async (row, day) => {
      const { data, error } = await db
        .from("day_note_subscriptions")
        .update({ last_sent_on: day })
        .eq("id", row.id)
        .or(`last_sent_on.is.null,last_sent_on.lt.${day}`)
        .select("id");
      return !error && Boolean(data?.length);
    },
    remove: (row) => db.from("day_note_subscriptions").delete().eq("id", row.id),
  };
}

export default async function handler(req, res) {
  if (!process.env.CRON_SECRET || !same(req.headers["x-cron-secret"], process.env.CRON_SECRET)) {
    return res.status(401).json({ error: "unauthorized" });
  }
  if (req.method !== "POST" && req.method !== "GET") return res.status(405).json({ error: "method" });
  const deadline = Date.now() + 22000; // of the 30 s maxDuration: room for the last claim + send (5 s timeout)
  try {
    const l = live();
    // Pages of 1000 (the most one answer holds), in a fixed order so no row is skipped.
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await l.db.from("day_note_subscriptions").select("*").order("id").range(from, from + 999);
      if (error) return res.status(500).json({ error: error.message });
      rows.push(...data);
      if (data.length < 1000) break;
    }
    const out = await runDayNote({ rows, ...l, deadline });
    return res.status(200).json(out);
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}
