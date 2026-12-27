// የቅኔ ቤቶች: pure helpers over src/data/bet.json (no React), so they can be tested alone.
import BET from "../data/bet.json";

export const readingOf = (id) => BET.readings.find((r) => r.id === id) || null;
export const typeById = (id) => BET.types.find((t) => t.id === id) || null;
export const blockById = (id) => BET.blocks.find((b) => b.id === id) || null;
export const blocksFor = (type) => (type?.blocks || []).map(blockById).filter(Boolean);
// the ready forms that are built from a block
export const typesUsingBlock = (blockId) => BET.types.filter((t) => t.ready && (t.blocks || []).includes(blockId));

const between = (n, a, b) => n >= a && n <= b;

// Does the previous cell of the row (prev = [word, readingId, letters]) fit an `after` condition?
export function afterMatches(code, prev) {
  if (!prev) return false;
  const [, reading, n] = prev;
  if (Array.isArray(code)) return code.includes(reading); // a list of reading ids
  switch (code) {
    case "tenesh":
    case "tetay":
    case "seyaf":
    case "wedaqi":
      return reading === code;
    case "tenesh-seyaf":
      return reading === "tenesh" || reading === "seyaf";
    case "tenesh5-seyaf6":
      return (reading === "tenesh" && n === 5) || (reading === "seyaf" && n === 6);
    case "tenesh67-seyaf78":
      return (reading === "tenesh" && between(n, 6, 7)) || (reading === "seyaf" && between(n, 7, 8));
    case "tenesh5":
      return reading === "tenesh" && n === 5;
    case "tenesh67":
      return reading === "tenesh" && between(n, 6, 7);
    case "tenesh3":
      return reading === "tenesh" && n === 3;
    case "tenesh4":
      return reading === "tenesh" && n === 4;
    default:
      return false;
  }
}

// The rule a grid cell meets: the part is the cell's place in the ቤት; the range is the first one
// that names the cell's reading (and, when it has `after`, the previous cell). fits: its letters
// are within the range.
export function ruleFor(type, cellIndex, row) {
  const part = type?.units_layout?.[0]?.parts?.[cellIndex] || null;
  const cell = row?.[cellIndex];
  if (!part || !cell) return { part, range: null, fits: false };
  const [, reading, n] = cell;
  const prev = cellIndex > 0 ? row[cellIndex - 1] : null;
  const range = part.ranges.find((r) => r.r.includes(reading) && (!r.after || afterMatches(r.after, prev))) || null;
  return { part, range, fits: !!range && between(n, range.n[0], range.n[1]) };
}
