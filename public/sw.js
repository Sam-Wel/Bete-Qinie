// ቤተ ቅኔ service worker: only for the day's note (web push). It caches nothing.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// A push from api/day-note: { title, body, url, tag }. One note a day, the tag lets a repeat replace it.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "ቤተ ቅኔ", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: data.tag || "day-note",
      data: { url: data.url || "/" },
    })
  );
});

// Tapping the note opens the place in its url (home by default): an open window is focused, else one is opened.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Same-origin paths only (the sender sends "/", "/today" or "/agebab?l=<lesson>"); anything else opens "/".
  const want = String((event.notification.data && event.notification.data.url) || "/");
  const url = new URL(want.startsWith("/") && !want.startsWith("//") ? want : "/", self.location.origin);
  const target = (url.origin === self.location.origin ? url : new URL("/", self.location.origin)).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const w of windows) {
        if (new URL(w.url).origin === self.location.origin && "focus" in w) {
          return w.focus().then((c) => (c && "navigate" in c ? c.navigate(target) : c));
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
