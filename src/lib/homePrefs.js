// What the home page shows and in what order, kept on this device. Pure functions on plain
// data, so they can be tested; the hook in src/hooks/useHomePrefs.js only stores them.

export const HOME_KEY = "bete-qinie:home:v1";
// The blocks under the hero, in the order of the first design. The hero (date, saints, ሐረግ
// band) and the header are always there.
export const BLOCKS = ["today", "continue", "review", "ideas", "word", "path", "verbs", "days", "fathers"];
export const DEFAULT_PREFS = { order: BLOCKS, hidden: [] };

// Anything read from storage, made safe: unknown blocks dropped, missing ones added at the end.
export function normalizePrefs(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const order = [];
  for (const b of Array.isArray(r.order) ? r.order : []) if (BLOCKS.includes(b) && !order.includes(b)) order.push(b);
  for (const b of BLOCKS) if (!order.includes(b)) order.push(b);
  const hidden = [...new Set(Array.isArray(r.hidden) ? r.hidden.filter((b) => BLOCKS.includes(b)) : [])];
  return { order, hidden };
}

export const isShown = (prefs, block) => !prefs.hidden.includes(block);

export function toggleBlock(prefs, block) {
  if (!BLOCKS.includes(block)) return prefs;
  const hidden = prefs.hidden.includes(block) ? prefs.hidden.filter((b) => b !== block) : [...prefs.hidden, block];
  return { ...prefs, hidden };
}

// dir: -1 up, 1 down. Moves among all blocks, hidden ones included, so their place is kept.
export function moveBlock(prefs, block, dir) {
  const i = prefs.order.indexOf(block);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= prefs.order.length) return prefs;
  const order = [...prefs.order];
  [order[i], order[j]] = [order[j], order[i]];
  return { ...prefs, order };
}

// The blocks to draw, in order.
export const visibleBlocks = (prefs) => prefs.order.filter((b) => isShown(prefs, b));

export function parsePrefs(text) {
  try {
    return normalizePrefs(JSON.parse(text));
  } catch {
    return normalizePrefs(null);
  }
}
