import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DEFAULT_PREFS, HOME_KEY, moveBlock, parsePrefs, toggleBlock, visibleBlocks } from "../lib/homePrefs";

// What the home page shows and in what order (src/lib/homePrefs.js), kept on this device.
// { prefs, blocks (visible, in order), toggle(block), move(block, -1 | 1), reset() }
export function useHomePrefs() {
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);

  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(HOME_KEY)
      .then((text) => live && text && setPrefs(parsePrefs(text)))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const change = useCallback((fn) => {
    setPrefs((old) => {
      const next = fn(old);
      if (next !== old) AsyncStorage.setItem(HOME_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return {
    prefs,
    blocks: visibleBlocks(prefs),
    toggle: useCallback((block) => change((p) => toggleBlock(p, block)), [change]),
    move: useCallback((block, dir) => change((p) => moveBlock(p, block, dir)), [change]),
    reset: useCallback(() => change(() => DEFAULT_PREFS), [change]),
  };
}
