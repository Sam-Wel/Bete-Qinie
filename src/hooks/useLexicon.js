import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../lib/supabaseClient";
import { buildLexicon, isDailyLimit, wordFromRow, wordKind } from "../lib/lexicon";
import { useAuth } from "../context/AuthContext";
import { HOUR, onResume } from "../lib/appResume";

// The live Ge'ez lexicon release, and the words a screen asks for. The app never
// downloads the lexicon: it asks the database for the release's meta (lexicon_release),
// one word at a time (lexicon_word), or a few game questions (lexicon_head_quiz,
// lexicon_links); see supabase/lexicon_lockdown.sql. Words are kept in memory for the
// session. Until that file is run (or while nothing is live) `available` is false and
// the features that use the lexicon stay hidden.

// The whole-lexicon cache older versions kept on the device: not used any more.
let cleaned = false;
function removeOldCache() {
  if (cleaned) return;
  cleaned = true;
  AsyncStorage.getAllKeys()
    .then((keys) => AsyncStorage.multiRemove(keys.filter((k) => k.startsWith("bete-qinie:lexicon:"))))
    .catch(() => {});
}

let memory = null; // { available, release, lexicon: { heads } }
let pending = null;
const listeners = new Set();
const wordMemory = new Map(); // spelling → [word]
const linksMemory = new Map(); // focus spellings → link rows

async function loadRelease() {
  const { data, error } = await supabase.rpc("lexicon_release");
  const release = error ? null : Array.isArray(data) ? data[0] : data;
  return release
    ? { available: true, release, lexicon: buildLexicon([], release.heads) }
    : { available: false, release: null, lexicon: null };
}

function ensureLoaded() {
  if (memory || pending) return;
  removeOldCache();
  pending = loadRelease()
    .catch((err) => {
      console.error("Error loading the lexicon release:", err);
      return { available: false, release: null, lexicon: null };
    })
    .then((result) => {
      memory = result;
      pending = null;
      listeners.forEach((fn) => fn(result));
    });
}

// Back after an hour or more: if another release has gone live meanwhile, load it.
let watching = false;
function watchForRelease() {
  if (watching) return;
  watching = true;
  onResume(async (away) => {
    if (away < HOUR || !memory || pending) return;
    const { data, error } = await supabase.rpc("lexicon_release");
    const tag = (Array.isArray(data) ? data[0] : data)?.tag ?? null;
    if (error || tag === (memory.release?.tag ?? null)) return;
    memory = null;
    wordMemory.clear();
    dayMemory.clear();
    ensureLoaded();
  });
}

// { release, lexicon, available, loading }. One request per app session, shared by every caller.
// lexicon only carries the head tables (lexicon.heads), for headPattern.
export function useLexicon() {
  const [state, setState] = useState(memory);

  useEffect(() => {
    listeners.add(setState);
    if (memory) setState(memory);
    else ensureLoaded();
    watchForRelease();
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return {
    lexicon: state?.lexicon ?? null,
    release: state?.release ?? null,
    available: Boolean(state?.available),
    loading: !state,
  };
}

// Samuel, 2026-12-20: the ርባታ and ምሳሌ are open to everyone for now (a subscription will
// lock them later; supabase/lexicon_open.sql). false puts back the sign-in requirement.
export const LEXICON_OPEN = true;

// The database's "permission denied": a lookup refused to a signed-out visitor, as before
// lexicon_open.sql is run.
const isRefused = (error) => error?.code === "42501";

// The lexicon words spelled this way, with their printed forms (at most 3: a spelling can
// belong to homographs). While LEXICON_OPEN, for everyone; a signed-in user's call counts
// against a daily cap. Signed-out visitors get needsSignIn and no request when the lexicon is
// locked, or when the database refuses them (lexicon_open.sql not run yet).
// { words, loading, needsSignIn, limitReached }; words is [] when there are none.
export function useLexiconWord(spelling) {
  const { user, loading: authLoading } = useAuth();
  const key = (spelling || "").trim();
  const signedIn = Boolean(user);
  const allowed = signedIn || LEXICON_OPEN;
  // Not allowed: nothing, not even what this session remembers (a sign-out keeps the memory).
  const [words, setWords] = useState(key && allowed ? wordMemory.get(key) ?? null : []);
  const [limitReached, setLimitReached] = useState(false);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    setLimitReached(false);
    setRefused(false);
    if (!key || !allowed) {
      setWords([]);
      return undefined;
    }
    if (wordMemory.has(key)) {
      setWords(wordMemory.get(key));
      return undefined;
    }
    setWords(null);
    let cancelled = false;
    supabase.rpc("lexicon_word", { p_spelling: key }).then(({ data, error }) => {
      if (error) {
        if (!cancelled) {
          setLimitReached(isDailyLimit(error));
          setRefused(isRefused(error));
          setWords([]);
        }
        return; // not remembered, so a later visit asks again
      }
      const found = (data || []).map(wordFromRow);
      wordMemory.set(key, found);
      if (!cancelled) setWords(found);
    });
    return () => {
      cancelled = true;
    };
  }, [key, allowed, signedIn]);

  return {
    words: words ?? [],
    loading: words === null,
    needsSignIn: Boolean(key) && !authLoading && !signedIn && (!LEXICON_OPEN || refused),
    limitReached,
  };
}

// The dictionary's last try for a Ge'ez search its own word list doesn't have: the lexicon's
// words with that spelling (lexicon_word, sound-alike letters too), kept as the word card's
// answer for that spelling so the card asks nothing more. [] when none, or on any error.
export async function findLexiconWord(spelling) {
  const key = (spelling || "").trim();
  if (!key) return [];
  if (wordMemory.has(key)) return wordMemory.get(key);
  const { data, error } = await supabase.rpc("lexicon_word", { p_spelling: key });
  if (error) return [];
  const found = (data || []).map(wordFromRow);
  wordMemory.set(key, found);
  return found;
}

// Before supabase/lexicon_search.sql is run PostgREST answers PGRST202 (Postgres 42883): the
// callers below then answer [] and the app carries on. Any other error also gives [].
const searchMemory = new Map(); // query → rows
const familyMemory = new Map(); // lex id → rows

// Words of the books found by spelling or by meaning (lexicon_search): rows with a `match` of
// 'spelling' or 'meaning', as lexicon_word's rows plus match. [] when none, on any error, or
// before that file is run.
export async function searchLexicon(q) {
  const key = (q || "").trim();
  if (key.length < 1) return [];
  if (searchMemory.has(key)) return searchMemory.get(key);
  try {
    const { data, error } = await supabase.rpc("lexicon_search", { p_q: key, p_limit: 30 });
    if (error) return [];
    const rows = (data || []).map((r) => ({ ...wordFromRow(r), match: r.match }));
    searchMemory.set(key, rows);
    return rows;
  } catch {
    return [];
  }
}

// The words of a verb's root (lexicon_family): [{ id, headword, pos, gloss: { ti, am, en }, self }],
// the verb itself first. [] when none, on any error, or before that file is run.
export async function lexiconFamily(id) {
  const key = (id || "").trim();
  if (!key) return [];
  if (familyMemory.has(key)) return familyMemory.get(key);
  try {
    const { data, error } = await supabase.rpc("lexicon_family", { p_lex_id: key });
    if (error) return [];
    const rows = (data || []).map((r) => ({
      id: r.lex_id,
      headword: r.headword,
      pos: r.pos || null,
      gloss: { ti: r.gloss_ti || "", am: r.gloss_am || "", en: r.gloss_en || "" },
      self: Boolean(r.is_self),
    }));
    familyMemory.set(key, rows);
    return rows;
  } catch {
    return [];
  }
}

// The user's local date, YYYY-MM-DD.
function localDay(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const dayMemory = new Map(); // local date → [word], the day's word first
const dayPending = new Map(); // local date → the call in flight

// The word of the day (lexicon_word_of_day, supabase/lexicon_word_of_day.sql): one lexicon
// word with a Bible passage, the same for everyone each day; one call a day per session. The
// rows are also kept as lexicon_word's answer for that spelling, so the word card under it
// asks nothing more. { word, loading }: word is null on an error, before that file is run, or
// for signed-out visitors when the lexicon is locked (the home page then picks from the verb bank).
export function useLexiconWordOfDay() {
  const { user, loading: authLoading } = useAuth();
  const day = localDay();
  const signedIn = Boolean(user);
  const allowed = signedIn || LEXICON_OPEN;
  const [words, setWords] = useState(() => (allowed ? dayMemory.get(day) ?? null : null));

  useEffect(() => {
    if (authLoading) return undefined;
    if (!allowed) {
      setWords([]);
      return undefined;
    }
    if (dayMemory.has(day)) {
      setWords(dayMemory.get(day));
      return undefined;
    }
    setWords(null);
    let cancelled = false;
    // One call at a time per day: the home page and the dictionary share the one in flight.
    let call = dayPending.get(day);
    if (!call) {
      call = supabase
        .rpc("lexicon_word_of_day", { p_day: day })
        .then(({ data, error }) => {
          // Kept after success, and after the errors that last (no such function yet, the day's
          // cap): not asked again this session. Others, a refusal too, are asked again next time.
          // Verbs only: the word of the day is a verb with its head (the book's nouns have none).
          const found = error ? [] : (data || []).map(wordFromRow).filter((w) => !wordKind(w));
          if (!error || error.code === "PGRST202" || isDailyLimit(error)) dayMemory.set(day, found);
          if (found.length) wordMemory.set(found[0].headword, found);
          return found;
        })
        .catch(() => [])
        .finally(() => dayPending.delete(day));
      dayPending.set(day, call);
    }
    call.then((found) => {
      if (!cancelled) setWords(found);
    });
    return () => {
      cancelled = true;
    };
  }, [day, allowed, signedIn, authLoading]);

  return { word: words?.[0] ?? null, loading: authLoading || words === null };
}

// Questions for the ርእስ game: a random draw from the database plus the words behind the
// player's focus spellings (so today's words can come first). Returns a lexicon
// (buildLexicon shape) for headItems and linkToBank.
export async function fetchHeadQuiz(focusSpellings = []) {
  const spellings = focusSpellings.slice(0, 400);
  const linksKey = spellings.join("|");
  const [quiz, links] = await Promise.all([
    supabase.rpc("lexicon_head_quiz", { p_n: 30 }),
    !spellings.length || linksMemory.has(linksKey)
      ? Promise.resolve({ data: linksMemory.get(linksKey) || [] }) // same focus words: no new call
      : supabase.rpc("lexicon_links", { p_spellings: spellings }),
  ]);
  if (quiz.error) throw quiz.error;
  if (links.error && isDailyLimit(links.error)) throw links.error;
  if (spellings.length && !links.error && !linksMemory.has(linksKey)) linksMemory.set(linksKey, links.data || []);
  const rows = new Map();
  for (const r of [...(quiz.data || []), ...(links.data || [])]) rows.set(r.lex_id, r);
  return buildLexicon([...rows.values()], []);
}
