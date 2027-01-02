// G2, ግስ ፩: the past of a ግስ through the ten መራሕያን (the plan: data/qine-plan/CURRICULUM.md §6, §11.5).
// The forms are made by src/lib/pastTense.js and tested against the 80 printed in ፈለገ ግስ 637–638.
// Example lines were read from the page images; each lesson's ref says where.
// Blocks: forms (a verb for some people), line (word by word), rows, text. Questions: forms (made fresh
// each time), spell (build the form from letters), and choose, mark, match as in Q1.
const T = (en, ti, am) => ({ en, ti, am });
const text = (en, ti, am, more) => ({ type: "text", en, ti, am, ...more });
const note = (en, ti, am) => ({ type: "note", en, ti, am });
const w = (g, en, ti, am) => ({ g, tr: T(en, ti, am) });
const yes = (text, why) => ({ text, right: true, why });
const no = (text, why) => ({ text, why });

const FAR = ["ውእቱ", "ውእቶሙ", "ይእቲ", "ውእቶን"];
const NEAR = ["አንተ", "አንትሙ", "አንቲ", "አንትን"];
const ALL = [...FAR, ...NEAR, "አነ", "ንሕነ"];
const PLAIN = ["ቀደሰ", "ቀተለ", "ተንበለ", "ጦመረ", "ክህለ", "ሴሰየ"]; // none ends in ከ or ነ

export const QETELE = {
  id: "G2",
  level: 2,
  name: "ግስ ፩ · ቀተለ",
  title: T("The past: who did it?", "ሓላፊ ግዜ፦ መን ገበሮ?", "ያለፈ ጊዜ፦ ማን አደረገው?"),
  needs: [{ lesson: "merahut", title: T("The ten persons of a verb", "ዓሰርተ መራሕያን ግሲ", "የግስ አሥሩ መራሕያን") }],
  lessons: [
    {
      id: "G2.1",
      goal: T("A verb is named by “he did”", "ግሲ ብ«ንሱ ገበረ» ይጽዋዕ", "ግስ የሚጠራው «እሱ አደረገ» በሚለው ነው"),
      ref: "ፈለገ ግስ 637 (፩) · ሰገደ፦ ቅኔ ቍንቍኔ 206",
      blocks: [
        text("In a dictionary every ግስ stands in one form: what one man did. ቀተለ, he killed. ቀደሰ, he praised. This is the form of ውእቱ, he.", "ኣብ መዝገበ ቃላት ነፍሲ ወከፍ ግስ ብሓደ መልክዕ እዩ ዝጸሓፍ፦ ሓደ ሰብኣይ ዝገበሮ። ቀተለ። ቀደሰ፣ ኣመስገነ። እዚ መልክዕ ናይ ውእቱ እዩ፣ ናይ ንሱ።", "በመዝገበ ቃላት እያንዳንዱ ግስ በአንድ መልክ ይቆማል፦ አንድ ወንድ ያደረገው። ቀተለ፣ ገደለ። ቀደሰ፣ አመሰገነ። ይህ የውእቱ፣ የእሱ፣ መልክ ነው።"),
        { type: "rows", rows: [["ቀተለ", T("he killed", "ቀተለ", "ገደለ")], ["ቀደሰ", T("he praised", "ኣመስገነ", "አመሰገነ")], ["ጦመረ", T("he wrote", "ጸሓፈ", "ጻፈ")], ["ባረከ", T("he blessed", "ባረኸ", "ባረከ")], ["ሴሰየ", T("he fed", "መገበ", "መገበ")]] },
        text("Look at the last letters: ለ ሰ ረ ከ የ. Every one is ግእዝ, the first of a letter's seven orders. Four of the seven matter in this course:", "ነቶም ናይ መወዳእታ ፊደላት ርአ፦ ለ ሰ ረ ከ የ። ኵሎም ግእዝ እዮም፣ እቲ ቀዳማይ ካብቶም ሸውዓተ ድምጺ ፊደል። ኣብዚ ኮርስ ኣርባዕተ ካብቶም ሸውዓተ የድልዩና፦", "የመጨረሻዎቹን ፊደላት ተመልከት፦ ለ ሰ ረ ከ የ። ሁሉም ግእዝ ናቸው፣ ከፊደል ሰባት ድምፆች የመጀመሪያው። በዚህ ኮርስ ከሰባቱ አራቱ ያስፈልጉናል፦"),
        { type: "rows", rows: [["ለ", T("ግእዝ, the first", "ግእዝ፣ ቀዳማይ", "ግእዝ፣ አንደኛ")], ["ሉ", T("ካዕብ, the second", "ካዕብ፣ ካልኣይ", "ካዕብ፣ ሁለተኛ")], ["ላ", T("ራብዕ, the fourth", "ራብዕ፣ ራብዓይ", "ራብዕ፣ አራተኛ")], ["ል", T("ሳድስ, the sixth", "ሳድስ፣ ሻድሻይ", "ሳድስ፣ ስድስተኛ")]] },
        note("Teachers begin with ቀተለ, the first of the eight model verbs, so this course carries its name. A few special words, such as ሀሎ (there is), go their own way.", "መምህራን ብቀተለ ይጅምሩ፤ ንሱ ቀዳማይ ካብቶም ሸሞንተ ኣርእስተ ግስ እዩ፣ ስለዚ እዚ ኮርስ ብስሙ ይጽዋዕ። ቁሩባት ፍሉያት ቃላት፣ ከም ሀሎ (ኣሎ)፣ ናይ ገዛእ ርእሶም መንገዲ ኣለዎም።", "መምህራን በቀተለ ይጀምራሉ፤ እርሱ ከስምንቱ አርእስተ ግስ የመጀመሪያው ነው፤ ስለዚህ ይህ ኮርስ በስሙ ይጠራል። ጥቂት ልዩ ቃላት፣ እንደ ሀሎ (አለ)፣ የራሳቸው መንገድ አላቸው።"),
      ],
      questions: [
        { id: "G2.1a", kind: "mark", prompt: T("Tap the verbs that stand as a dictionary writes them.", "ነቶም ከም መዝገበ ቃላት ዝተጻሕፉ ግስታት ጠውቖም።", "በመዝገበ ቃላት እንደሚጻፉት ያሉትን ግሶች ተጫን።"), words: [{ g: "ቀደሰ", on: true }, { g: "ቀደሱ" }, { g: "ጦመረ", on: true }, { g: "ጦመረት" }, { g: "ቀተላ" }], why: T("ቀደሰ and ጦመረ end in ግእዝ. The others were done by someone else than ውእቱ.", "ቀደሰን ጦመረን ብግእዝ ይውድኡ። ነቶም ካልኦት ዝገበሮም ካልእ እዩ፣ ውእቱ ኣይኮነን።", "ቀደሰና ጦመረ በግእዝ ይጨርሳሉ። ሌሎቹን ያደረገው ሌላ ነው እንጂ ውእቱ አይደለም።") },
        { id: "G2.1b", kind: "match", prompt: T("Name the order of each letter.", "ነፍሲ ወከፍ ፊደል እንታይ ከም ዝበሃል ንገር።", "እያንዳንዱ ፊደል ምን እንደሚባል ተናገር።"), pairs: [["ሰ", "ግእዝ"], ["ሱ", "ካዕብ"], ["ሳ", "ራብዕ"], ["ስ", "ሳድስ"]], why: T("The names are the same for every letter: ለ ሉ ላ ል, ሰ ሱ ሳ ስ, ረ ሩ ራ ር.", "እቶም ስማት ንኹሉ ፊደል ሓደ እዮም፦ ለ ሉ ላ ል፣ ሰ ሱ ሳ ስ፣ ረ ሩ ራ ር።", "ስሞቹ ለሁሉም ፊደል አንድ ናቸው፦ ለ ሉ ላ ል፣ ሰ ሱ ሳ ስ፣ ረ ሩ ራ ር።") },
        { id: "G2.1c", kind: "choose", prompt: T("What does ቀደሰ say by itself?", "ቀደሰ በይኑ እንታይ ይብል?", "ቀደሰ ብቻውን ምን ይላል?"), choices: [
          yes(T("he praised", "ንሱ ኣመስገነ", "እሱ አመሰገነ"), T("“He” is already inside the verb. No other word is needed.", "'ንሱ' ድሮ ኣብ ውሽጢ እቲ ግሲ ኣሎ። ካልእ ቃል ኣየድልን።", "'እሱ' አስቀድሞ በግሱ ውስጥ አለ። ሌላ ቃል አያስፈልግም።")),
          no(T("to praise", "ምምስጋን", "ማመስገን"), T("An English dictionary names a verb by “to …”. Ge'ez names it by what he did.", "ግእዝ ንግሲ ብ'ምግባር' ኣይኮነን ዝሰምዮ፤ ብዝገበሮ እዩ ዝሰምዮ።", "ግእዝ ግስን የሚጠራው 'ማድረግ' በሚለው ሳይሆን እሱ ባደረገው ነው።")),
          no(T("they praised", "ንሳቶም ኣመስገኑ", "እነሱ አመሰገኑ"), T("For many men the last letter would change. Here it is ግእዝ: one man.", "ንብዙሓት ሰብኡት እቲ ናይ መወዳእታ ፊደል ምተቐየረ። ኣብዚ ግእዝ እዩ፦ ሓደ ሰብኣይ።", "ለብዙ ወንዶች የመጨረሻው ፊደል ይለወጥ ነበር። እዚህ ግእዝ ነው፦ አንድ ወንድ።")),
        ] },
        { id: "G2.1d", kind: "mark", prompt: T("ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ. “A teacher bowed to a teacher at midnight.” Tap the verb.", "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ። «መምህር ንመምህር ኣብ ፍርቂ ለይቲ ሰገደ።» ነቲ ግሲ ጠውቖ።", "ረቢ ሰገደ በመንፈቀ ሌሊት ለረቢ። «መምህር ለመምህር በእኩለ ሌሊት ሰገደ።» ግሱን ተጫን።"), words: [{ g: "ረቢ" }, { g: "ሰገደ", on: true }, { g: "በመንፈቀ ሌሊት" }, { g: "ለረቢ" }], why: T("ሰገደ, he bowed. It tells what was done, and ends in ግእዝ: one man did it.", "ሰገደ። እንታይ ከም ዝተገብረ ይነግር፣ ብግእዝ ድማ ይውድእ፦ ሓደ ሰብኣይ ገበሮ።", "ሰገደ። የተደረገውን ይናገራል፤ በግእዝም ይጨርሳል፦ አንድ ወንድ አደረገው።") },
      ],
    },
    {
      id: "G2.2",
      goal: T("He, she and they", "ንሱ፣ ንሳ፣ ንሳቶም፣ ንሳተን", "እሱ፣ እሷ፣ እነሱ"),
      ref: "ፈለገ ግስ 637 (፩–፬), 641 · ሠረገላ 8",
      blocks: [
        text("The end of the verb tells who did it. Watch only the last letter.", "መወዳእታ ናይቲ ግሲ መን ከም ዝገበሮ ይነግር። ነቲ ናይ መወዳእታ ፊደል ጥራይ ርአ።", "የግሱ መጨረሻ ማን እንዳደረገው ይናገራል። የመጨረሻውን ፊደል ብቻ ተመልከት።"),
        { type: "forms", verbs: ["ቀተለ"], persons: FAR, rules: true },
        text("Three of them in sentences, with ሐነጸ, he built:", "ሰለስተ ካብኣቶም ኣብ ሓረግ፣ ምስ ሐነጸ (ሃነጸ)፦", "ከእነርሱ ሦስቱ በዐረፍተ ነገር፣ በሐነጸ (ሠራ)፦"),
        { type: "rows", rows: [["ሐነጹ ቤቶሙ", T("They (men) built their house.", "ንሳቶም ቤቶም ሃነጹ።", "እነሱ (ወንዶች) ቤታቸውን ሠሩ።")], ["ሐነጸት ቤታ", T("She built her house.", "ንሳ ቤታ ሃነጸት።", "እሷ ቤቷን ሠራች።")], ["ሐነጻ ቤቶን", T("They (women) built their house.", "ንሳተን ቤተን ሃነጻ።", "እነሱ (ሴቶች) ቤታቸውን ሠሩ።")]] },
      ],
      questions: [
        { id: "G2.2a", kind: "match", prompt: T("Who did it?", "መን ገበሮ?", "ማን አደረገው?"), pairs: [["ቀተለ", "ውእቱ"], ["ቀተሉ", "ውእቶሙ"], ["ቀተለት", "ይእቲ"], ["ቀተላ", "ውእቶን"]], why: T("ግእዝ he · ካዕብ they, men · ት she · ራብዕ they, women.", "ግእዝ ንሱ · ካዕብ ንሳቶም · ት ንሳ · ራብዕ ንሳተን።", "ግእዝ እሱ · ካዕብ እነሱ (ወንዶች) · ት እሷ · ራብዕ እነሱ (ሴቶች)።") },
        { id: "G2.2b", kind: "choose", prompt: T("ዮሐንስ ወንጌለ ___. “John taught the Gospel.”", "ዮሐንስ ወንጌለ ___። «ዮሃንስ ወንጌል ሰበኸ።»", "ዮሐንስ ወንጌለ ___። «ዮሐንስ ወንጌልን አስተማረ።»"), choices: [
          yes("ሰበከ", T("John is one man: ግእዝ.", "ዮሃንስ ሓደ ሰብኣይ እዩ፦ ግእዝ።", "ዮሐንስ አንድ ወንድ ነው፦ ግእዝ።")),
          no("ሰበኩ", T("ካዕብ is for ውእቶሙ, many men. John is one.", "ካዕብ ንውእቶሙ እዩ፣ ንብዙሓት ሰብኡት። ዮሃንስ ሓደ እዩ።", "ካዕብ ለውእቶሙ፣ ለብዙ ወንዶች፣ ነው። ዮሐንስ አንድ ነው።")),
          no("ሰበከት", T("ት is for ይእቲ, a woman.", "ት ንይእቲ እያ፣ ንሓንቲ ሰበይቲ።", "ት ለይእቲ፣ ለአንዲት ሴት፣ ነው።")),
          no("ሰበካ", T("ራብዕ is for ውእቶን, many women.", "ራብዕ ንውእቶን እዩ፣ ንብዙሓት ኣንስቲ።", "ራብዕ ለውእቶን፣ ለብዙ ሴቶች፣ ነው።")),
        ] },
        { id: "G2.2c", kind: "choose", prompt: T("ሐነጸት ቤታ. What does it say?", "ሐነጸት ቤታ። እንታይ ይብል?", "ሐነጸት ቤታ። ምን ይላል?"), choices: [
          yes(T("She built her house.", "ንሳ ቤታ ሃነጸት።", "እሷ ቤቷን ሠራች።")),
          no(T("He built his house.", "ንሱ ቤቱ ሃነጸ።", "እሱ ቤቱን ሠራ።"), T("The verb ends in ት: she.", "እቲ ግሲ ብት ይውድእ፦ ንሳ።", "ግሱ በት ይጨርሳል፦ እሷ።")),
          no(T("They (women) built their house.", "ንሳተን ቤተን ሃነጻ።", "እነሱ (ሴቶች) ቤታቸውን ሠሩ።"), T("Many women would be ሐነጻ, in ራብዕ. ት is one woman.", "ንብዙሓት ኣንስቲ ሐነጻ ምዀነ፣ ብራብዕ። ት ሓንቲ ሰበይቲ እያ።", "ለብዙ ሴቶች ሐነጻ ይሆን ነበር፣ በራብዕ። ት አንዲት ሴት ናት።")),
        ] },
        { id: "G2.2s", kind: "spell", verb: "ቀደሰ", person: "ውእቶሙ" },
        { id: "G2.2f", kind: "forms", n: 3, persons: FAR, verbs: PLAIN },
      ],
    },
    {
      id: "G2.3",
      goal: T("You: four kinds", "ንስኻ፣ ንስኺ፣ ንስኻትኩም፣ ንስኻትክን", "አንተ፣ አንቺ፣ እናንተ"),
      ref: "ፈለገ ግስ 637–638 (፭–፰) · ቅኔ ቍንቍኔ 42 (ይቤ መጻእከ …) · 32–33 (አፍቀርከ ጽድቀ)",
      blocks: [
        text("For someone you speak to, two things happen. The last letter turns to ሳድስ, then an ending beginning with ከ is added.", "ንእትዛረቦ ሰብ ክልተ ነገር ይኸውን። እቲ ናይ መወዳእታ ፊደል ናብ ሳድስ ይቕየር፣ ደሓር ብ'ከ' ዝጅምር መወዳእታ ይውሰኽ።", "ለምታናግረው ሰው ሁለት ነገር ይሆናል። የመጨረሻው ፊደል ወደ ሳድስ ይለወጣል፤ ከዚያ በ«ከ» የሚጀምር መድረሻ ይጨመራል።"),
        { type: "forms", verbs: ["ቀተለ"], persons: NEAR },
        text("ከ a man · ክሙ men · ኪ a woman · ክን women.", "ከ ንሓደ ሰብኣይ · ክሙ ንሰብኡት · ኪ ንሓንቲ ሰበይቲ · ክን ንኣንስቲ።", "ከ ለአንድ ወንድ · ክሙ ለወንዶች · ኪ ለአንዲት ሴት · ክን ለሴቶች።"),
        text("Hear all four in one little set: “He said, ‘You came.’”", "ንኣርባዕቲኦም ኣብ ሓጺር ኣብነት ስምዓዮም፦ «'መጺእካ' በለ።»", "አራቱንም በአንድ አጭር ምሳሌ ስማ፦ «'መጣህ' አለ።»"),
        { type: "rows", rows: [["ይቤ መጻእከ", T("to a man", "ንሓደ ሰብኣይ", "ለአንድ ወንድ፦ መጣህ አለ")], ["ይቤ መጻእክሙ", T("to men", "ንሰብኡት", "ለወንዶች፦ መጣችሁ አለ")], ["ይቤ መጻእኪ", T("to a woman", "ንሓንቲ ሰበይቲ", "ለአንዲት ሴት፦ መጣሽ አለ")], ["ይቤ መጻእክን", T("to women", "ንኣንስቲ", "ለሴቶች፦ መጣችሁ አለ")]] },
        note("መጽአ, he came, also changes inside before these endings: ጽ becomes ጻ. That is for a later course; the ending is the same.", "መጽአ፣ 'መጸ'፣ ቅድሚ እዞም መወዳእታታት ኣብ ውሽጡ'ውን ይቕየር፦ ጽ ጻ ይኸውን። እዚ ንዝመጽእ ኮርስ እዩ፤ እቲ መወዳእታ ግን ሓደ እዩ።", "መጽአ፣ መጣ፣ ከእነዚህ መድረሻዎች በፊት በውስጡም ይለወጣል፦ ጽ ጻ ይሆናል። ይህ ለሚቀጥለው ኮርስ ነው፤ መድረሻው ግን አንድ ነው።"),
      ],
      questions: [
        { id: "G2.3a", kind: "match", prompt: T("To whom is it said?", "ንመን እዩ ዝበሃል?", "ለማን ነው የሚባለው?"), pairs: [["ቀተልከ", "አንተ"], ["ቀተልክሙ", "አንትሙ"], ["ቀተልኪ", "አንቲ"], ["ቀተልክን", "አንትን"]], why: T("ሙ at the end is for men, as in አንትሙ. ን is for women, as in አንትን.", "ኣብ መወዳእታ ሙ ንሰብኡት እዩ፣ ከም አንትሙ። ን ድማ ንኣንስቲ፣ ከም አንትን።", "በመጨረሻ ሙ ለወንዶች ነው፣ እንደ አንትሙ። ን ለሴቶች ነው፣ እንደ አንትን።") },
        { id: "G2.3b", kind: "choose", prompt: T("እግዚኦ ___ ጽድቀ. “Lord, you loved righteousness.”", "እግዚኦ ___ ጽድቀ። «ጐይታይ፣ ጽድቂ ኣፍቀርካ።»", "እግዚኦ ___ ጽድቀ። «አቤቱ፣ ጽድቅን ወደድህ።»"), choices: [
          yes("አፍቀርከ", T("The Lord is spoken to: one, ከ.", "እቲ ዝዝረቦ ዘሎ እግዚኣብሔር እዩ፦ ሓደ፣ ከ።", "የሚነገረው ለእግዚአብሔር ነው፦ አንድ፣ ከ።")),
          no("አፍቀረ", T("That is “he loved”. Here he is spoken to, not spoken about.", "እዚ «ንሱ ኣፍቀረ» ማለት እዩ። ኣብዚ ግን ንዕኡ ይዝረቦ ኣሎ፣ ብዛዕባኡ ኣይኮነን።", "ይህ «እሱ ወደደ» ነው። እዚህ ግን ለእርሱ ይነገራል እንጂ ስለ እርሱ አይደለም።")),
          no("አፍቀርክሙ", T("ክሙ is for many men.", "ክሙ ንብዙሓት ሰብኡት እዩ።", "ክሙ ለብዙ ወንዶች ነው።")),
          no("አፍቀርኪ", T("ኪ is for a woman.", "ኪ ንሓንቲ ሰበይቲ እዩ።", "ኪ ለአንዲት ሴት ነው።")),
        ] },
        { id: "G2.3c", kind: "choose", prompt: T("ይቤ መጻእኪ. To whom did he speak?", "ይቤ መጻእኪ። ንመን ተዛረበ?", "ይቤ መጻእኪ። ለማን ተናገረ?"), choices: [
          yes(T("a woman", "ንሓንቲ ሰበይቲ", "ለአንዲት ሴት")),
          no(T("a man", "ንሓደ ሰብኣይ", "ለአንድ ወንድ"), T("To a man: መጻእከ.", "ንሓደ ሰብኣይ፦ መጻእከ።", "ለአንድ ወንድ፦ መጻእከ።")),
          no(T("women", "ንብዙሓት ኣንስቲ", "ለብዙ ሴቶች"), T("To women: መጻእክን.", "ንብዙሓት ኣንስቲ፦ መጻእክን።", "ለብዙ ሴቶች፦ መጻእክን።")),
        ] },
        { id: "G2.3s", kind: "spell", verb: "ጦመረ", person: "አንትሙ" },
        { id: "G2.3f", kind: "forms", n: 3, persons: NEAR, verbs: PLAIN },
      ],
    },
    {
      id: "G2.4",
      goal: T("I and we", "ኣነን ንሕናን", "እኔና እኛ"),
      ref: "ፈለገ ግስ 638 (፱–፲), 641 · ሠረገላ 8 · ዝክረ ሊቃውንት 187 (ኵሎ ኀደግነ)",
      blocks: [
        text("For yourself it goes the same way. The last letter turns to ሳድስ; add ኩ for “I”, and ነ for “we”.", "ንርእስኻ'ውን ከምኡ እዩ። እቲ ናይ መወዳእታ ፊደል ናብ ሳድስ ይቕየር፤ ን«ኣነ» ኩ፣ ን«ንሕና» ነ ወስኽ።", "ለራስህም እንዲሁ ነው። የመጨረሻው ፊደል ወደ ሳድስ ይለወጣል፤ ለ«እኔ» ኩ፣ ለ«እኛ» ነ ጨምር።"),
        { type: "forms", verbs: ["ቀተለ"], persons: ["አነ", "ንሕነ"] },
        { type: "line", words: [w("ሐነጽኩ", "I built", "ሃነጽኩ", "ሠራሁ"), w("ቤትየ", "my house", "ቤተይ", "ቤቴን")], tr: T("I built my house.", "ቤተይ ሃነጽኩ።", "ቤቴን ሠራሁ።") },
        { type: "line", words: [w("ኵሎ", "everything", "ኵሉ", "ሁሉን"), w("ኀደግነ", "we left", "ሓደግና", "ተውን")], tr: T("We left everything.", "ኵሉ ሓደግና።", "ሁሉን ተውን።") },
        text("ኩ and ከ stand close: one is “I”, the other “you”. Say them together: ቀተልኩ, ቀተልከ.", "«ኩ»ን «ከ»ን ይቀራረባ፦ እታ ሓንቲ «ኣነ»፣ እታ ካልኣይቲ «ንስኻ» እያ። ብሓባር በለን፦ ቀተልኩ፣ ቀተልከ።", "«ኩ» እና «ከ» ይቀራረባሉ፦ አንዱ «እኔ»፣ ሌላው «አንተ» ነው። አብረህ በላቸው፦ ቀተልኩ፣ ቀተልከ።"),
      ],
      questions: [
        { id: "G2.4a", kind: "choose", prompt: T("___ ቤትየ. “I built my house.”", "___ ቤትየ። «ቤተይ ሃነጽኩ።»", "___ ቤትየ። «ቤቴን ሠራሁ።»"), choices: [
          yes("ሐነጽኩ", T("ሳድስ, then ኩ.", "ሳድስ፣ ደሓር ኩ።", "ሳድስ፣ ከዚያ ኩ።")),
          no("ሐነጽከ", T("ከ is “you”, to a man.", "ከ «ንስኻ» እዩ።", "ከ «አንተ» ነው።")),
          no("ሐነጹ", T("That is “they built”. ኩ must be added for “I”.", "እዚ «ንሳቶም ሃነጹ» እዩ። ን«ኣነ» ኩ ክውሰኽ ኣለዎ።", "ይህ «እነሱ ሠሩ» ነው። ለ«እኔ» ኩ መጨመር አለበት።")),
          no("ሐነጽነ", T("ነ is “we”.", "ነ «ንሕና» እዩ።", "ነ «እኛ» ነው።")),
        ] },
        { id: "G2.4b", kind: "choose", prompt: T("ኵሎ ኀደግነ. Who left everything?", "ኵሎ ኀደግነ። ኵሉ ዝሓደገ መን እዩ?", "ኵሎ ኀደግነ። ሁሉን የተወው ማን ነው?"), choices: [
          yes(T("we", "ንሕና", "እኛ")),
          no(T("I", "ኣነ", "እኔ"), T("“I” ends in ኩ. Here the ending is ነ.", "«ኣነ» ብኩ ይውድእ። ኣብዚ ግን እቲ መወዳእታ ነ እዩ።", "«እኔ» በኩ ይጨርሳል። እዚህ ግን መድረሻው ነ ነው።")),
          no(T("they, women", "ንሳተን", "እነሱ፣ ሴቶች"), T("They (women) would be ኀደጋ, in ራብዕ.", "ንሳተን ኀደጋ ምዀና፣ ብራብዕ።", "እነሱ (ሴቶች) ኀደጋ ይሆን ነበር፣ በራብዕ።")),
        ] },
        { id: "G2.4s", kind: "spell", verb: "ቀደሰ", person: "ንሕነ" },
        { id: "G2.4t", kind: "spell", verb: "ሴሰየ", person: "አነ" },
        { id: "G2.4f", kind: "forms", n: 3, persons: ["አነ", "ንሕነ", "አንተ", "ውእቶሙ", "ውእቶን"], verbs: PLAIN },
      ],
    },
    {
      id: "G2.5",
      goal: T("Ten endings, any verb", "ዓሰርተ መወዳእታ፣ ንዝኾነ ግሲ", "አሥር መድረሻ፣ ለማንኛውም ግስ"),
      ref: "ፈለገ ግስ 637–638",
      blocks: [
        text("You know all ten now. They are the same on every verb. Cover the forms, say each one aloud, then look.", "ሕጂ ንዓሰርቲኦም ትፈልጦም ኢኻ። ንኹሉ ግሲ ሓደ እዮም። ነቶም ቃላት ሸፊንካ ነፍሲ ወከፎም ዓው ኢልካ በሎም፣ ደሓር ርአ።", "አሁን አሥሩንም ታውቃቸዋለህ። ለሁሉም ግስ አንድ ናቸው። ቃላቱን ሸፍነህ እያንዳንዱን ጮክ ብለህ በል፤ ከዚያ ተመልከት።"),
        { type: "forms", verbs: PLAIN, persons: ALL, hide: true },
        text("Hold them in three groups. Far: ግእዝ, ካዕብ, ት, ራብዕ. Near: ከ, ክሙ, ኪ, ክን. Ourselves: ኩ, ነ. Near and ourselves stand on a ሳድስ; the next lesson shows what happens when the verb itself ends in ከ. The endings are the same on every verb; some verbs, such as መጽአ and ገብረ (ገበርከ), change inside as well.", "ብሰለስተ ጕጅለ ሓዞም። ርሑቕ፦ ግእዝ፣ ካዕብ፣ ት፣ ራብዕ። ቀረባ፦ ከ፣ ክሙ፣ ኪ፣ ክን። ንርእስና፦ ኩ፣ ነ። ቀረባን ርእስናን ኣብ ሳድስ ይቖሙ፤ እቲ ግሲ ባዕሉ ብ«ከ» ምስ ዝውድእ እንታይ ከም ዝኸውን ኣብ ዝቕጽል ትምህርቲ ክትርኢ ኢኻ። እቶም መወዳእታታት ንኹሉ ግሲ ሓደ እዮም፤ ገለ ግስታት ግን፣ ከም መጽአን ገብረን (ገበርከ)፣ ኣብ ውሽጦም'ውን ይቕየሩ።", "በሦስት ቡድን ያዛቸው። ሩቅ፦ ግእዝ፣ ካዕብ፣ ት፣ ራብዕ። ቅርብ፦ ከ፣ ክሙ፣ ኪ፣ ክን። ለራሳችን፦ ኩ፣ ነ። ቅርቦቹና የራሳችን በሳድስ ላይ ይቆማሉ፤ ግሱ ራሱ በ«ከ» ሲጨርስ ምን እንደሚሆን በሚቀጥለው ትምህርት ታያለህ። መድረሻዎቹ ለሁሉም ግስ አንድ ናቸው፤ አንዳንድ ግሶች ግን፣ እንደ መጽአና ገብረ (ገበርከ)፣ በውስጣቸውም ይለወጣሉ።", { ours: true }),
      ],
      questions: [
        { id: "G2.5f", kind: "forms", n: 6, persons: ALL, verbs: PLAIN },
        { id: "G2.5s", kind: "spell", verb: "ክህለ", person: "ውእቶን" },
        { id: "G2.5t", kind: "spell", verb: "ተንበለ", person: "አንቲ" },
      ],
    },
    {
      id: "G2.6",
      goal: T("When the ending is swallowed", "እቲ መወዳእታ ክውሓጥ ከሎ", "መድረሻው ሲዋጥ"),
      ref: "ፈለገ ግስ 33–34, 637–638 (የታተመ ቍጥር) · ግስ ወሰዋስው 447–448 · ዘሰብክሙ፦ ኆኅተ ቅኔ",
      blocks: [
        text("What if the verb already ends in ከ? ባረከ, he blessed. For “you” we would expect ባረክከ, but nobody writes that. The two ከ become one letter, said double: ባረከ.", "እቲ ግሲ ድሮ ብከ እንተ ዝውድእከ? ባረከ፣ ባረኸ። ን«ንስኻ» ባረክከ ምተጸበና፤ ግን ከምኡ ኣይጽሓፍን። እተን ክልተ ከ ሓንቲ ፊደል ይኾና፣ ኣብ ንባብ ድማ ይጸብቓ፦ ባረከ።", "ግሱ አስቀድሞ በከ ቢጨርስስ? ባረከ። ለ«አንተ» ባረክከ ይጠበቅ ነበር፤ ግን እንዲህ አይጻፍም። ሁለቱ ከ አንድ ፊደል ይሆናሉ፣ ጠብቀውም ይነበባሉ፦ ባረከ።"),
        { type: "forms", verbs: ["ባረከ", "ማሕረከ"], persons: ["ውእቱ", "አንተ", "ውእቶሙ", "አነ", "አንትሙ", "ንሕነ"] },
        text("So two pairs look alike on paper. ባረከ is “he blessed” or “you blessed”; ባረኩ is “they blessed” or “I blessed”. The rest of the sentence tells you which.", "ስለዚ ክልተ ጽምዲ ብጽሕፈት ይመሳሰሉ። ባረከ «ንሱ ባረኸ» ወይ «ንስኻ ባረኽካ» እዩ፤ ባረኩ «ንሳቶም ባረኹ» ወይ «ኣነ ባረኽኩ» እዩ። ኣየናይ ምዃኑ እቲ ዝተረፈ ሓረግ ይነግረካ።", "ስለዚህ ሁለት ጥንዶች በጽሕፈት ይመሳሰላሉ። ባረከ «እሱ ባረከ» ወይም «አንተ ባረክህ» ነው፤ ባረኩ «እነሱ ባረኩ» ወይም «እኔ ባረክሁ» ነው። የትኛው እንደሆነ የቀረው ዐረፍተ ነገር ይነግርሃል።"),
        text("With these endings, four letters swallow. ከ swallows the ከ of every ending; ቀ and ገ swallow the ከ of አንተ; ነ swallows only the ነ of “we”.", "ምስ እዞም መወዳእታታት ዝውሕጡ ፊደላት ኣርባዕተ እዮም። «ከ» ነታ ከ ናይ ኵሉ መወዳእታ ትውሕጥ፤ «ቀ»ን «ገ»ን ነታ ከ ናይ «ንስኻ» ይውሕጣ፤ «ነ» ግን ነታ ነ ናይ «ንሕና» ጥራይ ትውሕጥ።", "ከእነዚህ መድረሻዎች ጋር የሚውጡ ፊደላት አራት ናቸው። «ከ» የመድረሻዎችን ሁሉ ከ ይውጣል፤ «ቀ» እና «ገ» የ«አንተ»ን ከ ይውጣሉ፤ «ነ» ግን የ«እኛ»ን ነ ብቻ ይውጣል።"),
        { type: "rows", rows: [["ኀደገ ኵሎ መዓተከ", T("You left all your anger. (not ኀደግከ)", "ኵሉ ቍጥዓኻ ሓደግካ። (ኀደግከ ኣይበሃልን)", "ቍጣህን ሁሉ ተውህ። (ኀደግከ አይልም)")], ["ሰበከ ለነ ልደተ እግዚእ", T("You preached to us the birth of the Lord. (not ሰበክከ; on its own it could also be “he preached”)", "ልደት ጐይታ ሰበኽካልና። (ሰበክከ ኣይበሃልን፤ በይኑ «ንሱ ሰበኸ» ክኸውን'ውን ይኽእል)", "የጌታን ልደት ሰበክህልን። (ሰበክከ አይልም፤ ብቻውን «እሱ ሰበከ» ሊሆንም ይችላል)")], ["ንሕነሰ አመነ", T("As for us, we believed. (not አመንነ)", "ንሕናስ ኣመንና። (አመንነ ኣይበሃልን)", "እኛስ አመንን። (አመንነ አይልም)")]] },
        note("አምነ, he believed, also changes inside before these endings, as መጽአ did: ም becomes መ, so “we believed” is አመነ.", "አምነ፣ ኣመነ፣ ከም መጽአ ቅድሚ እዞም መወዳእታታት ኣብ ውሽጡ'ውን ይቕየር፦ ም መ ትኸውን፤ ስለዚ «ንሕና ኣመንና» አመነ እዩ።", "አምነ፣ አመነ፣ እንደ መጽአ ከእነዚህ መድረሻዎች በፊት በውስጡም ይለወጣል፦ ም መ ይሆናል፤ ስለዚህ «እኛ አመንን» አመነ ነው።"),
      ],
      questions: [
        { id: "G2.6a", kind: "choose", prompt: T("ባረከ for አንተ. How is it written?", "ባረከ ንአንተ ብኸመይ ይጽሓፍ?", "ባረከ ለአንተ እንዴት ይጻፋል?"), choices: [
          yes("ባረከ", T("One ከ on paper, double in the mouth.", "ኣብ ወረቐት ሓንቲ ከ፣ ኣብ ንባብ ግን ትጸብቕ።", "በጽሕፈት አንድ ከ፣ በአፍ ግን ጠብቆ።")),
          no("ባረክከ", T("The verb already ends in ከ and swallows the other.", "እቲ ግሲ ድሮ ብከ ይውድእ፣ ነታ ካልኣይቲ ይውሕጣ።", "ግሱ አስቀድሞ በከ ይጨርሳል፤ ሌላውን ይውጠዋል።")),
          no("ባረክሙ", T("That is for አንትሙ, many men.", "እዚ ንአንትሙ እዩ፣ ንብዙሓት ሰብኡት።", "ይህ ለአንትሙ፣ ለብዙ ወንዶች፣ ነው።")),
        ] },
        { id: "G2.6b", kind: "choose", prompt: T("ኀደገ ኵሎ መዓተከ. Who left the anger, and how do you know?", "ኀደገ ኵሎ መዓተከ። ነቲ ቍጥዓ ዝሓደገ መን እዩ፣ ብኸመይከ ትፈልጥ?", "ኀደገ ኵሎ መዓተከ። ቍጣውን የተወው ማን ነው፣ እንዴትስ ታውቃለህ?"), choices: [
          yes(T("“you”: the line speaks of “your anger”, መዓተከ", "«ንስኻ»፦ እቲ ሓረግ 'ቍጥዓኻ'፣ መዓተከ፣ ይብል", "«አንተ»፦ ዐረፍተ ነገሩ 'ቍጣህን'፣ መዓተከ፣ ይላል"), T("ገ has swallowed the ከ; መዓተከ shows who is spoken to.", "ገ ነታ ከ ውሒጣታ፤ ንመን ከም ዝዝረብ መዓተከ ተርኢ።", "«ገ» ያንን «ከ» ውጦታል፤ ለማን እንደሚነገር መዓተከ ያሳያል።")),
          no(T("“he”: ገ is ግእዝ, so it can only be “he”", "«ንሱ»፦ ገ ግእዝ ስለ ዝኾነ 'ንሱ' ጥራይ እዩ", "«እሱ»፦ ገ ግእዝ ስለሆነ 'እሱ' ብቻ ነው"), T("After ቀ, ከ or ገ it can also be “you”. Here መዓተከ, your anger, decides.", "ድሕሪ ቀ፣ ከ ወይ ገ 'ንስኻ'ውን ክኸውን ይኽእል። ኣብዚ መዓተከ፣ ቍጥዓኻ፣ ይውስኖ።", "ከ«ቀ»፣ ከ«ከ» ወይም ከ«ገ» በኋላ 'አንተ'ም ሊሆን ይችላል። እዚህ መዓተከ፣ ቍጣህን፣ ይወስነዋል።")),
        ] },
        { id: "G2.6c", kind: "choose", prompt: T("አምነ, he believed. “We believed” is:", "አምነ፣ ኣመነ። «ንሕና ኣመንና»፦", "አምነ፣ አመነ። «እኛ አመንን»፦"), choices: [
          yes("አመነ", T("ነ swallows the ነ of “we”, and ም opens to መ inside.", "ነ ነታ ነ ናይ «ንሕና» ትውሕጣ፤ ኣብ ውሽጢ ድማ ም መ ትኸውን።", "ነ የ«እኛ»ን ነ ይውጣል፤ በውስጥም ም መ ይሆናል።")),
          no("አመንነ", T("The two ነ are written as one.", "እተን ክልተ ነ ከም ሓንቲ ይጽሓፋ።", "ሁለቱ ነ እንደ አንድ ይጻፋሉ።")),
          no("አምኑ", T("ካዕብ is for ውእቶሙ: they believed.", "ካዕብ ንውእቶሙ እዩ፦ ንሳቶም ኣመኑ።", "ካዕብ ለውእቶሙ ነው፦ እነሱ አመኑ።")),
        ] },
        { id: "G2.6s", kind: "spell", verb: "ባረከ", person: "ንሕነ" },
        { id: "G2.6f", kind: "forms", n: 3, persons: ALL, verbs: ["ባረከ", "ማሕረከ", "ሰበከ"] },
      ],
    },
    {
      id: "G2.7",
      goal: T("The verb agrees with its doer", "ግሲ ምስ ገባሪኡ ይሰማማዕ", "ግስ ከባለቤቱ ጋር ይስማማል"),
      ref: "ጎሐ 90–91 · ቅኔ ቍንቍኔ 71 (ሐና ወለደት …), 117 (፲ወ፪ ሐዋርያት …)",
      blocks: [
        text("When the doer is named, the verb must fit the name: one man, one woman, or many.", "እቲ ገባሪ ብስም ክጥቀስ ከሎ፣ እቲ ግሲ ምስቲ ስም ክሰማማዕ ኣለዎ፦ ሓደ ሰብኣይ፣ ሓንቲ ሰበይቲ፣ ወይ ብዙሓት።", "ባለቤቱ በስም ሲጠራ ግሱ ከስሙ ጋር መስማማት አለበት፦ አንድ ወንድ፣ አንዲት ሴት፣ ወይም ብዙዎች።"),
        { type: "line", words: [w("አብርሃም", "Abraham", "ኣብርሃም", "አብርሃም"), w("ተወክፈ", "received", "ተቐበለ", "ተቀበለ"), w("ነግደ", "a guest", "ጋሻ", "እንግዳን")], tr: T("Abraham received a guest. One man: ፈ, ግእዝ.", "ኣብርሃም ጋሻ ተቐበለ። ሓደ ሰብኣይ፦ ፈ፣ ግእዝ።", "አብርሃም እንግዳን ተቀበለ። አንድ ወንድ፦ ፈ፣ ግእዝ።") },
        { type: "line", words: [w("ሐና", "Hanna", "ሃና", "ሐና"), w("ወለደት", "bore", "ወለደት", "ወለደች"), w("ማርያምሀ", "Mary", "ንማርያም", "ማርያምን")], tr: T("Hanna bore Mary. One woman: ት.", "ሃና ንማርያም ወለደታ። ሓንቲ ሰበይቲ፦ ት።", "ሐና ማርያምን ወለደች። አንዲት ሴት፦ ት።") },
        { type: "line", words: [w("፲ወ፪ ሐዋርያት", "the twelve apostles", "፲፪ ሃዋርያት", "፲፪ቱ ሐዋርያት"), w("ሰበኩ", "taught", "ሰበኹ", "አስተማሩ"), w("ወንጌለ", "the Gospel", "ወንጌል", "ወንጌልን")], tr: T("The twelve apostles taught the Gospel. Many men: ኩ, ካዕብ.", "፲፪ ሃዋርያት ወንጌል ሰበኹ። ብዙሓት ሰብኡት፦ ኩ፣ ካዕብ።", "፲፪ቱ ሐዋርያት ወንጌልን አስተማሩ። ብዙ ወንዶች፦ ኩ፣ ካዕብ።") },
        text("To find the doer (ባለቤት) of a ቅኔ, go first to its ማሰሪያ, the verb that binds it, and ask it “who?” Who received? Abraham. For a thing, ask “what?”", "ባለቤት (ገባሪ) ናይ ቅኔ ንምርካብ፣ ቅድም ናብቲ ማእሰርያ፣ ነቲ ቅኔ ዝኣስር ግሲ፣ ኪድ እሞ «መን?» ኢልካ ሕተቶ። መን ተቐበለ? ኣብርሃም። ንነገር ግን «እንታይ?» በል።", "የቅኔን ባለቤት ለማግኘት መጀመሪያ ወደ ማሰሪያው፣ ቅኔውን ወደሚያስረው ግስ፣ ሂድና «ማን?» ብለህ ጠይቀው። ማን ተቀበለ? አብርሃም። ለነገር ግን «ምን?» በል።"),
      ],
      questions: [
        { id: "G2.7a", kind: "mark", prompt: T("አብርሃም ተወክፈ ነግደ. Ask the verb “who?” and tap the doer.", "አብርሃም ተወክፈ ነግደ። ነቲ ግሲ «መን?» ኢልካ ሕተቶ እሞ ነቲ ገባሪ ጠውቖ።", "አብርሃም ተወክፈ ነግደ። ግሱን «ማን?» ብለህ ጠይቅና ባለቤቱን ተጫን።"), words: [{ g: "አብርሃም", on: true }, { g: "ተወክፈ" }, { g: "ነግደ" }], why: T("Who received? Abraham. The guest is the one received.", "መን ተቐበለ? ኣብርሃም። እቲ ጋሻ እቲ ዝተቐበሎ እዩ።", "ማን ተቀበለ? አብርሃም። እንግዳው አብርሃም የተቀበለው ሰው ነው።") },
        { id: "G2.7b", kind: "choose", prompt: T("ሐና ___ ማርያምሀ. “Hanna bore Mary.”", "ሐና ___ ማርያምሀ። «ሃና ንማርያም ወለደታ።»", "ሐና ___ ማርያምሀ። «ሐና ማርያምን ወለደች።»"), choices: [
          yes("ወለደት", T("Hanna is one woman: ት.", "ሃና ሓንቲ ሰበይቲ እያ፦ ት።", "ሐና አንዲት ሴት ናት፦ ት።")),
          no("ወለደ", T("That is for one man.", "እዚ ንሓደ ሰብኣይ እዩ።", "ይህ ለአንድ ወንድ ነው።")),
          no("ወለዳ", T("ራብዕ is for many women. Hanna is one.", "ራብዕ ንብዙሓት ኣንስቲ እዩ። ሃና ሓንቲ እያ።", "ራብዕ ለብዙ ሴቶች ነው። ሐና አንዲት ናት።")),
        ] },
        { id: "G2.7c", kind: "choose", prompt: T("፲ወ፪ ሐዋርያት ___ ወንጌለ. “The twelve apostles taught the Gospel.”", "፲ወ፪ ሐዋርያት ___ ወንጌለ። «፲፪ ሃዋርያት ወንጌል ሰበኹ።»", "፲ወ፪ ሐዋርያት ___ ወንጌለ። «፲፪ቱ ሐዋርያት ወንጌልን አስተማሩ።»"), choices: [
          yes("ሰበኩ", T("Many men: ካዕብ.", "ብዙሓት ሰብኡት፦ ካዕብ።", "ብዙ ወንዶች፦ ካዕብ።")),
          no("ሰበከ", T("That is one teacher. Here there are twelve.", "እዚ ሓደ ሰባኺ እዩ። ኣብዚ ግን ዓሰርተው ክልተ እዮም።", "ይህ አንድ አስተማሪ ነው። እዚህ ግን አሥራ ሁለት ናቸው።")),
          no("ሰበካ", T("ራብዕ is for many women.", "ራብዕ ንብዙሓት ኣንስቲ እዩ።", "ራብዕ ለብዙ ሴቶች ነው።")),
          no("ሰበክሙ", T("That is “you taught”, said to them, not about them.", "እዚ «ንስኻትኩም ሰበኽኩም» እዩ፦ ንዓኣቶም ዝበሃል፣ ብዛዕባኦም ኣይኮነን።", "ይህ «እናንተ አስተማራችሁ» ነው፦ ለእነሱ የሚባል እንጂ ስለ እነሱ አይደለም።")),
        ] },
        { id: "G2.7d", kind: "choose", prompt: T("Who can stand before ሐነጸት ቤታ, “… built her house”?", "ቅድሚ ሐነጸት ቤታ፣ «… ቤታ ሃነጸት»፣ ክቐውም ዝኽእል መን እዩ?", "ከሐነጸት ቤታ፣ «… ቤቷን ሠራች»፣ በፊት ሊቆም የሚችለው ማን ነው?"), choices: [
          yes("ሐና", T("ት wants one woman.", "ት ሓንቲ ሰበይቲ ትደሊ።", "ት አንዲት ሴት ይፈልጋል።")),
          no("አብርሃም", T("Abraham would need ሐነጸ.", "ኣብርሃም ሐነጸ ምደለየ።", "አብርሃም ሐነጸ ያስፈልገው ነበር።")),
          no("ሐዋርያት", T("Many men would need ሐነጹ.", "ብዙሓት ሰብኡት ሐነጹ ምደለዩ።", "ብዙ ወንዶች ሐነጹ ያስፈልጋቸው ነበር።")),
        ] },
      ],
    },
    {
      id: "G2.8",
      goal: T("ኢ undoes the verb", "ኢ ንግሲ ተፍርሶ", "ኢ ግስን ታፈርሳለች"),
      ref: "ቅኔ ቍንቍኔ 24–25 (ኢ አሉታ) · ኢያፍቀረ፣ ኢአምነ፦ በብዙ መጻሕፍት · ፴፫ አገባብ፣ ፊት–ኋላ (አዳም ወሔዋን …)",
      blocks: [
        text("To say that it did not happen, put ኢ in front. The ending stays as it was, and still tells who. In the last line below, a man and a woman together take ውእቶሙ.", "ከም ዘይኮነ ንምዝራብ፣ ቅድሚኡ ኢ ግበር። እቲ መወዳእታ ከምዘለዎ ይተርፍ፣ መን ምዃኑ ድማ ይነግር። ኣብ ታሕቲ ኣብ ዘሎ ሓረግ፣ ሰብኣይን ሰበይትን ብሓባር ከም ውእቶሙ ይቝጸሩ።", "እንዳልሆነ ለመናገር ከፊቱ ኢ አድርግ። መድረሻው እንዳለ ይቀራል፤ ማን እንደሆነም ይናገራል። ከታች ባለው ዐረፍተ ነገር ወንድና ሴት አብረው እንደ ውእቶሙ ይቆጠራሉ።"),
        { type: "rows", rows: [["ቀደሰ → ኢቀደሰ", T("he praised → he did not praise", "ኣመስገነ → ኣየመስገነን", "አመሰገነ → አላመሰገነም")], ["ነበረ → ኢነበረ", T("he sat → he did not sit", "ተቐመጠ → ኣይተቐመጠን", "ተቀመጠ → አልተቀመጠም")], ["ከሠተ → ኢከሠተ", T("he revealed → he did not reveal", "ገለጸ → ኣይገለጸን", "ገለጠ → አልገለጠም")], ["አእመረ → ኢያእመረ", T("he knew → he did not know", "ፈለጠ → ኣይፈለጠን", "ዐወቀ → አላወቀም")]] },
        text("Look at the last one. After ኢ the አ of አእመረ turns into ያ: ኢያእመረ. So does አፍቀረ, he loved: ኢያፍቀረ. But አምነ, he believed, keeps its አ: ኢአምነ. Learn such verbs as you meet them.", "ነቲ ናይ መወዳእታ ርአዮ። ድሕሪ ኢ እታ አ ናይ አእመረ ያ ትኸውን፦ ኢያእመረ። አፍቀረ'ውን ከምኡ፦ ኢያፍቀረ። ኣብ አምነ (ኣመነ) ግን እታ «አ» ኣይትቕየርን፦ ኢአምነ። ከምዚኦም ዝኣመሰሉ ግስታት ክትረኽቦም ከለኻ ተማሃሮም።", "የመጨረሻውን ተመልከት። ከኢ በኋላ የአእመረ አ ያ ይሆናል፦ ኢያእመረ። አፍቀረም (ወደደ) እንዲሁ፦ ኢያፍቀረ። በአምነ (አመነ) ግን «አ» አይለወጥም፦ ኢአምነ። እንዲህ ያሉትን ግሶች ስታገኛቸው ተማራቸው።"),
        { type: "line", words: [w("አዳም ወሔዋን", "Adam and Eve", "ኣዳምን ሄዋንን", "አዳምና ሔዋን"), w("ኢረከቡ", "did not find", "ኣይረኸቡን", "አላገኙም"), w("ግዕዛነ", "freedom", "ነጻነት", "ነጻነትን"), w("እስከ አመ ተሰቅለ", "until he was crucified", "ክሳብ ዝስቀል", "እስኪሰቀል ድረስ"), w("እግዚእነ", "our Lord", "ጐይታና", "ጌታችን")], tr: T("Adam and Eve did not find freedom until our Lord was crucified.", "ኣዳምን ሄዋንን ጐይታና ክሳብ ዝስቀል ነጻነት ኣይረኸቡን።", "አዳምና ሔዋን ጌታችን እስኪሰቀል ድረስ ነጻነትን አላገኙም።") },
        text("When you give the ሙያ, this ኢ is not taken apart from its verb. ኢቀደሰ is one piece, just as ቀደሰ is.", "ሙያ ክትህብ ከለኻ፣ እዛ ኢ ካብ ግሳ ኣይትፍለን። ኢቀደሰ ከም ቀደሰ ሓደ ቃል እዩ።", "ሙያ ስትሰጥ ይህች ኢ ከግሷ አትለይም። ኢቀደሰ እንደ ቀደሰ አንድ ቃል ነው።"),
      ],
      questions: [
        { id: "G2.8a", kind: "choose", prompt: T("ነበረ, he sat. “He did not sit” is:", "ነበረ፣ ተቐመጠ። «ኣይተቐመጠን»፦", "ነበረ፣ ተቀመጠ። «አልተቀመጠም»፦"), choices: [
          yes("ኢነበረ"),
          no("ኢነበረት", T("The ኢ is right, but ት makes it “she did not sit”.", "እታ ኢ ልክዕ እያ፤ ት ግን «ንሳ ኣይተቐመጠትን» ትገብሮ።", "ኢ ትክክል ናት፤ ት ግን «እሷ አልተቀመጠችም» ያደርገዋል።")),
          no("ነበረት", T("That is “she sat”. ት tells who; ኢ tells not.", "እዚ «ንሳ ተቐመጠት» እዩ። ት መን ምዃኑ ይነግር፤ 'ኣይ' እትብል ግን ኢ እያ።", "ይህ «እሷ ተቀመጠች» ነው። ት ማን እንደሆነ ይናገራል፤ 'አል-' የምትለው ግን ኢ ናት።")),
          no("ነበሩ", T("That is “they sat”.", "እዚ «ንሳቶም ተቐመጡ» እዩ።", "ይህ «እነሱ ተቀመጡ» ነው።")),
        ] },
        { id: "G2.8b", kind: "choose", prompt: T("አእመረ, he knew. “He did not know” is:", "አእመረ፣ ፈለጠ። «ኣይፈለጠን»፦", "አእመረ፣ ዐወቀ። «አላወቀም»፦"), choices: [
          yes("ኢያእመረ", T("After ኢ the አ of this verb becomes ያ.", "ድሕሪ ኢ እታ አ ናይዚ ግሲ ያ ትኸውን።", "ከኢ በኋላ የዚህ ግስ አ ያ ይሆናል።")),
          no("ያእመረ", T("The አ has turned into ያ, but the ኢ itself is missing.", "እታ አ ያ ኮይና፤ እታ ኢ ግን የላን።", "አ ያ ሆኗል፤ ኢ ራሷ ግን የለችም።")),
          no("አእመረት", T("That is “she knew”.", "እዚ «ንሳ ፈለጠት» እዩ።", "ይህ «እሷ ዐወቀች» ነው።")),
        ] },
        { id: "G2.8c", kind: "choose", prompt: T("አዳም ወሔዋን ኢረከቡ ግዕዛነ እስከ አመ ተሰቅለ እግዚእነ. What does it say?", "አዳም ወሔዋን ኢረከቡ ግዕዛነ እስከ አመ ተሰቅለ እግዚእነ። እንታይ ይብል?", "አዳም ወሔዋን ኢረከቡ ግዕዛነ እስከ አመ ተሰቅለ እግዚእነ። ምን ይላል?"), choices: [
          yes(T("They did not find freedom until our Lord was crucified.", "ጐይታና ክሳብ ዝስቀል ነጻነት ኣይረኸቡን።", "ጌታችን እስኪሰቀል ድረስ ነጻነትን አላገኙም።")),
          no(T("They found freedom until our Lord was crucified.", "ጐይታና ክሳብ ዝስቀል ነጻነት ረኸቡ።", "ጌታችን እስኪሰቀል ድረስ ነጻነትን አገኙ።"), T("You passed over the ኢ.", "ነታ ኢ ሓሊፍካያ።", "ኢን አልፈሃታል።")),
          no(T("Adam did not find Eve.", "ኣዳም ንሄዋን ኣይረኸባን።", "አዳም ሔዋንን አላገኛትም።"), T("ቡ is ካዕብ: two or more did it. Both are the doers. A man and a woman together take ውእቶሙ.", "ቡ ካዕብ እዩ፦ ክልተ ወይ ልዕሊኡ ገይሮምዎ። ክልቲኦም ገበርቲ እዮም። ሰብኣይን ሰበይትን ብሓባር ከም ውእቶሙ ይቝጸሩ።", "ቡ ካዕብ ነው፦ ሁለት ወይም ከዚያ በላይ አድርገውታል። ሁለቱም ባለቤቶች ናቸው። ወንድና ሴት አብረው እንደ ውእቶሙ ይቆጠራሉ።")),
        ] },
        { id: "G2.8d", kind: "choose", prompt: T("ኢቀደስኩ. Who, and what?", "ኢቀደስኩ። መን፣ እንታይ?", "ኢቀደስኩ። ማን፣ ምን?"), choices: [
          yes(T("I did not praise", "ኣነ ኣየመስገንኩን", "እኔ አላመሰገንሁም"), T("ኩ says who, ኢ says not.", "ኩ መን ምዃኑ ይነግር፤ ኢ ድማ «ኣይ» ማለት እያ።", "ኩ ማን እንደሆነ ይናገራል፤ ኢ ደግሞ «አል-» ማለት ነው።")),
          no(T("you did not praise", "ንስኻ ኣየመስገንካን", "አንተ አላመሰገንህም"), T("“You” ends in ከ: ኢቀደስከ.", "«ንስኻ» ብከ ይውድእ፦ ኢቀደስከ።", "«አንተ» በከ ይጨርሳል፦ ኢቀደስከ።")),
          no(T("I praised", "ኣነ ኣመስገንኩ", "እኔ አመሰገንሁ"), T("That is ቀደስኩ, without ኢ.", "እዚ ቀደስኩ እዩ፣ ብዘይ ኢ።", "ይህ ቀደስኩ ነው፣ ያለ ኢ።")),
        ] },
        { id: "G2.8f", kind: "forms", n: 3, persons: ALL, verbs: PLAIN },
      ],
    },
  ],
};
