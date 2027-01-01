import { useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LEARN_KEY, finishLesson, keepMade, parseLearn } from "../lib/learn";

// The lessons finished on this device: one copy for every screen. (Not in the account yet.)
const EMPTY = { done: {}, made: {} };
let state = EMPTY;
let loading = null;
const listeners = new Set();
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const emit = () => listeners.forEach((l) => l());
const load = () =>
  (loading ??= AsyncStorage.getItem(LEARN_KEY)
    .then((text) => {
      if (text) state = parseLearn(text);
      emit();
    })
    .catch(() => {}));

async function change(next) {
  await load();
  state = next(state);
  emit();
  AsyncStorage.setItem(LEARN_KEY, JSON.stringify(state)).catch(() => {});
}
export const markLessonDone = (id, missed) => change((s) => finishLesson(s, id, missed, new Date().toISOString().slice(0, 10)));
export const saveMade = (id, fields) => change((s) => keepMade(s, id, fields)); // the learner's own line

export function useLearn() {
  const value = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  useEffect(() => {
    load();
  }, []);
  return value;
}
