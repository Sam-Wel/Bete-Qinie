import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDayNote } from "./useDayNote";
import { useAgebabProgress } from "./useAgebabProgress";
import { useRoad } from "./useRoad";

const KEY = "bete-qinie:day-note:card"; // set once the card was answered (Allow or Not now): never shown again on this device

// The home page's one-tap card for the day's note. { show: "allow" | "ios" | null, allow(), dismiss(), busy }
// "allow": web, push supported, permission still undecided, not subscribed, not dismissed.
// "ios": iPhone/iPad in the browser (push only works from the Home Screen): a hint, no button.
export function useDayNoteCard() {
  const dn = useDayNote();
  // never the first thing a visitor meets: only after a first lesson (or step 1 of the road)
  const { best } = useAgebabProgress();
  const { road } = useRoad();
  const begun = Object.keys(best).length > 0 || Boolean(road.done.qine);
  const [dismissed, setDismissed] = useState(null); // null until read from storage
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => setDismissed(Boolean(v)), () => setDismissed(true));
  }, []);

  const dismiss = useCallback(() => {
    setDismissed(true);
    AsyncStorage.setItem(KEY, "1").catch(() => {});
  }, []);
  const allow = useCallback(async () => {
    dismiss(); // either way the card is done; the /day-note page stays for changes
    await dn.turnOn();
  }, [dismiss, dn]);

  let show = null;
  if (begun && dismissed === false && !dn.loading && !dn.on) {
    if (dn.support === "ready" && dn.perm === "default") show = "allow";
    else if (dn.support === "ios") show = "ios";
  }
  return { show, allow, dismiss, busy: dn.busy };
}
