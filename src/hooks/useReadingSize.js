import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// The text size of ዝክረ ዕለት's reader, one of a few steps, kept on the device so every story
// opens at the size last chosen; a change in one open reader reaches the others.
const KEY = "bete-qinie:reading-size:v1";
export const READING_SIZES = [15, 16.5, 18, 20, 22.5, 25, 28];
const DEFAULT_STEP = 2; // 18

let current = DEFAULT_STEP;
let loaded = false;
const listeners = new Set();

function publish(step) {
  current = step;
  listeners.forEach((fn) => fn(step));
}

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = await AsyncStorage.getItem(KEY);
    const step = saved == null ? NaN : Number(saved);
    if (Number.isInteger(step) && step >= 0 && step < READING_SIZES.length) publish(step);
  } catch {
    // Keep the default.
  }
}

function setStep(step) {
  publish(step);
  AsyncStorage.setItem(KEY, String(step)).catch(() => {
    // The size still applies for this visit.
  });
}

// { size, smaller, larger }: smaller / larger are null at the ends
export function useReadingSize() {
  const [step, setLocal] = useState(current);
  useEffect(() => {
    listeners.add(setLocal);
    load();
    setLocal(current);
    return () => listeners.delete(setLocal);
  }, []);
  return {
    size: READING_SIZES[step],
    smaller: step > 0 ? () => setStep(step - 1) : null,
    larger: step < READING_SIZES.length - 1 ? () => setStep(step + 1) : null,
  };
}
