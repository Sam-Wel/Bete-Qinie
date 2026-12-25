// Runs the day's note sender against a fake list, no database and no push sent:
//   node --experimental-detect-module scripts/day-note-dry-run.mjs
import { runDayNote } from "../api/day-note.mjs";

const now = new Date(Date.UTC(2026, 12 - 1, 24, 4, 30)); // 07:30 in Addis, 20:30 the evening before in Los Angeles
const row = (id, o) => ({ id, user_id: "u1", endpoint: `https://push.example/${id}`, p256dh: "p", auth: "a", send_at: "07:00", tz: "Africa/Addis_Ababa", show_word: true, show_saints: true, show_fathers: false, lang: "en", last_sent_on: "2026-12-23", ...o });
const rows = [
  row("a-due-en", {}),
  row("b-due-ti", { lang: "ti" }),
  row("c-not-yet", { send_at: "09:00" }),
  row("d-already-today", { last_sent_on: "2026-12-24" }),
  row("e-los-angeles-evening", { tz: "America/Los_Angeles" }),
  row("f-gone", { show_fathers: true }),
  row("g-saints-only-am", { lang: "am", show_word: false }),
  row("h-signed-out", { user_id: null }),
];
const log = [];
const out = await runDayNote({
  rows,
  now,
  wordFor: async (day, lang) => ({ headword: "ተሐገዘ", meaning: lang === "en" ? "to help each other" : "ተረዳዳ", reference: "Acts 27:17" }),
  fatherFor: async () => ({ title: "Title", lines: ["First line።", "Second line።"] }),
  progressFor: async (ids) => new Map(ids.map((id) => [id, { dueVerbs: 7, lesson: { id: "arist", n: 2, title: "ኣርእስትና ርባታቸው" } }])),
  send: async (r, payload) => {
    log.push(`${r.id} <- ${JSON.parse(payload).title} | ${JSON.parse(payload).body.replace(/\n/g, " / ")} -> ${JSON.parse(payload).url}`);
    return r.id === "f-gone" ? "gone" : "ok";
  },
  mark: async (r, day) => log.push(`${r.id}: last_sent_on = ${day}`),
  remove: async (r) => log.push(`${r.id}: subscription deleted (410)`),
});
console.log(log.join("\n"));
console.log(out);
