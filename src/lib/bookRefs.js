// "(p. 21)", "(p292)", "(ገጽ ፳፩)", "(…፣ ገጽ ፳፩)", "(…, p. 9)" → the page is dropped, the rest kept;
// "(from … p295 …)", "(ካብ … ገጽ 295 …)", which is only a source, goes whole.
const PAGE = String.raw`(?:pages?|pp?\.?|ገጽ)\s*[0-9፩-፼]+(?:\s*[–-]\s*[0-9፩-፼]+)?`;
const ALONE = new RegExp(String.raw`\s*\(\s*${PAGE}\s*\)`, "gi");
const SOURCE = new RegExp(String.raw`\s*\(\s*(?:from|taken from|ካብ|ከ)[^()]*?${PAGE}[^()]*\)`, "gi");
// "(from ፈለገ ግስ)", "(ካብ ጎሐ ጽባሕ ዘቅኔ)": a book named as the source of a heading
// Only that source form: a book named inside an explanation is left as written.
const NAMED = /\s*\((?:from |ካብ |ከ)(?:ፈለገ ግስ|ጎሐ ጽባሕ|ቅኔ ቍንቍኔ)(?: ዘቅኔ)?\)/g;
const TRAILING = new RegExp(String.raw`\s*[,፣;፤]\s*${PAGE}(?=\s*\))`, "gi");

export const stripPageRefs = (text) => (typeof text === "string" ? text.replace(ALONE, "").replace(SOURCE, "").replace(NAMED, "").replace(TRAILING, "") : text);
