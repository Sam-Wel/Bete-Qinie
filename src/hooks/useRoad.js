import { useEffect, useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ROAD_KEY, emptyRoad, parseRoad } from "../lib/road";

// One copy of the road for every screen: the layout marks steps, the home page reads them.
let road = emptyRoad();
let loaded = false;
let loading = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const load = () =>
  (loading ??= AsyncStorage.getItem(ROAD_KEY)
    .then((text) => {
      road = text ? parseRoad(text) : emptyRoad();
    })
    .catch(() => {})
    .then(() => {
      loaded = true;
      emit();
    }));

export async function updateRoad(change) {
  await load();
  const next = change(road);
  if (next === road) return;
  road = next;
  emit();
  AsyncStorage.setItem(ROAD_KEY, JSON.stringify(road)).catch(() => {});
}

export const markRoadStep = (id) => updateRoad((r) => (r.done[id] ? r : { ...r, done: { ...r.done, [id]: true } }));

const snapshot = () => road;
const isLoaded = () => loaded;
const EMPTY = emptyRoad();

export function useRoad() {
  const state = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, isLoaded, () => false);
  useEffect(() => {
    load();
  }, []);
  return { road: state, ready };
}
