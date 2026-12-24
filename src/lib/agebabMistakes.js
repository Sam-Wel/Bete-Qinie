// The አገባብ quiz's memory: which questions were missed, and the best score per lesson.
// The rules are pure functions on plain data; makeStore saves the data through any
// AsyncStorage-like object, under a key per user, so syncing to an account can replace it later.

export const MASTERED_AT = 2; // right answers in a row, in review, that clear a mistake

export const emptyProgress = () => ({ mistakes: [], best: {}, cleared: {} });

// a wrong answer adds the mistake or starts its streak over; a right one in review counts toward clearing it
export function applyAnswer(progress, q, choice, { review = false, now = Date.now() } = {}) {
  const ok = choice === q.answer;
  const rest = progress.mistakes.filter((m) => m.id !== q.id);
  const old = progress.mistakes.find((m) => m.id === q.id);
  let mistakes = progress.mistakes;
  if (!ok) {
    mistakes = [...rest, { id: q.id, lesson: q.lesson, kind: q.kind, wrongChoice: choice, answer: q.answer, missedAt: now, streak: 0 }];
  } else if (review && old) {
    const streak = old.streak + 1;
    if (streak >= MASTERED_AT) {
      // remember when it was cleared, so another device's older copy of the mistake doesn't bring it back
      return { ...progress, mistakes: rest, cleared: { ...(progress.cleared || {}), [q.id]: now } };
    }
    mistakes = progress.mistakes.map((m) => (m.id === q.id ? { ...old, streak } : m));
  }
  return mistakes === progress.mistakes ? progress : { ...progress, mistakes };
}

// keeps the better of two scores for a lesson
export function applyScore(progress, lesson, score, total) {
  const old = progress.best[lesson];
  if (old && old.score / old.total >= score / total) return progress;
  return { ...progress, best: { ...progress.best, [lesson]: { score, total, at: Date.now() } } };
}

export const storageKey = (userId) => `agebab.progress.v1.${userId || "anon"}`;

export function makeStore(storage, userId) {
  const key = storageKey(userId);
  return {
    async load() {
      try {
        const raw = await storage.getItem(key);
        return raw ? { ...emptyProgress(), ...JSON.parse(raw) } : emptyProgress();
      } catch {
        return emptyProgress();
      }
    },
    save: (progress) => storage.setItem(key, JSON.stringify(progress)).catch(() => {}),
  };
}

// two copies of one learner's progress (this device, the account) into one: the union of the mistakes
// (a record seen twice keeps the later missedAt, or at equal times the higher streak) and, per lesson,
// the better best score
export function mergeProgress(a, b) {
  const mistakes = new Map();
  for (const m of [...(a?.mistakes || []), ...(b?.mistakes || [])]) {
    const old = mistakes.get(m.id);
    if (!old || (m.missedAt || 0) > (old.missedAt || 0) || ((m.missedAt || 0) === (old.missedAt || 0) && (m.streak || 0) > (old.streak || 0))) mistakes.set(m.id, m);
  }
  const best = { ...(a?.best || {}) };
  for (const [lesson, r] of Object.entries(b?.best || {})) {
    const old = best[lesson];
    if (!old || r.score / r.total > old.score / old.total || (r.score / r.total === old.score / old.total && (r.at || 0) > (old.at || 0))) best[lesson] = r;
  }
  // cleared: the later time per question; a mistake missed no later than its clearing is gone
  const cleared = { ...(a?.cleared || {}) };
  for (const [id, at] of Object.entries(b?.cleared || {})) if (!cleared[id] || at > cleared[id]) cleared[id] = at;
  const kept = [...mistakes.values()].filter((m) => !(cleared[m.id] && (m.missedAt || 0) <= cleared[m.id]));
  return { mistakes: kept, best, cleared };
}

const canon = (p) => JSON.stringify({ m: [...(p?.mistakes || [])].sort((x, y) => (x.id < y.id ? -1 : 1)), b: Object.entries(p?.best || {}).sort(([x], [y]) => (x < y ? -1 : 1)), c: Object.entries(p?.cleared || {}).sort(([x], [y]) => (x < y ? -1 : 1)) }, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1))) : v));
export const sameProgress = (a, b) => canon(a) === canon(b);
