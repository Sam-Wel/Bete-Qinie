import { FRAME } from "./frame";
import { HELP_TEXT } from "./help";
import { DICTIONARY } from "./dictionary";
import { STUDY } from "./study";
import { GAMES } from "./games";
import { QUIZ } from "./quiz";
import { READING } from "./reading";
import { ABOUT } from "./about";
import { CALENDAR } from "./calendar";
import { AGEBAB } from "./agebab";
import { BET } from "./bet";
import { HOME } from "./home";
import { DAYNOTE } from "./daynote";
import { PARTS } from "./parts";
import { LEARN } from "./learn";
import { READ } from "./read";

// The app's own words (labels, buttons, guides, messages) in ትግርኛ, አማርኛ and English.
// Each area keeps its strings in one file, the three languages side by side:
//   "key": { en: "…", ti: "…", am: "…" }
// A value may be a string with {placeholders}, an array (a list of points), or a
// function of the values (for counts, where word order differs). Anything missing in
// ትግርኛ or አማርኛ falls back to English. ግዕዝ terms (ዛሬ, ክለሳ, ርባታ…) and the
// dictionary's own data are the same in every language and are not listed here.
export const STRINGS = { ...FRAME, ...HELP_TEXT, ...DICTIONARY, ...STUDY, ...GAMES, ...QUIZ, ...READING, ...ABOUT, ...CALENDAR, ...AGEBAB, ...BET, ...HOME, ...DAYNOTE, ...PARTS, ...LEARN, ...READ };

export const APP_LANGUAGES = [
  { code: "ti", name: "ትግርኛ" },
  { code: "am", name: "አማርኛ" },
  { code: "en", name: "English" },
];
export const isAppLanguage = (code) => APP_LANGUAGES.some((l) => l.code === code);

export function translate(lang, key, vars) {
  const entry = STRINGS[key];
  if (!entry) return key;
  const value = entry[lang] ?? entry.en;
  if (typeof value === "function") return value(vars || {});
  if (typeof value !== "string" || !vars) return value;
  return value.replace(/\{(\w+)\}/g, (whole, name) => (vars[name] == null ? whole : String(vars[name])));
}

// The locale for dates in each language, where the browser knows it.
export function dateLocale(lang) {
  if (lang === "en") return undefined;
  try {
    if (typeof Intl !== "undefined" && Intl.DateTimeFormat.supportedLocalesOf([lang]).length) return lang;
  } catch {
    // Old browsers: English dates.
  }
  return undefined;
}
