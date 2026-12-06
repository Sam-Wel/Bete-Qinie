import { fromGeez } from "./geezNumerals.js";

// How ዝክረ ዕለት lays out its long texts for reading. The words stay as the books have them; only
// the breaks change, and the OCR's stand-ins for ። ("::", "፡፡") become ።.

export const tidy = (text) => text.replace(/\s*(?:::|፡፡)/g, "።").replace(/\s{2,}/g, " ").trim();

// The ስንክሳር's verses, [number, text]. The OCR left some verse numbers inside a paragraph
// ("… ያስሕትዎሙ። ፪ ወአኮ …"): split there when a number comes a little after the last one (the OCR
// drops numbers now and then) or starts a run (፲፩ … ፲፪ …), so a number the story tells ("። ፪
// ነገሥት") stays in it. The day's first sentence is verse ፩.
export function splitVerses(paras) {
  const out = [];
  let last = 1;
  for (const [n, raw] of paras) {
    const text = tidy(raw);
    if (n) last = n;
    const found = [...text.matchAll(/።\s*([፩-፼]+)\.?\s+/g)].map((m) => ({ at: m.index, length: m[0].length, v: fromGeez(m[1]) }));
    let num = n || null;
    let start = 0;
    found.forEach(({ at, length, v }, i) => {
      if (!(v > last && (v <= last + 8 || found[i + 1]?.v === v + 1))) return;
      out.push([num, text.slice(start, at + 1).trim()]);
      num = v;
      last = v;
      start = at + length;
    });
    out.push([num, text.slice(start).trim()]);
  }
  return out.filter(([, text]) => text);
}

// A story the book runs on without a break (የወር ታሪክ): paragraphs of a few sentences, for reading
export function readingParagraphs(text, size = 340) {
  const sentences = (tidy(text).match(/[^።]+(?:።+|$)/g) || []).map((s) => s.trim()).filter(Boolean);
  const out = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && cur.length + 1 + s.length > size) {
      out.push(cur);
      cur = s;
    } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) out.push(cur);
  return out;
}
