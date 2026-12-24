import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import { applyAnswer, applyScore, emptyProgress, makeStore } from "../lib/agebabMistakes";

// { mistakes, best, loaded, answer(q, choice, {review}), finish(lesson, score, total) }
// Today it lives on this device, under the signed-in user's id (or "anon"); to sync to an account,
// swap makeStore for one that talks to the server: this interface stays the same.
export function useAgebabProgress() {
  const { user } = useAuth();
  const userId = user?.id;
  const store = useMemo(() => makeStore(AsyncStorage, userId), [userId]);
  const [progress, setProgress] = useState(emptyProgress());
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(progress);

  useEffect(() => {
    let live = true;
    setLoaded(false);
    store.load().then((p) => {
      if (!live) return;
      ref.current = p;
      setProgress(p);
      setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, [store]);

  const commit = useCallback((next) => {
    ref.current = next;
    setProgress(next);
    store.save(next);
  }, [store]);
  const answer = useCallback((q, choice, opts) => commit(applyAnswer(ref.current, q, choice, opts)), [commit]);
  const finish = useCallback((lesson, score, total) => commit(applyScore(ref.current, lesson, score, total)), [commit]);
  return { ...progress, loaded, answer, finish };
}
