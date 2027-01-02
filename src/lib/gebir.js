// A noun as the doer of a verb (ተገብሮ) and as its done-to (ገቢር), and questions made from it (course G3).
// Rules: ነገረ ቅኔ 20–22, ፈለገ ግስ 639–640; checked against the printed pairs in tests/gebir.test.mjs.
// Names of people (they add ሀ) and mixed place names (ሮም, ባቢሎን: two forms are in use) are not made here.
import { consonantBase, letters, splitFidel } from "./kal.js";

const T = (en, ti, am) => ({ en, ti, am });
const each = (fn) => ({ en: fn("en"), ti: fn("ti"), am: fn("am") });
export const ORDERS = ["ግእዝ", "ካዕብ", "ሣልስ", "ራብዕ", "ኃምስ", "ሳድስ", "ሳብዕ"];
const TO = { 1: 6, 2: 4, 5: 0 }; // ካዕብ → ሳብዕ, ሣልስ → ኃምስ, ሳድስ → ግእዝ; the others stay
const inOrder = (ch, order) => String.fromCodePoint(consonantBase(splitFidel(ch).consonant).codePointAt(0) + order);
const withLast = (word, order) => letters(word).slice(0, -1).join("") + inOrder(letters(word).at(-1), order);
export const lastOrder = (word) => splitFidel(letters(word).at(-1)).order;

// the nouns of the course in their plain form (ተገብሮ). fixed: a noun that keeps its ending all the same
export const NOUNS = {
  ቤት: T("house", "ቤት", "ቤት"),
  ማይ: T("water", "ማይ", "ውሃ"),
  ኅብስት: T("bread", "ሕብስቲ", "እንጀራ"),
  ሰብእ: T("man", "ሰብ", "ሰው"),
  ጥበብ: T("wisdom", "ጥበብ", "ጥበብ"),
  ነቢይ: T("prophet", "ነቢይ", "ነቢይ"),
  ሰማዕት: T("martyr", "ሰማዕት", "ሰማዕት"),
  ወንጌል: T("Gospel", "ወንጌል", "ወንጌል"),
  ብእሲ: T("man", "ሰብኣይ", "ሰው"),
  ከይሲ: T("serpent", "ተመን", "እባብ"),
  ኵሉ: T("all", "ኵሉ", "ሁሉ"),
  ቤቱ: T("his house", "ቤቱ", "ቤቱ"),
  አንበሳ: T("lion", "ኣንበሳ", "አንበሳ"),
  ደብተራ: T("tent", "ድንኳን", "ድንኳን"),
  መከራ: T("hardship", "መከራ", "መከራ"),
  ቅዳሴ: T("the liturgy", "ቅዳሴ", "ቅዳሴ"),
  ዝማሬ: T("song", "ዝማሬ", "ዝማሬ"),
  ከበሮ: T("drum", "ከበሮ", "ከበሮ"),
  መሰንቆ: T("masinqo, a one-string fiddle", "መሰንቆ", "መሰንቆ"),
};
export const gebir = (word) => (TO[lastOrder(word)] === undefined ? word : withLast(word, TO[lastOrder(word)]));
export const changes = (word) => gebir(word) !== word;
export const CHANGING = Object.keys(NOUNS).filter(changes);

const stop = (l) => (l === "en" ? "." : "።");
const named = (word) => each((l) => (NOUNS[word][l] === word ? `${word}${stop(l)}` : l === "en" ? `${word}, “${NOUNS[word].en}”.` : `${word}፣ «${NOUNS[word][l]}»።`));
export function ruleOf(word) {
  const from = ORDERS[lastOrder(word)];
  const to = ORDERS[lastOrder(gebir(word))];
  return changes(word)
    ? T(`${word} ends in ${from}, and ${from} turns to ${to}: ${gebir(word)}.`, `${word} ብ${from} ይውድእ፤ ${from} ናብ ${to} ይቕየር፦ ${gebir(word)}።`, `${word} በ${from} ይጨርሳል፤ ${from} ወደ ${to} ይለወጣል፦ ${gebir(word)}።`)
    : T(`${word} ends in ${from}, and ${from} does not change.`, `${word} ብ${from} ይውድእ፤ ${from} ኣይቕየርን።`, `${word} በ${from} ይጨርሳል፤ ${from} አይለወጥም።`);
}

function mix(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// "ብእሲ, “man”. Which is its ገቢር?" The unchanged word is always among the choices
export function askGebir(word, rng) {
  const right = gebir(word);
  const others = mix([0, 1, 2, 3, 4, 5, 6].map((o) => withLast(word, o)).filter((f) => f !== right && f !== word), rng);
  const wrong = changes(word) ? [word, ...others.slice(0, 2)] : others.slice(0, 3);
  return {
    id: `gebir:${word}`, kind: "choose",
    prompt: T(`${named(word).en} Which form is its ገቢር, the done-to?`, `${named(word).ti} ገቢር ናይዚ ቃል ኣየናይ እዩ?`, `${named(word).am} የዚህ ቃል ገቢር የትኛው ነው?`),
    choices: [{ text: right, right: true, why: ruleOf(word) }, ...wrong.map((f) => ({
      text: f,
      why: f === word ? each((l) => `${T(`${word} is the plain form, for the ባለቤት.`, `${word} እቲ ዘይተቐየረ መልክዕ እዩ፣ ናይ ባለቤት።`, `${word} ያልተለወጠው መልክ ነው፣ የባለቤት።`)[l]} ${ruleOf(word)[l]}`) : ruleOf(word),
    }))],
  };
}

const ROLES = {
  tegebro: T("only the ባለቤት", "ባለቤት ጥራይ", "ባለቤት ብቻ"),
  gebir: T("only the ተሳቢ", "ተሳቢ ጥራይ", "ተሳቢ ብቻ"),
  both: T("either one", "ክልቲኡ ክኸውን ይኽእል", "ሁለቱንም መሆን ይችላል"),
};
// "ብእሲ, “man”. ብእሴ stands beside a verb. What can it be?" The plain form is shown, for ኃምስ alone
// would also fit a word that never changes
export function askRole(word, form) {
  const role = !changes(word) ? "both" : form === word ? "tegebro" : "gebir";
  const so = {
    tegebro: T(`Here ${word} is still plain, so it is the ባለቤት.`, `ኣብዚ ${word} ኣይተቐየረን፤ ስለዚ ባለቤት እዩ።`, `እዚህ ${word} አልተለወጠም፤ ስለዚህ ባለቤት ነው።`),
    gebir: T(`So ${form} is the ገቢር, for the ተሳቢ.`, `ስለዚ ${form} ገቢር እዩ፣ ናይ ተሳቢ።`, `ስለዚህ ${form} ገቢር ነው፣ የተሳቢ።`),
    both: T("So it can be either; the verb tells which.", "ስለዚ ክልቲኡ ክኸውን ይኽእል፤ ኣየናይ ምዃኑ እቲ ግሲ ይነግር።", "ስለዚህ ሁለቱንም መሆን ይችላል፤ የትኛው እንደሆነ ግሱ ይናገራል።"),
  }[role];
  const why = each((l) => `${ruleOf(word)[l]} ${so[l]}`);
  return {
    id: `role:${form}`, kind: "choose",
    prompt: T(`${named(word).en} ${form} stands by itself beside a verb. What can it be?`, `${named(word).ti} ${form} በይኑ ኣብ ጐኒ ግሲ ቈይሙ ኣሎ። እንታይ ክኸውን ይኽእል?`, `${named(word).am} ${form} ብቻውን በግስ አጠገብ ቆሟል። ምን ሊሆን ይችላል?`),
    choices: Object.keys(ROLES).map((r) => ({ text: ROLES[r], ...(r === role && { right: true }), why })),
  };
}

// n questions, by turns: the ገቢር of a word, the work of a form. No word twice; fixed: at least
// so many words that do not change
export function buildEndings({ words, n, fixed = 0 }, rng = Math.random, skip = []) {
  const all = mix(words.filter((w) => !skip.includes(w)), rng);
  const sure = all.filter((w) => !changes(w)).slice(0, fixed);
  const some = mix([...sure, ...all.filter((w) => !sure.includes(w)).slice(0, n - sure.length)], rng);
  return some.map((w, i) => (i % 2 ? askRole(w, rng() < 0.5 ? w : gebir(w)) : askGebir(w, rng)));
}

// Mend the ending: the line stands there without its last letter. want: "gebir" or "tegebro"
export function buildMend({ id, before, word, want, prompt }, rng = Math.random) {
  const answer = letters(want === "gebir" ? gebir(word) : word).at(-1);
  const why = want === "gebir" ? ruleOf(word) : T(`Here ${word} is the ባለቤት, so it keeps its plain form.`, `ኣብዚ ${word} ባለቤት ስለ ዝኾነ ኣይቕየርን።`, `እዚህ ${word} ባለቤት ስለሆነ አይለወጥም።`);
  return {
    id, kind: "spell", given: `${before} ${letters(word).slice(0, -1).join("")}`, answer: [answer],
    tray: mix([0, 1, 2, 3, 4, 5, 6].map((o) => inOrder(answer, o)), rng), prompt, why,
  };
}
