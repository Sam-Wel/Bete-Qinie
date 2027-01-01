// Which example verse of የቅኔ ቤቶች (src/data/bet.json) a ቅኔ is, both ways. Verses are compared
// with letters that sound alike as one (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) and everything that is not a
// fidel (spaces, ፡ ። ::, line breaks, markup) left out.
import { foldGeez } from "./lexicon";
import { toVerseLines } from "../util/renderBlogContent";

const bare = (text) => foldGeez(String(text || "")).replace(/[^ሀ-ፚ]/g, "");
// shorter than this would match by chance
const MIN = 8;

export const exampleLines = (ex) => (ex.lines?.length ? ex.lines : (ex.grid || []).map((row) => row.map((cell) => cell[0]).join(" ")));
const poemKey = (content) => bare(toVerseLines(content).join(""));

// how many letters two texts share from the start
function shared(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}

// The example a poem is: it must open with the example's whole first line; among several that
// do, the one that goes on agreeing longest. null when none does.
export function exampleForPoem(bet, content) {
  const poem = poemKey(content);
  let best = null;
  for (const type of bet.types) {
    for (const ex of type.examples || []) {
      const first = bare(exampleLines(ex)[0]);
      if (first.length < MIN || !poem.startsWith(first)) continue;
      const score = shared(poem, bare(exampleLines(ex).join("")));
      if (!best || score > best.score) best = { type, example: ex, score };
    }
  }
  return best && { type: best.type, example: best.example };
}

export function poemForExample(posts, ex) {
  const first = bare(exampleLines(ex)[0]);
  if (first.length < MIN) return null;
  const whole = bare(exampleLines(ex).join(""));
  let best = null;
  for (const post of posts || []) {
    const poem = poemKey(post.content);
    if (!poem.startsWith(first)) continue;
    const score = shared(poem, whole);
    if (!best || score > best.score) best = { post, score };
  }
  return best?.post ?? null;
}
