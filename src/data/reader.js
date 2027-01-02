// ንባበ ቅኔ: what the reader needs beyond src/data/bet.json (the verse, its meaning, ሰም, ወርቅ and measure
// come from there): each word's meaning, form and ሙያ, the pairs, and three questions.
// The ሙያ were read from the page images of ቅኔ ቍንቍኔ 161–163 and 195–196; the short notes beside them, the
// guesses and the questions are ours. A ቅኔ without an entry here opens with what bet.json holds.
// rows: how the words of each line stand on a phone (they follow መደብ and ተቀባይ in ግእዝ ጉባኤ ቃና).
const T = (en, ti, am) => ({ en, ti, am });
const same = (x) => T(x, x, x);
const of = (role, x) => T(`የ${x} ${role}`, `${role} ናይ ${x}`, `የ${x} ${role}`);
const m = (g, name, what) => ({ g, name: typeof name === "string" ? same(name) : name, what });
const word = (g, tr, form, short, muya, side) => ({ g, tr, form, short: typeof short === "string" ? same(short) : short, muya, side });
const yes = (text) => ({ text, right: true });
const no = (text, why) => ({ text, why });
const ask = (id, prompt, ...choices) => ({ id, kind: "choose", prompt, choices });

// a word of a ምሳሌ: its side, and the part the pair plays together
const sideAnd = (side, x) => T(`${side} · የ${x} ባለቤት`, `${side} · ባለቤት ናይ ${x}`, `${side} · የ${x} ባለቤት`);

const BINDS = T("ማሰሪያ አንቀጽ", "ማእሰርያ", "ማሰሪያ አንቀጽ");
const BINDS_SHORT = T("ማሰሪያ", "ማእሰርያ", "ማሰሪያ");
const KEPT = T("አያስርም", "ኣይኣስርን", "አያስርም");
const keeps = (by) => T(`A verb, but ${by} keeps it from binding the ቅኔ.`, `ግሲ እዩ፤ ግን ${by} ነቲ ቅኔ ከይኣስር ይሕልዎ።`, `ግስ ነው፤ ግን ቅኔውን እንዳያስር ${by} ይጠብቀዋል።`);
const WHOLE = T("The verb that binds the whole ቅኔ.", "ንምሉእ እቲ ቅኔ ዝኣስር ግሲ።", "ሙሉውን ቅኔ የሚያስር ግስ።");

export const NOTES = {
  "geez-gubae-qana.0": {
    ref: "ቅኔ ቍንቍኔ 161–162, 193–195",
    zema: "rebi-segede",
    rows: [[2, 2], [2, 2]],
    words: [
      word("ረቢ", T("a teacher", "መምህር", "መምህር"), T("A noun in its plain form: the one who did it.", "ኣይተቐየረን፦ እቲ ዝገበረ ንሱ እዩ።", "ያልተለወጠ ስም፦ ያደረገው እርሱ ነው።"), "ባለቤት", [m("ረቢ", of("ባለቤት", "ሰገደ"), T("The one who bowed.", "እቲ ዝሰገደ።", "የሰገደው።"))], "werq"),
      word("ሰገደ", T("he bowed", "ሰገደ", "ሰገደ"), T("Past. It ends in ግእዝ, so one man did it.", "ሓላፊ ግዜ። ብግእዝ ይውድእ፦ ሓደ ሰብኣይ ገበሮ።", "ያለፈ ጊዜ። በግእዝ ይጨርሳል፦ አንድ ወንድ አደረገው።"), BINDS_SHORT, [m("ሰገደ", BINDS, WHOLE)], "werq"),
      word("በመንፈቀ ሌሊት", T("at midnight", "ኣብ ፍርቂ ለይቲ", "በእኩለ ሌሊት"), T("በ, at + መንፈቅ, half + ሌሊት, night.", "በ፣ ኣብ + መንፈቅ፣ ፍርቂ + ሌሊት፣ ለይቲ።", "በ + መንፈቅ፣ እኩሌታ + ሌሊት።"), "ማድረጊያ", [
        m("በ", "ማድረጊያ", T("Says when it was done.", "መዓስ ከም ዝተገብረ ይነግር።", "መቼ እንደተደረገ ይናገራል።")),
        m("መንፈቅ", of("ባለቤት", "ማድረጊያ"), T("The word that «በ» leans on.", "እቲ «በ» ዝጽግዖ ቃል።", "«በ» የሚጠጋው ቃል።")),
        m("ሌሊት", of("ዘርፍ", "መንፈቅ"), T("Half of what? Of the night.", "ፍርቂ ናይ ምንታይ? ናይ ለይቲ።", "የምን እኩሌታ? የሌሊት።")),
      ], "werq"),
      word("ለረቢ", T("to a teacher", "ንመምህር", "ለመምህር"), T("ለ, to + ረቢ, teacher.", "ለ፣ ን + ረቢ፣ መምህር።", "ለ + ረቢ፣ መምህር።"), "አቀባይ", [
        m("ለ", "ምሥጢር አቀባይ", T("Hands the bow over to someone.", "ነቲ ስግደት ናብ ሓደ ሰብ የሕልፎ።", "ስግደቱን ለአንድ ሰው ያቀብላል።")),
        m("ረቢ", of("ባለቤት", "ምሥጢር አቀባይ"), T("The one who was bowed to.", "እቲ ዝተሰግደሉ።", "የተሰገደለት።")),
      ], "werq"),
      word("አኮኑ", T("for, because", "እሞ፣ ምኽንያቱ", "ና፣ ምክንያቱም"), T("Opens the reason.", "ነቲ ምኽንያት ይኸፍት።", "ምክንያቱን ይከፍታል።"), "አስረጂ", [m("አኮኑ", "አስረጂ", T("Explains ሰገደ: why did he bow?", "ንሰገደ የረድእ፦ ስለምንታይ ሰገደ?", "ሰገደን ያስረዳል፦ ለምን ሰገደ?"))], "sem"),
      word("አፅባዕት", T("a finger", "ኣጻብዕ", "ጣት"), T("A noun in its plain form: the one that is greater.", "ኣይተቐየረን፦ እቲ ዝበልጽ ንሱ እዩ።", "ያልተለወጠ ስም፦ የሚበልጠው እርሱ ነው።"), "ባለቤት", [m("አፅባዕት", of("ባለቤት", "አስረጂ"), T("The subject of the reason: the finger that is greater.", "ባለቤት ናይቲ ምኽንያት፦ እቲ ዝበልጽ ኣጻብዕ።", "የምክንያቱ ባለቤት፦ የሚበልጠው ጣት።"))], "sem"),
      word("እምነ አፅባዕት", T("than a finger", "ካብ ኣጻብዕ", "ከጣት"), T("እምነ, from or than + አፅባዕት.", "እምነ፣ ካብ + አፅባዕት።", "እምነ፣ «ከ» + አፅባዕት።"), "መነሻ", [
        m("እምነ", "መነሻ", T("The point you measure from.", "መዐቀኒ ዝጅምረሉ ቦታ።", "ማነጻጸሪያው የሚነሣበት።")),
        m("አፅባዕት", of("ባለቤት", "መነሻ"), T("The finger that is surpassed.", "እቲ ዝተበልጸ ኣጻብዕ።", "የተበለጠው ጣት።")),
      ], "sem"),
      word("የዐቢ", T("is greater", "ይበልጽ", "ይበልጣል"), T("From ዐብየ, to be great.", "ካብ ዐብየ፣ ዓበየ።", "ከዐብየ፣ ታላቅ ሆነ።"), KEPT, [m("የዐቢ", KEPT, keeps("አኮኑ"))], "sem"),
    ],
    guesses: [
      T("Someone goes to a teacher at night", "ሰብ ብለይቲ ናብ መምህር ይኸይድ", "ሰው በሌሊት ወደ መምህር ይሄዳል"),
      T("One teacher is greater than another", "ሓደ መምህር ካብ ካልእ ይዓቢ", "አንድ መምህር ከሌላው ይበልጣል"),
      T("It is about a hand and its fingers", "ብዛዕባ ኢድን ኣጻብዕታን እዩ", "ስለ እጅና ስለ ጣቶቹ ነው"),
    ],
    waxHow: T("The first line speaks of the teachers: that is the ወርቅ. The second speaks of fingers: that is the ሰም. Each finger stands for a teacher.", "እቲ ቀዳማይ መስመር ብዛዕባ መምህራን ይዛረብ፦ ወርቅ እዩ። እቲ ካልኣይ ብዛዕባ ኣጻብዕ፦ ሰም እዩ። ነፍሲ ወከፍ ኣጻብዕ ንሓደ መምህር ይምስል።", "የመጀመሪያው መስመር ስለ መምህራን ይናገራል፦ ወርቅ ነው። ሁለተኛው ስለ ጣቶች፦ ሰም ነው። እያንዳንዱ ጣት አንድን መምህር ይመስላል።"),
    pairs: [
      [T("the greater finger", "እቲ ዝበልጽ ኣጻብዕ", "የሚበልጠው ጣት"), T("Christ, the teacher bowed to", "ክርስቶስ፣ እቲ ዝተሰግደሉ መምህር", "ክርስቶስ፣ የተሰገደለት መምህር")],
      [T("the lesser finger", "እቲ ዝንእስ ኣጻብዕ", "የሚያንሰው ጣት"), T("Nicodemus, the teacher who bowed", "ኒቆዲሞስ፣ እቲ ዝሰገደ መምህር", "ኒቆዲሞስ፣ የሰገደው መምህር")],
    ],
    why: { title: "read.from", text: T("John 3: Nicodemus, a leader of the Jews, comes to Jesus by night and calls him ረቢ, teacher.", "ዮሃንስ ፫፦ ኒቆዲሞስ፣ ሓለቓ ኣይሁድ፣ ብለይቲ ናብ ኢየሱስ መጸ እሞ «ረቢ»፣ መምህር፣ በሎ።", "ዮሐንስ ፫፦ የአይሁድ አለቃ ኒቆዲሞስ በሌሊት ወደ ኢየሱስ መጥቶ «ረቢ»፣ መምህር፣ አለው።") },
    questions: [
      ask("R1a", T("Who is the ረቢ that bowed?", "እቲ ዝሰገደ ረቢ መን እዩ?", "የሰገደው ረቢ ማን ነው?"),
        yes(T("Nicodemus", "ኒቆዲሞስ", "ኒቆዲሞስ")),
        no(T("Christ", "ክርስቶስ", "ክርስቶስ"), T("Christ is the ረቢ with «ለ»: the one bowed to. Nicodemus came by night and bowed.", "ክርስቶስ እቲ ምስ «ለ» ዘሎ ረቢ እዩ፦ ዝተሰግደሉ። ብለይቲ መጺኡ ዝሰገደ ኒቆዲሞስ እዩ።", "ክርስቶስ «ለ» ያለበት ረቢ ነው፦ የተሰገደለት። በሌሊት መጥቶ የሰገደው ኒቆዲሞስ ነው።")),
        no(T("John", "ዮሃንስ", "ዮሐንስ"), T("John tells the story in his Gospel. The one who bowed is Nicodemus.", "ዮሃንስ ነቲ ታሪኽ ኣብ ወንጌሉ ይነግሮ። ዝሰገደ ግን ኒቆዲሞስ እዩ።", "ዮሐንስ ታሪኩን በወንጌሉ ይናገራል። የሰገደው ግን ኒቆዲሞስ ነው።"))),
      ask("R1b", T("Which is the ሰም?", "ሰም ኣየናይ እዩ?", "ሰሙ የትኛው ነው?"),
        yes(T("One finger is bigger than another", "ኣጻብዕ ካብ ኣጻብዕ ይበልጽ", "ጣት ከጣት ይበልጣል")),
        no(T("Christ's teaching is greater", "መምህርነት ክርስቶስ ይበልጽ", "የክርስቶስ መምህርነት ይበልጣል"), T("That is the ወርቅ. The fingers are what you can see; the teachers are what they stand for.", "እዚ ወርቅ እዩ። ኣጻብዕ እቲ ብዓይኒ ዝርአ እዩ፤ መምህራን ድማ እቶም ብኡ ዝተመሰሉ።", "ይህ ወርቁ ነው። ጣቶቹ በዓይን የሚታዩት ናቸው፤ መምህራኑ ደግሞ በእነርሱ የተመሰሉት።"))),
      ask("R1c", T("What does አኮኑ do here?", "አኮኑ ኣብዚ እንታይ ይገብር?", "አኮኑ እዚህ ምን ይሠራል?"),
        yes(T("It gives the reason he bowed", "ዝሰገደሉ ምኽንያት ይህብ", "የሰገደበትን ምክንያት ይሰጣል")),
        no(T("It says when he bowed", "መዓስ ከም ዝሰገደ ይነግር", "መቼ እንደሰገደ ይናገራል"), T("When he bowed is told by በመንፈቀ ሌሊት. አኮኑ is አስረጂ: it tells why.", "መዓስ ዝብል በመንፈቀ ሌሊት ይነግሮ። አኮኑ አስረጂ እዩ፦ ስለምንታይ ይነግር።", "መቼ የሚለውን በመንፈቀ ሌሊት ይናገራል። አኮኑ አስረጂ ነው፦ ለምን እንደሆነ ይናገራል።"))),
    ],
  },
  "geez-gubae-qana.1": {
    ref: "ቅኔ ቍንቍኔ 195–196",
    rows: [[2, 2], [2, 2]],
    words: [
      word("ለፀብሕ", T("the stew", "ነታ ጸብሒ", "ወጥን"), T("ለ here points to what was left + ፀብሕ, stew.", "«ለ» ኣብዚ ነታ ዝተገድፈት ተመልክት + ፀብሕ፣ ጸብሒ።", "«ለ» እዚህ የተተወችውን ያመለክታል + ፀብሕ፣ ወጥ።"), "ተጠቃሽ", [
        m("ለ", "ተጠቃሽ", T("Points to what the angel left.", "ነታ መልኣኽ ዝገደፋ ተመልክት።", "መልአኩ የተዋትን ያመለክታል።")),
        m("ፀብሕ", sideAnd("ሰም", "ተጠቃሽ"), T("Stew and death stand side by side as one ምሳሌ.", "ጸብሕን ሞትን ጐኒ ንጐኒ ሓደ ምሳሌ ይኾኑ።", "ወጥና ሞት ጎን ለጎን አንድ ምሳሌ ይሆናሉ።")),
      ], "sem"),
      word("ሞት", T("death", "ሞት", "ሞት"), T("The same stew, by its real name.", "እታ ጸብሒ ብናይ ሓቂ ስማ።", "ያችው ወጥ በእውነተኛ ስሟ።"), "ምሳሌ", [m("ሞት", sideAnd("ወርቅ", "ተጠቃሽ"), T("With ፀብሕ: what the angel left.", "ምስ ፀብሕ፦ እታ መልኣኽ ዝገደፋ።", "ከፀብሕ ጋር፦ መልአኩ የተዋት።"))], "werq"),
      word("መልአከ ሰማይ", T("the angel of heaven", "መልኣኽ ሰማይ", "የሰማይ መልአክ"), T("መልአክ, angel + ሰማይ, heaven, read as one.", "መልአክ + ሰማይ፣ ተናቢቦም።", "መልአክ + ሰማይ፣ ተናበው።"), "ባለቤት", [
        m("መልአክ", of("ባለቤት", "ኀደጋ"), T("The one who left it.", "እቲ ዝገደፋ።", "የተዋት።")),
        m("ሰማይ", of("ዘርፍ", "መልአክ"), T("Which angel? The one of heaven.", "ኣየናይ መልኣኽ? ናይ ሰማይ።", "የትኛው መልአክ? የሰማይ።")),
      ]),
      word("ኀደጋ", T("he left it", "ገደፋ", "ተዋት"), T("ኀደገ, he left; the last letter says what he left: it. It looks like “they (women) left”, but here one did it: መልአክ.", "ኀደገ፣ ገደፈ፤ እታ ናይ መወዳእታ ፊደል እንታይ ከም ዝገደፈ ትነግር። «ንሳተን ገደፋ» ዝብል እውን ከምዚ ይመስል፤ ኣብዚ ግን ዝገደፈ ሓደ እዩ፦ መልአክ።", "ኀደገ፣ ተወ፤ የመጨረሻዋ ፊደል ምንን እንደተወ ትናገራለች። «እነሱ (ሴቶች) ተዉ» የሚለውም እንዲህ ይመስላል፤ እዚህ ግን የተወው አንድ ነው፦ መልአክ።"), BINDS_SHORT, [m("ኀደጋ", BINDS, WHOLE)]),
      word("ፀብሕ", T("the stew", "ጸብሒ", "ወጥ"), T("The same word, now in its plain form.", "እታ ቃል፣ ሕጂ ብዘይ «ለ»።", "ያው ቃል፣ አሁን ያለ «ለ»።"), "ምሳሌ", [m("ፀብሕ", sideAnd("ሰም", "አስረጂ"), T("With ሞት, the subject of the reason: what was made.", "ምስ ሞት ባለቤት ናይቲ ምኽንያት እያ፦ እታ ዝተሰርሐት።", "ከሞት ጋር የምክንያቱ ባለቤት ናት፦ የተሠራችው።"))], "sem"),
      word("ሞት", T("death", "ሞት", "ሞት"), T("The same stew, by its real name.", "እታ ጸብሒ ብናይ ሓቂ ስማ።", "ያችው ወጥ በእውነተኛ ስሟ።"), "ምሳሌ", [m("ሞት", sideAnd("ወርቅ", "አስረጂ"), T("With ፀብሕ, the subject of the reason.", "ምስ ፀብሕ ባለቤት ናይቲ ምኽንያት።", "ከፀብሕ ጋር የምክንያቱ ባለቤት።"))], "werq"),
      word("እስመ ተሠርዐት", T("for it was made", "ተሰሪሓ እያ እሞ", "ተሠርታለችና"), T("እስመ, for + ተሠርዐት, it was made.", "እስመ፣ እሞ + ተሠርዐት፣ ተሰርሐት።", "እስመ፣ «ና» + ተሠርዐት፣ ተሠራች።"), "አስረጂ", [
        m("እስመ", "አስረጂ", T("Explains ኀደጋ: why did he leave it?", "ንኀደጋ የረድእ፦ ስለምንታይ ገደፋ?", "ኀደጋን ያስረዳል፦ ለምን ተዋት?")),
        m("ተሠርዐት", KEPT, keeps("እስመ")),
      ]),
      word("በሥጋ", T("with flesh", "ብሥጋ", "በሥጋ"), T("በ, with + ሥጋ, which is both meat and flesh.", "በ፣ ብ + ሥጋ።", "በ + ሥጋ።"), "ማድረጊያ", [
        m("በ", "ማድረጊያ", T("Says with what it was made.", "ብምንታይ ከም ዝተሰርሐት ይነግር።", "በምን እንደተሠራች ይናገራል።")),
        m("ሥጋ", of("ባለቤት", "ማድረጊያ"), T("The word that «በ» leans on.", "እቲ «በ» ዝጽግዖ ቃል።", "«በ» የሚጠጋው ቃል።")),
      ]),
    ],
    guesses: [
      T("Someone will not eat a stew", "ሓደ ጸብሒ ዘይበልዕ ኣሎ", "ወጥ የማይበላ አለ"),
      T("An angel does not die", "መልኣኽ ኣይመውትን", "መልአክ አይሞትም"),
      T("It is about fasting", "ብዛዕባ ጾም እዩ", "ስለ ጾም ነው"),
    ],
    waxHow: T("ፀብሕ ሞት: two words side by side. The stew is the ሰም, death is the ወርቅ. Death is spoken of as if it were a stew. The other words are said openly, and the angel has no ሰም beside him: the one who is fasting belongs to the ሰም story, not to the words of the verse. ሥጋ serves both stories: meat in the stew, flesh in the body.", "ፀብሕ ሞት፦ ክልተ ቃላት ጐኒ ንጐኒ። እታ ጸብሒ ሰም እያ፣ ሞት ድማ ወርቅ። ብዛዕባ ሞት ከም ጸብሒ ይዝረብ። እቶም ካልኦት ቃላት ብግልጺ ዝተባህሉ እዮም፤ እቲ መልኣኽ ኣብ ጐኑ ሰም የብሉን፦ እቲ ዝጸውም ኣብ ታሪኽ ሰም እምበር ኣብ ቃላት እቲ ቅኔ የለን። ሥጋ ንኽልቲኡ ታሪኽ የገልግል፦ ኣብ ጸብሒ ዝኣቱ ሥጋ፣ ከምኡ'ውን ሥጋ ናይ ሰብ።", "ፀብሕ ሞት፦ ሁለት ቃላት ጎን ለጎን። ወጧ ሰም ናት፣ ሞት ደግሞ ወርቅ። ስለ ሞት እንደ ወጥ ይነገራል። ሌሎቹ ቃላት በግልጽ የተነገሩ ናቸው፤ መልአኩም ከጎኑ ሰም የለውም፦ የሚጾመው ሰው በሰሙ ታሪክ እንጂ በቅኔው ቃላት ውስጥ የለም። ሥጋ ለሁለቱም ታሪኮች ያገለግላል፦ የወጧ ሥጋ፣ እንዲሁም የሰው ሥጋ።"),
    pairs: [
      [T("the stew", "እታ ጸብሒ", "ወጧ"), T("death", "ሞት", "ሞት")],
      [T("the one who is fasting", "እቲ ዝጸውም", "የሚጾመው"), T("the angel", "እቲ መልኣኽ", "መልአኩ")],
    ],
    why: { title: "read.joins", text: T("The word ሥጋ: in the stew it is meat, which one who fasts leaves. In a person it is the body, and whoever has no body cannot die.", "«ሥጋ» ዝብል ቃል፦ ኣብ ጸብሒ እቲ ዝጸውም ዝገድፎ ሥጋ እዩ። ኣብ ሰብ ድማ ኣካሉ እዩ፤ ኣካል ሥጋ ዘይብሉ ኣይመውትን።", "«ሥጋ» የሚለው ቃል፦ በወጧ ውስጥ የሚጾም ሰው የሚተወው ሥጋ ነው። በሰው ደግሞ አካሉ ነው፤ ሥጋ ያልለበሰ አይሞትም።") },
    questions: [
      ask("R2a", T("What is the stew a picture of?", "እታ ጸብሒ ንምንታይ ትምስል?", "ወጧ ምንን ትመስላለች?"),
        yes(T("death", "ንሞት", "ሞትን")),
        no(T("the angel", "ንመልኣኽ", "መልአክን"), T("The angel is the one who left it. The word beside ፀብሕ is its ወርቅ: ሞት.", "እቲ መልኣኽ እቲ ዝገደፋ እዩ። ጐኒ ፀብሕ ዘሎ ቃል ወርቁ እዩ፦ ሞት።", "መልአኩ የተዋት ነው። ከፀብሕ አጠገብ ያለው ቃል ወርቁ ነው፦ ሞት።")),
        no(T("heaven", "ንሰማይ", "ሰማይን"), T("ሰማይ only tells which angel. The word beside ፀብሕ is its ወርቅ: ሞት.", "ሰማይ ኣየናይ መልኣኽ ምዃኑ ጥራይ ይነግር። ጐኒ ፀብሕ ዘሎ ቃል ወርቁ እዩ፦ ሞት።", "ሰማይ የትኛው መልአክ እንደሆነ ብቻ ይናገራል። ከፀብሕ አጠገብ ያለው ቃል ወርቁ ነው፦ ሞት።"))),
      ask("R2b", T("Why does the angel not die?", "እቲ መልኣኽ ስለምንታይ ኣይመውትን?", "መልአኩ ለምን አይሞትም?"),
        yes(T("He has no flesh", "ሥጋ ስለ ዘይለበሰ", "ሥጋ ስላልለበሰ")),
        no(T("He is fasting", "ስለ ዝጸውም", "ስለሚጾም"), T("Fasting belongs to the ሰም: the one who leaves the meat stew. In the ወርቅ the angel has no flesh.", "ጾም ናይ ሰም እዩ፦ እቲ ጸብሒ ሥጋ ዝገድፍ ሰብ። ብወርቂ ግን እቲ መልኣኽ ሥጋ ኣይለበሰን።", "ጾም የሰሙ ነው፦ የሥጋ ወጥ የሚተወው ሰው። በወርቁ ግን መልአኩ ሥጋ አልለበሰም።"))),
      ask("R2c", T("Which verb binds the ቅኔ?", "ነቲ ቅኔ ዝኣስር ግሲ ኣየናይ እዩ?", "ቅኔውን የሚያስረው ግስ የትኛው ነው?"),
        yes("ኀደጋ"),
        no("ተሠርዐት", T("እስመ stands before it and keeps it from binding.", "ቅድሚኡ እስመ ኣሎ፣ ከይኣስር ይሕልዎ።", "ከፊቱ እስመ አለ፣ እንዳያስር ይጠብቀዋል።"))),
    ],
  },
  "ezl-gubae-qana.0": {
    ref: "ቅኔ ቍንቍኔ 162–163",
    rows: [[3, 2], [3, 2]],
    words: [
      word("መቃብር", T("the grave", "መቓብር", "መቃብር"), T("A noun in its plain form.", "ዘይተቐየረ ስም።", "ያልተለወጠ ስም።"), "ባለቤት", [m("መቃብር", "ወርቅ", T("With ሞት it is likened to አላውያን; together they are the subject of ኮኑ.", "ምስ ሞት ብአላውያን ተመሲሉ፤ ብሓባር ባለቤት ናይ ኮኑ እዮም።", "ከሞት ጋር በአላውያን ተመስሏል፤ አብረው የኮኑ ባለቤት ናቸው።"))], "werq"),
      word("ወሞት", T("and death", "ሞትን", "ሞትም"), T("ወ, and + ሞት.", "ወ፣ «ን» + ሞት።", "ወ፣ «ና» + ሞት።"), "አጫፋሪ", [
        m("ወ", "አጫፋሪ", T("Joins ሞት to መቃብር.", "ንሞት ምስ መቃብር ይጽምዶ።", "ሞትን ከመቃብር ጋር ያጫፍራል።")),
        m("ሞት", "ወርቅ", T("The second of the two that are likened.", "እቲ ካልኣይ ካብቶም ክልተ ዝተመሰሉ።", "ከተመሰሉት ከሁለቱ ሁለተኛው።")),
      ], "werq"),
      word("አላውያን", T("rebels, heretics", "ዓለውቲ፣ መናፍቓን", "ከሐድያን፣ መናፍቃን"), T("More than one.", "ብዙሓት።", "ብዙዎች።"), "ባለቤት", [m("አላውያን", "ሰም", T("What the grave and death are likened to.", "መቃብርን ሞትን ብኣታቶም ተመሲሎም።", "መቃብርና ሞት በእነርሱ ተመስለዋል።"))], "sem"),
      word("ኢማእምራነ", T("ignorant", "ዘይፈልጡ", "አላዋቂዎች"), T("ኢ, not + ማእምራን, those who know. The last letter turned to ግእዝ.", "ኢ፣ ዘይ + ማእምራን፣ ዝፈልጡ። እታ ናይ መወዳእታ ፊደል ናብ ግእዝ ተቐይራ።", "ኢ፣ አል- + ማእምራን፣ የሚያውቁ። የመጨረሻዋ ፊደል ወደ ግእዝ ተለውጣለች።"), "ተሳቢ", [m("ኢማእምራን", of("ተሳቢ", "ኮኑ"), T("What did they become? Ignorant.", "እንታይ ኮኑ? ዘይፈልጡ።", "ምን ሆኑ? አላዋቂዎች።"))]),
      word("ኮኑ", T("they became", "ኮኑ", "ሆኑ"), T("Past. It ends in ካዕብ: they.", "ሓላፊ ግዜ። ብካዕብ ይውድእ፦ ንሳቶም።", "ያለፈ ጊዜ። በካዕብ ይጨርሳል፦ እነሱ።"), BINDS_SHORT, [m("ኮኑ", BINDS, WHOLE)]),
      word("እስመ", T("for, because", "እሞ፣ ምኽንያቱ", "ና፣ ምክንያቱም"), T("Opens the reason.", "ነቲ ምኽንያት ይኸፍት።", "ምክንያቱን ይከፍታል።"), "አስረጂ", [m("እስመ", "አስረጂ", T("Explains ኮኑ: why did they become ignorant?", "ንኮኑ የረድእ፦ ስለምንታይ ዘይፈልጡ ኮኑ?", "ኮኑን ያስረዳል፦ ለምን አላዋቂዎች ሆኑ?"))]),
      word("በማርያም", T("in Mary", "ብማርያም", "በማርያም"), T("በ, in + ማርያም.", "በ፣ ብ + ማርያም።", "በ + ማርያም።"), "ማድረጊያ", [
        m("በ", "ማድረጊያ", T("Says in whom they did not believe.", "ብመን ከም ዘይኣመኑ ይነግር።", "በማን እንዳላመኑ ይናገራል።")),
        m("ማርያም", of("ባለቤት", "ማድረጊያ"), T("The word that «በ» leans on.", "እቲ «በ» ዝጽግዖ ቃል።", "«በ» የሚጠጋው ቃል።")),
      ]),
      word("ድንግል", T("Virgin", "ድንግል", "ድንግል"), T("Describes the name before it.", "ነቲ ቅድሚኡ ዘሎ ስም ይገልጽ።", "ከፊቱ ያለውን ስም ይገልጻል።"), "ቅጽል", [m("ድንግል", of("ቅጽል", "ማርያም"), T("Which Mary? The Virgin.", "ኣየነይቲ ማርያም? ድንግል።", "የትኛዋ ማርያም? ድንግል።"))]),
      word("ወላዲተ አምላክ", T("Mother of God", "ወላዲተ ኣምላኽ", "አምላክን የወለደች"), T("ወላዲት, she who bore + አምላክ, God.", "ወላዲት፣ እታ ዝወለደት + አምላክ።", "ወላዲት፣ የወለደች + አምላክ።"), "ቸልታ", [
        m("ወላዲት", "ቸልታ", T("Read with “being”: Mary, being the one who bore God.", "«ከም ዝኾነት» ተባሂሉ ይንበብ፦ ኣምላኽ ዝወለደት ከም ዝኾነት።", "«እንደሆነች» ተብሎ ይነበባል፦ አምላክን የወለደች እንደሆነች።")),
        m("አምላክ", of("ተሳቢ ዘርፍ", "ወላዲት"), T("Whom did she bear? God.", "ንመን ወለደት? ንኣምላኽ።", "ማንን ወለደች? አምላክን።")),
      ]),
      word("ኢአምኑ", T("they did not believe", "ኣይኣመኑን", "አላመኑም"), T("ኢ, not + አምኑ, they believed.", "ኢ፣ ኣይ- + አምኑ፣ ኣመኑ።", "ኢ፣ አል- + አምኑ፣ አመኑ።"), KEPT, [m("ኢአምኑ", KEPT, keeps("እስመ"))]),
    ],
    guesses: [
      T("People who do not believe", "ዘይኣምኑ ሰባት", "የማያምኑ ሰዎች"),
      T("The grave and death lose their power", "መቓብርን ሞትን ሓይሊ ይስእኑ", "መቃብርና ሞት ኃይል ያጣሉ"),
      T("It praises Our Lady", "ንእግዝእትና የመስግን", "እመቤታችንን ያመሰግናል"),
    ],
    waxHow: T("መቃብር and ሞት stand beside አላውያን. The heretics are the ሰም; the grave and death are the ወርቅ. The words without a color serve both.", "መቃብርን ሞትን ጐኒ አላውያን ቈይሞም ኣለዉ። መናፍቓን ሰም እዮም፤ መቓብርን ሞትን ድማ ወርቅ። ሕብሪ ዘይብሎም ቃላት ንኽልቲኡ የገልግሉ።", "መቃብርና ሞት ከአላውያን አጠገብ ቆመዋል። መናፍቃን ሰም ናቸው፤ መቃብርና ሞት ደግሞ ወርቅ። ቀለም የሌላቸው ቃላት ለሁለቱም ያገለግላሉ።"),
    pairs: [
      [T("the heretics", "መናፍቓን", "መናፍቃን"), T("the grave and death", "መቓብርን ሞትን", "መቃብርና ሞት")],
      [T("they do not accept the Mother of God", "ንወላዲተ ኣምላኽ ኣይቅበልዋን", "ወላዲተ አምላክን አይቀበሉም"), T("they had no power over her", "ኣብ ልዕሊኣ ሓይሊ ኣይነበሮምን", "በእርሷ ላይ ኃይል አልነበራቸውም")],
    ],
    why: { title: "read.from", text: T("It is said of Our Lady's rising: she overcame death, rose from the grave and was taken up.", "ብዛዕባ ትንሣኤ እግዝእትና እዩ፦ ንሞት ስዒራ፣ ካብ መቓብር ተንሢኣ፣ ዓረገት።", "ስለ እመቤታችን ትንሣኤ ነው፦ ሞትን ድል አድርጋ፣ ከመቃብር ተነሥታ፣ ዐረገች።") },
    questions: [
      ask("R3a", T("Who are the ወርቅ?", "እቶም ወርቂ መን እዮም?", "ወርቁ እነማን ናቸው?"),
        yes(T("the grave and death", "መቓብርን ሞትን", "መቃብርና ሞት")),
        no(T("the heretics", "መናፍቓን", "መናፍቃን"), T("The heretics are the ሰም, the picture. The grave and death are likened to them.", "መናፍቓን ሰም እዮም፣ እቲ ምስሊ። መቓብርን ሞትን ብኣታቶም ተመሲሎም።", "መናፍቃን ሰም ናቸው፣ ምስሉ። መቃብርና ሞት በእነርሱ ተመስለዋል።"))),
      ask("R3b", T("Why does ኢማእምራን stand here as ኢማእምራነ?", "ኢማእምራን ኣብዚ ስለምንታይ ኢማእምራነ ኮይኑ?", "ኢማእምራን እዚህ ለምን ኢማእምራነ ሆነ?"),
        yes(T("It is the ተሳቢ of ኮኑ", "ተሳቢ ናይ ኮኑ ስለ ዝኾነ", "የኮኑ ተሳቢ ስለሆነ")),
        no(T("It is the subject of ኮኑ", "ባለቤት ናይ ኮኑ ስለ ዝኾነ", "የኮኑ ባለቤት ስለሆነ"), T("The subject keeps its plain form, as መቃብር and ሞት do. This tells what they became.", "ባለቤት ኣይቕየርን፣ ከም መቃብርን ሞትን። እዚ እንታይ ከም ዝኾኑ ይነግር።", "ባለቤት አይለወጥም፣ እንደ መቃብርና ሞት። ይህ ምን እንደሆኑ ይናገራል።"))),
      ask("R3c", T("What does እስመ explain?", "እስመ ንምንታይ የረድእ?", "እስመ ምንን ያስረዳል?"),
        yes(T("why they became ignorant", "ስለምንታይ ዘይፈልጡ ከም ዝኾኑ", "ለምን አላዋቂዎች እንደሆኑ")),
        no(T("who Mary is", "ማርያም መን ምዃና", "ማርያም ማን እንደሆነች"), T("That is told by ድንግል and ወላዲተ አምላክ. እስመ gives the reason for ኮኑ.", "እዚ ድንግልን ወላዲተ አምላክን ይነግርዎ። እስመ ናይ ኮኑ ምኽንያት ይህብ።", "ይህን ድንግልና ወላዲተ አምላክ ይናገራሉ። እስመ የኮኑን ምክንያት ይሰጣል።"))),
    ],
  },
};

// What a learner must be told about an explanation that is not whole, or is ours
// (meaning: said under the meaning instead of under the ምስጢር)
export const CAVEATS = {
  "mewedes-kulkemu.0": { meaning: true, ...T("«ለዓለም» and «መልስ» mark the parts of the form. They are not part of what the ቅኔ says.", "«ለዓለም»ን «መልስ»ን ክፍልታት እቲ ቤት ዘርእዩ ምልክታት እዮም፤ ካብቲ ቅኔ ዝብሎ ኣይኮኑን።", "«ለዓለም» እና «መልስ» የቤቱን ክፍሎች የሚያሳዩ ምልክቶች ናቸው፤ ቅኔው ከሚለው አይደሉም።") },
  "geez-itane-moger.0": T("We drew this ሰም and ወርቅ from the ሙያ of its words. No teacher's own explanation of it has been found yet.", "እዚ ሰምን ወርቅን ካብ ሙያ ቃላቱ ዘውጻእናዮ እዩ። ናይ መምህር መብርሂ ክሳብ ሕጂ ኣይተረኽበን።", "ይህን ሰምና ወርቅ ያወጣነው ከቃላቱ ሙያ ነው። የመምህር ማብራሪያ እስካሁን አልተገኘም።"),
  "ezl-itane-moger.0": T("This explains only the first six lines.", "እዚ ንቐዳሞት ሽዱሽተ መስመራት ጥራይ ይገልጽ።", "ይህ የሚያብራራው የመጀመሪያዎቹን ስድስት መስመሮች ብቻ ነው።"),
};
