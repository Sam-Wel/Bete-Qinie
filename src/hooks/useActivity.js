import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ACTIVITY_KEY, parseLog, record } from "../lib/activity";

// The device's own log of days at work (src/lib/activity.js), kept in AsyncStorage and shared by
// every screen. recordActivity("verbs" | "lesson" | "quiz" | "qine") is safe to call anywhere,
// any number of times a day: it writes only when the day's kind is new.
let log = {};
let started = false;
let loaded = false; // the stored log has been read: until then a write would wipe it
const listeners = new Set();

function start() {
  if (started) return;
  started = true;
  AsyncStorage.getItem(ACTIVITY_KEY)
    .then((text) => {
      // anything recorded while this was loading is kept
      const stored = parseLog(text);
      const early = Object.entries(log);
      for (const [key, kinds] of early) stored[key] = [...new Set([...(stored[key] || []), ...kinds])];
      log = stored;
      loaded = true;
      if (early.length) AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(log)).catch(() => {});
      listeners.forEach((l) => l());
    })
    .catch(() => {
      loaded = true;
      listeners.forEach((l) => l());
    });
}

export function recordActivity(kind, now = Date.now()) {
  start();
  const next = record(log, kind, now);
  if (next === log) return;
  log = next;
  if (loaded) AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify(log)).catch(() => {});
  listeners.forEach((l) => l());
}

const subscribe = (listener) => {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// true once the stored log has been read
export const useActivityLoaded = () => useSyncExternalStore(subscribe, () => loaded, () => false);

export const useActivityLog = () => useSyncExternalStore(subscribe, () => log, () => log);
