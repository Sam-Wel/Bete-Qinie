// The "?" guide of each learner page, in the three languages (admin guides stay in
// English in src/lib/help.js). help.<route>.title and help.<route>.points.

const FOCUS = {
  en: "WORDS: Today's words (what you're learning), Today's + ቀጸላ, or Free play (any word, practice only).",
  ti: "ቃላት፦ ናይ ሎሚ ቃላት (እትመሃርዎም)፡ ናይ ሎሚ + ቀጸላ፡ ወይ ናጻ ጸወታ (ዝኾነ ቃል፡ ንልምምድ ጥራይ)።",
  am: "ቃላት፤ የዛሬ ቃላት (የሚማሯቸው)፣ የዛሬ + ቀጸላ፣ ወይም ነጻ ጨዋታ (ማንኛውም ቃል፣ ለልምምድ ብቻ)።",
};

// One guide: its title and points in each language; withFocus adds the line about
// which words a game uses.
const guide = (route, title, points, withFocus = false) => ({
  [`help.${route}.title`]: title,
  [`help.${route}.points`]: withFocus ? { en: [...points.en, FOCUS.en], ti: [...points.ti, FOCUS.ti], am: [...points.am, FOCUS.am] } : points,
});

export const HELP_TEXT = {
  ...guide("dictionary", { en: "Dictionary", ti: "መዝገበ ቃላት", am: "መዝገበ ቃላት" }, {
    en: [
      "Type a word in ግዕዝ, ትግርኛ, አማርኛ or English to find the ግዕዝ word and its meanings.",
      "For a verb, the card shows its head (ርእስ) and a ርባታ button that opens its forms.",
      "Save to ቀጸላ puts a word into your reviews.",
    ],
    ti: [
      "ናይ ግዕዝ ቃልን ትርጉማቱን ንምርካብ፡ ቃል ብግዕዝ፡ ብትግርኛ፡ ብኣምሓርኛ ወይ ብእንግሊዝኛ ጽሓፉ።",
      "ግሲ እንተኾይኑ፡ እታ ካርድ ርእሱን ኣገባብ ርባታኡ ዝኸፍት መጠወቒ «ርባታ»ን ተርኢ።",
      "«ኣብ ቀጸላ ኣቐምጡ» ነቲ ቃል ናብ ምድጋምኩም የእትዎ።",
    ],
    am: [
      "የግዕዝ ቃሉንና ትርጉሞቹን ለማግኘት ቃሉን በግዕዝ፣ በትግርኛ፣ በአማርኛ ወይም በእንግሊዝኛ ይጻፉ።",
      "ግስ ከሆነ ካርዱ ርእሱን እና ርባታውን የሚከፍት «ርባታ» ቁልፍ ያሳያል።",
      "«በቀጸላ ያስቀምጡ» ቃሉን ወደ መከለሻዎ ያስገባል።",
    ],
  }),
  ...guide("verb-roots", { en: "ግሲ · Verbs", ti: "ግሲ · ግሲታት", am: "ግሲ · ግሶች" }, {
    en: ["Every verb, grouped by its last letter. Pick a letter, then a verb, to open its card.", "Use the filter to find a verb fast."],
    ti: ["ኩሎም ግሲታት ብናይ መወዳእታ ፊደሎም ተጠርኒፎም ኣለዉ። ካርዱ ንምኽፋት ፊደል፡ ድሕሪኡ ግሲ ምረጹ።", "ግሲ ቀልጢፍኩም ንምርካብ እቲ መጻረዪ ተጠቐሙ።"],
    am: ["ሁሉም ግሶች በመጨረሻ ፊደላቸው ተመድበዋል። ካርዱን ለመክፈት ፊደል፣ ከዚያም ግስ ይምረጡ።", "ግስን በፍጥነት ለማግኘት ማጣሪያውን ይጠቀሙ።"],
  }),
  ...guide("today", { en: "ዮም · Today", ti: "ዮም · ናይ ሎሚ ትምህርቲ", am: "ዮም · የዛሬ ትምህርት" }, {
    en: [
      "Start here each day: first ቀጸላ (your reviews), then today's new words.",
      "Learning a word: meet it, then answer about it both ways. It is learned after 3 right answers in 2 kinds of question. Games on today's words count too.",
      "The dots on a word show its right answers so far.",
      "Know a word already? Tap “I already know this” when it first appears: one hard question and it skips ahead.",
      "With many reviews waiting, new words pause and you get a day's share of reviews, not the whole pile.",
      "Change how many new words a day under the number at the top.",
    ],
    ti: [
      "መዓልታዊ ካብዚ ጀምሩ፦ መጀመርታ ቀጸላ (ምድጋምኩም)፡ ድሕሪኡ ሓደሽቲ ቃላት ናይ ሎሚ።",
      "ቃል ምምሃር፦ መጀመርታ ቃሉ ምስ ትርጉሙ ተመልከቱ፡ ድሕሪኡ ብክልቲኡ ኣንፈት ሕቶታት መልሱ። ኣብ 2 ዓይነት ሕቶ 3 ቅኑዕ መልሲ ምስ ሃብኩም ከም ዝተማሃርኩምዎ ይቑጸር። ብናይ ሎሚ ቃላት ዝግበሩ ጸወታታት'ውን ይቑጸሩ።",
      "ኣብ ቃል ዘለዋ ነጥብታት ክሳዕ ሕጂ ዝሃብኩምዎ ቅኑዕ መልሲ የርእያ።",
      "ቃል ድሮ ትፈልጥዎ ዲኹም? መጀመርታ ክርአ ከሎ «እዚ ይፈልጦ እየ» ጠውቑ፦ ሓንቲ ከቢድ ሕቶ ምስ መለስኩም ይሓልፍ።",
      "ብዙሕ ምድጋም ክጽበ ከሎ፡ ሓደሽቲ ቃላት ይዕረፉ፤ ንስኹም ድማ ኩሉ ዘይኮነስ ናይ ሓደ መዓልቲ ምድጋም ጥራይ ትረኽቡ።",
      "መዓልታዊ ክንደይ ሓደሽቲ ቃላት ከም እትደልዩ፡ ኣብ ትሕቲ እቲ ላዕሊ ዘሎ ቁጽሪ ቀይሩ።",
    ],
    am: [
      "በየቀኑ ከዚህ ይጀምሩ፤ መጀመሪያ ቀጸላ (መከለሻዎ)፣ ከዚያም የዛሬ አዳዲስ ቃላት።",
      "ቃል መማር፤ መጀመሪያ ቃሉን ከትርጉሙ ጋር ይመልከቱ፣ ከዚያም በሁለቱም አቅጣጫ ለሚቀርቡ ጥያቄዎች ይመልሱ። በ2 ዓይነት ጥያቄ 3 ትክክለኛ መልስ ከሰጡ እንደተማሩት ይቆጠራል። በዛሬ ቃላት የሚደረጉ ጨዋታዎችም ይቆጠራሉ።",
      "በቃሉ ላይ ያሉት ነጥቦች እስካሁን የሰጡትን ትክክለኛ መልስ ያሳያሉ።",
      "ቃሉን አስቀድመው ያውቁታል? መጀመሪያ ሲታይ «ይህን አውቀዋለሁ» ይንኩ፤ አንድ ከባድ ጥያቄ ከመለሱ ያልፋል።",
      "ብዙ መከለሻ ሲጠብቅ አዳዲስ ቃላት ይቆማሉ፤ ሁሉንም ሳይሆን የአንድ ቀን ድርሻ መከለሻ ብቻ ያገኛሉ።",
      "በቀን ምን ያህል አዳዲስ ቃላት እንደሚፈልጉ ከላይ ካለው ቁጥር ስር ይቀይሩ።",
    ],
  }),
  ...guide("review", { en: "ቀጸላ · Review", ti: "ቀጸላ · ድግማ", am: "ቀጸላ · ክለሳ" }, {
    en: [
      "Words come back just before you'd forget them: 1, 1, 3, 7, 21, 60 and 120 days.",
      "Say the meaning, then Show answer and pick: Didn't know (back tomorrow), Got it, or Easy (skips a step). Each button shows when the word will return.",
      "A word you still know after a break jumps to the wait that matches it.",
      "After the 3-week review a word is mastered.",
      "Saved words from the Dictionary or ግሲ are listed at the bottom.",
    ],
    ti: [
      "ቃላት ቅድሚ ምርሳዕኩምዎም ይምለሱ፦ ድሕሪ 1፡ 1፡ 3፡ 7፡ 21፡ 60ን 120ን መዓልቲ።",
      "ትርጉሙ በሉ፡ ድሕሪኡ «መልሲ ኣርእዩ» ጠዊቕኩም ምረጹ፦ ኣይፈለጥኩዎን (ጽባሕ ይምለስ)፡ ፈሊጠዮ፡ ወይ ቀሊል (ሓደ ደረጃ ይዘልል)። ነፍሲ ወከፍ መጠወቒ እቲ ቃል መዓስ ከም ዝምለስ የርኢ።",
      "ድሕሪ ዕረፍቲ ገና እትፈልጥዎ ቃል ናብቲ ዝሰማማዖ ግዜ ምጽባይ ይዘልል።",
      "ድሕሪ ናይ 3 ሰሙን ምድጋም፡ እቲ ቃል ብምሉኡ ከም ዝተማሃርኩምዎ ይቑጸር።",
      "ካብ መዝገበ ቃላት ወይ ግሲ ዘቐመጥኩምዎም ቃላት ኣብ ታሕቲ ተዘርዚሮም ኣለዉ።",
    ],
    am: [
      "ቃላት ከመርሳትዎ በፊት ይመለሳሉ፤ ከ1፣ 1፣ 3፣ 7፣ 21፣ 60 እና 120 ቀን በኋላ።",
      "ትርጉሙን ይናገሩ፣ ከዚያ «መልሱን ያሳዩ» ይንኩና ይምረጡ፤ አላወቅሁትም (ነገ ይመለሳል)፣ አውቄዋለሁ፣ ወይም ቀላል (አንድ ደረጃ ይዘላል)። እያንዳንዱ ቁልፍ ቃሉ መቼ እንደሚመለስ ያሳያል።",
      "ከእረፍት በኋላም የሚያውቁት ቃል ወደሚመጥነው የመጠበቂያ ጊዜ ይዘላል።",
      "ከ3 ሳምንቱ መከለሻ በኋላ ቃሉ ሙሉ በሙሉ እንደተማሩት ይቆጠራል።",
      "ከመዝገበ ቃላት ወይም ከግሲ ያስቀመጧቸው ቃላት ከታች ተዘርዝረዋል።",
    ],
  }),
  ...guide("progress", { en: "ልህቀት · Progress", ti: "ልህቀት · ዕቤት", am: "ልህቀት · እድገት" }, {
    en: [
      "Verbs you know, from everything you do: ዮም, ቀጸላ, games and quizzes.",
      "Known: right 3 times in its reviews. Mastered: passed the 3-week review.",
      "Reviews coming up shows how many words return each day this week.",
      "Practise these quizzes you on the words you miss most. Tap an ending to practise its words.",
    ],
    ti: [
      "ትፈልጥዎም ግሲታት፡ ካብ ኩሉ እትገብርዎ፦ ዮም፡ ቀጸላ፡ ጸወታታትን ፈተናታትን።",
      "ዝተፈልጠ፦ ኣብ ምድጋሙ 3 ግዜ ቅኑዕ። ብምሉኡ ዝተማሃርኩምዎ፦ ናይ 3 ሰሙን ምድጋም ዝሓለፈ።",
      "«ዝመጽእ ምድጋም» ኣብዚ ሰሙን ነፍሲ ወከፍ መዓልቲ ክንደይ ቃላት ከም ዝምለሱ የርኢ።",
      "«ነዚኦም ተለማመዱ» ኣብቶም ብዙሕ እትጋገዩሎም ቃላት ይፍትነኩም። ቃላቱ ንምልምማድ ሓደ መወዳእታ ጠውቑ።",
    ],
    am: [
      "የሚያውቋቸው ግሶች፣ ከሚያደርጉት ሁሉ፤ ዮም፣ ቀጸላ፣ ተውኔትና ፈተናዎች።",
      "የታወቀ፤ በመከለሻው 3 ጊዜ ትክክል። የተካነ፤ የ3 ሳምንቱን መከለሻ ያለፈ።",
      "«የሚመጡ መከለሻዎች» በዚህ ሳምንት በየቀኑ ስንት ቃላት እንደሚመለሱ ያሳያል።",
      "«እነዚህን ይለማመዱ» በብዛት በሚሳሳቷቸው ቃላት ይፈትንዎታል። ቃላቱን ለመለማመድ አንድ መጨረሻ ይንኩ።",
    ],
  }),
  ...guide("verb-quiz", { en: "ግሲ ፈተና · Quiz", ti: "ግሲ ፈተና", am: "ግሲ ፈተና" }, {
    en: [
      "Pick the verbs (all, or some ending groups), the language and how many questions, then start.",
      "Each tile shows your best score for that ending: a test to beat. It counts quizzes with at least 5 questions from that ending.",
      "At the end you see every answer, with the right one where you missed.",
      "You can pause a quiz and come back to it.",
    ],
    ti: [
      "ግሲታት (ኩሎም ወይ ገለ ጉጅለታት መወዳእታ)፡ ቋንቋን ብዝሒ ሕቶታትን ምረጹ፡ ድሕሪኡ ጀምሩ።",
      "ነፍሲ ወከፍ ሰሌዳ ናይቲ መወዳእታ ዝበለጸ ነጥብኩም የርኢ፦ ክትበልጽዎ ትፍትኑ። ካብቲ መወዳእታ እንተወሓደ 5 ሕቶታት ዘለዎም ፈተናታት ይቑጸሩ።",
      "ኣብ መወዳእታ ኩሉ መልስታትኩም ትርእዩ፤ ኣብ ዝተጋገኹምሉ ድማ እቲ ቅኑዕ መልሲ።",
      "ፈተና ኣቋሪጽኩም ደሓር ክትምለስዎ ትኽእሉ ኢኹም።",
    ],
    am: [
      "ግሶቹን (ሁሉንም ወይም አንዳንድ የመጨረሻ ቡድኖችን)፣ ቋንቋውን እና የጥያቄዎቹን ብዛት ይምረጡ፣ ከዚያም ይጀምሩ።",
      "እያንዳንዱ ሰሌዳ ለዚያ መጨረሻ ያገኙትን ከፍተኛ ውጤት ያሳያል፤ ሊበልጡት የሚሞክሩት። ከዚያ መጨረሻ ቢያንስ 5 ጥያቄ ያላቸው ፈተናዎች ይቆጠራሉ።",
      "በመጨረሻ ሁሉንም መልሶች ያያሉ፤ በተሳሳቱበት ደግሞ ትክክለኛውን መልስ።",
      "ፈተናውን አቁመው በኋላ መመለስ ይችላሉ።",
    ],
  }),
  ...guide("game", { en: "ተውኔት · Games", ti: "ተውኔት · ጸወታ", am: "ተውኔት · ጨዋታዎች" }, {
    en: [
      "ቃል is a new puzzle every day.",
      "Arcade games are timed; calm games have no clock.",
      "Games start on today's words, so playing is studying. Free play lets you use any word (practice only).",
    ],
    ti: [
      "ቃል መዓልታዊ ሓድሽ ሕንቅልሕንቅሊተይ እዩ።",
      "ቅልጡፍ ጸወታታት ግዜ ኣለዎም፤ ህዱኣት ጸወታታት ሰዓት የብሎምን።",
      "ጸወታታት ብናይ ሎሚ ቃላት ይጅምሩ፡ ስለዚ ምጽዋት ምምሃር እዩ። ናጻ ጸወታ ዝኾነ ቃል ክትጥቀሙ የፍቅደልኩም (ንልምምድ ጥራይ)።",
    ],
    am: [
      "ቃል በየቀኑ አዲስ እንቆቅልሽ ነው።",
      "ፈጣን ጨዋታዎች ጊዜ አላቸው፤ የተረጋጉ ጨዋታዎች ሰዓት የላቸውም።",
      "ጨዋታዎች በዛሬ ቃላት ይጀምራሉ፣ ስለዚህ መጫወት መማር ነው። ነጻ ጨዋታ ማንኛውንም ቃል እንዲጠቀሙ ያስችላል (ለልምምድ ብቻ)።",
    ],
  }),
  ...guide("kal", { en: "ቃል", ti: "ቃል", am: "ቃል" }, {
    en: [
      "Guess today's three-letter verb in six tries.",
      "Colours tell you: right letter, right consonant in another vowel order, or a consonant that belongs elsewhere.",
      "A hint shows the meaning after two guesses.",
    ],
    ti: [
      "ናይ ሎሚ ሰለስተ ፊደል ዘለዎ ግሲ ብሹዱሽተ ፈተነ ገምቱ።",
      "ሕብርታት ይሕብሩኹም፦ ቅኑዕ ፊደል፡ ቅኑዕ ፊደል ግን ብካልእ ድምጺ (ግዕዝ፡ ሳድስ…)፡ ወይ ኣብ ካልእ ቦታ ዝግባእ ፊደል።",
      "ድሕሪ ክልተ ግምት፡ ሓገዝ ትርጉሙ የርኢ።",
    ],
    am: [
      "የዛሬውን ባለ ሦስት ፊደል ግስ በስድስት ሙከራ ይገምቱ።",
      "ቀለማቱ ያሳውቅዎታል፤ ትክክለኛ ፊደል፣ ትክክለኛ ፊደል ግን በሌላ ድምፅ (ግዕዝ፣ ሳድስ…)፣ ወይም ሌላ ቦታ የሚገባ ፊደል።",
      "ከሁለት ግምት በኋላ ፍንጭ ትርጉሙን ያሳያል።",
    ],
  }),
  ...guide("heads", { en: "ርእስ", ti: "ርእስ", am: "ርእስ" }, {
    en: [
      "Each verb follows one of 8 head verbs (አርእስት), and conjugates like it.",
      "Pick the head for the verb shown. The answer shows the book's mark and the head's pattern.",
      "Easy keeps look-alikes apart; Medium always pairs them (ቀተለ/ቀደሰ, ተንበለ/ማህረከ); Hard shows all 8.",
      "Practice only: it doesn't change ዮም or ቀጸላ.",
    ],
    ti: [
      "ነፍሲ ወከፍ ግሲ ሓደ ካብ 8 ኣርእስት ይስዕብ፡ ከምኡ ድማ ይርባሕ።",
      "ነቲ ዝተራእየ ግሲ ርእሱ ምረጹ። እቲ መልሲ ናይቲ መጽሐፍ ምልክትን ኣገባብ እቲ ርእስን የርኢ።",
      "ቀሊል ተመሳሰልቲ ይፈላልዮም፤ ማእከላይ ኩሉ ግዜ ብጽምዲ የቕርቦም (ቀተለ/ቀደሰ፡ ተንበለ/ማህረከ)፤ ከቢድ ኩሎም 8 የርኢ።",
      "ንልምምድ ጥራይ፦ ንዮም ወይ ቀጸላ ኣይቕይሮን።",
    ],
    am: [
      "እያንዳንዱ ግስ ከ8ቱ አርእስት አንዱን ይከተላል፣ እንደሱም ይረባል።",
      "ለሚታየው ግስ ርእሱን ይምረጡ። መልሱ የመጽሐፉን ምልክትና የርእሱን አገባብ ያሳያል።",
      "ቀላል ተመሳሳዮቹን ይለያያል፤ መካከለኛ ሁልጊዜ ጥንድ ያደርጋቸዋል (ቀተለ/ቀደሰ፣ ተንበለ/ማህረከ)፤ ከባድ ሁሉንም 8ቱን ያሳያል።",
      "ለልምምድ ብቻ፤ ዮምንም ሆነ ቀጸላን አይቀይርም።",
    ],
  }),
  ...guide("shooter", { en: "ቀስት", ti: "ቀስት", am: "ቀስት" }, {
    en: ["Shoot the verb that matches the meaning before time runs out."],
    ti: ["ግዜ ከይወደአ ነቲ ምስቲ ትርጉም ዝሰማማዕ ግሲ ህረሙ።"],
    am: ["ጊዜው ሳያልቅ ከትርጉሙ ጋር የሚስማማውን ግስ ይምቱ።"],
  }, true),
  ...guide("lightning", { en: "Lightning Round", ti: "ናይ በርቂ ዙርያ", am: "የመብረቅ ዙር" }, {
    en: ["Tap the meaning of each verb as fast as you can.", "Right answers in a row build a combo for more points."],
    ti: ["ትርጉም ነፍሲ ወከፍ ግሲ ብዝከኣለኩም ቅልጣፈ ጠውቑ።", "ብተኸታታሊ ቅኑዕ መልሲ ተወሳኺ ነጥቢ የምጽእ።"],
    am: ["የእያንዳንዱን ግስ ትርጉም በተቻለዎት ፍጥነት ይንኩ።", "ተከታታይ ትክክለኛ መልሶች ተጨማሪ ነጥብ ያስገኛሉ።"],
  }, true),
  ...guide("boss-battle", { en: "Boss Battle", ti: "ዓቢ ውግእ", am: "ታላቁ ውጊያ" }, {
    en: [
      "You carry a lamp. Each right answer strikes the adversary with its light; a miss or a slow answer dims your lamp.",
      "Overcome all four; the cross shines over each one you overcome.",
    ],
    ti: [
      "መብራህቲ ሒዝኩም ኣለኹም። ነፍሲ ወከፍ ቅኑዕ መልሲ ነቲ ጸላኢ ብብርሃኑ ይሃርሞ፤ ጌጋ ወይ ዝደንጎየ መልሲ ግን መብራህትኹም የፋዝዞ።",
      "ንኣርባዕቲኦም ስዓሩ፤ ኣብ ልዕሊ ነፍሲ ወከፍ ዝሰዓርኩምዎ መስቀል ይበርህ።",
    ],
    am: [
      "መብራት ይዘዋል። እያንዳንዱ ትክክለኛ መልስ ጠላቱን በብርሃኑ ይመታል፤ ስህተት ወይም የዘገየ መልስ ግን መብራትዎን ያደበዝዛል።",
      "አራቱንም ያሸንፉ፤ ባሸነፉት በእያንዳንዱ ላይ መስቀሉ ያበራል።",
    ],
  }, true),
  ...guide("memory-match", { en: "Memory Match", ti: "ጽምዲ ርኸቡ", am: "ጥንዱን ያግኙ" }, {
    en: ["Turn two cards at a time and pair each verb with its meaning."],
    ti: ["ብሓደ ግዜ ክልተ ካርድ ገልብጡ፡ ነፍሲ ወከፍ ግሲ ምስ ትርጉሙ ኣጣምሩ።"],
    am: ["በአንድ ጊዜ ሁለት ካርድ ይግለጡና እያንዳንዱን ግስ ከትርጉሙ ጋር ያጣምሩ።"],
  }, true),
  ...guide("guess-action", { en: "Guess the Action", ti: "ግብሪ ገምቱ", am: "ድርጊቱን ይገምቱ" }, {
    en: ["See a picture of an action and pick the verb for it."],
    ti: ["ስእሊ ግብሪ ተመልከቱ፡ ነቲ ዝሰማማዕ ግሲ ምረጹ።"],
    am: ["የድርጊት ስዕል አይተው ለሱ የሚሆነውን ግስ ይምረጡ።"],
  }, true),
  ...guide("unscramble", { en: "Unscramble", ti: "ግሲ ኣሰናድኡ", am: "ግሱን ያስተካክሉ" }, {
    en: ["Read the meaning and put the verb's letters back in order.", "A hint places the next letter."],
    ti: ["ትርጉሙ ኣንቢብኩም ፊደላት እቲ ግሲ ብስርዓቶም መልሱ።", "ሓገዝ ነታ ቀጻሊት ፊደል የቐምጣ።"],
    am: ["ትርጉሙን አንብበው የግሱን ፊደላት በቅደም ተከተላቸው ይመልሱ።", "ፍንጭ ቀጣዩን ፊደል ያስቀምጣል።"],
  }, true),
  ...guide("verb-sort", { en: "Sorting", ti: "ምፍልላይ", am: "መደርደር" }, {
    en: ["Drop each verb into the group its meaning belongs to."],
    ti: ["ነፍሲ ወከፍ ግሲ ናብቲ ትርጉሙ ዝኣትዎ ጉጅለ ኣእትዉ።"],
    am: ["እያንዳንዱን ግስ ትርጉሙ ወደሚገባበት ቡድን ያስገቡ።"],
  }, true),
  ...guide("meaqeni", { en: "መዐቀኒ · Meters", ti: "መዐቀኒ · መለክዒ ቅኔ", am: "መዐቀኒ · የቅኔ መለኪያ" }, {
    en: ["Pick a kind of ቅኔ, then fill each line's parts to check it against the meter.", "The tables show the counts allowed for each line type."],
    ti: ["ዓይነት ቅኔ ምረጹ፡ ድሕሪኡ ምስቲ መዐቀኒ ንምምዝዛኑ ክፍልታት ነፍሲ ወከፍ መስመር ምልኡ።", "እቶም ሰንጠረዣት ንነፍሲ ወከፍ ዓይነት መስመር ዝፍቀድ ቁጽሪ የርእዩ።"],
    am: ["የቅኔ ዓይነት ይምረጡ፣ ከዚያም ከመለኪያው ጋር ለማመሳከር የእያንዳንዱን መስመር ክፍሎች ይሙሉ።", "ሰንጠረዦቹ ለእያንዳንዱ የመስመር ዓይነት የተፈቀደውን ቁጥር ያሳያሉ።"],
  }),
  ...guide("zema", { en: "ዜማ · Chant", ti: "ዜማ · ዜማ ቅኔ", am: "ዜማ · የቅኔ ዜማ" }, {
    en: ["Listen to a ቅኔ chanted.", "Tap a line to loop just that line while you learn it."],
    ti: ["ብዜማ ዝተዘመረ ቅኔ ስምዑ።", "ክትመሃርዋ ከለኹም ነታ መስመር ጥራይ ንምድጋም ጠውቕዋ።"],
    am: ["በዜማ የተዜመ ቅኔ ያዳምጡ።", "እየተማሩት ሳሉ ያንን መስመር ብቻ ደጋግመው ለመስማት መስመሩን ይንኩ።"],
  }),
  ...guide("zikir", { en: "ዝክረ ዕለት · Today's saints", ti: "ዝክረ ዕለት · ዝኽሪ ናይ ሎሚ", am: "ዝክረ ዕለት · የዕለቱ መታሰቢያ" }, {
    en: ["At the top, the day as the church keeps it: the feast of the Lord, the fast, and whose yearly feast it is, reckoned by ባሕረ ሐሳብ.", "Then who is commemorated today: for each, what to tell in ቅኔ and who they are compared with, with the full story a tap away.", "The day's ወርቅ words from ሰምና ወርቅ come after, with the season's in a fast or in ዐቢይ ጾም. Use ‹ › to move a day."],
    ti: ["ኣብ ላዕሊ፡ እታ መዓልቲ ከም ቤተ ክርስቲያን እትሕዛ፦ በዓል እግዚእ፡ ጾም፡ ዓመታዊ በዓል መን ምዃኑን፤ ብባሕረ ሐሳብ ዝተቖጽረ።", "ድሕሪኡ ሎሚ ዝዝከሩ፦ ንነፍሲ ወከፍ ንቅኔ ዝንገርን ምስ መን ከም ዝወዳደሩን፤ ምሉእ ዛንታኡ ብሓደ ምጥዋቕ።", "ድሕሪኡ ካብ ሰምና ወርቅ ቃላት ወርቂ ናይቲ መዓልቲ ይመጽእ፤ ኣብ ጾምን ኣብ ዐቢይ ጾምን ናይቲ ወቕቲ እውን። መዓልቲ ንምቕያር ‹ › ተጠቐሙ።"],
    am: ["ከላይ ዕለቱ ቤተ ክርስቲያን እንደምትጠብቀው፤ የጌታ በዓል፣ ጾሙ እና የማን ዓመታዊ በዓል እንደሆነ፣ በባሕረ ሐሳብ የተቈጠረ።", "ከዚያ ዛሬ የሚታሰቡ፤ ለእያንዳንዳቸው ለቅኔ የሚነገረውና የሚነጻጸሩበት፣ ሙሉ ታሪካቸው በአንድ ንክኪ።", "ከዚያ ከሰምና ወርቅ የዕለቱ የወርቅ ቃላት ይከተላሉ፤ በጾምና በዐቢይ ጾም የወቅቱም። ቀን ለመቀየር ‹ › ይጠቀሙ።"],
  }),
  ...guide("learn", { en: "ትምህርት · Lessons", ti: "ትምህርት · ትምህርቲ", am: "ትምህርት" }, {
    en: ["Short lessons, one small idea each, then a few questions.", "A wrong answer tells you why, and the question comes back before you finish.", "Any lesson can be opened at any time. Finished lessons, and a line you make yourself, are kept on this device."],
    ti: ["ሓጸርቲ ትምህርትታት፤ ነፍሲ ወከፍ ሓንቲ ንእሽቶ ሓሳብ፣ ደሓር ቁሩብ ሕቶታት።", "ጌጋ መልሲ ምኽንያቱ ይነግረኩም፣ እታ ሕቶ ድማ ቅድሚ ምውዳእኩም ትምለስ።", "ዝኾነ ትምህርቲ ኣብ ዝኾነ ግዜ ክትከፍቱ ትኽእሉ። ዝወዳእኩምዎም ትምህርትታትን ባዕልኹም ዝሰራሕኩምዎ መስመርን ኣብዚ መሳርሒ ይዕቀቡ።"],
    am: ["አጫጭር ትምህርቶች፤ በእያንዳንዱ አንድ ትንሽ ሐሳብ፣ ከዚያ ጥቂት ጥያቄዎች።", "የተሳሳተ መልስ ምክንያቱን ይነግርዎታል፤ ጥያቄውም ከመጨረስዎ በፊት ይመለሳል።", "ማንኛውንም ትምህርት በማንኛውም ጊዜ መክፈት ይችላሉ። የጨረሷቸው ትምህርቶችና ራስዎ የሠሩት መስመር በዚህ መሣሪያ ላይ ይቀመጣሉ።"],
  }),
  ...guide("read", { en: "ንባበ ቅኔ · Read a ቅኔ", ti: "ንባበ ቅኔ · ቅኔ ምንባብ", am: "ንባበ ቅኔ · ቅኔ ማንበብ" }, {
    en: ["Read the ቅኔ alone first and guess what it is about. The guess is never marked.", "Then open it a step at a time: the words, the ሙያ of each, the ሰም and ወርቅ, the ምስጢር and the measure. Tap a step to go to it.", "A ቅኔ that is not yet explained word by word opens with its meaning, ሰም and ወርቅ."],
    ti: ["ቅድም ነቲ ቅኔ በይኑ ኣንብቡዎ እሞ ብዛዕባ እንታይ ምዃኑ ገምቱ። እቲ ግምት ነጥቢ ኣይወሃቦን።", "ደሓር ደረጃ ብደረጃ ክፈቱዎ፦ ቃላት፣ ሙያ ነፍሲ ወከፎም፣ ሰምና ወርቅ፣ ምስጢርን ልክን። ናብ ዝደለኹምዎ ደረጃ ንምኻድ ጠውቕዎ።", "ገና ቃል ብቓል ዘይተገልጸ ቅኔ ብትርጉሙ፣ ብሰሙን ብወርቁን ይኽፈት።"],
    am: ["መጀመሪያ ቅኔውን ብቻውን ያንብቡና ስለ ምን እንደሆነ ይገምቱ። ግምቱ ነጥብ አይሰጠውም።", "ከዚያ ደረጃ በደረጃ ይክፈቱት፦ ቃላቱ፣ የእያንዳንዱ ሙያ፣ ሰምና ወርቅ፣ ምስጢሩና ልኩ። ወደሚፈልጉት ደረጃ ለመሄድ ይንኩት።", "ገና ቃል በቃል ያልተብራራ ቅኔ በትርጉሙ፣ በሰሙና በወርቁ ይከፈታል።"],
  }),
  ...guide("agebab", { en: "አገባብ · Grammar", ti: "አገባብ · ሰዋስው", am: "አገባብ · ሰዋስው" }, {
    en: ["The rules of ቅኔ grammar, one lesson at a time. Each explains a rule and reads its examples word by word.", "The small red words over an example are labels: each word's role. Turn Labels off to test yourself, and tap any word to see what its label means.", "Terms and labels lists every name used, with what it means."],
    ti: ["ሕግታት ሰዋስው ቅኔ፣ ሓደ ትምህርቲ በብሓደ። ነፍሲ ወከፍ ሓደ ሕጊ ይገልጽ፤ ኣብነታቱ ድማ ቃል ብቓል የንብብ።", "እተን ኣብ ልዕሊ ኣብነት ዘለዋ ንኣሽቱ ቀያሕ ቃላት ምልክታት እየን፤ ተራ ነፍሲ ወከፍ ቃል። ንርእስኹም ንምፍታን ምልክታት ኣጥፍኡ፣ ትርጉም ምልክት ሓደ ቃል ንምርኣይ ድማ ጠውቕዎ።", "ቃላትን ምልክታትን ኩሉ ዝጥቀመሉ ስም ምስ ትርጉሙ ይዝርዝር።"],
    am: ["የቅኔ ሰዋስው ሕጎች፣ አንድ ትምህርት በአንድ። እያንዳንዱ አንድ ሕግ ያብራራል፤ ምሳሌዎቹንም ቃል በቃል ያነብባል።", "በምሳሌው ላይ ያሉት ትናንሽ ቀይ ቃላት ምልክቶች ናቸው፤ የእያንዳንዱ ቃል ሚና። ራስዎን ለመፈተን ምልክቶችን ያጥፉ፣ የአንድን ቃል ምልክት ትርጉም ለማየት ደግሞ ቃሉን ይንኩ።", "ቃላትና ምልክቶች የሚለው ክፍል እያንዳንዱን ስም ከትርጉሙ ጋር ይዘረዝራል።"],
  }),
  ...guide("bet", { en: "የቅኔ ቤቶች · ቅኔ forms", ti: "ቤታት ቅኔ", am: "የቅኔ ቤቶች" }, {
    en: ["How each kind of ቅኔ is built. Start with the three building blocks and the four readings.", "Open a form to see how many letters each part takes, then tap a word in the examples to see the rule it meets."],
    ti: ["ነፍሲ ወከፍ ዓይነት ቅኔ ብኸመይ ከም ዝህነጽ። ካብተን ሰለስተ መሰረታትን ኣርባዕተ ንባባትን ጀምሩ።", "ነፍሲ ወከፍ መደብ ክንደይ ፊደል ከም ዝወስድ ንምርኣይ ሓደ ቤት ክፈቱ፣ ድሕሪኡ ዝምልከቶ ሕጊ ንምርኣይ ኣብ ኣብነታት ሓደ ቃል ጠውቑ።"],
    am: ["እያንዳንዱ የቅኔ ዓይነት እንዴት እንደሚሠራ። ከሦስቱ መሠረቶችና ከአራቱ ንባባት ይጀምሩ።", "እያንዳንዱ መደብ ስንት ፊደል እንደሚወስድ ለማየት አንድ ቤት ይክፈቱ፣ ከዚያ የሚመለከተውን ሕግ ለማየት በምሳሌዎቹ ውስጥ አንድ ቃል ይንኩ።"],
  }),
  ...guide("blog", { en: "ቅኔ አበው", ti: "ቅኔ አበው", am: "ቅኔ አበው" }, {
    en: ["Classical ቅኔ to read. Open one to read it in full; some have a chanted recording in ዜማ.", "Signed in, choose at the top between your own ቅኔ and ቅኔ አበው, the fathers' examples."],
    ti: ["ዝንበብ ጥንታዊ ቅኔ። ምሉኡ ንምንባብ ሓደ ክፈቱ፤ ገሊኦም ኣብ ዜማ ብዜማ ዝተቐድሐ ድምጺ ኣለዎም።", "ምስ ኣተኹም፡ ኣብ ላዕሊ ናትኩም ቅኔ ወይ ቅኔ አበው፡ ናይ ኣቦታት ኣብነታት፡ ክትመርጹ ትኽእሉ።"],
    am: ["የሚነበብ የጥንት ቅኔ። ሙሉውን ለማንበብ አንዱን ይክፈቱ፤ አንዳንዶቹ በዜማ የተቀዳ ድምፅ አላቸው።", "ሲገቡ ከላይ የእርስዎን ቅኔ ወይም ቅኔ አበውን፣ የአባቶችን ምሳሌዎች፣ መምረጥ ይችላሉ።"],
  }),
  ...guide("account", { en: "Account", ti: "ኣካውንት", am: "መለያ" }, {
    en: ["Signed in, your progress is kept in your account and on every device."],
    ti: ["ምስ ኣተኹም፡ ዕቤትኩም ኣብ ኣካውንትኩምን ኣብ ኩሉ መሳርሒን ይዕቀብ።"],
    am: ["ሲገቡ እድገትዎ በመለያዎና በሁሉም መሣሪያ ይቀመጣል።"],
  }),
  ...guide("more", { en: "ቤተ ቅኔ", ti: "ቤተ ቅኔ", am: "ቤተ ቅኔ" }, {
    en: ["Every part of the app, your account, language, appearance, and About."],
    ti: ["ኩሉ ክፍልታት እቲ መተግበሪ፡ ኣካውንትኩም፡ ቋንቋ፡ ትርኢትን ብዛዕባ ቤተ ቅኔን።"],
    am: ["የመተግበሪያው ሁሉም ክፍሎች፣ መለያዎ፣ ቋንቋ፣ ገጽታ እና ስለ ቤተ ቅኔ።"],
  }),
  ...guide("about", { en: "በእንተ ቤተ ቅኔ · About", ti: "በእንተ ቤተ ቅኔ · ብዛዕባ", am: "በእንተ ቤተ ቅኔ · ስለ" }, {
    en: ["What ቤተ ቅኔ is for, its version, and how to reach us."],
    ti: ["ዕላማ ቤተ ቅኔ፡ ስሪቱን ብኸመይ ክትረኽቡና ከም እትኽእሉን።"],
    am: ["የቤተ ቅኔ ዓላማ፣ ስሪቱ እና እኛን እንዴት ማግኘት እንደሚችሉ።"],
  }),
};
