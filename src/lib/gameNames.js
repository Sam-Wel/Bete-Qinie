// Readable names for game_sessions.game_type.
export const GAME_NAMES = {
  verb_quiz: "ግሲ ፈተና",
  kal: "ቃል",
  verb_heads: "ርእስ",
  verb_shooter: "ቀስት",
  verb_memory: "Memory Match",
  verb_guess_action: "Guess the Action",
  verb_unscramble: "Unscramble",
  verb_sort: "Sorting",
  verb_boss: "Boss Battle",
  verb_lightning: "Lightning Round",
};

// Names that are translated in the app's language (keys in src/i18n/frame.js).
const GAME_KEYS = { verb_memory: "game.memory", verb_guess_action: "game.guess", verb_unscramble: "game.unscramble", verb_sort: "game.sort", verb_boss: "game.boss", verb_lightning: "game.lightning", dictionary_quiz: "game.dictionaryQuiz" };

// t (from useT) gives the name in the app's language; without it, English (admin).
export const gameName = (type, t) => (t && GAME_KEYS[type] ? t(GAME_KEYS[type]) : GAME_NAMES[type] || type);
