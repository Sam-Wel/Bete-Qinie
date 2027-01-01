// The book's part names (as src/data/bet.json spells them) → their key in src/i18n/parts.js.
// A name not listed here is shown as the data spells it.
export const PART_KEYS = {
  "መነሻ መደብ": "lead",
  "የመነሻ መደብ ተቀባይ": "leadReply",
  "የቤት መምቻ መደብ": "rhyme",
  "ቤት መምቻ": "rhyme",
  "የቤት መምቻ መደብ ተቀባይ": "rhymeReply",
  "ሐረግ": "harag",
  "ተቀባዩ": "reply",
  "መነሻ መደብ ከነ ተቀባዩ": "leadWith",
  "የቤት መምቻ መደብ ከነ ተቀባዩ": "rhymeWith",
};
// the parts a learner is introduced to, and the readings whose names differ between languages
export const BASIC_PARTS = ["lead", "leadReply", "rhyme", "rhymeReply"];
// bet.json says "seyaf", the meter tables say "siyaf"
export const nibabKey = (reading) => `nibab.${reading === "siyaf" ? "seyaf" : reading}`;
