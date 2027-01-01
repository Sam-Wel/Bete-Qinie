import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { recordActivity } from "./useActivity";
import { applyAnswer, applyScore, emptyProgress, makeStore, mergeProgress, sameProgress } from "../lib/agebabMistakes";

const TABLE = "agebab_progress";
const SAVE_DELAY = 1500;

// Every screen using the hook (home stays mounted under the drawer while /agebab is open) shares
// one live state: a commit is announced to the other instances of the same account.
const listeners = new Set();
const announce = (from, userId, next) => listeners.forEach((fn) => fn(from, userId, next));

// { mistakes, best, loaded, answer(q, choice, {review}), finish(lesson, score, total) }
// Always kept on this device, under the signed-in user's id (or "anon"). Signed in, it is also saved to
// Supabase (agebab_progress, one row per user) and merged on load. If that table is missing (supabase/agebab_progress.sql
// not run yet) or the network fails, it stays on the device only, without a word.
export function useAgebabProgress() {
  const { user } = useAuth();
  const userId = user?.id;
  const store = useMemo(() => makeStore(AsyncStorage, userId), [userId]);
  const [progress, setProgress] = useState(emptyProgress());
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(progress);
  const remote = useRef(false); // the account table answered, so saves go to it
  const [readFor, setReadFor] = useState(null); // the account whose progress was read from it
  const timer = useRef(null);
  const me = useRef({}).current;

  useEffect(() => {
    const onChange = (from, id, next) => {
      if (from === me || id !== userId) return;
      ref.current = next;
      setProgress(next);
    };
    listeners.add(onChange);
    return () => listeners.delete(onChange);
  }, [me, userId]);

  const push = useCallback(async () => {
    timer.current = null;
    if (!remote.current || !userId) return;
    try {
      const { error } = await supabase.from(TABLE).upsert({ user_id: userId, data: ref.current, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) remote.current = false;
    } catch {
      remote.current = false;
    }
  }, [userId]);

  useEffect(() => {
    let live = true;
    setLoaded(false);
    remote.current = false;
    setReadFor(null);
    (async () => {
      let p = await store.load();
      let changed = false;
      if (userId) {
        try {
          const { data, error } = await supabase.from(TABLE).select("data").eq("user_id", userId).maybeSingle();
          if (!error) {
            remote.current = true;
            if (live) setReadFor(userId);
            const theirs = data?.data ? { ...emptyProgress(), ...data.data } : null;
            const merged = theirs ? mergeProgress(p, theirs) : p;
            changed = !theirs || !sameProgress(merged, theirs);
            if (!sameProgress(merged, p)) store.save(merged);
            p = merged;
          }
        } catch {
          remote.current = false;
        }
      }
      if (!live) return;
      ref.current = p;
      setProgress(p);
      setLoaded(true);
      if (changed && (p.mistakes.length || Object.keys(p.best).length)) push();
    })();
    return () => {
      live = false;
      if (timer.current) {
        clearTimeout(timer.current);
        push();
      }
    };
  }, [store, userId, push]);

  const commit = useCallback((next) => {
    ref.current = next;
    setProgress(next);
    store.save(next);
    announce(me, userId, next);
    if (remote.current) {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(push, SAVE_DELAY);
    }
  }, [store, push, me, userId]);
  const answer = useCallback((q, choice, opts) => {
    recordActivity("quiz");
    commit(applyAnswer(ref.current, q, choice, opts));
  }, [commit]);
  const finish = useCallback((lesson, score, total) => {
    recordActivity("quiz");
    commit(applyScore(ref.current, lesson, score, total));
  }, [commit]);
  return { ...progress, loaded, accountRead: Boolean(userId) && readFor === userId, answer, finish };
}
