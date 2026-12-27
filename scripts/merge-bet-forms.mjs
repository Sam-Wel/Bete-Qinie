// Merge data/bet/forms/<id>.json into src/data/bet.json: each file's `type` replaces the form of
// the same id (and makes it ready); its `review` items join BET.review.items once (by key), numbered on.
import fs from "node:fs";
import path from "node:path";

const DIR = "data/bet/forms";
const OUT = "src/data/bet.json";
const bet = JSON.parse(fs.readFileSync(OUT, "utf8"));
const args = process.argv.slice(2);
const dry = args.includes("--check"); // validate only, write nothing
const only = args.find((a) => !a.startsWith("--"));
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".json") && (!only || f === `${only}.json`));
const ids = new Set(bet.types.map((t) => t.id));
const readings = new Set(bet.readings.map((r) => r.id));
const blocks = new Set(bet.blocks.map((b) => b.id));
const fail = (f, m) => {
  console.error(`${f}: ${m}`);
  process.exitCode = 1;
};
const tri = (o) => o && ["am", "ti", "en"].every((k) => typeof o[k] === "string" && o[k].trim());

for (const f of files) {
  const { type, review = [] } = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
  const id = f.replace(/\.json$/, "");
  const before = process.exitCode;
  if (type?.id !== id || !ids.has(id)) { fail(f, "type.id must match a form id in bet.json"); continue; }
  if (!tri(type.summary)) fail(f, "summary needs am/ti/en");
  if (type.why && !tri(type.why)) fail(f, "why needs am/ti/en");
  if (type.notes && !tri(type.notes)) fail(f, "notes needs am/ti/en");
  for (const b of type.blocks || []) if (!blocks.has(b)) fail(f, `unknown block ${b}`);
  const likes = (l) => (l ? [].concat(l) : []);
  for (const u of type.units_layout || []) {
    for (const l of likes(u.like)) if (!ids.has(l)) fail(f, `unknown like ${l}`);
    if (u.note && !tri(u.note)) fail(f, `unit ${u.unit} note needs am/ti/en`);
    for (const p of u.parts || []) {
      if (!p.name) fail(f, `unit ${u.unit}: part without name`);
      for (const l of likes(p.like)) if (!ids.has(l)) fail(f, `unknown like ${l}`);
      if (p.note && !tri(p.note)) fail(f, `${p.name}: note needs am/ti/en`);
      if (p.never && !readings.has(p.never)) fail(f, `${p.name}: never ${p.never}`);
      for (const r of p.ranges || []) {
        if (!r.r?.length || r.r.some((x) => !readings.has(x))) fail(f, `${p.name}: bad readings ${r.r}`);
        if (!Array.isArray(r.n) || r.n.length !== 2 || !(r.n[0] >= 1 && r.n[1] >= r.n[0] && r.n[1] <= 12)) fail(f, `${p.name}: bad n ${r.n}`);
        if (r.after && (!Array.isArray(r.after) || r.after.some((x) => !readings.has(x)))) fail(f, `${p.name}: after must be a list of reading ids`);
      }
    }
  }
  for (const [i, ex] of (type.examples || []).entries()) {
    if (!ex.lines?.length || !ex.bet) fail(f, `example ${i + 1}: lines and bet needed`);
    for (const k of ["tr", "sem", "werq"]) if (!tri(ex[k])) fail(f, `example ${i + 1}: ${k} needs am/ti/en`);
    if (ex.note && !tri(ex.note)) fail(f, `example ${i + 1}: note needs am/ti/en`);
  }
  for (const q of review) if (!q.key || !q.q?.en || !q.chosen?.en) fail(f, "review item needs key, q.en, chosen.en");
  if (process.exitCode !== before) continue;

  const i = bet.types.findIndex((t) => t.id === id);
  bet.types[i] = { ...type, ready: true };
  const items = bet.review.items;
  for (const q of review) {
    const at = items.findIndex((x) => x.key === q.key);
    const row = { types: [id], status: "open", ...q };
    if (at >= 0) items[at] = { n: items[at].n, ...row };
    else items.push({ n: items.length + 1, ...row });
  }
  console.log(`${id} OK`);
}
if (!dry) fs.writeFileSync(OUT, JSON.stringify(bet, null, 1) + "\n");
