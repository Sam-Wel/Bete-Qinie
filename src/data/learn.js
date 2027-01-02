// The courses of ትምህርት, lesson by lesson (the plan: data/qine-plan/CURRICULUM.md).
// Z1, the measure of ግእዝ ጉባኤ ቃና: CURRICULUM §11.3. Its numbers are not written in the tables
// here; they come from src/data/bet.json, and tests/learn.test.mjs works out every right and
// wrong choice that carries a `rule` from there.
// {lead} {tetay} {2-4}… are filled in by fillText (src/lib/learn.js). A word is [word, reading, count].
// ref: where it comes from, for admins and editors only. ours: made for the app.
import { GEBIR } from "./learnGebir.js";
import { QETELE } from "./learnQetele.js";
import { SEM_WERQ } from "./learnSemWerq.js";

const W = {
  rebbi: ["ረቢ", "wedaqi", 2],
  segede: ["ሰገደ", "tenesh", 3],
  bemenfeqe: ["በመንፈቀ ሌሊት", "tetay", 7],
  lerebbi: ["ለረቢ", "wedaqi", 3],
  akonu: ["አኮኑ", "wedaqi", 3],
  atsbaet: ["አፅባዕት", "tetay", 3],
  emne: ["እምነ አፅባዕት", "tetay", 6],
  yeabi: ["የዐቢ", "tenesh", 3],
  letsebh: ["ለፀብሕ", "tetay", 3],
  mot: ["ሞት", "tetay", 2],
  melake: ["መልአከ ሰማይ", "tetay", 6],
  hadega: ["ኀደጋ", "wedaqi", 3],
  esme: ["እስመ ተሠርዐት", "seyaf", 6],
  besiga: ["በሥጋ", "wedaqi", 3],
};
const yes = (w) => ({ w, right: true });
const no = (w, en, ti, am) => ({ w, why: { en, ti, am } });

export const COURSES = [
  SEM_WERQ,
  QETELE,
  GEBIR,
  {
    id: "Z1",
    level: 2,
    form: "geez-gubae-qana",
    name: "ዜማ ልክ ፩ · ግእዝ ጉባኤ ቃና",
    title: { en: "The measure of the first ቅኔ", ti: "ልክ ናይቲ ቀዳማይ ቅኔ", am: "የመጀመሪያው ቅኔ ልክ" },
    needs: [{ lesson: "nibabat", title: { en: "The four readings and counting ቀለም", ti: "ኣርባዕተ ንባባትን ቀለም ምቝጻርን", am: "አራቱ ንባባትና የቀለም አቆጣጠር" } }],
    lessons: [
      {
        id: "Z1.1",
        goal: { en: "Four parts make a ቤት", ti: "ኣርባዕተ ክፋላት ሓደ ቤት ይሰርሑ", am: "አራት ክፍሎች አንድ ቤት ይሠራሉ" },
        ref: "የቅኔ ሞያ 57L · ቅኔ ቍንቍኔ 206–209 · ጎሐ 24 · ነገረ ቅኔ 34",
        blocks: [
          { type: "text", en: "Every line of a ግእዝ ጉባኤ ቃና is one ቤት, and every ቤት has the same four parts. Learn them on one verse; you will use this verse all through the course.", ti: "ነፍሲ ወከፍ መስመር ግእዝ ጉባኤ ቃና ሓደ ቤት እዩ፤ ነፍሲ ወከፍ ቤት ድማ እዞም ኣርባዕተ ክፋላት ኣለውዎ። ኣብ ሓደ ቅኔ ተማሃሮም፤ ነዚ ቅኔ'ዚ ኣብ ምሉእ እዚ ኮርስ ክትጥቀመሉ ኢኻ።", am: "እያንዳንዱ የግእዝ ጉባኤ ቃና መስመር አንድ ቤት ነው፤ እያንዳንዱ ቤትም እነዚህ አራት ክፍሎች አሉት። በአንድ ቅኔ ላይ ተማራቸው፤ ይህን ቅኔ በዚህ ኮርስ ሁሉ ትጠቀምበታለህ።" },
          { type: "verse", example: 0, lines: [0], show: ["part"], tr: true },
          { type: "parts" },
          { type: "text", en: "The second line has the same four parts. Say each part's name yourself, then check.", ti: "እቲ ካልኣይ መስመር'ውን እዞም ኣርባዕተ ክፋላት ኣለውዎ። ስም ነፍሲ ወከፍ ክፋል ባዕልኻ በሎ፣ ደሓር ኣረጋግጽ።", am: "ሁለተኛው መስመርም እነዚህ አራት ክፍሎች አሉት። የእያንዳንዱን ክፍል ስም ራስህ በል፤ ከዚያ አረጋግጥ።" },
          { type: "verse", example: 0, lines: [1], show: ["part"], hide: true },
        ],
        questions: [
          { id: "Z1.1a", kind: "order", items: "parts", prompt: { en: "Tap the four parts in order.", ti: "ነቶም ኣርባዕተ ክፋላት ብተርታ ጠውቖም።", am: "አራቱን ክፍሎች በተርታ ተጫን።" }, why: { en: "The {lead} opens, the {leadReply} answers it, the {rhyme} leads to the rhyme and the {rhymeReply} closes the line.", ti: "{lead} ይኸፍት፣ {leadReply} ይቕበሎ፣ {rhyme} ናብ ቤት የብጽሕ፣ {rhymeReply} ድማ ነቲ መስመር ይዓጽዎ።", am: "{lead} ይከፍታል፣ {leadReply} ይቀበለዋል፣ {rhyme} ወደ ቤት ያደርሳል፣ {rhymeReply} መስመሩን ይዘጋል።" } },
          { id: "Z1.1b", kind: "choose", line: [0, 0, 3], prompt: { en: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ. What is ለረቢ?", ti: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ። ለረቢ እንታይ እዩ?", am: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ። ለረቢ ምንድን ነው?" }, choices: [
            { part: "rhymeReply", right: true },
            { part: "leadReply", why: { en: "The {leadReply} comes second and answers the opening. ለረቢ is last: it carries the rhyme.", ti: "{leadReply} ካልኣይ እዩ ዝመጽእ፣ ነቲ መኽፈቲ ድማ ይቕበሎ። ለረቢ ናይ መወዳእታ እዩ፤ ነቲ ቤት ዝሕዝ ንሱ እዩ።", am: "{leadReply} ሁለተኛ ይመጣል፤ መነሻውንም ይቀበላል። ለረቢ የመጨረሻው ነው፤ ቤቱን የሚይዘው እርሱ ነው።" } },
            { part: "rhyme", why: { en: "That is በመንፈቀ ሌሊት, the long one just before it.", ti: "እዚ እቲ ቅድሚኡ ዘሎ ነዊሕ እዩ፦ በመንፈቀ ሌሊት።", am: "እሱ ከፊቱ ያለው ረጅሙ ነው፦ በመንፈቀ ሌሊት።" } },
          ] },
          { id: "Z1.1c", kind: "choose", line: [0, 1, 2], prompt: { en: "አኮኑ አፅባዕት እምነ አፅባዕት የዐቢ. What is እምነ አፅባዕት?", ti: "አኮኑ አፅባዕት እምነ አፅባዕት የዐቢ። እምነ አፅባዕት እንታይ እዩ?", am: "አኮኑ አፅባዕት እምነ አፅባዕት የዐቢ። እምነ አፅባዕት ምንድን ነው?" }, choices: [
            { part: "rhyme", right: true },
            { part: "lead", why: { en: "The opening is the first word, አኮኑ.", ti: "እቲ ዝኸፍት ቀዳማይ ቃል እዩ፦ አኮኑ።", am: "የሚከፍተው የመጀመሪያው ቃል ነው፦ አኮኑ።" } },
            { part: "rhymeReply", why: { en: "That is the last word, የዐቢ.", ti: "እዚ ናይ መወዳእታ ቃል እዩ፦ የዐቢ።", am: "እሱ የመጨረሻው ቃል ነው፦ የዐቢ።" } },
          ] },
          { id: "Z1.1d", kind: "choose", line: [0, 0, 1], prompt: { en: "In the same verse, which word answers ረቢ?", ti: "ኣብዚ ቅኔ፣ ንረቢ ዝቕበሎ ቃል ኣየናይ እዩ?", am: "በዚህ ቅኔ፣ ረቢን የሚቀበለው ቃል የቱ ነው?" }, choices: [
            yes(W.segede),
            no(W.lerebbi, "It answers the {rhyme}, not the opening. The opening is answered by the word right after it.", "ንሱ ን{rhyme} እዩ ዝቕበሎ፣ ነቲ መኽፈቲ ኣይኮነን። ነቲ መኽፈቲ ዝቕበሎ ድሕሪኡ ዝመጽእ ቃል እዩ።", "እርሱ የሚቀበለው {rhyme}ን እንጂ መነሻውን አይደለም። መነሻውን የሚቀበለው ቀጥሎ የሚመጣው ቃል ነው።"),
            no(W.bemenfeqe, "It is the third part: it leads to the rhyme.", "ንሱ ሳልሳይ ክፋል እዩ፤ ናብ ቤት የብጽሕ።", "እሱ ሦስተኛው ክፍል ነው፤ ወደ ቤት ያደርሳል።"),
          ] },
        ],
      },
      {
        id: "Z1.2",
        goal: { en: "The opening is small", ti: "እቲ መኽፈቲ ንእሽቶ እዩ", am: "መነሻው ትንሽ ነው" },
        ref: "የቅኔ ሞያ 56R–57L · ቅኔ ቍንቍኔ 211–212 · ጎሐ 25",
        blocks: [
          { type: "text", en: "How many ቀለም the {lead} may have depends on its reading.", ti: "{lead} ክንደይ ቀለም ከም ዝህልዎ ብንባቡ ይውሰን።", am: "{lead} ስንት ቀለም እንደሚኖረው በንባቡ ይወሰናል።" },
          { type: "table", part: "lead" },
          { type: "text", ours: true, en: "Each step goes one up: {wedaqi} {1-3}, then {tenesh} and {tetay} {2-4}, then {seyaf} {3-5}.", ti: "ነፍሲ ወከፍ ስጕምቲ ብሓደ ይውስኽ፦ {wedaqi} {1-3}፣ ደሓር {tenesh}ን {tetay}ን {2-4}፣ ደሓር {seyaf} {3-5}።", am: "እያንዳንዱ እርምጃ በአንድ ይጨምራል፦ {wedaqi} {1-3}፣ ከዚያ {tenesh}ና {tetay} {2-4}፣ ከዚያ {seyaf} {3-5}።" },
          { type: "verse", example: 0, lines: [0, 1], show: ["reading", "count"], only: [0] },
        ],
        questions: [
          { id: "Z1.2a", kind: "choose", rule: { part: "lead" }, prompt: { en: "Which of these can open a ግእዝ ጉባኤ ቃና?", ti: "ካብዚኦም ንግእዝ ጉባኤ ቃና ክኸፍት ዝኽእል ኣየናይ እዩ?", am: "ከእነዚህ ግእዝ ጉባኤ ቃናን ሊከፍት የሚችለው የቱ ነው?" }, choices: [
            yes(W.rebbi), yes(W.letsebh),
            no(W.bemenfeqe, "A {tetay} opens with {2-4}. Seven belongs later, to the {rhyme}.", "{tetay} ብ{2-4} እዩ ዝኸፍት። ሸውዓተ ደሓር እዩ ዝመጽእ፣ ን{rhyme}።", "{tetay} በ{2-4} ይከፍታል። ሰባት በኋላ ይመጣል፣ ለቤት መምቻ መደብ።"),
            no(W.esme, "A {seyaf} opens with {3-5}. This one has {6}.", "{seyaf} ብ{3-5} እዩ ዝኸፍት። እዚ ግን {6} ኣለዎ።", "{seyaf} በ{3-5} ይከፍታል። ይህ ግን {6} አለው።"),
          ] },
          { id: "Z1.2b", kind: "choose", rule: { part: "lead", reading: "wedaqi" }, prompt: { en: "A {wedaqi} opens the line. How many ቀለም may it have?", ti: "{wedaqi} ነቲ መስመር ይኸፍት። ክንደይ ቀለም ክህልዎ ይኽእል?", am: "{wedaqi} መስመሩን ይከፍታል። ስንት ቀለም ሊኖረው ይችላል?" }, choices: [
            { n: [1, 3], right: true },
            { n: [2, 4], why: { en: "That is for a {tenesh} or a {tetay}. A {wedaqi} is the smallest opening.", ti: "እዚ ን{tenesh}ን {tetay}ን እዩ። {wedaqi} እቲ ዝነኣሰ መኽፈቲ እዩ።", am: "ይህ ለ{tenesh}ና ለ{tetay} ነው። {wedaqi} ትንሹ መነሻ ነው።" } },
            { n: [3, 5], why: { en: "That is for a {seyaf}, the largest opening.", ti: "እዚ ን{seyaf} እዩ፣ እቲ ዝዓበየ መኽፈቲ።", am: "ይህ ለ{seyaf} ነው፣ ትልቁ መነሻ።" } },
          ] },
          { id: "Z1.2c", kind: "choose", rule: { part: "lead", reading: "seyaf" }, prompt: { en: "And a {seyaf}?", ti: "{seyaf}ከ?", am: "{seyaf}ስ?" }, choices: [
            { n: [3, 5], right: true },
            { n: [2, 4], why: { en: "That is for a {tenesh} or a {tetay}. A {seyaf} has one more.", ti: "እዚ ን{tenesh}ን {tetay}ን እዩ። {seyaf} ሓደ ይውስኽ።", am: "ይህ ለ{tenesh}ና ለ{tetay} ነው። {seyaf} አንድ ይጨምራል።" } },
            { n: [6, 8], why: { en: "That is a {seyaf} as the {rhyme}, later in the line. The opening is small.", ti: "እዚ {seyaf} {rhyme} ክኸውን ከሎ እዩ፣ ደሓር ኣብቲ መስመር። እቲ መኽፈቲ ንእሽቶ እዩ።", am: "ይህ {seyaf} {rhyme} ሲሆን ነው፣ በመስመሩ በኋላ። መነሻው ትንሽ ነው።" } },
          ] },
          { id: "Z1.2d", kind: "choose", rule: { part: "lead" }, prompt: { en: "One of these can open a line. Which?", ti: "ሓደ ካብዚኦም ንመስመር ክኸፍት ይኽእል። ኣየናይ?", am: "ከእነዚህ አንዱ መስመር ሊከፍት ይችላል። የቱ?" }, choices: [
            yes(W.segede),
            no(W.melake, "A {tetay} of {6} is too big to open: {2-4}.", "{tetay} ናይ {6} ንመኽፈቲ ብዙሕ ዓቢ እዩ፤ {2-4} እዩ ክኸውን ዘለዎ።", "የ{6} {tetay} ለመነሻ በጣም ትልቅ ነው፤ {2-4} መሆን አለበት።"),
            no(W.emne, "A {tetay} of {6} is the size of a {rhyme}. To open it has {2-4}.", "{tetay} ናይ {6} ዓቐን {rhyme} እዩ። ክኸፍት ግን {2-4} እዩ።", "የ{6} {tetay} የቤት መምቻ መደብ መጠን ነው። ለመክፈት ግን {2-4} ነው።"),
          ] },
        ],
      },
      {
        id: "Z1.3",
        goal: { en: "The answer looks back", ti: "እቲ ተቀባሊ ንድሕሪት ይርኢ", am: "ተቀባዩ ወደ ኋላ ያያል" },
        ref: "ጎሐ 25, 42 · የቅኔ ሞያ 57L · ቅኔ ቍንቍኔ 211 ማስታወሻ ፩",
        blocks: [
          { type: "text", en: "The {leadReply} depends on the word before it. First ask how the {lead} was read, then count.", ti: "{leadReply} ኣብቲ ቅድሚኡ ዘሎ ቃል ይምርኮስ። ቅድም {lead} ብኸመይ ከም ዝተነበበ ሕተት፣ ደሓር ቍጸር።", am: "{leadReply} ከእርሱ በፊት ባለው ቃል ላይ ይመሠረታል። መጀመሪያ {lead} እንዴት እንደ ተነበበ ጠይቅ፣ ከዚያ ቍጠር።" },
          { type: "table", part: "leadReply" },
          { type: "text", ours: true, en: "After a {tenesh} or a {seyaf}: {2}. After a {wedaqi}: {3}. After a {tetay}: {2} or {3}. A {seyaf} that answers always has one more.", ti: "ድሕሪ {tenesh} ወይ {seyaf}፦ {2}። ድሕሪ {wedaqi}፦ {3}። ድሕሪ {tetay}፦ {2} ወይ {3}። ዝቕበል {seyaf} ኩሉ ግዜ ሓደ ይውስኽ።", am: "ከ{tenesh} ወይም ከ{seyaf} በኋላ፦ {2}። ከ{wedaqi} በኋላ፦ {3}። ከ{tetay} በኋላ፦ {2} ወይም {3}። የሚቀበል {seyaf} ሁልጊዜ አንድ ይጨምራል።" },
          { type: "verse", example: 0, lines: [0, 1], show: ["reading", "count"], only: [0, 1] },
        ],
        questions: [
          { id: "Z1.3a", kind: "choose", rule: { part: "leadReply", after: W.rebbi }, prompt: { en: "The opening is ረቢ, a {wedaqi}. Which word can answer it?", ti: "እቲ መኽፈቲ ረቢ እዩ፣ {wedaqi}። ክቕበሎ ዝኽእል ቃል ኣየናይ እዩ?", am: "መነሻው ረቢ ነው፣ {wedaqi}። ሊቀበለው የሚችለው ቃል የቱ ነው?" }, choices: [
            yes(W.segede), yes(W.atsbaet),
            no(W.mot, "After a {wedaqi} a {tetay} that answers has {3}. Two follows a {tenesh}, a {seyaf} or a {tetay}.", "ድሕሪ {wedaqi} ዝቕበል {tetay} {3} እዩ። ክልተ ድሕሪ {tenesh}፣ {seyaf} ወይ {tetay} እዩ ዝመጽእ።", "ከ{wedaqi} በኋላ የሚቀበል {tetay} {3} ነው። ሁለት የሚመጣው ከ{tenesh}፣ ከ{seyaf} ወይም ከ{tetay} በኋላ ነው።"),
            no(W.lerebbi, "The count is right, but a {wedaqi} never answers the opening. It may open; it may not answer.", "ቍጽሩ ልክዕ እዩ፣ {wedaqi} ግን ነቲ መኽፈቲ ፈጺሙ ኣይቕበሎን። ክኸፍት ይኽእል፣ ክቕበል ግን ኣይክእልን።", "ቍጥሩ ትክክል ነው፤ {wedaqi} ግን መነሻውን ፈጽሞ አይቀበልም። መክፈት ይችላል፣ መቀበል ግን አይችልም።"),
          ] },
          { id: "Z1.3b", kind: "choose", rule: { part: "leadReply", after: W.letsebh }, prompt: { en: "The opening is ለፀብሕ, a {tetay}. Which word can answer it?", ti: "እቲ መኽፈቲ ለፀብሕ እዩ፣ {tetay}። ክቕበሎ ዝኽእል ቃል ኣየናይ እዩ?", am: "መነሻው ለፀብሕ ነው፣ {tetay}። ሊቀበለው የሚችለው ቃል የቱ ነው?" }, choices: [
            yes(W.mot), yes(W.segede),
            no(W.akonu, "A {wedaqi} never answers the opening, whatever its count.", "{wedaqi} ቍጽሩ ዝኾነ ይኹን ነቲ መኽፈቲ ፈጺሙ ኣይቕበሎን።", "{wedaqi} ቍጥሩ ምንም ቢሆን መነሻውን ፈጽሞ አይቀበልም።"),
            no(W.melake, "Six is too many: after a {tetay} a {tetay} that answers has {2-3}.", "ሽዱሽተ ብዙሕ እዩ፤ ድሕሪ {tetay} ዝቕበል {tetay} {2-3} እዩ።", "ስድስት ብዙ ነው፤ ከ{tetay} በኋላ የሚቀበል {tetay} {2-3} ነው።"),
          ] },
          { id: "Z1.3c", kind: "choose", rule: { part: "leadReply", neverReading: true }, prompt: { en: "Which reading never answers the opening?", ti: "ነቲ መኽፈቲ ፈጺሙ ዘይቕበሎ ንባብ ኣየናይ እዩ?", am: "መነሻውን ፈጽሞ የማይቀበለው ንባብ የቱ ነው?" }, choices: [
            { reading: "wedaqi", right: true },
            { reading: "tetay", why: { en: "አፅባዕት is a {tetay}, and it answers አኮኑ.", ti: "አፅባዕት {tetay} እዩ፣ ንአኮኑ ድማ ይቕበሎ።", am: "አፅባዕት {tetay} ነው፤ አኮኑንም ይቀበላል።" } },
            { reading: "tenesh", why: { en: "ሰገደ is a {tenesh}, and it answers ረቢ.", ti: "ሰገደ {tenesh} እዩ፣ ንረቢ ድማ ይቕበሎ።", am: "ሰገደ {tenesh} ነው፤ ረቢንም ይቀበላል።" } },
            { reading: "seyaf", why: { en: "A {seyaf} can answer, with one more than the others.", ti: "{seyaf} ክቕበል ይኽእል፣ ካብቶም ካልኦት ሓደ ወሲኹ።", am: "{seyaf} ሊቀበል ይችላል፣ ከሌሎቹ አንድ ጨምሮ።" } },
          ] },
          { id: "Z1.3d", kind: "choose", rule: { part: "leadReply", after: W.segede, reading: "tetay" }, prompt: { en: "The opening is a {tenesh}. How many ቀለም has a {tetay} that answers it?", ti: "እቲ መኽፈቲ {tenesh} እዩ። ዝቕበሎ {tetay} ክንደይ ቀለም ኣለዎ?", am: "መነሻው {tenesh} ነው። የሚቀበለው {tetay} ስንት ቀለም አለው?" }, choices: [
            { n: [2, 2], right: true },
            { n: [3, 3], why: { en: "Three follows a {wedaqi}. After a {tenesh} it is {2}.", ti: "ሰለስተ ድሕሪ {wedaqi} እዩ። ድሕሪ {tenesh} ግን {2}።", am: "ሦስት ከ{wedaqi} በኋላ ነው። ከ{tenesh} በኋላ ግን {2}።" } },
            { n: [2, 3], why: { en: "Two or three is the freedom after a {tetay}. After a {tenesh} only {2}.", ti: "ክልተ ወይ ሰለስተ ድሕሪ {tetay} ዘሎ ነጻነት እዩ። ድሕሪ {tenesh} {2} ጥራይ።", am: "ሁለት ወይም ሦስት ከ{tetay} በኋላ ያለ ነጻነት ነው። ከ{tenesh} በኋላ {2} ብቻ።" } },
          ] },
        ],
      },
      {
        id: "Z1.4",
        goal: { en: "The big word before the rhyme", ti: "ቅድሚ ቤት ዝመጽእ ዓቢ ቃል", am: "ከቤቱ በፊት የሚመጣው ትልቅ ቃል" },
        ref: "የቅኔ ሞያ 56R–57L · ጎሐ 53 · ግስ ወሰዋስው 453 (ቅኔ ቍንቍኔ 211–212: ተጣይ 5–7)",
        blocks: [
          { type: "text", en: "The {rhyme} is normally the longest part of the line. Often it is two words read as one: በመንፈቀ ሌሊት.", ti: "{rhyme} መብዛሕትኡ ግዜ እቲ ዝነውሐ ክፋል ናይቲ መስመር እዩ። ብዙሕ ግዜ ከም ሓደ ዝንበቡ ክልተ ቃላት እዩ፦ በመንፈቀ ሌሊት።", am: "{rhyme} አብዛኛውን ጊዜ የመስመሩ ረጅሙ ክፍል ነው። ብዙ ጊዜ እንደ አንድ የሚነበቡ ሁለት ቃላት ነው፦ በመንፈቀ ሌሊት።" },
          { type: "table", part: "rhyme" },
          { type: "note", en: "Some teachers also count a {tetay} of {5} here.", ti: "ገሊኦም መምህራን ኣብዚ {tetay} ናይ {5}'ውን ይቖጽሩ።", am: "አንዳንድ መምህራን እዚህ የ{5} {tetay}ንም ይቆጥራሉ።" },
          { type: "verse", example: 1, lines: [0, 1], show: ["reading", "count"], only: [2], tr: true },
        ],
        questions: [
          { id: "Z1.4a", kind: "choose", rule: { part: "rhyme" }, prompt: { en: "Which can be the {rhyme}?", ti: "{rhyme} ክኸውን ዝኽእል ኣየናይ እዩ?", am: "{rhyme} ሊሆን የሚችለው የቱ ነው?" }, choices: [
            yes(W.bemenfeqe), yes(W.esme),
            no(W.segede, "Too short: a {tenesh} here has {5-7}.", "ሓጺር እዩ፤ {tenesh} ኣብዚ {5-7} እዩ።", "አጭር ነው፤ {tenesh} እዚህ {5-7} ነው።"),
            no(W.akonu, "Too short: a {wedaqi} here has {5-6}. With {3} it can open the line.", "ሓጺር እዩ፤ {wedaqi} ኣብዚ {5-6} እዩ። ብ{3} ግን ነቲ መስመር ክኸፍት ይኽእል።", "አጭር ነው፤ {wedaqi} እዚህ {5-6} ነው። በ{3} ግን መስመሩን ሊከፍት ይችላል።"),
          ] },
          { id: "Z1.4b", kind: "choose", rule: { part: "rhyme", reading: "seyaf" }, prompt: { en: "How many ቀለም may a {seyaf} have here?", ti: "{seyaf} ኣብዚ ክንደይ ቀለም ክህልዎ ይኽእል?", am: "{seyaf} እዚህ ስንት ቀለም ሊኖረው ይችላል?" }, choices: [
            { n: [6, 8], right: true },
            { n: [5, 6], why: { en: "That is for a {wedaqi}, the smallest here as well.", ti: "እዚ ን{wedaqi} እዩ፣ ኣብዚ'ውን እቲ ዝነኣሰ።", am: "ይህ ለ{wedaqi} ነው፣ እዚህም ትንሹ።" } },
            { n: [3, 5], why: { en: "That is a {seyaf} that opens the line.", ti: "እዚ ንመስመር ዝኸፍት {seyaf} እዩ።", am: "ይህ መስመር የሚከፍት {seyaf} ነው።" } },
          ] },
          { id: "Z1.4c", kind: "choose", rule: { part: "rhyme", reading: "wedaqi" }, prompt: { en: "And a {wedaqi}?", ti: "{wedaqi}ከ?", am: "{wedaqi}ስ?" }, choices: [
            { n: [5, 6], right: true },
            { n: [1, 3], why: { en: "That is a {wedaqi} that opens the line.", ti: "እዚ ንመስመር ዝኸፍት {wedaqi} እዩ።", am: "ይህ መስመር የሚከፍት {wedaqi} ነው።" } },
            { n: [6, 8], why: { en: "That is for a {seyaf}, the largest.", ti: "እዚ ን{seyaf} እዩ፣ እቲ ዝዓበየ።", am: "ይህ ለ{seyaf} ነው፣ ትልቁ።" } },
          ] },
          { id: "Z1.4d", kind: "choose", rule: { part: "rhyme" }, prompt: { en: "One of these is big enough to stand before the rhyme. Which?", ti: "ሓደ ካብዚኦም ቅድሚ ቤት ክቐውም ዝኣክል ዓቢ እዩ። ኣየናይ?", am: "ከእነዚህ አንዱ ከቤቱ በፊት ለመቆም የሚበቃ ትልቅ ነው። የቱ?" }, choices: [
            yes(W.melake),
            no(W.letsebh, "A {tetay} here has {6-7}. This one has {3}: an opening.", "{tetay} ኣብዚ {6-7} እዩ። እዚ {3} ኣለዎ፤ መኽፈቲ እዩ።", "{tetay} እዚህ {6-7} ነው። ይህ {3} አለው፤ መነሻ ነው።"),
            no(W.hadega, "A {wedaqi} here has {5-6}. This one has {3}.", "{wedaqi} ኣብዚ {5-6} እዩ። እዚ {3} ኣለዎ።", "{wedaqi} እዚህ {5-6} ነው። ይህ {3} አለው።"),
          ] },
        ],
      },
      {
        id: "Z1.5",
        goal: { en: "The rhyme word keeps the balance", ti: "ቃል ቤት ሚዛን ይሕሉ", am: "የቤቱ ቃል ሚዛን ይጠብቃል" },
        ref: "ጎሐ 27 · የቅኔ ሞያ 57L · ቅኔ ቍንቍኔ 212",
        blocks: [
          { type: "text", en: "The last part, the {rhymeReply}, looks back at the big word. After a {tenesh} or a {seyaf}, what the big word loses, the last word gains. After a {tetay} it is free, {2-3}; after a {wedaqi}, always {3}.", ti: "እቲ ናይ መወዳእታ ክፋል፣ {rhymeReply}፣ ናብቲ ዓቢ ቃል ንድሕሪት ይርኢ። ድሕሪ {tenesh} ወይ {seyaf}፣ እቲ ዓቢ ቃል ዝጐደሎ እቲ ናይ መወዳእታ ቃል ይምልኦ። ድሕሪ {tetay} ነጻ እዩ፣ {2-3}፤ ድሕሪ {wedaqi} ግን ኩሉ ግዜ {3}።", am: "የመጨረሻው ክፍል፣ {rhymeReply}፣ ወደ ትልቁ ቃል ወደ ኋላ ያያል። ከ{tenesh} ወይም ከ{seyaf} በኋላ፣ ትልቁ ቃል የጐደለውን የመጨረሻው ቃል ይሞላዋል። ከ{tetay} በኋላ ነጻ ነው፣ {2-3}፤ ከ{wedaqi} በኋላ ግን ሁልጊዜ {3}።" },
          { type: "table", part: "rhymeReply" },
          { type: "verse", example: 1, lines: [0, 1], show: ["reading", "count"], only: [2, 3] },
          { type: "note", en: "A {seyaf} is never the last word of a line.", ti: "{seyaf} ፈጺሙ ናይ መስመር መወዳእታ ቃል ኣይከውንን።", am: "{seyaf} ፈጽሞ የመስመር የመጨረሻ ቃል አይሆንም።" },
        ],
        questions: [
          { id: "Z1.5a", kind: "choose", rule: { part: "rhymeReply", after: W.esme, reading: "wedaqi" }, prompt: { en: "The big word is እስመ ተሠርዐት, a {seyaf} of {6}. How many ቀለም in the last word?", ti: "እቲ ዓቢ ቃል እስመ ተሠርዐት እዩ፣ {seyaf} ናይ {6}። እቲ ናይ መወዳእታ ቃል ክንደይ ቀለም ኣለዎ?", am: "ትልቁ ቃል እስመ ተሠርዐት ነው፣ የ{6} {seyaf}። የመጨረሻው ቃል ስንት ቀለም አለው?" }, choices: [
            { n: [3, 3], right: true },
            { n: [2, 2], why: { en: "Two follows a longer {seyaf}, of {7-8}. Six is the short one, so the last word has {3}: በሥጋ.", ti: "ክልተ ድሕሪ ዝነውሐ {seyaf} ናይ {7-8} እዩ። ሽዱሽተ እቲ ሓጺር እዩ፤ ስለዚ እቲ ናይ መወዳእታ ቃል {3} ኣለዎ፦ በሥጋ።", am: "ሁለት የሚመጣው ከረጅሙ የ{7-8} {seyaf} በኋላ ነው። ስድስት አጭሩ ነው፤ ስለዚህ የመጨረሻው ቃል {3} አለው፦ በሥጋ።" } },
            { n: [2, 3], why: { en: "That freedom comes after a {tetay}. After a {seyaf} of {6} it is {3}.", ti: "እዚ ነጻነት ድሕሪ {tetay} እዩ። ድሕሪ {seyaf} ናይ {6} ግን {3}።", am: "ይህ ነጻነት ከ{tetay} በኋላ ነው። ከ{6} {seyaf} በኋላ ግን {3}።" } },
          ] },
          { id: "Z1.5b", kind: "choose", rule: { part: "rhymeReply", after: W.bemenfeqe, reading: "wedaqi" }, prompt: { en: "The big word is በመንፈቀ ሌሊት, a {tetay} of {7}. How many in the last word?", ti: "እቲ ዓቢ ቃል በመንፈቀ ሌሊት እዩ፣ {tetay} ናይ {7}። እቲ ናይ መወዳእታ ቃል ክንደይ ኣለዎ?", am: "ትልቁ ቃል በመንፈቀ ሌሊት ነው፣ የ{7} {tetay}። የመጨረሻው ቃል ስንት አለው?" }, choices: [
            { n: [2, 3], right: true },
            { n: [2, 2], why: { en: "Two is allowed, but so is three: our verse has ለረቢ, {3}.", ti: "ክልተ ይፍቀድ እዩ፣ ሰለስተ'ውን ግን ይፍቀድ፤ እቲ ቅኔና ለረቢ ኣለዎ፣ {3}።", am: "ሁለት ይፈቀዳል፤ ሦስትም ግን ይፈቀዳል፤ ቅኔያችን ለረቢ አለው፣ {3}።" } },
            { n: [3, 3], why: { en: "Three is allowed, but after a {tetay} two is as well.", ti: "ሰለስተ ይፍቀድ እዩ፣ ድሕሪ {tetay} ግን ክልተ'ውን ይፍቀድ።", am: "ሦስት ይፈቀዳል፤ ከ{tetay} በኋላ ግን ሁለትም ይፈቀዳል።" } },
          ] },
          { id: "Z1.5c", kind: "choose", rule: { part: "rhymeReply", neverReading: true }, prompt: { en: "Which reading can never be the last word?", ti: "ፈጺሙ ናይ መወዳእታ ቃል ክኸውን ዘይክእል ንባብ ኣየናይ እዩ?", am: "ፈጽሞ የመጨረሻ ቃል ሊሆን የማይችለው ንባብ የቱ ነው?" }, choices: [
            { reading: "seyaf", right: true },
            { reading: "wedaqi", why: { en: "A {wedaqi} may not answer the opening, but it may end the line: ለረቢ, በሥጋ.", ti: "{wedaqi} ነቲ መኽፈቲ ኣይቕበሎን፣ ንመስመር ግን ክዛዝሞ ይኽእል፦ ለረቢ፣ በሥጋ።", am: "{wedaqi} መነሻውን አይቀበልም፤ መስመሩን ግን ሊጨርስ ይችላል፦ ለረቢ፣ በሥጋ።" } },
            { reading: "tenesh", why: { en: "የዐቢ is a {tenesh}, and it ends our verse.", ti: "የዐቢ {tenesh} እዩ፣ ነቲ ቅኔና ድማ ይዛዝሞ።", am: "የዐቢ {tenesh} ነው፤ ቅኔያችንንም ይጨርሳል።" } },
          ] },
          { id: "Z1.5d", kind: "choose", rule: { part: "rhymeReply", after: ["", "tenesh", 7], reading: "wedaqi" }, prompt: { en: "The big word is a {tenesh} of {7}, a long one. How many in the last word?", ti: "እቲ ዓቢ ቃል {tenesh} ናይ {7} እዩ፣ ነዊሕ። እቲ ናይ መወዳእታ ቃል ክንደይ ኣለዎ?", am: "ትልቁ ቃል የ{7} {tenesh} ነው፣ ረጅም። የመጨረሻው ቃል ስንት አለው?" }, choices: [
            { n: [2, 2], right: true },
            { n: [3, 3], why: { en: "Three balances the short {tenesh}, of {5}. After a long one it is {2}.", ti: "ሰለስተ ነቲ ሓጺር {tenesh} ናይ {5} እዩ ዘመዛዝኖ። ድሕሪ ነዊሕ ግን {2}።", am: "ሦስት አጭሩን የ{5} {tenesh} ነው የሚያመዛዝነው። ከረጅሙ በኋላ ግን {2}።" } },
            { n: [2, 3], why: { en: "That freedom comes after a {tetay}.", ti: "እዚ ነጻነት ድሕሪ {tetay} እዩ።", am: "ይህ ነጻነት ከ{tetay} በኋላ ነው።" } },
          ] },
        ],
      },
      {
        id: "Z1.6",
        goal: { en: "By heart", ti: "ብቃልካ", am: "በቃልህ" },
        ref: "የቅኔ ሞያ 57L · ቅኔ ቍንቍኔ 206–209",
        blocks: [
          { type: "text", en: "Say the verse aloud until you need no help. If you forget a rule later, ask the verse: it shows one right way.", ti: "ሓገዝ ክሳብ ዘየድልየካ ነቲ ቅኔ ዓው ኢልካ በሎ። ደሓር ሕጊ እንተ ረሲዕካ፣ ንቅኔኻ ሕተቶ፤ ሓደ ልክዕ መንገዲ የርእየካ።", am: "እርዳታ እስከማያስፈልግህ ድረስ ቅኔውን ጮክ ብለህ በለው። በኋላ ሕግ ከረሳህ ቅኔውን ጠይቀው፤ አንድ ትክክለኛ መንገድ ያሳይሃል።" },
          { type: "verse", example: 0, lines: [0, 1], show: ["reading", "count"], recite: true, tr: true, gold: true },
          { type: "text", ours: true, en: "Four hooks to hold on to: the opening is small · the answer looks back · the big word comes before the rhyme · the last word keeps the balance. And two nevers: a {wedaqi} never answers the opening; a {seyaf} never ends the line.", ti: "ኣርባዕተ መትሓዚ፦ እቲ መኽፈቲ ንእሽቶ እዩ · እቲ ተቀባሊ ንድሕሪት ይርኢ · እቲ ዓቢ ቃል ቅድሚ ቤት ይመጽእ · እቲ ናይ መወዳእታ ቃል ሚዛን ይሕሉ። ክልተ 'ፈጺሙ' ድማ፦ {wedaqi} ንመኽፈቲ ፈጺሙ ኣይቕበልን፤ {seyaf} ንመስመር ፈጺሙ ኣይዛዝምን።", am: "አራት መያዣዎች፦ መነሻው ትንሽ ነው · ተቀባዩ ወደ ኋላ ያያል · ትልቁ ቃል ከቤቱ በፊት ይመጣል · የመጨረሻው ቃል ሚዛን ይጠብቃል። ሁለት 'ፈጽሞ'ም፦ {wedaqi} መነሻውን ፈጽሞ አይቀበልም፤ {seyaf} መስመርን ፈጽሞ አይጨርስም።" },
        ],
        questions: [
          { id: "Z1.6a", kind: "order", items: "verse", example: 0, prompt: { en: "Rebuild the verse. Tap its eight parts in order.", ti: "ነቲ ቅኔ ደጊምካ ስርሓዮ። ነቶም ሸሞንተ ክፋላቱ ብተርታ ጠውቖም።", am: "ቅኔውን መልሰህ ሥራው። ስምንቱን ክፍሎቹን በተርታ ተጫን።" }, why: { en: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ / አኮኑ አፅባዕት እምነ አፅባዕት የዐቢ.", ti: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ / አኮኑ አፅባዕት እምነ አፅባዕት የዐቢ።", am: "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ / አኮኑ አፅባዕት እምነ አፅባዕት የዐቢ።" } },
          { id: "Z1.6b", kind: "cells", n: 6, except: ["cell:rhyme::tetay"] },
        ],
      },
    ],
  },
];
export const LESSON_BY_ID = Object.fromEntries(COURSES.flatMap((c) => c.lessons.map((l, i) => [l.id, { course: c, lesson: l, n: i + 1 }])));
