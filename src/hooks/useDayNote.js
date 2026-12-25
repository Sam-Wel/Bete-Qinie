import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { DEFAULT_TIME, localParts, toMinutes } from "../lib/dayNote";
import { currentSubscription, permission, registerWorker, subscribe, subscriptionKeys, supportState, timeZone } from "../lib/dayNoteClient";
import { useAppLanguage } from "./useAppLanguage";

const TABLE = "day_note_subscriptions";
// A signed-out device keeps { endpoint, auth } of its subscription here: the two secrets the
// database asks for to change or remove it (supabase/day_note_v2.sql).
const ANON_KEY = "bete-qinie:day-note:anon";
const readAnon = async () => {
  try {
    return JSON.parse((await AsyncStorage.getItem(ANON_KEY)) || "null");
  } catch {
    return null;
  }
};
const DEFAULTS = { send_at: DEFAULT_TIME, show_word: true, show_saints: true, show_fathers: false };

// The day's note settings of this device and this account (supabase/day_note.sql, day_note_v2.sql).
// Signed in: the account's rows. Signed out: the device's own subscription, through the anon
// functions (only the time can change there). { support, perm, user, loading, on, settings, busy,
// error, turnOn(), turnOff(), change(patch) }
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
      const anon = await readAnon();
      if (userId && support === "ready") {
        registerWorker().catch(() => {});
        const sub = await currentSubscription();
        endpoint.current = sub?.endpoint ?? null;
        if (sub) {
          const find = () => supabase.from(TABLE).select("*").eq("user_id", userId).eq("endpoint", sub.endpoint).maybeSingle();
          let { data } = await find();
          if (!data && anon?.endpoint === sub.endpoint) {
            // subscribed while signed out: the row becomes this account's
            const { data: ok } = await supabase.rpc("day_note_attach", { p_endpoint: anon.endpoint, p_auth: anon.auth });
            if (ok) {
              await AsyncStorage.removeItem(ANON_KEY).catch(() => {});
              ({ data } = await find());
            }
          }
          found = data || null;
        }
      } else if (!userId && support === "ready" && anon) {
        registerWorker().catch(() => {});
        const sub = await currentSubscription();
        endpoint.current = sub?.endpoint ?? null;
        if (sub && sub.endpoint === anon.endpoint) found = { id: "anon", ...anon, send_at: anon.send_at || DEFAULT_TIME, lang: anon.lang || lang, show_word: true, show_saints: true, show_fathers: false };
        else await AsyncStorage.removeItem(ANON_KEY).catch(() => {}); // the subscription is gone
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, authLoading, support]);

  // the note follows the app's language
  useEffect(() => {
    if (row && row.id !== "anon" && row.lang !== lang) {
      supabase.from(TABLE).update({ lang }).eq("id", row.id).then(({ error: e }) => !e && setRow((r) => r && { ...r, lang }));
    }
  }, [row, lang]);

  // Signed out: subscribe (or change the time of) this device through the anon function.
  const saveAnon = useCallback(
    async (sub, sendAt) => {
      const keys = subscriptionKeys(sub);
      const { data, error: e } = await supabase.rpc("day_note_subscribe_anon", {
        p_endpoint: keys.endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth, p_tz: timeZone(), p_send_at: sendAt, p_lang: lang,
      });
      if (e || data !== "ok") return false;
      const kept = { endpoint: keys.endpoint, auth: keys.auth, send_at: sendAt, lang };
      await AsyncStorage.setItem(ANON_KEY, JSON.stringify(kept)).catch(() => {});
      endpoint.current = keys.endpoint;
      setRow({ id: "anon", ...kept, show_word: true, show_saints: true, show_fathers: false });
      return true;
    },
    [lang]
  );

  const turnOn = useCallback(async () => {
    if (busy || support !== "ready") return;
    if (!userId) {
      setBusy(true);
      setError(null);
      // With permission already granted, the subscription may be a signed-in account's ('conflict'):
      // never remove that one. (Checked without awaiting, so the permission prompt keeps the tap.)
      const had = permission() === "granted";
      const res = await subscribe();
      setPerm(permission());
      if (res.error) setError(res.error);
      else if (!(await saveAnon(res.sub, settings.send_at))) {
        if (!had) await res.sub.unsubscribe().catch(() => {});
        setError("save");
      }
      setBusy(false);
      return;
    }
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
  }, [userId, busy, settings, lang, support, saveAnon]);

  const turnOff = useCallback(async () => {
    if (!row || busy) return;
    setBusy(true);
    setError(null);
    const { error: e } = row.id === "anon"
      ? await supabase.rpc("day_note_unsubscribe_anon", { p_endpoint: row.endpoint, p_auth: row.auth })
      : await supabase.from(TABLE).delete().eq("id", row.id);
    if (!e && row.id === "anon") await AsyncStorage.removeItem(ANON_KEY).catch(() => {});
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
      if (row.id === "anon") {
        // only the time can change without an account
        if (patch.send_at) {
          const sub = await currentSubscription();
          if (!sub || !(await saveAnon(sub, patch.send_at))) setError("save");
        }
        return;
      }
      const { error: e } = await supabase.from(TABLE).update(patch).eq("id", row.id);
      if (e) setError("save");
      else setRow((r) => r && { ...r, ...patch });
    },
    [row, saveAnon]
  );

  return { support, perm, user, loading: loading || authLoading, on: Boolean(row), settings, busy, error, turnOn, turnOff, change };
}
