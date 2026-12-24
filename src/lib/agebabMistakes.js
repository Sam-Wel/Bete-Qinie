// The አገባብ quiz's memory: which questions were missed, and the best score per lesson.
// The rules are pure functions on plain data; makeStore saves the data through any
// AsyncStorage-like object, under a key per user, so syncing to an account can replace it later.

export const MASTERED_AT = 2; // right answers in a row, in review, that clear a mistake

export const emptyProgress = () => ({ mistakes: [], best: {} });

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
    mistakes = streak >= MASTERED_AT ? rest : progress.mistakes.map((m) => (m.id === q.id ? { ...old, streak } : m));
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
