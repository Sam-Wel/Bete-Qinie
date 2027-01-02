// The past of a ግስ through the ten መራሕያን, and questions made from it (course G2).
// Rules: ፈለገ ግስ 637–638 (printed), checked against its 80 printed forms in tests/pastTense.test.mjs.
import { consonantBase, letters, splitFidel } from "./kal.js";

const T = (en, ti, am) => ({ en, ti, am });
const LANGS = ["en", "ti", "am"];
const each = (fn) => Object.fromEntries(LANGS.map((l) => [l, fn(l)]));
const ORDER = { geez: 0, kaeb: 1, salis: 2, rabe: 3, sadis: 5 };
const inOrder = (ch, order) => String.fromCodePoint(consonantBase(splitFidel(ch).consonant).codePointAt(0) + order);

const added = (e) => T(`the last letter turns to ሳድስ, then ${e} is added`, `እቲ ናይ መወዳእታ ፊደል ናብ ሳድስ ይቕየር፣ ደሓር ${e} ይውሰኽ`, `የመጨረሻው ፊደል ወደ ሳድስ ይለወጣል፣ ከዚያ ${e} ይጨመራል`);
export const PERSONS = [
  { id: "ውእቱ", name: T("he", "ንሱ", "እሱ"), order: ORDER.geez, rule: T("nothing is added; the last letter stays ግእዝ", "ዝውሰኽ የለን፤ እቲ ናይ መወዳእታ ፊደል ግእዝ ይተርፍ", "የሚጨመር የለም፤ የመጨረሻው ፊደል ግእዝ ሆኖ ይቀራል") },
  { id: "ውእቶሙ", name: T("they, men", "ንሳቶም", "እነሱ፣ ወንዶች"), order: ORDER.kaeb, rule: T("the last letter turns to ካዕብ", "እቲ ናይ መወዳእታ ፊደል ናብ ካዕብ ይቕየር", "የመጨረሻው ፊደል ወደ ካዕብ ይለወጣል") },
  { id: "ይእቲ", name: T("she", "ንሳ", "እሷ"), order: ORDER.geez, end: "ት", rule: T("ት is added at the end", "ኣብ መወዳእታ ት ይውሰኽ", "በመጨረሻ ት ይጨመራል") },
  { id: "ውእቶን", name: T("they, women", "ንሳተን", "እነሱ፣ ሴቶች"), order: ORDER.rabe, rule: T("the last letter turns to ራብዕ", "እቲ ናይ መወዳእታ ፊደል ናብ ራብዕ ይቕየር", "የመጨረሻው ፊደል ወደ ራብዕ ይለወጣል") },
  { id: "አንተ", name: T("you, a man", "ንስኻ", "አንተ"), order: ORDER.sadis, end: "ከ", rule: added("ከ") },
  { id: "አንትሙ", name: T("you, men", "ንስኻትኩም", "እናንተ፣ ወንዶች"), order: ORDER.sadis, end: "ክሙ", rule: added("ክሙ") },
  { id: "አንቲ", name: T("you, a woman", "ንስኺ", "አንቺ"), order: ORDER.sadis, end: "ኪ", rule: added("ኪ") },
  { id: "አንትን", name: T("you, women", "ንስኻትክን", "እናንተ፣ ሴቶች"), order: ORDER.sadis, end: "ክን", rule: added("ክን") },
  { id: "አነ", name: T("I", "ኣነ", "እኔ"), order: ORDER.sadis, end: "ኩ", rule: added("ኩ") },
  { id: "ንሕነ", name: T("we", "ንሕና", "እኛ"), order: ORDER.sadis, end: "ነ", rule: added("ነ") },
];
export const PERSON = Object.fromEntries(PERSONS.map((p) => [p.id, p]));

// what the verbs of the course mean, said of ውእቱ
export const VERBS = {
  ቀተለ: T("he killed", "ቀተለ", "ገደለ"),
  ቀደሰ: T("he praised", "ኣመስገነ", "አመሰገነ"),
  ተንበለ: T("he begged", "ለመነ", "ለመነ"),
  ማሕረከ: T("he took captive", "ማረኸ", "ማረከ"),
  ጦመረ: T("he wrote", "ጸሓፈ", "ጻፈ"),
  ባረከ: T("he blessed", "ባረኸ", "ባረከ"),
  ክህለ: T("he was able", "ከኣለ", "ቻለ"),
  ሴሰየ: T("he fed", "መገበ", "መገበ"),
  ሰበከ: T("he preached, taught", "ሰበኸ", "አስተማረ"),
  ሐነጸ: T("he built", "ሃነጸ", "ሠራ"),
};

// (ቀ and ገ swallow too, but only the forms for አንተ are printed: do not add ኀደገ or አጥመቀ to VERBS as it is)
// ባረከ for አንተ is ባረከ: a verb that ends in ከ and an ending that begins with it share one letter
export function swallows(verb, person) {
  const { end } = PERSON[person];
  return Boolean(end && end !== "ት" && splitFidel(letters(verb).at(-1)).consonant === splitFidel(end[0]).consonant);
}
export function past(verb, person) {
  const all = letters(verb);
  const head = all.slice(0, -1).join("");
  const { order, end = "" } = PERSON[person];
  return head + (swallows(verb, person) ? "" : inOrder(all.at(-1), order)) + end;
}
// where the part that changes begins
export const tailStart = (verb) => letters(verb).length - 1;
export const whoDid = (verb, form) => PERSONS.filter((p) => past(verb, p.id) === form).map((p) => p.id);

const colon = (l) => (l === "en" ? ": " : "፦ ");
const stop = (l) => (l === "en" ? "." : "።");
const label = (id) => each((l) => (PERSON[id].name[l] === id ? id : `${id} (${PERSON[id].name[l]})`));
const swallowed = T("; the verb already ends in that letter, so it is written once", "፤ እቲ ግሲ ድሮ በቲ ፊደል ስለ ዝውዳእ፣ ሓንሳብ ጥራይ ይጸሓፍ", "፤ ግሱ አስቀድሞ በዚያው ፊደል ስለሚጨርስ አንድ ጊዜ ብቻ ይጻፋል");
export const ruleOf = (verb, id) => each((l) => `${label(id)[l]}${colon(l)}${PERSON[id].rule[l]}${swallows(verb, id) ? swallowed[l] : ""}${stop(l)}`);
const isFor = (form, ids, l) => {
  const names = ids.map((id) => label(id)[l]);
  return l === "en" ? `${form} is for ${names.join(" and ")}.` : l === "ti" ? `${form} ${names.map((x) => `ናይ ${x}`).join(" ከምኡ'ውን ")} እዩ።` : `${form} ${names.map((x) => `ለ${x}`).join(" እና ")} ነው።`;
};
const named = (verb) => each((l) => (VERBS[verb][l] === verb ? `${verb}${stop(l)}` : l === "en" ? `${verb}, “${VERBS[verb].en}”.` : `${verb}፣ «${VERBS[verb][l]}»።`));

function pickSome(list, n, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

// "ቀደሰ for ንሕነ?" The wrong choices are the same verb for other people, and say for whom
export function askForm(verb, id, persons, rng) {
  const answer = past(verb, id);
  const others = [...new Set(persons.map((p) => past(verb, p)))].filter((f) => f !== answer);
  return {
    id: `form:${verb}:${id}`, kind: "choose",
    prompt: T(`${named(verb).en} Which form is for ${label(id).en}?`, `${named(verb).ti} ናይ ${label(id).ti} ኣየናይ እዩ?`, `${named(verb).am} ለ${label(id).am} የሚሆነው የትኛው ነው?`),
    choices: [{ text: answer, right: true, why: ruleOf(verb, id) }, ...pickSome(others, 3, rng).map((f) => ({
      text: f,
      why: each((l) => `${isFor(f, whoDid(verb, f), l)} ${ruleOf(verb, id)[l]}`),
    }))],
  };
}
// "ቀደስነ: who did it?" A form two people share has two right answers
export function askWho(verb, id, persons, rng) {
  const form = past(verb, id);
  const right = whoDid(verb, form);
  const wrong = pickSome(persons.filter((p) => !right.includes(p)), 3, rng);
  return {
    id: `who:${verb}:${form}`, kind: "choose",
    prompt: T(`${form}. Who did it?`, `${form}። መን እዩ ዝገበሮ?`, `${form}። ያደረገው ማን ነው?`),
    choices: [...right.map((p) => ({ text: label(p), right: true, why: ruleOf(verb, p) })), ...wrong.map((p) => ({
      text: label(p), why: each((l) => (l === "en" ? `That would be ${past(verb, p)}. ${ruleOf(verb, p).en}` : l === "ti" ? `እቲ መልክዕ ${past(verb, p)} ምዀነ። ${ruleOf(verb, p).ti}` : `መልኩ ${past(verb, p)} ይሆን ነበር። ${ruleOf(verb, p).am}`)),
    }))],
  };
}
// n questions, by turns each way, no form asked twice
// (skip: forms the lesson asks for elsewhere; ውእቱ is never "which form", the verb itself gives it away)
export function buildForms({ verbs, persons = PERSONS.map((p) => p.id), n }, rng = Math.random, skip = []) {
  const pairs = pickSome(verbs.flatMap((v) => persons.map((p) => [v, p])), Infinity, rng);
  const used = new Set(skip);
  const out = [];
  for (const [v, p] of pairs) {
    if (out.length === n) break;
    const form = past(v, p);
    if (used.has(form)) continue;
    used.add(form);
    out.push((out.length % 2 || p === "ውእቱ" ? askWho : askForm)(v, p, persons, rng));
  }
  return out;
}
// Make the form from letters: the part that never changes is given, the rest is tapped in order
export function buildSpell({ id, verb, person }, rng = Math.random) {
  const answer = letters(past(verb, person)).slice(tailStart(verb));
  const last = letters(verb).at(-1);
  const more = [...Object.values(ORDER).filter((o) => o !== ORDER.salis).map((o) => inOrder(last, o)), ...pickSome(["ት", "ከ", "ኩ", "ነ", "ኪ", "ሙ", "ን"], 3, rng)];
  const tray = [...new Set([...answer, ...more])];
  return {
    id, kind: "spell", given: letters(verb).slice(0, -1).join(""), answer, tray: pickSome(tray, tray.length, rng), why: ruleOf(verb, person),
    prompt: T(`${named(verb).en} Make it for ${label(person).en}.`, `${named(verb).ti} ናይ ${label(person).ti} ግበሮ።`, `${named(verb).am} ለ${label(person).am} ሥራው።`),
  };
}
