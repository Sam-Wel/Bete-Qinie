import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { fromGeez, toGeez } from "../src/lib/geezNumerals.js";
import { readingParagraphs, splitVerses, tidy } from "../src/lib/zikirText.js";

test("fromGeez reads back what toGeez writes", () => {
  for (let n = 1; n <= 3000; n++) assert.equal(fromGeez(toGeez(n)), n);
  assert.ok(Number.isNaN(fromGeez("G")));
});

test("tidy turns the OCR's :: and ፡፡ into ።", () => {
  assert.equal(tidy("ያስሕትዎሙ:: ወኮነ  ሄሮድስ፡፡"), "ያስሕትዎሙ። ወኮነ ሄሮድስ።");
});

test("a verse number left inside a paragraph starts a verse; a number in the story does not", () => {
  const verses = splitVerses([
    [null, "በዛቲ ዕለት አዕረፈ። ወሶበ ኮነ ሎቱ ፴ወ፭ቱ ዓመት ኮነ ቀሲሰ። ፪ ወሖረ ገዳመ።"],
    [3, "ወነበረ በህየ ፶ ዓመት። ፬. ወአዕረፈ በሰላም። ፭ ዓመት ነበረ። ፳ ወኢይትረከብ።"],
  ]);
  assert.deepEqual(verses, [
    [null, "በዛቲ ዕለት አዕረፈ። ወሶበ ኮነ ሎቱ ፴ወ፭ቱ ዓመት ኮነ ቀሲሰ።"],
    [2, "ወሖረ ገዳመ።"],
    [3, "ወነበረ በህየ ፶ ዓመት።"],
    // ፭ is the next verse; ፳ is too far on to be one
    [4, "ወአዕረፈ በሰላም።"],
    [5, "ዓመት ነበረ። ፳ ወኢይትረከብ።"],
  ]);
});

test("splitting keeps every word of every day's ስንክሳር, in order", () => {
  const dir = new URL("../public/zikir-days/", import.meta.url);
  let split = 0;
  for (const file of readdirSync(dir).filter((f) => /^\d+-\d+\.json$/.test(f))) {
    const day = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
    for (const item of day.sinksar?.items || []) {
      const verses = splitVerses(item.paras);
      split += verses.length - item.paras.length;
      // the same words in the same order, leaving out the verse numbers (some became the verses' own)
      const words = (text) => text.split(/[።፡:.\s]+/).filter((w) => w && !/^[፩-፼]+$/.test(w)).join(" ");
      assert.equal(words(verses.map(([, t]) => t).join(" ")), words(item.paras.map(([, t]) => t).join(" ")), `${file}: ${item.title}`);
    }
  }
  assert.ok(split > 300, `only ${split} verses split out`);
});

test("a long story is cut into paragraphs at sentence ends, without losing a word", () => {
  const story = "ሀ ለ ሐ። ".repeat(60).trim();
  const paras = readingParagraphs(story, 100);
  assert.ok(paras.length >= 5);
  assert.ok(paras.every((p) => p.endsWith("።") && p.length <= 100));
  assert.equal(paras.join(" "), story);
});
