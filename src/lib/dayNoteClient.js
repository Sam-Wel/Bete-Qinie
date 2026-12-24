import { Platform } from "react-native";

// The browser's side of the day's note (web only; on a phone app everything here says "not supported").
// Registers /sw.js (public/sw.js), asks for permission from a tap, and makes or removes the push subscription.

const VAPID = process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY || "";

const isWeb = () => Platform.OS === "web" && typeof window !== "undefined";

// iPhone and iPad (an iPad can call itself a Mac), not opened from the Home Screen: there, push does not exist.
export function iosNeedsInstall() {
  if (!isWeb()) return false;
  const ua = navigator.userAgent || "";
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  return ios && !standalone;
}

// "ready" | "ios" (add to Home Screen first) | "unsupported" | "no-key" (VAPID key not set on this build)
export function supportState() {
  if (!isWeb()) return "unsupported";
  if (iosNeedsInstall()) return "ios";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  if (!VAPID) return "no-key";
  return "ready";
}

export const permission = () => (isWeb() && "Notification" in window ? Notification.permission : "denied");
export const timeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};

export async function registerWorker() {
  return navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

const key = (b64) => {
  const raw = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

// The device's current push subscription, or null (never asks for anything).
export async function currentSubscription() {
  if (supportState() !== "ready") return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration("/");
    return reg ? await reg.pushManager.getSubscription() : null;
  } catch {
    return null;
  }
}

// Call from a tap. Resolves { sub } or { error: "denied" | "failed" }.
export async function subscribe() {
  try {
    const asked = permission() === "granted" ? "granted" : await Notification.requestPermission();
    if (asked !== "granted") return { error: "denied" };
    await registerWorker();
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(VAPID) }));
    return { sub };
  } catch {
    return { error: "failed" };
  }
}

// The row the database keeps for a subscription: endpoint and its two keys.
export function subscriptionKeys(sub) {
  const j = sub.toJSON();
  return { endpoint: j.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth };
}
