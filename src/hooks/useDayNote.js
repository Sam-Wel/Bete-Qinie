import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { DEFAULT_TIME, localParts, toMinutes } from "../lib/dayNote";
import { currentSubscription, permission, registerWorker, subscribe, subscriptionKeys, supportState, timeZone } from "../lib/dayNoteClient";
import { useAppLanguage } from "./useAppLanguage";

const TABLE = "day_note_subscriptions";
const DEFAULTS = { send_at: DEFAULT_TIME, show_word: true, show_saints: true, show_fathers: false };

// The day's note settings of this device and this account (supabase/day_note.sql).
// { support, perm, user, loading, on, settings, busy, error, turnOn(), turnOff(), change(patch) }
// error: "denied" | "failed" | "save" | null. Settings are kept here until the note is turned on.
export function useDayNote() {
  const { user, loading: authLoading } = useAuth();
  const { lang } = useAppLanguage();
  const userId = user?.id ?? null;
  const support = supportState();
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState(null); // this device's subscription row, when on
  const [settings, setSettings] = useState(DEFAULTS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [perm, setPerm] = useState(permission());
  const endpoint = useRef(null);

  useEffect(() => {
    let live = true;
    if (authLoading) return undefined;
    (async () => {
      setLoading(true);
      let found = null;
      if (userId && support === "ready") {
        registerWorker().catch(() => {});
        const sub = await currentSubscription();
        endpoint.current = sub?.endpoint ?? null;
        if (sub) {
          const { data } = await supabase.from(TABLE).select("*").eq("user_id", userId).eq("endpoint", sub.endpoint).maybeSingle();
          found = data || null;
        }
      }
      if (!live) return;
      setRow(found);
      if (found) setSettings({ send_at: String(found.send_at).slice(0, 5), show_word: found.show_word, show_saints: found.show_saints, show_fathers: found.show_fathers });
      setPerm(permission());
      setLoading(false);
    })();
    return () => {
      live = false;
    };
  }, [userId, authLoading, support]);

  // the note follows the app's language
  useEffect(() => {
    if (row && row.lang !== lang) {
      supabase.from(TABLE).update({ lang }).eq("id", row.id).then(({ error: e }) => !e && setRow((r) => r && { ...r, lang }));
    }
  }, [row, lang]);

  const turnOn = useCallback(async () => {
    if (!userId || busy) return;
    setBusy(true);
    setError(null);
    const res = await subscribe();
    setPerm(permission());
    if (res.error) {
      setError(res.error);
      setBusy(false);
      return;
    }
    const keys = subscriptionKeys(res.sub);
    const tz = timeZone();
    const local = localParts(new Date(), tz);
    // Turned on after today's time has already passed: the first note is tomorrow's.
    const passed = local.minutes >= toMinutes(settings.send_at);
    // endpoint, user_id and last_sent_on are not updatable by the app (supabase/day_note.sql grants), so an update sends only the rest.
    const base = { p256dh: keys.p256dh, auth: keys.auth, ...settings, tz, lang };
    const { data: mine } = await supabase.from(TABLE).select("id").eq("user_id", userId).eq("endpoint", keys.endpoint).maybeSingle();
    const { data, error: e } = mine
      ? await supabase.from(TABLE).update(base).eq("id", mine.id).select("*").maybeSingle()
      : await supabase.from(TABLE).insert({ ...base, endpoint: keys.endpoint, user_id: userId, last_sent_on: passed ? local.day : null }).select("*").maybeSingle();
    if (e || !data) {
      await res.sub.unsubscribe().catch(() => {});
      setError("save");
    } else {
      endpoint.current = keys.endpoint;
      setRow(data);
    }
    setBusy(false);
  }, [userId, busy, settings, lang]);

  const turnOff = useCallback(async () => {
    if (!row || busy) return;
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.from(TABLE).delete().eq("id", row.id);
    if (e) setError("save");
    else {
      const sub = await currentSubscription();
      await sub?.unsubscribe().catch(() => {});
      setRow(null);
    }
    setBusy(false);
  }, [row, busy]);

  const change = useCallback(
    async (patch) => {
      setSettings((s) => ({ ...s, ...patch }));
      if (!row) return;
      setError(null);
      const { error: e } = await supabase.from(TABLE).update(patch).eq("id", row.id);
      if (e) setError("save");
      else setRow((r) => r && { ...r, ...patch });
    },
    [row]
  );

  return { support, perm, user, loading: loading || authLoading, on: Boolean(row), settings, busy, error, turnOn, turnOff, change };
}
