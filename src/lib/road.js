// "Start here": the first road for someone new, ten things the app already has, in order. Pure
// functions; src/hooks/useRoad.js stores the state on the device.
export const ROAD_KEY = "bete-qinie:road:v1";
export const POEM_STEP_ID = 74; // ረቢ ሰገደ (QINE's blogId in src/data/qine.js; a test holds them equal)

const lesson = (id) => ({ id, lesson: id, href: { pathname: "/agebab", params: { l: id } } });

export const ROAD = [
  ...["qine", "sem-werq", "gebir-tegebro", "maesarya", "sabiwoch", "nibabat"].map(lesson),
  { id: "blocks", href: { pathname: "/bet" }, title: "የቅኔ ቤቶች" },
  { id: "gubae", href: { pathname: "/bet", params: { t: "geez-gubae-qana" } }, title: "ግእዝ ጉባኤ ቃና" },
  { id: "poem", href: { pathname: "/blog/[id]", params: { id: String(POEM_STEP_ID) } }, title: "ረቢ ሰገደ" },
  { id: "meaqeni", href: { pathname: "/meaqeni" }, title: "መዐቀኒ" },
];

// started, per account ("anon" signed out): true (on the road) or false (already had progress:
// keeps the usual "Continue"); missing until decided. done: the steps opened on this device.
export const emptyRoad = () => ({ started: {}, done: {} });

export function parseRoad(text) {
  try {
    const raw = JSON.parse(text);
    return { started: { ...(raw?.started || {}) }, done: { ...(raw?.done || {}) } };
  } catch {
    return emptyRoad();
  }
}

// Decided once for each account, from everything it had already kept; never changed after.
export function decide(road, account, hasProgress) {
  return account in road.started ? road : { ...road, started: { ...road.started, [account]: !hasProgress } };
}

// Which step a page is, or null. params: the query of the address.
export function stepFor(pathname, params = {}) {
  if (pathname === "/agebab") return ROAD.find((s) => s.lesson && s.lesson === params.l)?.id ?? null;
  if (pathname === "/bet") return !params.t ? "blocks" : params.t === "geez-gubae-qana" ? "gubae" : null;
  if (pathname === `/blog/${POEM_STEP_ID}`) return "poem";
  if (pathname === "/meaqeni") return "meaqeni";
  return null;
}

export const stepDone = (step, road, best) => Boolean(road.done[step.id] || (step.lesson && best?.[step.lesson]));

// The road to show on the home page: { step, n, done: [bool×10] }, or null when this account
// is not on it or has finished it. Other lessons taken on the way don't take it away.
export function roadNow(road, account, best) {
  if (road.started[account] !== true) return null;
  const done = ROAD.map((s) => stepDone(s, road, best));
  const i = done.indexOf(false);
  return i < 0 ? null : { step: ROAD[i], n: i + 1, done };
}
