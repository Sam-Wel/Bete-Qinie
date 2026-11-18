// The design lab: motion pieces that can be tried on the live app before they are kept
// (there is no preview site). A device opts in by opening any page with ?lab=1 and out
// with ?lab=0; until then nothing of the lab shows. Choices stay on that device.
// A piece marked kept was approved (Nov 17 2026) and is on for everyone; the lab no
// longer lists it. Every piece still gives way to the device's Reduce Motion setting.
export const LAB_KEY = "bete-qinie:lab:v1";

export const LAB_PIECES = [
  { key: "opening", kept: true, label: "Opening the book", note: "On a first visit the cover opens onto ቤተ ቅኔ, then the app." },
  { key: "pageTurn", kept: true, label: "Page turn", note: "The next card in learning and ክለሳ turns in like a page." },
  { key: "inkTitles", kept: true, label: "Ink-written titles", note: "A page's title is written in, as if by a reed pen." },
  { key: "goldTab", kept: true, label: "Gold-leaf tab", note: "On phones, the tab highlight is gold leaf." },
  { key: "victoryLight", kept: true, label: "Victory light", note: "Light rays behind the Boss Battle cross." },
];

export const LAB_OFF = Object.freeze({ on: false, pieces: Object.freeze({}) });
// What a pre-built page renders with until it hydrates: everything off, kept pieces too,
// so the server's HTML and the first client render match.
export const LAB_SERVER = Object.freeze({ on: false, pieces: Object.freeze({}), server: true });
export const KEPT = new Set(LAB_PIECES.filter((p) => p.kept).map((p) => p.key));
export const TRIAL_PIECES = LAB_PIECES.filter((p) => !p.kept);

// What a device saved; anything unreadable or unknown counts as off.
export function parseLab(raw) {
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object") return LAB_OFF;
    const pieces = {};
    for (const p of LAB_PIECES) if (value.pieces?.[p.key] === true) pieces[p.key] = true;
    return { on: value.on === true, pieces };
  } catch {
    return LAB_OFF;
  }
}

// ?lab=1 turns the lab on, ?lab=0 off; any other address leaves it as it was.
export function labFromUrl(search, current) {
  const match = /[?&]lab=([01])(?:&|$)/.exec(search || "");
  if (!match) return current;
  return { ...current, on: match[1] === "1" };
}

export const pieceOn = (lab, key) => !lab.server && (KEPT.has(key) || (lab.on && lab.pieces[key] === true));
