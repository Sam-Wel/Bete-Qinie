// G3, ገቢር and ተገብሮ: how a noun shows that it was acted on (the plan: data/qine-plan/CURRICULUM.md §6).
// The endings are made by src/lib/gebir.js and tested against the printed pairs.
// Example lines were read from the page images; each lesson's ref says where.
// Questions: endings (made fresh each time), mend (put back the last letter), and choose, mark, match as in Q1.
// Teachers differ on two points, which are told and never asked: ሃ for a woman's name, and mixed place names (ሮም → ሮም or ሮመ).
import { CHANGING, NOUNS } from "../lib/gebir.js";

const T = (en, ti, am) => ({ en, ti, am });
const text = (en, ti, am, more) => ({ type: "text", en, ti, am, ...more });
const note = (en, ti, am) => ({ type: "note", en, ti, am });
const w = (g, en, ti, am) => ({ g, tr: T(en, ti, am) });
const line = (words, tr) => ({ type: "line", words, tr });
const yes = (text, why) => ({ text, right: true, why });
const no = (text, why) => ({ text, why });

export const GEBIR = {
  id: "G3",
  level: 2,
  name: "ገቢርና ተገብሮ",
  title: T("Who did it, and to whom?", "መን ገበረ፣ ንመን?", "ማን አደረገ፣ ማንን?"),
  needs: [{ lesson: "gebir-tegebro", title: T("The endings of ገቢር and ተገብሮ", "መወዳእታታት ገቢርን ተገብሮን", "የገቢርና የተገብሮ መድረሻዎች") }],
  lessons: [
    {
      id: "G3.1",
      goal: T("What was done-to changes its last letter", "እቲ ዝተገብሮ ነገር መወዳእታ ፊደሉ ይቕየር", "የተደረገበት ነገር የመጨረሻ ፊደሉ ይለወጣል"),
      ref: "ሞያ 100 (ጴጥሮስ በልዐ …፣ ድንግል ቀድሐት …) · ቅኔ ቍንቍኔ 71 (አምላክ ኀረየ …) · ጎሐ፣ ገቢር ተገብሮ (ኅብስተ በልዐ)",
      blocks: [
        text("“Peter ate bread.” One did it, one had it done to it. English shows which is which by the order of the words. Ge'ez shows it in the last letter of the word.", "«ጴጥሮስ ሕብስቲ በልዐ።» ሓደ ገባሪ ኣሎ፣ ሓደ ድማ ዝተገብሮ። ግእዝ ኣየናይ ኣየናይ ምዃኑ ኣብ ናይ መወዳእታ ፊደል ናይቲ ቃል የርኢ።", "«ጴጥሮስ እንጀራን በላ።» አንዱ አደረገ፣ በሌላው ላይ ተደረገ። አማርኛ «ን» ጨምሮ ያሳያል። ግእዝ ግን የቃሉን የመጨረሻ ፊደል ለውጦ ያሳያል።"),
        line([w("ጴጥሮስ", "Peter", "ጴጥሮስ", "ጴጥሮስ"), w("በልዐ", "ate", "በልዐ", "በላ"), w("ኅብስተ", "bread", "ሕብስቲ", "እንጀራን")], T("Peter ate bread. Not ኅብስት but ኅብስተ.", "ጴጥሮስ ሕብስቲ በልዐ። ኅብስት ኣይኮነን፣ ኅብስተ እዩ።", "ጴጥሮስ እንጀራን በላ። ኅብስት ሳይሆን ኅብስተ።")),
        line([w("ድንግል", "the Virgin", "ድንግል", "ድንግል"), w("ቀድሐት", "drew", "ቀድሐት", "ቀዳች"), w("ማየ", "water", "ማይ", "ውሃን")], T("The Virgin drew water. Not ማይ but ማየ.", "ድንግል ማይ ቀድሐት። ማይ ኣይኮነን፣ ማየ እዩ።", "ድንግል ውሃን ቀዳች። ማይ ሳይሆን ማየ።")),
        text("The one who did it is the ባለቤት. What it was done to is the ተሳቢ: the verb draws it to itself. To find it, ask the verb “whom?” or “what?” What did Peter eat? ኅብስተ.", "እቲ ዝገበረ ባለቤት ይበሃል። እቲ ዝተገብሮ ድማ ተሳቢ፦ እቲ ግሲ ናብኡ ይስሕቦ። ንምርካቡ ነቲ ግሲ «ንመን?» ወይ «እንታይ?» ኢልካ ሕተቶ። ጴጥሮስ እንታይ በልዐ? ኅብስተ።", "ያደረገው ባለቤት ይባላል። የተደረገበት ደግሞ ተሳቢ፦ ግሱ ወደ ራሱ ይስበዋል። ለማግኘት ግሱን «ማንን?» ወይም «ምንን?» ብለህ ጠይቀው። ጴጥሮስ ምንን በላ? ኅብስተ።"),
        text("The plain form, ኅብስት, is called ተገብሮ. The changed form, ኅብስተ, is called ገቢር.", "እቲ ዘይተቐየረ መልክዕ፣ ኅብስት፣ ተገብሮ ይበሃል። እቲ ዝተቐየረ፣ ኅብስተ፣ ገቢር ይበሃል።", "ያልተለወጠው መልክ፣ ኅብስት፣ ተገብሮ ይባላል። የተለወጠው፣ ኅብስተ፣ ገቢር ይባላል።"),
        note("Because the ending tells it, the word can also stand before its verb: ኅብስተ በልዐ, “he ate bread”.", "እቲ መወዳእታ ስለ ዝነግር፣ እቲ ቃል ቅድሚ ግሱ'ውን ክቐውም ይኽእል፦ ኅብስተ በልዐ፣ «ሕብስቲ በልዐ»።", "መድረሻው ስለሚናገር ቃሉ ከግሱ በፊትም ሊቆም ይችላል፦ ኅብስተ በልዐ፣ «እንጀራን በላ»።"),
      ],
      questions: [
        { id: "G3.1a", kind: "mark", prompt: T("ድንግል ቀድሐት ማየ. Ask the verb “what?” and tap the ተሳቢ.", "ድንግል ቀድሐት ማየ። ነቲ ግሲ «እንታይ?» ኢልካ ሕተቶ እሞ ነቲ ተሳቢ ጠውቖ።", "ድንግል ቀድሐት ማየ። ግሱን «ምንን?» ብለህ ጠይቅና ተሳቢውን ተጫን።"), words: [{ g: "ድንግል" }, { g: "ቀድሐት" }, { g: "ማየ", on: true }], why: T("What did she draw? ማየ. The Virgin did the drawing: she is the ባለቤት.", "እንታይ ቀድሐት? ማየ። ዝቐድሐት ድንግል እያ፦ ባለቤት ንሳ እያ።", "ምንን ቀዳች? ማየ። የቀዳችው ድንግል ናት፦ ባለቤቱ እርሷ ናት።") },
        { id: "G3.1b", kind: "choose", prompt: T("ጴጥሮስ በልዐ ___. “Peter ate bread.”", "ጴጥሮስ በልዐ ___። «ጴጥሮስ ሕብስቲ በልዐ።»", "ጴጥሮስ በልዐ ___። «ጴጥሮስ እንጀራን በላ።»"), choices: [
          yes("ኅብስተ", T("The bread was eaten: it is the ተሳቢ, in ገቢር.", "እቲ ሕብስቲ ዝተበልዐ እዩ፦ ተሳቢ፣ ብገቢር።", "እንጀራው የተበላው ነው፦ ተሳቢ፣ በገቢር።")),
          no("ኅብስት", T("That is the plain form, for a ባለቤት. But Peter is the one who ate.", "እዚ ዘይተቐየረ መልክዕ እዩ፣ ናይ ባለቤት። ዝበልዐ ግን ጴጥሮስ እዩ።", "ይህ ያልተለወጠው መልክ ነው፣ የባለቤት። የበላው ግን ጴጥሮስ ነው።")),
          no("ኅብስቱ", T("ቱ is “his bread”, and still not in ገቢር.", "ቱ «ሕብስቱ» ማለት እዩ፣ ገና ድማ ገቢር ኣይኮነን።", "ቱ «እንጀራው» ማለት ነው፤ ገናም ገቢር አይደለም።")),
        ] },
        { id: "G3.1c", kind: "choose", prompt: T("አምላክ ኀረየ ሐዋርያተ. What does it say?", "አምላክ ኀረየ ሐዋርያተ። እንታይ ይብል?", "አምላክ ኀረየ ሐዋርያተ። ምን ይላል?"), choices: [
          yes(T("God chose the apostles.", "ኣምላኽ ንሃዋርያት መረጸ።", "አምላክ ሐዋርያትን መረጠ።"), T("ሐዋርያት has become ሐዋርያተ: they were chosen.", "ሐዋርያት ሐዋርያተ ኮይኑ፦ ዝተመርጹ ንሳቶም እዮም።", "ሐዋርያት ሐዋርያተ ሆኗል፦ የተመረጡት እነርሱ ናቸው።")),
          no(T("The apostles chose God.", "ሃዋርያት ንኣምላኽ መረጹ።", "ሐዋርያት አምላክን መረጡ።"), T("Look at the last letters. አምላክ is plain, so God did it. ሐዋርያተ ends in ግእዝ, so it was done to them.", "ነቶም ናይ መወዳእታ ፊደላት ርአ። አምላክ ኣይተቐየረን፦ ዝገበረ ኣምላኽ እዩ። ሐዋርያተ ብግእዝ ይውድእ፦ ዝተገብሮም ንሳቶም እዮም።", "የመጨረሻዎቹን ፊደላት ተመልከት። አምላክ አልተለወጠም፦ ያደረገው አምላክ ነው። ሐዋርያተ በግእዝ ይጨርሳል፦ የተደረገባቸው እነርሱ ናቸው።")),
          no(T("God sent the apostles.", "ኣምላኽ ንሃዋርያት ለኣኸ።", "አምላክ ሐዋርያትን ላከ።"), T("The endings are read rightly, but ኀረየ is “he chose”. “He sent” is ፈነወ.", "መወዳእታታት ልክዕ ኣንቢብካዮም፤ ኀረየ ግን «መረጸ» እዩ። «ለኣኸ» ፈነወ እዩ።", "መድረሻዎቹን በትክክል አንብበሃል፤ ኀረየ ግን «መረጠ» ነው። «ላከ» ፈነወ ነው።")),
        ] },
        { id: "G3.1d", kind: "mark", prompt: T("ኅብስተ በልዐ ጴጥሮስ. The order has changed. Who ate? Tap the ባለቤት.", "ኅብስተ በልዐ ጴጥሮስ። ቅደም ተኸተል ተቐይሩ ኣሎ። መን በልዐ? ነቲ ባለቤት ጠውቖ።", "ኅብስተ በልዐ ጴጥሮስ። ቅደም ተከተሉ ተለውጧል። ማን በላ? ባለቤቱን ተጫን።"), words: [{ g: "ኅብስተ" }, { g: "በልዐ" }, { g: "ጴጥሮስ", on: true }], why: T("Still Peter. ኅብስተ carries the ending of the ተሳቢ wherever it stands.", "ሕጂ'ውን ጴጥሮስ። ኅብስተ ኣበይ ይቑም ብዘየገድስ ናይ ተሳቢ መወዳእታ ሒዙ ኣሎ።", "አሁንም ጴጥሮስ። ኅብስተ የትም ቢቆም የተሳቢ መድረሻ ይዟል።") },
        { id: "G3.1e", kind: "mend", before: "ድንግል ቀድሐት", word: "ማይ", want: "gebir", prompt: T("Put back the last letter: “The Virgin drew water.”", "ነቲ ናይ መወዳእታ ፊደል መልሶ፦ «ድንግል ማይ ቀድሐት።»", "የመጨረሻውን ፊደል መልስ፦ «ድንግል ውሃን ቀዳች።»") },
      ],
    },
    {
      id: "G3.2",
      goal: T("Three endings change", "ሰለስተ መወዳእታታት ይቕየሩ", "ሦስት መድረሻዎች ይለወጣሉ"),
      ref: "ነገረ ቅኔ 20 · ፈለገ ግስ 639 (ቀተለ ሰብአ፣ ብእሴ፣ ፀሮ) · ፴፫ አገባብ (ሐነፀ ቤቶ)",
      blocks: [
        text("A letter has seven orders. When a word becomes ገቢር, its last letter moves like this:", "ሓደ ፊደል ሸውዓተ ድምጺ ኣለዎ። ቃል ገቢር ምስ ኮነ፣ እቲ ናይ መወዳእታ ፊደል ከምዚ ይቕየር፦", "አንድ ፊደል ሰባት ድምፅ አለው። ቃል ገቢር ሲሆን የመጨረሻ ፊደሉ እንዲህ ይለወጣል፦"),
        { type: "rows", rows: [["ት → ተ", T("ሳድስ (6th) turns to ግእዝ (1st)", "ሳድስ (፮) ናብ ግእዝ (፩)", "ሳድስ (፮) ወደ ግእዝ (፩)")], ["ቲ → ቴ", T("ሣልስ (3rd) turns to ኃምስ (5th)", "ሣልስ (፫) ናብ ኃምስ (፭)", "ሣልስ (፫) ወደ ኃምስ (፭)")], ["ቱ → ቶ", T("ካዕብ (2nd) turns to ሳብዕ (7th)", "ካዕብ (፪) ናብ ሳብዕ (፯)", "ካዕብ (፪) ወደ ሳብዕ (፯)")]] },
        text("Words of all three kinds:", "ናይ ሰለስቲኡ ዓይነት ቃላት፦", "የሦስቱም ዓይነት ቃላት፦"),
        { type: "rows", rows: [["ቤት → ቤተ", NOUNS.ቤት], ["ጥበብ → ጥበበ", NOUNS.ጥበብ], ["ነቢይ → ነቢየ", NOUNS.ነቢይ], ["ብእሲ → ብእሴ", NOUNS.ብእሲ], ["ከይሲ → ከይሴ", NOUNS.ከይሲ], ["ኵሉ → ኵሎ", NOUNS.ኵሉ], ["ቤቱ → ቤቶ", NOUNS.ቤቱ]] },
        text("The three in lines, with ቀተለ, he killed:", "እቶም ሰለስተ ኣብ ሓረግ፣ ምስ ቀተለ፦", "ሦስቱ በዐረፍተ ነገር፣ በቀተለ (ገደለ)፦"),
        { type: "rows", rows: [["ቀተለ ሰብአ", T("He killed a man. (ሰብእ)", "ንሰብ ቀተለ። (ሰብእ)", "ሰውን ገደለ። (ሰብእ)")], ["ቀተለ ብእሴ", T("He killed a man. (ብእሲ)", "ንሰብኣይ ቀተለ። (ብእሲ)", "ሰውን ገደለ። (ብእሲ)")], ["ቀተለ ፀሮ", T("He killed his enemy. (ፀሩ)", "ንጸላኢኡ ቀተለ። (ፀሩ)", "ጠላቱን ገደለ። (ፀሩ)")]] },
        note("You also know ቤተ from ቤተ ክርስቲያን, the house of Christians. There the same letter does other work: it joins two nouns. That has its own course. Here the word stands by itself beside a verb.", "ንቤተ ካብ ቤተ ክርስቲያን'ውን ትፈልጦ ኢኻ። ኣብኡ እታ ፊደል ካልእ ስራሕ እያ እትሰርሕ፦ ንኽልተ ስማት ተጻምዶም። ንዕኡ ናይ ገዛእ ርእሱ ኮርስ ኣለዎ። ኣብዚ እቲ ቃል በይኑ ኣብ ጐኒ ግሲ ይቐውም።", "ቤተን ከቤተ ክርስቲያንም ታውቀዋለህ። እዚያ ይህች ፊደል ሌላ ሥራ ትሠራለች፦ ሁለት ስሞችን ታናብባለች። ለእርሱ የራሱ ኮርስ አለው። እዚህ ግን ቃሉ ብቻውን በግስ አጠገብ ይቆማል።"),
      ],
      questions: [
        { id: "G3.2a", kind: "match", prompt: T("Where does each ending go in ገቢር?", "ነፍሲ ወከፍ መወዳእታ ብገቢር ናበይ ይቕየር?", "እያንዳንዱ መድረሻ በገቢር ወደ ምን ይለወጣል?"), pairs: [["ሳድስ", "ግእዝ"], ["ሣልስ", "ኃምስ"], ["ካዕብ", "ሳብዕ"]], why: T("ት → ተ, ቲ → ቴ, ቱ → ቶ.", "ት → ተ፣ ቲ → ቴ፣ ቱ → ቶ።", "ት → ተ፣ ቲ → ቴ፣ ቱ → ቶ።") },
        { id: "G3.2b", kind: "choose", prompt: T("ቀተለ ___. “He killed his enemy.”", "ቀተለ ___። «ንጸላኢኡ ቀተለ።»", "ቀተለ ___። «ጠላቱን ገደለ።»"), choices: [
          yes("ፀሮ", T("ፀሩ, “his enemy”, ends in ካዕብ; ካዕብ turns to ሳብዕ.", "ፀሩ፣ «ጸላኢኡ»፣ ብካዕብ ይውድእ፤ ካዕብ ናብ ሳብዕ ይቕየር።", "ፀሩ፣ «ጠላቱ»፣ በካዕብ ይጨርሳል፤ ካዕብ ወደ ሳብዕ ይለወጣል።")),
          no("ፀሩ", T("That is the plain form: his enemy would be the one who killed.", "እዚ ዘይተቐየረ መልክዕ እዩ፦ ዝቐተለ እቲ ጸላኢኡ ምዀነ።", "ይህ ያልተለወጠው መልክ ነው፦ የገደለው ጠላቱ ይሆን ነበር።")),
          no("ፀረ", T("That is the ገቢር of ፀር, “an enemy”. “His” is lost.", "እዚ ገቢር ናይ ፀር፣ «ጸላኢ»፣ እዩ። እቲ «ናቱ» ዝብል ጠፊኡ።", "ይህ የፀር፣ «ጠላት»፣ ገቢር ነው። «የእርሱ» የሚለው ጠፍቷል።")),
        ] },
        { id: "G3.2c", kind: "mend", before: "ሐነጸ", word: "ቤቱ", want: "gebir", prompt: T("Put back the last letter: “He built his house.”", "ነቲ ናይ መወዳእታ ፊደል መልሶ፦ «ቤቱ ሃነጸ።»", "የመጨረሻውን ፊደል መልስ፦ «ቤቱን ሠራ።»") },
        { id: "G3.2d", kind: "mend", before: "ቀተለ", word: "ከይሲ", want: "gebir", prompt: T("Put back the last letter: “He killed the serpent.”", "ነቲ ናይ መወዳእታ ፊደል መልሶ፦ «ነቲ ተመን ቀተሎ።»", "የመጨረሻውን ፊደል መልስ፦ «እባቡን ገደለ።»") },
        { id: "G3.2f", kind: "endings", n: 4, words: CHANGING },
      ],
    },
    {
      id: "G3.3",
      goal: T("Endings that serve both", "ንኽልቲኡ ዘገልግሉ መወዳእታታት", "ለሁለቱም የሚያገለግሉ መድረሻዎች"),
      ref: "ነገረ ቅኔ 21–22 · ፈለገ ግስ 639–641 · ሠረገላ 3",
      blocks: [
        text("A word whose plain form ends in ራብዕ, ኃምስ or ሳብዕ does not change. The same word serves as ባለቤት and as ተሳቢ.", "መበቈላዊ መልክዑ ብራብዕ፣ ብኃምስ ወይ ብሳብዕ ዝውድእ ቃል ኣይቕየርን። እቲ ሓደ ቃል ባለቤት'ውን ተሳቢ'ውን ይኸውን።", "ያልተለወጠው መልኩ በራብዕ፣ በኃምስ ወይም በሳብዕ የሚጨርስ ቃል አይለወጥም። ያው ቃል ባለቤትም ተሳቢም ይሆናል።"),
        { type: "rows", rows: [["ቀተለ አንበሳ", T("He killed a lion.", "ንኣንበሳ ቀተለ።", "አንበሳን ገደለ።")], ["ተቀትለ አንበሳ", T("A lion was killed.", "ኣንበሳ ተቐትለ።", "አንበሳ ተገደለ።")], ["ቀደሰ ቅዳሴ", T("He celebrated the liturgy.", "ቅዳሴ ቀደሰ።", "ቅዳሴን ቀደሰ።")], ["ተቀደሰ ቅዳሴ", T("The liturgy was celebrated.", "ቅዳሴ ተቐደሰ።", "ቅዳሴ ተቀደሰ።")], ["ዘበጠ ከበሮ", T("He beat the drum.", "ከበሮ ሃረመ።", "ከበሮን መታ።")], ["ተዘብጠ ከበሮ", T("The drum was beaten.", "ከበሮ ተሃርመ።", "ከበሮ ተመታ።")]] },
        text("So how do you know which it is? By the verb. ቀተለ is “he killed”, ተቀትለ is “was killed”. Lesson 6 is about such verbs.", "እሞ ኣየናይ ምዃኑ ብኸመይ ይፍለጥ? ብግሲ። ቀተለ «ቀተለ» እዩ፣ ተቀትለ ድማ «ተቐትለ»። ትምህርቲ ፮ ብዛዕባ ከምዚኦም ዝበሉ ግስታት እዩ።", "ታዲያ የትኛው እንደሆነ በምን ይታወቃል? በግሱ። ቀተለ «ገደለ» ነው፣ ተቀትለ ደግሞ «ተገደለ»። ትምህርት ፮ ስለ እንዲህ ያሉ ግሶች ነው።"),
        text("“My house”, “her house” and “their house” also keep their ending:", "«ቤተይ»፣ «ቤታ»፣ «ቤቶም»ን «ቤተን»ን'ውን መወዳእታኦም ኣይቅይሩን፦", "«ቤቴ»፣ «ቤቷ» እና «ቤታቸው»ም መድረሻቸውን አይለውጡም፦"),
        { type: "rows", rows: [["ሐነጽኩ ቤትየ · ተሐንጸ ቤትየ", T("I built my house · my house was built", "ቤተይ ሃነጽኩ · ቤተይ ተሃንጸ", "ቤቴን ሠራሁ · ቤቴ ተሠራ")], ["ሐነጸት ቤታ · ተሐንጸ ቤታ", T("she built her house · her house was built", "ቤታ ሃነጸት · ቤታ ተሃንጸ", "ቤቷን ሠራች · ቤቷ ተሠራ")], ["ሐነጹ ቤቶሙ · ተሐንጸ ቤቶሙ", T("they (men) built their house · it was built", "ቤቶም ሃነጹ · ቤቶም ተሃንጸ", "ቤታቸውን ሠሩ (ወንዶች) · ቤታቸው ተሠራ")], ["ሐነጻ ቤቶን · ተሐንጸ ቤቶን", T("they (women) built their house · it was built", "ቤተን ሃነጻ · ቤተን ተሃንጸ", "ቤታቸውን ሠሩ (ሴቶች) · ቤታቸው ተሠራ")]] },
        text("“His house” is not one of them. It changes, as you saw: ቤቱ → ቤቶ.", "«ቤቱ» (ናቱ) ግን ካብኣቶም ኣይኮነን። ከምቲ ዝረኣኻዮ ይቕየር፦ ቤቱ → ቤቶ።", "«ቤቱ» (የእርሱ) ግን ከእነዚህ አይደለም። እንዳየኸው ይለወጣል፦ ቤቱ → ቤቶ።"),
        note("A few words in ካዕብ and ሣልስ also stay as they are, such as እግዚኡ, his master (ሤጠ እግዚኡ, he sold his master; ተሠይጠ እግዚኡ, his master was sold), and አረሚ, a heathen. Learn such words as you meet them.", "ገለ ብካዕብን ብሣልስን ዝውድኡ ቃላት'ውን ኣይቕየሩን፦ ከም እግዚኡ፣ ጐይታኡ (ሤጠ እግዚኡ፣ ንጐይታኡ ሸጠ፤ ተሠይጠ እግዚኡ፣ ጐይታኡ ተሸጠ)፣ ከምኡ'ውን አረሚ፣ ከሓዲ። ከምዚኦም ዝበሉ ቃላት ክትረኽቦም ከለኻ ተማሃሮም።", "በካዕብና በሣልስ የሚጨርሱ አንዳንድ ቃላትም አይለወጡም፦ እንደ እግዚኡ፣ ጌታው (ሤጠ እግዚኡ፣ ጌታውን ሸጠ፤ ተሠይጠ እግዚኡ፣ ጌታው ተሸጠ)፣ እንዲሁም አረሚ፣ ከሐዲ። እንዲህ ያሉትን ቃላት ስታገኛቸው ተማራቸው።"),
      ],
      questions: [
        { id: "G3.3a", kind: "mark", prompt: T("Tap the words that stay the same in ገቢር.", "ነቶም ብገቢር ዘይቅየሩ ቃላት ጠውቖም።", "በገቢር የማይለወጡትን ቃላት ተጫን።"), words: [{ g: "ደብተራ", on: true }, { g: "ቤት" }, { g: "ቅዳሴ", on: true }, { g: "ብእሲ" }, { g: "ከበሮ", on: true }], why: T("ራ is ራብዕ, ሴ is ኃምስ, ሮ is ሳብዕ: none of them changes. ቤት becomes ቤተ, ብእሲ becomes ብእሴ.", "ራ ራብዕ፣ ሴ ኃምስ፣ ሮ ሳብዕ እዮም፦ ኣይቕየሩን። ቤት ቤተ ይኸውን፣ ብእሲ ድማ ብእሴ።", "ራ ራብዕ፣ ሴ ኃምስ፣ ሮ ሳብዕ ናቸው፦ አይለወጡም። ቤት ቤተ ይሆናል፣ ብእሲ ደግሞ ብእሴ።") },
        { id: "G3.3b", kind: "choose", prompt: T("ተቀትለ አንበሳ. What does it say?", "ተቀትለ አንበሳ። እንታይ ይብል?", "ተቀትለ አንበሳ። ምን ይላል?"), choices: [
          yes(T("A lion was killed.", "ኣንበሳ ተቐትለ።", "አንበሳ ተገደለ።")),
          no(T("He killed a lion.", "ንኣንበሳ ቀተለ።", "አንበሳን ገደለ።"), T("That is ቀተለ አንበሳ. The noun looks the same; the verb makes the difference.", "እዚ ቀተለ አንበሳ እዩ። እቲ ስም ሓደ እዩ ዝመስል፤ እቲ ግሲ ግን ይፈልዮ።", "ይህ ቀተለ አንበሳ ነው። ስሙ አንድ ይመስላል፤ ግሱ ግን ይለየዋል።")),
          no(T("A lion killed.", "ኣንበሳ ቀተለ (ንሰብ)።", "አንበሳ ገደለ (ሰውን)።"), T("ተቀትለ is “was killed”, not “killed”: it was done to the lion.", "ተቀትለ «ተቐትለ» እዩ እምበር «ቀተለ» ኣይኮነን፦ እቲ ቅትለት ኣብ ልዕሊ እቲ ኣንበሳ እዩ።", "ተቀትለ «ተገደለ» ነው እንጂ «ገደለ» አይደለም፦ የተገደለው አንበሳው ነው።")),
        ] },
        { id: "G3.3c", kind: "choose", prompt: T("ተከለ ___. “He pitched the tent.”", "ተከለ ___። «ነቲ ድንኳን ተኸሎ።»", "ተከለ ___። «ድንኳኑን ተከለ።»"), choices: [
          yes("ደብተራ", T("ራ is ራብዕ: it does not change.", "ራ ራብዕ እዩ፦ ኣይቕየርን።", "ራ ራብዕ ነው፦ አይለወጥም።")),
          no("ደብተረ", T("Only ሳድስ turns to ግእዝ. This word ends in ራብዕ.", "ናብ ግእዝ ዝቕየር ሳድስ እዩ። እዚ ቃል ግን ብራብዕ ይውድእ።", "ወደ ግእዝ የሚለወጠው ሳድስ ነው። ይህ ቃል ግን በራብዕ ይጨርሳል።")),
          no("ደብተሬ", T("Only ሣልስ turns to ኃምስ. This word ends in ራብዕ.", "ናብ ኃምስ ዝቕየር ሣልስ እዩ። እዚ ቃል ግን ብራብዕ ይውድእ።", "ወደ ኃምስ የሚለወጠው ሣልስ ነው። ይህ ቃል ግን በራብዕ ይጨርሳል።")),
        ] },
        { id: "G3.3d", kind: "mark", prompt: T("One of these changes when somebody builds it. Tap it.", "ካብዚኦም ሓደ፣ ሰብ ምስ ዝሃንጾ፣ ይቕየር። ጠውቖ።", "ከእነዚህ አንዱ፣ ሰው ሲሠራው፣ ይለወጣል። ተጫነው።"), words: [{ g: "ቤትየ" }, { g: "ቤቱ", on: true }, { g: "ቤታ" }, { g: "ቤቶሙ" }], why: T("ሐነጸ ቤቶ, he built his house. “My”, “her” and “their” keep their ending.", "ሐነጸ ቤቶ፣ ቤቱ ሃነጸ። ናተይ፣ ናታን ናቶምን ኣይቕየሩን።", "ሐነጸ ቤቶ፣ ቤቱን ሠራ። «የእኔ»፣ «የእሷ» እና «የእነሱ» አይለወጡም።") },
        { id: "G3.3f", kind: "endings", n: 4, fixed: 2, words: Object.keys(NOUNS) },
      ],
    },
    {
      id: "G3.4",
      goal: T("A person's name takes ሀ", "ስም ሰብ «ሀ» ይውስኽ", "የሰው ስም «ሀ» ይጨምራል"),
      ref: "ነገረ ቅኔ 22 · ፈለገ ግስ 641–642 · ሠረገላ 3 (ፈነወ ሙሴሀ …) · ቅኔ ቍንቍኔ 71 (ሐና ወለደት …)",
      blocks: [
        text("The name of a person does not change inside. It takes ሀ at the end.", "ስም ሰብ ውሽጡ ኣይቕየርን። ኣብ መወዳእታኡ «ሀ» ይውስኽ።", "የሰው ስም በውስጡ አይለወጥም። በመጨረሻው «ሀ» ይጨምራል።"),
        line([w("ሐና", "Hanna", "ሃና", "ሐና"), w("ወለደት", "bore", "ወለደት", "ወለደች"), w("ማርያምሀ", "Mary", "ንማርያም", "ማርያምን")], T("Hanna bore Mary.", "ሃና ንማርያም ወለደታ።", "ሐና ማርያምን ወለደች።")),
        text("Names and common nouns can stand side by side, each with its own ending:", "ስም ሰብን ካልእ ስምን ጐኒ ንጐኒ ክቖሙ ይኽእሉ፣ ነፍሲ ወከፎም ምስ መወዳእታኦም፦", "የሰው ስምና ሌላ ስም ጎን ለጎን ሊቆሙ ይችላሉ፣ እያንዳንዳቸው በየመድረሻቸው፦"),
        line([w("ፈነወ", "he sent", "ለኣኸ", "ላከ"), w("ሙሴሀ", "Moses", "ንሙሴ", "ሙሴን"), w("ገብሮ", "his servant", "ንባርያኡ", "ባሪያውን"), w("ወአሮንሀ", "and Aaron", "ንኣሮን ድማ", "አሮንንም"), w("ኅሩዮ", "his chosen one", "ነቲ ዝሓረዮ", "የመረጠውን")], T("He sent Moses his servant, and Aaron his chosen one.", "ንሙሴ ባርያኡን ንኣሮን ሕሩዩን ለኣኸ።", "ባሪያውን ሙሴንና ምርጡን አሮንን ላከ።")),
        text("All four words are ተሳቢ of ፈነወ: ሙሴ and አሮን took ሀ; ገብሩ and ኅሩዩ turned from ካዕብ to ሳብዕ.", "ኣርባዕቲኦም ተሳቢ ናይ ፈነወ እዮም፦ ሙሴን አሮንን «ሀ» ወሰኹ፤ ገብሩን ኅሩዩን ካብ ካዕብ ናብ ሳብዕ ተቐየሩ።", "አራቱም የፈነወ ተሳቢ ናቸው፦ ሙሴና አሮን «ሀ» ጨመሩ፤ ገብሩና ኅሩዩ ከካዕብ ወደ ሳብዕ ተለወጡ።"),
        text("Two kinds of name take no ሀ. Names of a whole people or host take ግእዝ: እስራኤል → እስራኤለ, ኪሩቤል → ኪሩቤለ. Names made of two joined words, such as ተክለሃይማኖት, stay as they are.", "ክልተ ዓይነት ስማት «ሀ» ኣይውስኹን። ስም ሕዝቢ ወይ ጭፍራ ናብ ግእዝ ይቕየር፦ እስራኤል → እስራኤለ፣ ኪሩቤል → ኪሩቤለ። ካብ ክልተ ዝተጻመዱ ቃላት ዝቖመ ስም፣ ከም ተክለሃይማኖት፣ ከምዘለዎ ይተርፍ።", "ሁለት ዓይነት ስሞች «ሀ» አይጨምሩም። የሕዝብ ወይም የጭፍራ ስም ወደ ግእዝ ይለወጣል፦ እስራኤል → እስራኤለ፣ ኪሩቤል → ኪሩቤለ። ከሁለት ቃላት ተናብቦ የቆመ ስም፣ እንደ ተክለሃይማኖት፣ እንዳለ ይቀራል።"),
        note("Some teachers write ሃ for a woman: ማርያምሃ. Most scholars do not accept this and write ሀ for all.", "ገለ መምህራን ንሰበይቲ «ሃ» ይጽሕፉ፦ ማርያምሃ። መብዛሕትኦም ሊቃውንቲ ግን ኣይቅበልዎን፤ ንኹሉ «ሀ» ይጽሕፉ።", "አንዳንድ መምህራን ለሴት «ሃ» ይጽፋሉ፦ ማርያምሃ። አብዛኞቹ ሊቃውንት ግን አይቀበሉትም፤ ለሁሉም «ሀ» ይጽፋሉ።"),
      ],
      questions: [
        { id: "G3.4a", kind: "choose", prompt: T("ሐና ወለደት ማርያምሀ. Who was born?", "ሐና ወለደት ማርያምሀ። እታ ዝተወልደት መን እያ?", "ሐና ወለደት ማርያምሀ። የተወለደችው ማን ናት?"), choices: [
          yes("ማርያም", T("ሀ marks her as the ተሳቢ.", "«ሀ» ተሳቢ ምዃና ትነግር።", "«ሀ» ተሳቢ መሆኗን ይናገራል።")),
          no("ሐና", T("ሐና has no ሀ added: she is the ባለቤት, the one who bore.", "ሐና «ሀ» ኣይወሰኸትን፦ ባለቤት እያ፣ እታ ዝወለደት።", "ሐና «ሀ» አልጨመረችም፦ ባለቤት ናት፣ የወለደችው።")),
        ] },
        { id: "G3.4b", kind: "choose", prompt: T("አምላክ ፈነወ ___ ወአሮንሀ. “God sent Moses and Aaron.”", "አምላክ ፈነወ ___ ወአሮንሀ። «ኣምላኽ ንሙሴን ንኣሮንን ለኣኸ።»", "አምላክ ፈነወ ___ ወአሮንሀ። «አምላክ ሙሴንና አሮንን ላከ።»"), choices: [
          yes("ሙሴሀ", T("A person who was sent: ሀ, just like አሮንሀ.", "ዝተላእከ ሰብ፦ ሀ፣ ከም አሮንሀ።", "የተላከ ሰው፦ ሀ፣ እንደ አሮንሀ።")),
          no("ሙሴ", T("ኃምስ keeps its ending in common nouns, but a person's name must take ሀ.", "ኃምስ ኣብ ካልእ ስማት ኣይቕየርን፤ ስም ሰብ ግን «ሀ» ክውስኽ ኣለዎ።", "ኃምስ በሌሎች ስሞች አይለወጥም፤ የሰው ስም ግን «ሀ» መጨመር አለበት።")),
          no("ሙሰ", T("A name does not change inside. It only takes ሀ.", "ስም ሰብ ውሽጡ ኣይቕየርን፤ «ሀ» ጥራይ ይውስኽ።", "የሰው ስም በውስጡ አይለወጥም፤ «ሀ» ብቻ ይጨምራል።")),
        ] },
        { id: "G3.4c", kind: "mark", prompt: T("ፈነወ ሙሴሀ ገብሮ ወአሮንሀ ኅሩዮ. Tap every noun and name in ገቢር.", "ፈነወ ሙሴሀ ገብሮ ወአሮንሀ ኅሩዮ። ንኹሎም ብገቢር ዘለዉ ስማት ጠውቖም።", "ፈነወ ሙሴሀ ገብሮ ወአሮንሀ ኅሩዮ። በገቢር ያሉትን ስሞች ሁሉ ተጫን።"), words: [{ g: "ፈነወ" }, { g: "ሙሴሀ", on: true }, { g: "ገብሮ", on: true }, { g: "ወአሮንሀ", on: true }, { g: "ኅሩዮ", on: true }], why: T("Whom did he send? All four words answer. ፈነወ is the verb that draws them.", "ንመን ለኣኸ? ኣርባዕቲኦም ቃላት ይምልሱ። ፈነወ እቲ ዝስሕቦም ግሲ እዩ።", "ማንን ላከ? አራቱም ቃላት ይመልሳሉ። ፈነወ የሚስባቸው ግስ ነው።") },
        { id: "G3.4d", kind: "match", prompt: T("What does each name take in ገቢር?", "ነፍሲ ወከፍ ስም ብገቢር እንታይ ይገብር?", "እያንዳንዱ ስም በገቢር ምን ይሆናል?"), pairs: [["ዳዊት", T("takes ሀ", "«ሀ» ይውስኽ", "«ሀ» ይጨምራል")], ["እስራኤል", T("turns to ግእዝ", "ናብ ግእዝ ይቕየር", "ወደ ግእዝ ይለወጣል")], ["ተክለሃይማኖት", T("does not change", "ኣይቕየርን", "አይለወጥም")]], why: T("One person: ሀ. A people: ግእዝ. A name of two joined words: no change.", "ሓደ ሰብ፦ ሀ። ሕዝቢ፦ ግእዝ። ካብ ክልተ ቃላት ዝተጻመደ ስም፦ ኣይቕየርን።", "አንድ ሰው፦ ሀ። ሕዝብ፦ ግእዝ። ከሁለት ቃላት የተናበበ ስም፦ አይለወጥም።") },
      ],
    },
    {
      id: "G3.5",
      goal: T("Names of places", "ስማት ቦታ", "የቦታ ስሞች"),
      ref: "ቅኔ ቍንቍኔ 71 · ፈለገ ግስ 641 (ዐርገ … ኢየሩሳሌም) · ነገረ ቅኔ 23",
      blocks: [
        text("A country or a city takes no ሀ. Look at its letters. If every one is ሳድስ, the last turns to ግእዝ:", "ሃገር ወይ ከተማ «ሀ» ኣይውስኽን። ነቶም ፊደላቱ ርአ። ኵሎም ሳድስ እንተ ኾይኖም፣ እቲ ናይ መወዳእታ ናብ ግእዝ ይቕየር፦", "አገር ወይም ከተማ «ሀ» አይጨምርም። ፊደላቱን ተመልከት። ሁሉም ሳድስ ከሆኑ የመጨረሻው ወደ ግእዝ ይለወጣል፦"),
        { type: "rows", rows: [["ግብፅ → ግብፀ", T("Egypt", "ግብጺ", "ግብፅ")], ["ሕንድ → ሕንደ", T("India", "ህንዲ", "ሕንድ")], ["ጽርዕ → ጽርዐ", T("Greece", "ግሪኽ", "ግሪክ")], ["ምስር → ምስረ", T("Misr, another name of Egypt", "ምስር፣ ካልእ ስም ግብጺ", "ምስር፣ ሌላው የግብፅ ስም")]] },
        text("Other place names can serve both ways without changing:", "ካልኦት ስማት ቦታ ከይተቐየሩ ንኽልቲኡ የገልግሉ፦", "ሌሎች የቦታ ስሞች ሳይለወጡ ለሁለቱም ያገለግላሉ፦"),
        line([w("ዐርገ", "went up", "ደየበ", "ወጣ"), w("እግዚእ ኢየሱስ", "the Lord Jesus", "ጐይታ ኢየሱስ", "ጌታ ኢየሱስ"), w("ኢየሩሳሌም", "to Jerusalem", "ናብ ኢየሩሳሌም", "ወደ ኢየሩሳሌም"), w("ወዐደወ", "and crossed", "ተሳገረ ድማ", "ተሻገረም"), w("ዮርዳኖስ", "the Jordan", "ንዮርዳኖስ", "ዮርዳኖስን")], T("The Lord Jesus went up to Jerusalem and crossed the Jordan.", "ጐይታ ኢየሱስ ናብ ኢየሩሳሌም ደየበ፣ ንዮርዳኖስ ድማ ተሳገሮ።", "ጌታ ኢየሱስ ወደ ኢየሩሳሌም ወጣ፤ ዮርዳኖስንም ተሻገረ።")),
        text("Notice ኢየሩሳሌም: the place someone goes to can stand beside the verb as a ተሳቢ too, with no word for “to”.", "ንኢየሩሳሌም ኣስተውዕል፦ ሰብ ዝኸዶ ቦታ'ውን ከም ተሳቢ ኣብ ጐኒ ግሲ ክቐውም ይኽእል፣ «ናብ» ዝብል ቃል ከይሃለወ።", "ኢየሩሳሌምን አስተውል፦ ሰው የሚሄድበት ቦታም እንደ ተሳቢ በግሱ አጠገብ ሊቆም ይችላል፣ «ወደ» የሚል ቃል ሳይኖር።"),
        note("Teachers differ on some of these, such as ሮም and ባቢሎን. Some leave them unchanged; others also allow ግእዝ: ሮም or ሮመ, ባቢሎን or ባቢሎነ.", "ኣብ ገለ ካብዚኦም፣ ከም ሮምን ባቢሎንን፣ መምህራን ይፈላለዩ። ገሊኦም ከይተቐየሩ ይሓድግዎም፤ ካልኦት ግን ብግእዝ'ውን ይቕበልዎም፦ ሮም ወይ ሮመ፣ ባቢሎን ወይ ባቢሎነ።", "ከእነዚህ በአንዳንዶቹ፣ እንደ ሮምና ባቢሎን፣ መምህራን ይለያያሉ። አንዳንዶቹ ሳይለውጡ ይተዋቸዋል፤ ሌሎቹ ግን በግእዝም ይቀበሏቸዋል፦ ሮም ወይም ሮመ፣ ባቢሎን ወይም ባቢሎነ።"),
      ],
      questions: [
        { id: "G3.5a", kind: "mark", prompt: T("Tap the places whose name is ሳድስ all through.", "ነቶም ኵሎም ፊደላቶም ሳድስ ዝኾኑ ስማት ቦታ ጠውቖም።", "ፊደላቸው ሁሉ ሳድስ የሆኑትን የቦታ ስሞች ተጫን።"), words: [{ g: "ግብፅ", on: true }, { g: "ዮርዳኖስ" }, { g: "ሕንድ", on: true }, { g: "ኢየሩሳሌም" }, { g: "ምስር", on: true }], why: T("These three turn to ግእዝ in ገቢር: ግብፀ, ሕንደ, ምስረ.", "እዞም ሰለስተ ብገቢር ናብ ግእዝ ይቕየሩ፦ ግብፀ፣ ሕንደ፣ ምስረ።", "እነዚህ ሦስቱ በገቢር ወደ ግእዝ ይለወጣሉ፦ ግብፀ፣ ሕንደ፣ ምስረ።") },
        { id: "G3.5b", kind: "choose", prompt: T("ግብፅ, Egypt. Which is its ገቢር?", "ግብፅ፣ ግብጺ። ገቢሩ ኣየናይ እዩ?", "ግብፅ። ገቢሩ የትኛው ነው?"), choices: [
          yes("ግብፀ", T("Every letter is ሳድስ, so the last turns to ግእዝ.", "ኵሎም ፊደላት ሳድስ እዮም፤ ስለዚ እቲ ናይ መወዳእታ ናብ ግእዝ ይቕየር።", "ፊደላቱ ሁሉ ሳድስ ናቸው፤ ስለዚህ የመጨረሻው ወደ ግእዝ ይለወጣል።")),
          no("ግብፅሀ", T("ሀ is for the name of a person, not of a country.", "«ሀ» ንስም ሰብ እዩ፣ ንስም ሃገር ኣይኮነን።", "«ሀ» ለሰው ስም ነው እንጂ ለአገር ስም አይደለም።")),
          no("ግብፅ", T("Most other places keep their form, but one that is all ሳድስ changes.", "መብዛሕትኡ ካልእ ስም ቦታ ከምዘለዎ ይተርፍ፤ ኵሉ ሳድስ ዝኾነ ግን ይቕየር።", "አብዛኛው ሌላ የቦታ ስም እንዳለ ይቀራል፤ ሁሉ ሳድስ የሆነ ግን ይለወጣል።")),
        ] },
        { id: "G3.5c", kind: "choose", prompt: T("ዐርገ እግዚእ ኢየሱስ ኢየሩሳሌም ወዐደወ ዮርዳኖስ. What did he cross?", "ዐርገ እግዚእ ኢየሱስ ኢየሩሳሌም ወዐደወ ዮርዳኖስ። እንታይ ተሳገረ?", "ዐርገ እግዚእ ኢየሱስ ኢየሩሳሌም ወዐደወ ዮርዳኖስ። ምንን ተሻገረ?"), choices: [
          yes("ዮርዳኖስ", T("It stands beside ዐደወ, he crossed, as its ተሳቢ, unchanged.", "ኣብ ጐኒ ዐደወ (ተሳገረ) ከም ተሳቢኡ ቈይሙ ኣሎ፣ ከይተቐየረ።", "በዐደወ (ተሻገረ) አጠገብ እንደ ተሳቢው ቆሟል፣ ሳይለወጥ።")),
          no("ኢየሩሳሌም", T("That goes with ዐርገ: he went up to Jerusalem.", "እዚ ምስ ዐርገ ይኸይድ፦ ናብ ኢየሩሳሌም ደየበ።", "ይህ ከዐርገ ጋር ይሄዳል፦ ወደ ኢየሩሳሌም ወጣ።")),
          no("እግዚእ ኢየሱስ", T("He is the ባለቤት: the one who crossed.", "ንሱ ባለቤት እዩ፦ እቲ ዝተሳገረ።", "እርሱ ባለቤት ነው፦ የተሻገረው።")),
        ] },
        { id: "G3.5d", kind: "match", prompt: T("What does each take in ገቢር?", "ነፍሲ ወከፎም ብገቢር እንታይ ይገብሩ?", "እያንዳንዱ በገቢር ምን ይሆናል?"), pairs: [["ሙሴ", T("takes ሀ", "«ሀ» ይውስኽ", "«ሀ» ይጨምራል")], ["ሕንድ", T("turns to ግእዝ", "ናብ ግእዝ ይቕየር", "ወደ ግእዝ ይለወጣል")], ["ደብተራ", T("does not change", "ኣይቕየርን", "አይለወጥም")]], why: T("ሙሴሀ, a person. ሕንደ, a place all in ሳድስ. ደብተራ ends in ራብዕ.", "ሙሴሀ፣ ሰብ። ሕንደ፣ ኵሉ ሳድስ ዝኾነ ቦታ። ደብተራ ብራብዕ ይውድእ።", "ሙሴሀ፣ ሰው። ሕንደ፣ ሁሉ ሳድስ የሆነ ቦታ። ደብተራ በራብዕ ይጨርሳል።") },
      ],
    },
    {
      id: "G3.6",
      goal: T("When the verb is done-to: “was eaten”", "ግሲ ተገብሮ፦ «ተበልዐ»", "የተገብሮ ግስ፦ «ተበላ»"),
      ref: "ሞያ 100 (በአፈ ጴጥሮስ …፣ ተቀድሐ ማይ …) · ፈለገ ግስ 639 · ነገረ ቅኔ 14–19",
      blocks: [
        text("A verb too can be ገቢር or ተገብሮ. በልዐ, he ate, is ገቢር: it draws a ተሳቢ. ተበልዐ, it was eaten, is ተገብሮ: it draws none. The added ተ in front is the common sign.", "ግሲ'ውን ገቢር ወይ ተገብሮ ይኸውን። በልዐ ገቢር እዩ፦ ተሳቢ ይስሕብ። ተበልዐ ተገብሮ እዩ፦ ተሳቢ ኣይስሕብን። እታ ኣብ ቅድሚኡ ዝተወሰኸት «ተ» እታ ልምድቲ ምልክቱ እያ።", "ግስም ገቢር ወይም ተገብሮ ይሆናል። በልዐ፣ በላ፣ ገቢር ነው፦ ተሳቢ ይስባል። ተበልዐ፣ ተበላ፣ ተገብሮ ነው፦ ተሳቢ አይስብም። በፊቱ የተጨመረችው «ተ» የተለመደች ምልክቱ ናት።"),
        { type: "rows", rows: [["ሐነጸ ቤተ · ተሐንጸ ቤት", T("he built a house · a house was built", "ቤት ሃነጸ · ቤት ተሃንጸ", "ቤትን ሠራ · ቤት ተሠራ")], ["ቀተለ ከይሴ · ተቀትለ ከይሲ", T("he killed the serpent · the serpent was killed", "ነቲ ተመን ቀተሎ · እቲ ተመን ተቐትለ", "እባቡን ገደለ · እባቡ ተገደለ")], ["ቀተለ ፀሮ · ተቀትለ ፀሩ", T("he killed his enemy · his enemy was killed", "ንጸላኢኡ ቀተለ · ጸላኢኡ ተቐትለ", "ጠላቱን ገደለ · ጠላቱ ተገደለ")]] },
        text("But ተ is a sign, not a proof. In some verbs it belongs to the verb itself. ተከለ, he planted, is ገቢር, and its ተገብሮ is ተተክለ. አብርሃም ተወክፈ ነግደ, Abraham received a guest, has a ተ and still draws a ተሳቢ. And verbs such as ሞተ, he died, draw no ተሳቢ though nothing was added. So ask what the verb means: does the ባለቤት do it to someone or something else?", "«ተ» ግን ምልክት እያ እምበር መረጋገጺ ኣይኮነትን። ኣብ ገለ ግስታት ናይቲ ግሲ ባዕሉ እያ። ተከለ ገቢር እዩ፤ ተገብሮኡ ተተክለ እዩ። አብርሃም ተወክፈ ነግደ፣ ኣብርሃም ጋሻ ተቐበለ፣ «ተ» ኣላቶ፣ ግን ተሳቢ ይስሕብ። ከም ሞተ ዝበሉ ግስታት ድማ ዋላ ሓንቲ ከይተወሰኾም ተሳቢ ኣይስሕቡን። ስለዚ ነቲ ትርጕም ሕተት፦ እቲ ባለቤት ኣብ ልዕሊ ካልእ ሰብ ወይ ነገር ድዩ ዝገብሮ?", "«ተ» ግን ምልክት ናት እንጂ ማረጋገጫ አይደለችም። በአንዳንድ ግሶች የግሱ የራሱ ናት። ተከለ ገቢር ነው፤ ተገብሮው ተተክለ ነው። አብርሃም ተወክፈ ነግደ፣ አብርሃም እንግዳን ተቀበለ፣ «ተ» አለው፤ ግን ተሳቢ ይስባል። እንደ ሞተ ያሉ ግሶች ደግሞ ምንም ሳይጨመርባቸው ተሳቢ አይስቡም። ስለዚህ ትርጕሙን ጠይቅ፦ ባለቤቱ በሌላ ሰው ወይም ነገር ላይ ያደርገዋል?"),
        text("See what happened to the noun in the three pairs above. The word that was ተሳቢ has become the ባለቤት, so it goes back to its plain form: ቤተ → ቤት. With such a verb the ባለቤት is the one it was done to, not the one who did it.", "ኣብቶም ኣብ ላዕሊ ዘለዉ ሰለስተ ጽምዲ እቲ ስም እንታይ ከም ዝኾነ ርአ። ተሳቢ ዝነበረ ቃል ባለቤት ኮይኑ፤ ስለዚ ናብ መበቈላዊ መልክዑ ይምለስ፦ ቤተ → ቤት። ምስ ከምዚ ዝበለ ግሲ፣ ባለቤት እቲ ዝተገብሮ እዩ፣ እቲ ዝገበረ ኣይኮነን።", "ከላይ ባሉት ሦስት ጥንዶች ስሙ ምን እንደሆነ ተመልከት። ተሳቢ የነበረው ቃል ባለቤት ሆኗል፤ ስለዚህ ወደ መጀመሪያ መልኩ ይመለሳል፦ ቤተ → ቤት። እንዲህ ካለው ግስ ጋር ባለቤት የተደረገበት ነው እንጂ ያደረገው አይደለም።"),
        text("And the one who did it? They can still be named, with በ, by:", "እቲ ዝገበረኸ? ብ«በ» ገና ክጥቀስ ይኽእል፦", "ያደረገውስ? በ«በ» አሁንም ሊጠራ ይችላል፦"),
        line([w("ተቀድሐ", "was drawn", "ተቐድሐ", "ተቀዳ"), w("ማይ", "water", "ማይ", "ውሃ"), w("በድንግል", "by the Virgin", "ብድንግል", "በድንግል")], T("Water was drawn by the Virgin.", "ማይ ብድንግል ተቐድሐ።", "ውሃ በድንግል ተቀዳ።")),
        line([w("በአፈ ጴጥሮስ", "by the mouth of Peter", "ብኣፍ ጴጥሮስ", "በጴጥሮስ አፍ"), w("ተበልዐ", "was eaten", "ተበልዐ", "ተበላ"), w("ኅብስት", "bread", "ሕብስቲ", "እንጀራ")], T("Bread was eaten by the mouth of Peter.", "ሕብስቲ ብኣፍ ጴጥሮስ ተበልዐ።", "እንጀራ በጴጥሮስ አፍ ተበላ።")),
        note("Inside, the verb may change as well: ቀተለ but ተቀትለ, ሐነጸ but ተሐንጸ. How to make these forms is taught later. For now it is enough to know them when you see them.", "እቲ ግሲ ኣብ ውሽጡ'ውን ክቕየር ይኽእል፦ ቀተለ ግን ተቀትለ፣ ሐነጸ ግን ተሐንጸ። ኣሰራርሓኡ ጸኒሑ ክትመሃሮ ኢኻ። ንሕጂ ምስ ረኣኻዮም ምልላዮም ይኣክል።", "ግሱ በውስጡም ሊለወጥ ይችላል፦ ቀተለ ግን ተቀትለ፣ ሐነጸ ግን ተሐንጸ። አሠራሩን በኋላ ትማረዋለህ። ለአሁኑ ስታያቸው መለየት ይበቃል።"),
      ],
      questions: [
        { id: "G3.6a", kind: "match", prompt: T("What does each line say?", "ነፍሲ ወከፍ ሓረግ እንታይ ይብል?", "እያንዳንዱ ሐረግ ምን ይላል?"), pairs: [["ቀተለ ብእሴ", T("He killed a man.", "ንሰብኣይ ቀተለ።", "ሰውን ገደለ።")], ["ተቀትለ ብእሲ", T("A man was killed.", "ሰብኣይ ተቐትለ።", "ሰው ተገደለ።")], ["ቀተለ አንበሳ", T("He killed a lion.", "ንኣንበሳ ቀተለ።", "አንበሳን ገደለ።")], ["ተቀትለ አንበሳ", T("A lion was killed.", "ኣንበሳ ተቐትለ።", "አንበሳ ተገደለ።")]], why: T("ተቀትለ is “was killed”: its noun is the ባለቤት, ብእሲ. ቀተለ is “he killed”: its noun is the ተሳቢ, ብእሴ. አንበሳ looks the same in both.", "ተቀትለ «ተቐትለ» እዩ፦ ስሙ ባለቤት እዩ፣ ብእሲ። ቀተለ «ንሱ ቀተለ» እዩ፦ ስሙ ተሳቢ እዩ፣ ብእሴ። አንበሳ ብክልቲኡ ሓደ ይመስል።", "ተቀትለ «ተገደለ» ነው፦ ስሙ ባለቤት ነው፣ ብእሲ። ቀተለ «ገደለ» ነው፦ ስሙ ተሳቢ ነው፣ ብእሴ። አንበሳ በሁለቱም አንድ ይመስላል።") },
        { id: "G3.6b", kind: "choose", prompt: T("___ ቤት. “A house was built.”", "___ ቤት። «ቤት ተሃንጸ።»", "___ ቤት። «ቤት ተሠራ።»"), choices: [
          yes("ተሐንጸ", T("ቤት is plain, so it is the ባለቤት: it was built.", "ቤት ኣይተቐየረን፤ ስለዚ ባለቤት እዩ፦ ተሃንጸ።", "ቤት አልተለወጠም፤ ስለዚህ ባለቤት ነው፦ ተሠራ።")),
          no("ሐነጸ", T("“He built” draws a ተሳቢ: it would need ቤተ.", "ሐነጸ ተሳቢ ይስሕብ፦ ቤተ ምደለየ።", "ሐነጸ ተሳቢ ይስባል፦ ቤተ ያስፈልገው ነበር።")),
          no("ሐነጸት", T("“She built” also draws a ተሳቢ: ሐነጸት ቤተ.", "ሐነጸት'ውን ተሳቢ ይስሕብ፦ ሐነጸት ቤተ።", "ሐነጸትም ተሳቢ ይስባል፦ ሐነጸት ቤተ።")),
        ] },
        { id: "G3.6c", kind: "mark", prompt: T("በአፈ ጴጥሮስ ተበልዐ ኅብስት. Ask ተበልዐ “what was eaten?” and tap the ባለቤት.", "በአፈ ጴጥሮስ ተበልዐ ኅብስት። ንተበልዐ «እንታይ ተበልዐ?» ኢልካ ሕተቶ እሞ ነቲ ባለቤት ጠውቖ።", "በአፈ ጴጥሮስ ተበልዐ ኅብስት። ተበልዐን «ምን ተበላ?» ብለህ ጠይቅና ባለቤቱን ተጫን።"), words: [{ g: "በአፈ ጴጥሮስ" }, { g: "ተበልዐ" }, { g: "ኅብስት", on: true }], why: T("The bread was eaten, so ኅብስት is the ባለቤት of ተበልዐ. Peter ate it, but here he stands behind በ.", "ዝተበልዐ እቲ ሕብስቲ እዩ፤ ስለዚ ባለቤት ናይ ተበልዐ ኅብስት እዩ። ዝበልዖ ጴጥሮስ እዩ፤ ኣብዚ ግን ምስ «በ» ቈይሙ ኣሎ።", "የተበላው እንጀራው ነው፤ ስለዚህ የተበልዐ ባለቤት ኅብስት ነው። የበላው ጴጥሮስ ነው፤ እዚህ ግን ከ«በ» ጋር ቆሟል።") },
        { id: "G3.6d", kind: "mend", before: "በድንግል ተቀድሐ", word: "ማይ", want: "tegebro", prompt: T("Put back the last letter: “Water was drawn by the Virgin.”", "ነቲ ናይ መወዳእታ ፊደል መልሶ፦ «ማይ ብድንግል ተቐድሐ።»", "የመጨረሻውን ፊደል መልስ፦ «ውሃ በድንግል ተቀዳ።»") },
        { id: "G3.6e", kind: "mend", before: "ጳውሎስ ሰበከ", word: "ወንጌል", want: "gebir", prompt: T("And this one: “Paul taught the Gospel.”", "እዚ'ውን፦ «ጳውሎስ ወንጌል ሰበኸ።»", "ይህንም፦ «ጳውሎስ ወንጌልን አስተማረ።»") },
        { id: "G3.6g", kind: "choose", prompt: T("One of these lines is wrong. Which?", "ካብዞም ሓረጋት ሓደ ጌጋ እዩ። ኣየናይ?", "ከእነዚህ ሐረጎች አንዱ ስሕተት ነው። የትኛው?"), choices: [
          yes("ተቀትለ ከይሴ", T("With ተቀትለ the serpent is the ባለቤት: ተቀትለ ከይሲ. Or else ቀተለ ከይሴ, “he killed the serpent”.", "ምስ ተቀትለ እቲ ተመን ባለቤት እዩ፦ ተቀትለ ከይሲ። ወይ ድማ ቀተለ ከይሴ፣ «ነቲ ተመን ቀተሎ»።", "ከተቀትለ ጋር እባቡ ባለቤት ነው፦ ተቀትለ ከይሲ። ወይም ቀተለ ከይሴ፣ «እባቡን ገደለ»።")),
          no("ተዘብጠ ከበሮ", T("This is right: the drum was beaten. ሮ, ሳብዕ, serves both.", "እዚ ልክዕ እዩ፦ ከበሮ ተሃርመ። ሮ፣ ሳብዕ፣ ንኽልቲኡ ይኸውን።", "ይህ ትክክል ነው፦ ከበሮ ተመታ። ሮ፣ ሳብዕ፣ ለሁለቱም ይሆናል።")),
          no("ሐነጸት ቤታ", T("This is right: she built her house. “Her house” keeps its ending.", "እዚ ልክዕ እዩ፦ ንሳ ቤታ ሃነጸት። ቤታ መወዳእታኡ ኣይቅይርን።", "ይህ ትክክል ነው፦ እሷ ቤቷን ሠራች። ቤታ መድረሻውን አይለውጥም።")),
          no("ፈነወ ሙሴሀ", T("This is right: he sent Moses, and the name takes ሀ.", "እዚ ልክዕ እዩ፦ ንሙሴ ለኣኾ፤ እቲ ስም «ሀ» ወሲኹ።", "ይህ ትክክል ነው፦ ሙሴን ላከ፤ ስሙ «ሀ» ጨምሯል።")),
        ] },
      ],
    },
  ],
};
