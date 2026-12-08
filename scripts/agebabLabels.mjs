// Reads the raised labels of the book ቅኔ አገባብ ና ተገብሮ ና ገቢር (data/grammar/agebab) into parts
// the app can explain. A label is built from pieces written together, with or without spaces:
//   a role                    ማእ, ባቤ, ተሳቢ, መመ ማእ …            (glossary.json "labels")
//   የ + a word + a role        የይቤተሳቢ = the ተሳቢ of ይቤ           (the word abbreviated: የይሁቅ = ቅጽል of ይሁዳ)
//   የ + a role + a role        የባቤ ሰሚ = the ሰሚ of the subject
//   a particle + ወደ(ቀበት)      ለወደቀበት = the word ለ falls on;  በወጣበት = where በ comes out
//   an Amharic meaning         ና, ስለ, ያህል … on a particle: the Amharic it gives
// parseLabel(label, words, glossary) returns the parts, or null when the label cannot be read.

// The first letter of a letter's row: ቤ → በ, ኩ → ከ, ኣ → አ. Abbreviations drop and change vowels
// (በላዕክ for በላዕኩ, ይኀትም for የኀትም), so a word is matched by its rows.
const row = (ch) => {
  const c = ch.codePointAt(0);
  return c >= 0x1200 && c <= 0x137f ? String.fromCodePoint(c - ((c - 0x1200) % 8)) : ch;
};
export const skeleton = (s) => [...s].map(row).join("");
const letters = (s) => [...s.replace(/[\s.]/g, "")];

// Does `spelling` start at letter i of `chars` (spaces and dots in both ignored)? -> end index
function matchAt(chars, i, spelling) {
  const want = letters(spelling);
  if (i + want.length > chars.length) return -1;
  for (let k = 0; k < want.length; k++) if (chars[i + k] !== want[k]) return -1;
  return i + want.length;
}

export function makeLexicon(glossary) {
  const roles = []; // [spelling, term id], longest first
  for (const t of glossary.terms) for (const l of t.labels || []) roles.push([l, t.id]);
  roles.sort((a, b) => letters(b[0]).length - letters(a[0]).length);
  const objectTerms = glossary.terms.filter((t) => t.pattern === "particle+");
  const objects = objectTerms.flatMap((t) => t.labels.map((l) => [l, t.id])).sort((a, b) => letters(b[0]).length - letters(a[0]).length);
  const particles = [...glossary.label_parts.particles].sort((a, b) => letters(b).length - letters(a).length);
  const meanings = [...glossary.label_parts.meanings].sort((a, b) => letters(b).length - letters(a).length);
  return { roles, objects, particles, meanings };
}

// Every way to read one piece at letter i: [end, part, cost]
function pieces(chars, i, lex, words, self) {
  const out = [];
  for (const [spelling, id] of lex.roles) {
    const end = matchAt(chars, i, spelling);
    if (end > 0) out.push([end, { t: id }, 1]);
  }
  for (const p of lex.particles) {
    const mid = matchAt(chars, i, p);
    if (mid < 0) continue;
    for (const [spelling, id] of lex.objects) {
      const end = matchAt(chars, mid, spelling);
      if (end > 0) out.push([end, { t: id, p }, 1]);
    }
  }
  for (const m of lex.meanings) {
    const end = matchAt(chars, i, m);
    if (end > 0) out.push([end, { m }, 1.5]);
  }
  // የ + another word of the line (abbreviated) or a role, and the role it has there, read as one
  // piece; "የ + word" alone only ends a label (የሤጥ: of ሤጥከ)
  if (chars[i] === "የ") {
    for (let end = i + 2; end <= chars.length; end++) {
      const ref = chars.slice(i + 1, end).join("");
      const sk = skeleton(ref);
      const word = words.find((w, k) => k !== self && w && skeleton(w).startsWith(sk));
      const role = lex.roles.find(([spelling]) => letters(spelling).join("") === ref);
      const refs = [word && { of: word }, role && { ofTerm: role[1] }].filter(Boolean);
      for (const r of refs) {
        if (end === chars.length) out.push([end, r, 1.4]);
        for (const [spelling, id] of lex.roles) {
          const after = matchAt(chars, end, spelling);
          if (after > 0) out.push([after, { t: id, ...r }, r.ofTerm ? 1.1 : 1]);
        }
      }
    }
  }
  return out;
}

// The cheapest reading of the whole label.
export function parseLabel(label, words, lex, self = -1) {
  const chars = letters(label);
  if (!chars.length) return [];
  const best = Array(chars.length + 1).fill(null);
  best[0] = { cost: 0, parts: [] };
  for (let i = 0; i < chars.length; i++) {
    if (!best[i]) continue;
    for (const [end, part, cost] of pieces(chars, i, lex, words, self)) {
      const c = best[i].cost + cost;
      // ties: the reading whose word references are longer (the fuller abbreviation)
      if (!best[end] || c < best[end].cost - 1e-9) best[end] = { cost: c, parts: [...best[i].parts, part] };
    }
  }
  const done = best[chars.length];
  if (!done) return null;
  return done.parts;
}

// A labelled line as the copy prints it, ‹word›<sup>‹label›</sup>‹word› …, into words with labels.
// The typist put no space around a label, so the text before each label ends with its word.
export function splitLabelled(printed) {
  const out = [];
  const re = /<sup>(.*?)<\/sup>/g;
  let last = 0;
  let m;
  const pushText = (text) => {
    for (const w of text.split(/\s+/).filter(Boolean)) out.push({ w, label: null });
  };
  while ((m = re.exec(printed))) {
    const before = printed.slice(last, m.index);
    pushText(before);
    const label = m[1].trim();
    const prev = out[out.length - 1];
    // a label belongs to the word before it; a second label straight after the first is the
    // same label wrapped onto the next line (ጻድቅ<sup>የያዕ</sup> <sup>ቅ</sup>)
    if (prev && prev.label === null) prev.label = label;
    else if (prev && !before.trim()) prev.label += label;
    else out.push({ w: "", label }); // a label with no word under it
    last = re.lastIndex;
  }
  pushText(printed.slice(last));
  return out;
}
