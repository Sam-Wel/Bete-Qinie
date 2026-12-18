import test from "node:test";
import assert from "node:assert/strict";
import { LAB_OFF, LAB_PIECES, LAB_SERVER, labFromUrl, parseLab, pieceOn } from "../src/lib/lab.js";

test("a saved lab is read back; unknown pieces and junk are dropped", () => {
  const saved = JSON.stringify({ on: true, pieces: { pageTurn: true, opening: false, nonsense: true } });
  assert.deepEqual(parseLab(saved), { on: true, pieces: { pageTurn: true } });
  assert.equal(parseLab("not json"), LAB_OFF);
  assert.equal(parseLab(null), LAB_OFF);
  assert.deepEqual(parseLab(JSON.stringify({ on: "yes" })), { on: false, pieces: {} });
});

test("?lab=1 turns it on, ?lab=0 off, anything else leaves it", () => {
  const off = { on: false, pieces: { goldTab: true } };
  assert.deepEqual(labFromUrl("?lab=1", off), { on: true, pieces: { goldTab: true } });
  assert.deepEqual(labFromUrl("?x=2&lab=0", { on: true, pieces: {} }), { on: false, pieces: {} });
  assert.equal(labFromUrl("?label=1", off), off);
  assert.equal(labFromUrl("", off), off);
  assert.equal(labFromUrl("?lab=10", off), off);
});

test("kept pieces are on for everyone; a trial piece needs the lab and its switch", () => {
  // Kept pieces are on for everyone, lab or not, but never in the pre-built HTML.
  for (const p of LAB_PIECES.filter((x) => x.kept)) {
    assert.equal(pieceOn(LAB_OFF, p.key), true);
    assert.equal(pieceOn(LAB_SERVER, p.key), false);
  }
  // A piece still on trial needs the lab on and its switch on.
  assert.equal(pieceOn({ on: true, pieces: { trial: true } }, "trial"), true);
  assert.equal(pieceOn({ on: false, pieces: { trial: true } }, "trial"), false);
  assert.equal(pieceOn({ on: true, pieces: {} }, "trial"), false);
  assert.equal(pieceOn(LAB_OFF, "unknown"), false);
  assert.equal(LAB_PIECES.length, 6);
  // The new word card is on trial: everyone else keeps the old card.
  assert.equal(pieceOn(LAB_OFF, "wordCard"), false);
  assert.equal(pieceOn(LAB_SERVER, "wordCard"), false);
  assert.equal(pieceOn({ on: true, pieces: { wordCard: true } }, "wordCard"), true);
});
