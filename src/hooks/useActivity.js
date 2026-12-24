import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ACTIVITY_KEY, parseLog, record } from "../lib/activity";

// The device's own log of days at work (src/lib/activity.js), kept in AsyncStorage and shared by
// every screen. recordActivity("verbs" | "lesson" | "quiz" | "qine") is safe to call anywhere,
// any number of times a day: it writes only when the day's kind is new.
let log = {};
let started = false;
const listeners = new Set();

function start() {
  if (started) return;
  started = true;
  AsyncStorage.getItem(ACTIVITY_KEY)
    .then((text) => {
      // anything recorded while this was loading is kept
      const stored = parseLog(text);
      for (const [key, kinds] of Object.entries(log)) stored[key] = [...new Set([...(stored[key] || []), ...kinds])];
      log = stored;
      listeners.forEach((l) => l());
    })
    .catch(() => {});
}

export function recordActivity(kind, now = Date.now()) {
  start();
  const next = record(log, kind, now);
  if (next === log) return;
  log = next;
  AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(log)).catch(() => {});
  listeners.forEach((l) => l());
}

const subscribe = (listener) => {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useActivityLog = () => useSyncExternalStore(subscribe, () => log, () => log);
