import { useSyncExternalStore } from "react";
import { isAppLanguage, translate } from "../i18n";

// The language of the app's own words (not the dictionary's meanings, which have their
// own setting). Kept on the device. Pre-built pages are drawn in English; a boot script
// in +html.jsx keeps a ትግርኛ or አማርኛ page hidden until the app has redrawn it, so
// English never flashes. English is the default; the choice is under Language.
export const APP_LANGUAGE_KEY = "bete-qinie:app-language:v1";
const SERVER = { lang: "en", chosen: true };

let state = SERVER;
let loaded = false;
const listeners = new Set();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  let saved = null;
  try {
    saved = globalThis.localStorage?.getItem(APP_LANGUAGE_KEY);
  } catch {
    saved = null;
  }
  state = isAppLanguage(saved) ? { lang: saved, chosen: true } : SERVER;
}

const subscribe = (listener) => {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const read = () => {
  load();
  return state;
};

export function setAppLanguage(lang) {
  if (!isAppLanguage(lang)) return;
  state = { lang, chosen: true };
  try {
    globalThis.localStorage?.setItem(APP_LANGUAGE_KEY, lang);
  } catch {
    // Without storage the choice lasts for this visit.
  }
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

export function useAppLanguage() {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}

// t(key, values) in the current language.
export function useT() {
  const { lang } = useAppLanguage();
  return (key, vars) => translate(lang, key, vars);
}

// The same, outside a component (toasts fired from effects and callbacks).
export function tNow(key, vars) {
  load();
  return translate(state.lang, key, vars);
}

// The current language, outside a component (dates in helpers).
export function appLanguageNow() {
  load();
  return state.lang;
}
