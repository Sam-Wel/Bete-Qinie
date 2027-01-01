// Q1, ሰምና ወርቅ ፩: making one line (the plan: data/qine-plan/CURRICULUM.md §7). The worked lines
// are ቅኔ ቍንቍኔ 39–41 and 46–50, read from the page images; spelling follows the app's dictionary
// (ኅብስት for its ሕብስት, ጽጌ ጸገየ for its ፅጌ ፀገየ). ours: made for the app, and shown as such.
// Blocks: line (words marked ሰም or ወርቅ), rows (name → what it is), text (side: one of the two stories).
// Questions: choose, order, mark (tap every …), match (wax → its gold), make (the learner's own line).
const T = (en, ti, am) => ({ en, ti, am });
const text = (en, ti, am, more) => ({ type: "text", en, ti, am, ...more });
const ours = { ours: "practice" };
const wax = (g, tr) => ({ g, side: "sem", tr });
const gold = (g, tr) => ({ g, side: "werq", tr });
const yes = (text, why) => ({ text, right: true, why });
const no = (text, why) => ({ text, why });

// the words of the worked lines
const M = {
  vine: T("a vine", "ወይኒ", "ወይን"),
  fruit: T("fruit", "ፍረ", "ፍሬ"),
  bore: T("bore", "ፈረየ", "አፈራ"),
  john: T("John", "ዮሃንስ", "ዮሐንስ"),
  gospel: T("the Gospel", "ወንጌል", "ወንጌል"),
  taught: T("taught", "ሰበኸ", "አስተማረ"),
  ate: T("he ate", "በልዐ", "በላ"),
  bread: T("bread", "እንጀራ", "እንጀራ"),
  faith: T("faith", "እምነት", "ሃይማኖት"),
  lily: T("a lily", "ዕምባባ በረኻ", "ሱፍ"),
  flower: T("a flower", "ዕምባባ", "አበባ"),
  bloomed: T("bloomed", "ዓምበበ", "አበበ"),
  george: T("George", "ጊዮርጊስ", "ጊዮርጊስ"),
  struggle: T("the struggle", "ተጋድሎ", "መጋደል"),
  stew: T("stew", "ጸብሒ", "ወጥ"),
  death: T("death", "ሞት", "ሞት"),
};
const VINE_LINE = [gold("ዮሐንስ", M.john), wax("ወይን", M.vine), wax("ፍሬ", M.fruit), gold("ወንጌል", M.gospel), wax("ፈረየ", M.bore)];
const DEATH_TR = T("The angel of heaven left the stew, death; for the stew, death, is made with flesh.", "መልኣኽ ሰማይ ነታ ጸብሒ፣ ሞት፣ ገደፋ፤ ጸብሒ፣ ሞት፣ ብሥጋ እያ ተሰሪሓ እሞ።", "የሰማይ መልአክ ወጥን፣ ሞትን፣ ተዋት፤ ወጥ፣ ሞት፣ በሥጋ ተሠርታለችና።");
const GRAVE_TR = T("The harlot, the grave, said to the son of thunder: if you hate me, there is another who loves me.", "እታ ኣመንዝራ፣ መቓብር፣ ንወልደ ነጎድጓድ በለቶ፦ ንስኻ እንተ ጸላእካኒ፣ ዘፍቅረኒ ካልእ ኣሎ።", "ዘማ፣ መቃብር፣ ወልደ ነጎድጓድን አለችው፦ አንተ ብትጠላኝ የሚወደኝ ሌላ አለ።");

const ROLE = {
  who: T("one ምሳሌ, the subject (ባለቤት) of the verb", "ሓደ ምሳሌ፣ ባለቤት ናይቲ ግሲ", "አንድ ምሳሌ፣ የግሱ ባለቤት"),
  what: T("one ምሳሌ, drawn by the verb (ተሳቢ)", "ሓደ ምሳሌ፣ ተሳቢ ናይቲ ግሲ", "አንድ ምሳሌ፣ የግሱ ተሳቢ"),
  binds: T("the verb that binds the line: it draws, and nothing draws it", "ማእሰርያ፦ ንሱ ይስሕብ፣ ንዕኡ ግን ዝስሕቦ የልቦን", "ማሰሪያ አንቀጽ፦ ይስባል እንጂ አይሳብም"),
};

export const SEM_WERQ = {
  id: "Q1",
  level: [1, 2],
  name: "ሰምና ወርቅ ፩",
  title: T("Making one line of wax and gold", "ሓደ መስመር ሰምን ወርቅን ምስራሕ", "አንድ የሰምና የወርቅ መስመር መሥራት"),
  needs: [
    { lesson: "gebir-tegebro", title: T("A noun's two endings", "ክልተ መወዳእታታት ስም", "የስም ሁለት መድረሻዎች") },
    { lesson: "muya", title: T("Giving each word its role (from lesson 6)", "ንነፍሲ ወከፍ ቃል ሙያኡ ምሃብ (ካብ ትምህርቲ ፮)", "ለእያንዳንዱ ቃል ሙያ መስጠት (ከትምህርት ፮ ጀምሮ)") },
  ],
  lessons: [
    {
      id: "Q1.1",
      goal: T("A likeness has two sides", "ምሳሌ ክልተ ገጽ ኣለዎ", "ምሳሌ ሁለት ገጽ አለው"),
      ref: "ነገረ ቅኔ 25–27 (ልምምዱ የመተግበሪያው ነው)",
      blocks: [
        text("You already speak in likenesses. “A teacher is a lamp in the house.” One side is something everyone can see: a lamp. The other side is what you really mean: the teacher.", "ብምሳሌ ምዝራብ ድሮ ትኽእል ኢኻ። «መምህር ናይ ገዛ መብራህቲ እዩ።» ሓደ ገጹ ኩሉ ሰብ ዝርእዮ ነገር እዩ፦ መብራህቲ። እቲ ካልእ ገጹ ድማ እቲ ክትብሎ ዝደለኻዮ እዩ፦ መምህር።", "በምሳሌ መናገር አስቀድመህ ትችላለህ። «መምህር የቤት መብራት ነው።» አንዱ ገጽ ሁሉም የሚያየው ነገር ነው፦ መብራት። ሌላው ገጽ ደግሞ በእውነት ልትለው የፈለግኸው ነው፦ መምህሩ።", ours),
        text("In ቅኔ the side you can see is the ሰም, wax: something known in this world. The side that is meant is the ወርቅ, gold: what is told hidden inside it.", "ኣብ ቅኔ እቲ ዝርአ ገጽ ሰም ይበሃል፦ ኣብዚ ዓለም ዝፍለጥ ነገር። እቲ ዝተሓስበ ገጽ ድማ ወርቅ ይበሃል፦ ኣብ ውሽጢ ሰም ተሓቢኡ ዝንገር።", "በቅኔ የሚታየው ገጽ ሰም ይባላል፦ በዚህ ዓለም የሚታወቅ ነገር። የታሰበው ገጽ ወርቅ ይባላል፦ በሰሙ ውስጥ ተሰውሮ የሚነገር።"),
        text("Before writing a line, a poet does two things: know the story to be told, and find something in the world that is like it.", "ቅድሚ መስመር ምጽሓፍ፣ ባለ ቅኔ ክልተ ነገር ይገብር፦ ነቲ ዝንገር ታሪኽ ይፈልጦ፤ ደሓር ኣብ ዓለም ንዕኡ ዝመስል ነገር ይደሊ።", "መስመር ከመጻፉ በፊት ባለ ቅኔ ሁለት ነገር ያደርጋል፦ የሚነገረውን ታሪክ ያውቃል፤ ከዚያ በዓለም እርሱን የሚመስል ነገር ያገኛል።"),
        text("Try it now, aloud, in your own language: “My mother is a …, because …”", "ሕጂ ብቋንቋኻ፣ ዓው ኢልካ ፈትኖ፦ «ኣደይ … እያ፣ ምኽንያቱ …»", "አሁን በራስህ ቋንቋ፣ ጮክ ብለህ ሞክረው፦ «እናቴ … ናት፣ ምክንያቱም …»", ours),
      ],
      questions: [
        { id: "Q1.1a", kind: "choose", prompt: T("“A teacher is a lamp in the house.” Which is the ሰም?", "«መምህር ናይ ገዛ መብራህቲ እዩ።» እቲ ሰም ኣየናይ እዩ?", "«መምህር የቤት መብራት ነው።» ሰሙ የትኛው ነው?"), choices: [
          yes(T("the lamp", "እቲ መብራህቲ", "መብራቱ")),
          no(T("the teacher", "እቲ መምህር", "መምህሩ"), T("The teacher is the one we mean: that is the ወርቅ. The ሰም is the thing we can all see.", "እቲ ክንብሎ ዝደለና መምህር እዩ፤ ንሱ ወርቅ እዩ። ሰም እቲ ኩልና ንርእዮ ነገር እዩ።", "ልንለው የፈለግነው መምህሩን ነው፤ እሱ ወርቅ ነው። ሰም ሁላችንም የምናየው ነገር ነው።")),
          no(T("the house", "እቲ ገዛ", "ቤቱ"), T("The house only says where the lamp shines. The teacher is likened to the lamp.", "ገዛ እቲ መብራህቲ ኣበይ ከም ዘብርህ ጥራይ እዩ ዝነግር። እቲ መምህር ብመብራህቲ እዩ ተመሲሉ።", "ቤቱ መብራቱ የት እንደሚያበራ ብቻ ነው የሚናገረው። መምህሩ የተመሰለው በመብራቱ ነው።")),
        ] },
        { id: "Q1.1b", kind: "match", prompt: T("The same likeness, opened up. Which gold does each wax stand for?", "እቲ ምሳሌ ምስ ተዘርዘረ። ነፍሲ ወከፍ ሰም ንኣየናይ ወርቅ ይውክል?", "ያው ምሳሌ ሲዘረዘር። እያንዳንዱ ሰም ለየትኛው ወርቅ ይቆማል?"), pairs: [
          [T("the lamp", "እቲ መብራህቲ", "መብራቱ"), T("the teacher", "እቲ መምህር", "መምህሩ")],
          [T("its light", "ብርሃኑ", "ብርሃኑ"), T("the teaching", "እቲ ትምህርቲ", "ትምህርቱ")],
          [T("the dark room", "እቲ ጸልማት ክፍሊ", "ጨለማው ክፍል"), T("not knowing", "ዘይምፍላጥ", "አለማወቅ")],
        ], why: T("A good likeness holds at more than one place: lamp and teacher, light and teaching, dark and not knowing.", "ጽቡቕ ምሳሌ ኣብ ሓደ ቦታ ጥራይ ኣይኮነን ዝሰማማዕ፦ መብራህትን መምህርን፣ ብርሃንን ትምህርትን፣ ጸልማትን ዘይምፍላጥን።", "ጥሩ ምሳሌ ከአንድ ቦታ በላይ ይገጥማል፦ መብራትና መምህር፣ ብርሃንና ትምህርት፣ ጨለማና አለማወቅ።") },
        { id: "Q1.1c", kind: "choose", prompt: T("Which sentence has two sides?", "ክልተ ገጽ ዘለዎ ሓረግ ኣየናይ እዩ?", "ሁለት ገጽ ያለው ዐረፍተ ነገር የትኛው ነው?"), choices: [
          yes(T("The mother is a roof over her children.", "ኣደ ንደቃ ናሕሲ እያ።", "እናት ለልጆቿ ጣሪያ ናት።"), T("We see a roof; we mean her care.", "ንርእዮ ናሕሲ እዩ፤ ክንብሎ ዝደለና ግን ክንክና እዩ።", "የምናየው ጣሪያ ነው፤ የምንለው ግን ጥበቃዋን ነው።")),
          no(T("The mother cooked for her children.", "ኣደ ንደቃ ጸብሒ ሰሪሓትሎም።", "እናት ለልጆቿ ምግብ ሠራች።"), T("It says one thing only, and means just that.", "ሓደ ነገር ጥራይ እዩ ዝብል፣ ትርጉሙ'ውን ንሱ ጥራይ እዩ።", "አንድ ነገር ብቻ ነው የሚለው፤ ትርጉሙም ያው ነው።")),
          no(T("The roof keeps out the rain.", "ናሕሲ ንዝናብ ይኽልክል።", "ጣሪያ ዝናብን ይከላከላል።"), T("Here is a wax with nobody inside it: only a roof and rain.", "እዚ ኣብ ውሽጡ ሓደ'ኳ ዘየለዎ ሰም እዩ፦ ናሕስን ዝናብን ጥራይ።", "ይህ ውስጡ ማንም የሌለበት ሰም ነው፦ ጣሪያና ዝናብ ብቻ።")),
        ] },
        { id: "Q1.1d", kind: "choose", prompt: T("The gold: a friend who holds you up when you are weak. Which wax fits it best?", "እቲ ወርቅ፦ ክትደክም ከለኻ ዝድግፈካ ዓርኪ። ዝያዳ ዝሰማማዕ ሰም ኣየናይ እዩ?", "ወርቁ፦ ስትደክም የሚደግፍህ ወዳጅ። ይበልጥ የሚስማማው ሰም የትኛው ነው?"), choices: [
          yes(T("a staff", "ምርኩስ", "ምርኩዝ"), T("You lean on a staff as you lean on that friend.", "ኣብ ምርኩስ ከም እትድገፍ፣ ኣብኡ'ውን ትድገፍ።", "በምርኩዝ እንደምትደገፍ በእርሱም ትደገፋለህ።")),
          no(T("a flower", "ዕምባባ", "አበባ"), T("A flower is lovely, but it cannot hold anyone up. The wax must do what the gold does.", "ዕምባባ ጽብቕቲ እያ፣ ሰብ ክትድግፍ ግን ኣይትኽእልን። ሰም ነቲ ወርቅ ዝገብሮ ክገብር ኣለዎ።", "አበባ ያማረ ነው፤ ሰውን መደገፍ ግን አይችልም። ሰሙ ወርቁ የሚያደርገውን ማድረግ አለበት።")),
          no(T("a river", "ሩባ", "ወንዝ"), T("A river runs on past you. The wax must do what the gold does.", "ሩባ ሓሊፉካ ይኸይድ። ሰም ነቲ ወርቅ ዝገብሮ ክገብር ኣለዎ።", "ወንዝ አልፎህ ይሄዳል። ሰሙ ወርቁ የሚያደርገውን ማድረግ አለበት።")),
        ] },
      ],
    },
    {
      id: "Q1.2",
      goal: T("The wax is the gold's house", "ሰም ማኅደር ናይ ወርቅ እዩ", "ሰም የወርቅ ማኅደር ነው"),
      ref: "ቅኔ ቍንቍኔ 39, 41, 46 (ሀ፣ ለ)",
      blocks: [
        text("The teachers say: ሰም is the ማኅደር of the ወርቅ, the house it lives in. You see the house; the one who lives there is inside.", "መምህራን ከምዚ ይብሉ፦ ሰም ማኅደር ናይ ወርቅ እዩ፤ እቲ ዝነብረሉ ቤት ማለት እዩ። ነቲ ቤት ትርእዮ፤ እቲ ዝነብሮ ግን ኣብ ውሽጢ እዩ ዘሎ።", "መምህራን እንዲህ ይላሉ፦ ሰም ማኅደረ ወርቅ ነው፤ ወርቅ የሚኖርበት ቤት ማለት ነው። ቤቱን ታያለህ፤ የሚኖርበት ግን በውስጥ ነው።"),
        { type: "line", words: [wax("በልዐ", M.ate), wax("ኅብስተ", M.bread), gold("ሃይማኖት", M.faith)], tr: T("He ate bread, that is, faith.", "እንጀራ፣ ማለት እምነት፣ በልዐ።", "እንጀራን፣ ማለትም ሃይማኖትን፣ በላ።") },
        text("ኅብስት is the house; ሃይማኖት lives in it. Someone passing by hears a man eating bread. Someone who goes in finds a man who took in the faith.", "ኅብስት እቲ ቤት እዩ፤ ሃይማኖት ኣብኡ ትነብር። ብደገ ዝሓልፍ ሰብ፣ እንጀራ ዝበልዕ ሰብ ይሰምዕ። ናብ ውሽጢ ዝኣቱ ግን ንእምነት ዝተቐበለ ሰብ ይረክብ።", "ኅብስት ቤቱ ነው፤ ሃይማኖት በውስጡ ትኖራለች። በውጭ የሚያልፍ እንጀራ የሚበላ ሰው ይሰማል። ወደ ውስጥ የሚገባ ግን ሃይማኖትን የተቀበለ ሰው ያገኛል።"),
        text("The gold is the true thought you want to pass on; the wax is where you hide it.", "ወርቅ እቲ ከተመሓላልፎ ዝደለኻዮ ሓቀኛ ሓሳብ እዩ፤ ሰም ድማ እቲ እትሓብኣሉ ቦታ።", "ወርቅ ልታስተላልፈው የፈለግኸው እውነተኛ ሐሳብ ነው፤ ሰም ደግሞ የምትደብቅበት ቦታ ነው።"),
      ],
      questions: [
        { id: "Q1.2a", kind: "choose", prompt: T("ሰም is the ማኅደር of the ወርቅ. What is a ማኅደር?", "ሰም ማኅደር ናይ ወርቅ እዩ። ማኅደር እንታይ እዩ?", "ሰም የወርቅ ማኅደር ነው። ማኅደር ምንድን ነው?"), choices: [
          yes(T("a house to live in", "ዝንበረሉ ቤት", "የሚኖሩበት ቤት")),
          no(T("a treasure", "መዝገብ ሃብቲ", "የተደበቀ ሀብት"), T("The treasure is what is kept inside: that is the ወርቅ. The ማኅደር is the house around it.", "እቲ ሃብቲ እቲ ኣብ ውሽጢ ዝቕመጥ እዩ፦ ወርቅ። ማኅደር እቲ ዝሓቝፎ ቤት እዩ።", "ሀብቱ በውስጥ የሚቀመጠው ነው፦ ወርቁ። ማኅደር የሚይዘው ቤት ነው።")),
          no(T("a teacher", "መምህር", "አስተማሪ"), T("No: the word comes from living somewhere. It is a house.", "ኣይኮነን፤ እቲ ቃል ካብ ምንባር ዝመጸ እዩ፦ ቤት ማለት እዩ።", "አይደለም፤ ቃሉ ከማደር የመጣ ነው፦ ቤት ማለት ነው።")),
        ] },
        { id: "Q1.2b", kind: "mark", prompt: T("በልዐ ኅብስተ ሃይማኖት. Tap the ወርቅ.", "በልዐ ኅብስተ ሃይማኖት። ነቲ ወርቅ ጠውቖ።", "በልዐ ኅብስተ ሃይማኖት። ወርቁን ተጫን።"), words: [{ g: "በልዐ" }, { g: "ኅብስተ" }, { g: "ሃይማኖት", on: true }], why: T("ሃይማኖት, faith, is what is meant. Eating and bread are what we see.", "እቲ ዝተሓስበ ሃይማኖት እዩ፣ እምነት። ምብላዕን እንጀራን እቲ ንርእዮ እዩ።", "የታሰበው ሃይማኖት ነው። መብላትና እንጀራ የምናየው ነው።") },
        { id: "Q1.2c", kind: "choose", prompt: T("Someone hears only the wax of በልዐ ኅብስተ ሃይማኖት. What do they understand?", "ሓደ ሰብ ሰም ናይ በልዐ ኅብስተ ሃይማኖት ጥራይ እንተ ሰሚዑ፣ እንታይ ይርዳእ?", "አንድ ሰው የበልዐ ኅብስተ ሃይማኖትን ሰም ብቻ ቢሰማ ምን ይረዳል?"), choices: [
          yes(T("Someone ate bread.", "ሓደ ሰብ እንጀራ በሊዑ።", "አንድ ሰው እንጀራ በላ።")),
          no(T("Someone took in the faith.", "ሓደ ሰብ እምነት ተቐቢሉ።", "አንድ ሰው ሃይማኖትን ተቀበለ።"), T("That is the gold. It is reached only by going into the house.", "እዚ እቲ ወርቅ እዩ። ናብ ውሽጢ እቲ ቤት ብምእታው ጥራይ ይርከብ።", "ይህ ወርቁ ነው። የሚገኘው ወደ ቤቱ ውስጥ በመግባት ብቻ ነው።")),
          no(T("Someone baked bread.", "ሓደ ሰብ እንጀራ ሰንኪቱ።", "አንድ ሰው እንጀራ ጋገረ።"), T("The verb is በልዐ, he ate.", "እቲ ግሲ በልዐ እዩ፣ 'በሊዑ'።", "ግሱ በልዐ ነው፣ 'በላ'።")),
        ] },
        { id: "Q1.2d", kind: "choose", prompt: T("“The vine houses John.” Which is the wax?", "«ወይን ማኅደር ናይ ዮሐንስ እዩ።» ሰም ኣየናይ እዩ?", "«ወይን ለዮሐንስ ማኅደር ነው።» ሰሙ የትኛው ነው?"), choices: [
          yes(T("the vine", "ወይኒ", "ወይን"), T("The house is always the wax. You will meet this vine in the next lesson.", "እቲ ቤት ኩሉ ግዜ ሰም እዩ። ነዚ ወይኒ ኣብ ዝቕጽል ትምህርቲ ክትረኽቦ ኢኻ።", "ቤቱ ሁልጊዜ ሰም ነው። ይህን ወይን በሚቀጥለው ትምህርት ታገኘዋለህ።")),
          no(T("John", "ዮሐንስ", "ዮሐንስ"), T("John lives in the house, so he is the gold.", "ዮሐንስ ኣብቲ ቤት ዝነብር ስለ ዝኾነ፣ ንሱ ወርቅ እዩ።", "ዮሐንስ በቤቱ የሚኖረው ስለሆነ እርሱ ወርቅ ነው።")),
        ] },
      ],
    },
    {
      id: "Q1.3",
      goal: T("Write two plain sentences first", "ቅድም ክልተ ንጹር ሓረጋት ጽሓፍ", "መጀመሪያ ሁለት ግልጽ ዐረፍተ ነገሮች ጻፍ"),
      ref: "ቅኔ ቍንቍኔ 46",
      blocks: [
        text("The story: John the Baptist taught before Christ, until he was beheaded for it. Say it first with no wax at all.", "እቲ ታሪኽ፦ ዮሃንስ መጥምቕ ቅድሚ ክርስቶስ መሃረ፤ ክሳዕ ክሳዱ ዝቝረጽ። ቅድም ብዘይ ዝኾነ ሰም በሎ።", "ታሪኩ፦ መጥምቀ መለኮት ቅዱስ ዮሐንስ ከክርስቶስ በፊት አስተማረ፤ አንገቱ እስኪቈረጥ ድረስ። መጀመሪያ ያለ ምንም ሰም በለው።"),
        { type: "line", words: [gold("ዮሐንስ", M.john), gold("ወንጌለ", M.gospel), gold("ሰበከ", M.taught)], tr: T("John taught the Gospel.", "ዮሃንስ ወንጌል ሰበኸ።", "ዮሐንስ ወንጌልን አስተማረ።") },
        text("Now find something in the world that does the same: it gives something good to others. A vine gives its fruit.", "ሕጂ ኣብ ዓለም ከምኡ ዝገብር ነገር ድለ፦ ንኻልኦት ጽቡቕ ነገር ዝህብ። ወይኒ ፍረኡ ይህብ።", "አሁን በዓለም እንዲሁ የሚያደርግ ነገር ፈልግ፦ ለሌሎች መልካም ነገር የሚሰጥ። ወይን ፍሬውን ይሰጣል።"),
        { type: "line", words: [wax("ወይን", M.vine), wax("ፍሬ", M.fruit), wax("ፈረየ", M.bore)], tr: T("The vine bore fruit.", "ወይኒ ፍረ ፈረየ።", "ወይን ፍሬን አፈራ።") },
        text("See how they match: who, what, did. Each place in one sentence has its partner in the other.", "ከመይ ከም ዝሰማምዑ ርአ፦ መን፣ እንታይ፣ ገበረ። ነፍሲ ወከፍ ቦታ ኣብቲ ሓደ፣ ኣብቲ ካልእ መጻምድቲ ኣለዎ።", "እንዴት እንደሚገጥሙ ተመልከት፦ ማን፣ ምን፣ አደረገ። በአንዱ ያለው እያንዳንዱ ቦታ በሌላው ጓደኛ አለው።"),
      ],
      questions: [
        { id: "Q1.3a", kind: "choose", prompt: T("What does ወይን ፍሬ ፈረየ say?", "ወይን ፍሬ ፈረየ እንታይ ይብል?", "ወይን ፍሬ ፈረየ ምን ይላል?"), choices: [
          yes(T("The vine bore fruit.", "ወይኒ ፍረ ፈረየ።", "ወይን ፍሬን አፈራ።")),
          no(T("John taught the Gospel.", "ዮሃንስ ወንጌል ሰበኸ።", "ዮሐንስ ወንጌልን አስተማረ።"), T("That is the gold sentence: ዮሐንስ ወንጌለ ሰበከ. This one speaks only of a vine.", "እዚ ሓረግ ወርቅ እዩ፦ ዮሐንስ ወንጌለ ሰበከ። እዚ ግን ብዛዕባ ወይኒ ጥራይ ይዛረብ።", "ይህ የወርቁ ዐረፍተ ነገር ነው፦ ዮሐንስ ወንጌለ ሰበከ። ይኸኛው ስለ ወይን ብቻ ይናገራል።")),
          no(T("The vine withered.", "ወይኒ ነቒጹ።", "ወይኑ ደረቀ።"), T("ፈረየ is the opposite: it bore fruit.", "ፈረየ ብኣንጻሩ እዩ፦ ፍረ ሃበ።", "ፈረየ ተቃራኒው ነው፦ ፍሬ ሰጠ።")),
        ] },
        { id: "Q1.3b", kind: "match", prompt: T("Give each wax word the gold word that stands in the same place.", "ንነፍሲ ወከፍ ቃል ሰም፣ ኣብ ተመሳሳሊ ቦታ ዘሎ ቃል ወርቅ ሃቦ።", "ለእያንዳንዱ የሰም ቃል በተመሳሳይ ቦታ ያለውን የወርቅ ቃል ስጠው።"), pairs: [["ወይን", "ዮሐንስ"], ["ፍሬ", "ወንጌል"], ["ፈረየ", "ሰበከ"]], why: T("Who: ወይን, ዮሐንስ. What: ፍሬ, ወንጌል. Did: ፈረየ, ሰበከ.", "መን፦ ወይን፣ ዮሐንስ። እንታይ፦ ፍሬ፣ ወንጌል። ገበረ፦ ፈረየ፣ ሰበከ።", "ማን፦ ወይን፣ ዮሐንስ። ምን፦ ፍሬ፣ ወንጌል። አደረገ፦ ፈረየ፣ ሰበከ።") },
        { id: "Q1.3c", kind: "choose", prompt: T("Which is the gold sentence, with no wax in it?", "ሓረግ ወርቅ፣ ሰም ዘይብሉ፣ ኣየናይ እዩ?", "ሰም የሌለበት የወርቅ ዐረፍተ ነገር የትኛው ነው?"), choices: [
          yes("ዮሐንስ ወንጌለ ሰበከ"),
          no("ወይን ፍሬ ፈረየ", T("That is all wax: a vine and its fruit.", "እዚ ኩሉ ሰም እዩ፦ ወይንን ፍረኡን።", "ይህ ሁሉም ሰም ነው፦ ወይንና ፍሬው።")),
          no("በልዐ ኅብስተ ሃይማኖት", T("Here wax and gold are already joined: bread and faith in one line.", "ኣብዚ ሰምን ወርቅን ድሮ ተጸምቢሮም ኣለዉ፦ እንጀራን እምነትን ኣብ ሓደ መስመር።", "እዚህ ሰምና ወርቅ አስቀድመው ተዋሕደዋል፦ እንጀራና ሃይማኖት በአንድ መስመር።")),
        ] },
        { id: "Q1.3d", kind: "choose", prompt: T("For “John taught the Gospel”, a student brings this wax: “The vine withered.” What is wrong?", "ን«ዮሃንስ ወንጌል ሰበኸ»፣ ሓደ ተማሃራይ «ወይኒ ነቒጹ» ዝብል ሰም ኣምጺኡ። እንታይ ጌጋ ኣለዎ?", "ለ«ዮሐንስ ወንጌልን አስተማረ» አንድ ተማሪ «ወይኑ ደረቀ» የሚል ሰም አመጣ። ስሕተቱ ምንድን ነው?"), choices: [
          yes(T("The vine gives nothing, but John gave the Gospel.", "እቲ ወይኒ ዝህቦ የብሉን፤ ዮሃንስ ግን ወንጌል ሂቡ።", "ወይኑ የሚሰጠው የለውም፤ ዮሐንስ ግን ወንጌልን ሰጠ።"), T("The wax must do what the gold does, place for place.", "ሰም ነቲ ወርቅ ዝገብሮ፣ ቦታ ብቦታ፣ ክገብር ኣለዎ።", "ሰሙ ወርቁ የሚያደርገውን ቦታ በቦታ ማድረግ አለበት።")),
          no(T("A vine can never stand for a person.", "ወይኒ ንሰብ ክውክል ፈጺሙ ኣይክእልን።", "ወይን ለሰው ፈጽሞ ሊቆም አይችልም።"), T("It can: in this very lesson ወይን houses ዮሐንስ. It is the withering that does not fit.", "ይኽእል እዩ፤ ኣብዚ ትምህርቲ'ዚ ወይን ማኅደር ናይ ዮሐንስ እዩ። ዘይሰማማዕ እቲ ምንቃጽ እዩ።", "ይችላል፤ በዚሁ ትምህርት ወይን ለዮሐንስ ማኅደር ነው። የማይስማማው መድረቁ ነው።")),
          no(T("The wax should name John.", "እቲ ሰም ንዮሃንስ ክጠቅሶ ነይርዎ።", "ሰሙ ዮሐንስን መጥራት ነበረበት።"), T("The plain wax sentence never names the gold. They meet in the next step.", "እቲ ንጹር ሓረግ ሰም ንወርቅ ኣይጠቅሶን። ኣብ ዝቕጽል ስጕምቲ ይራኸቡ።", "ግልጹ የሰም ዐረፍተ ነገር ወርቁን አይጠራም። በሚቀጥለው እርምጃ ይገናኛሉ።")),
        ] },
      ],
    },
    {
      id: "Q1.4",
      goal: T("Join them: each pair is a ምሳሌ", "ጽምበሮም፦ ነፍሲ ወከፍ ጽምዲ ምሳሌ እዩ", "አዋሕዳቸው፦ እያንዳንዱ ጥንድ ምሳሌ ነው"),
      ref: "ቅኔ ቍንቍኔ 46",
      blocks: [
        text("Two sentences become one line in three steps. Put each wax noun beside its gold. Keep the wax verb. Leave the gold verb unsaid.", "ክልተ ሓረጋት ብሰለስተ ስጕምቲ ሓደ መስመር ይኾኑ። ንነፍሲ ወከፍ ስም ሰም ኣብ ጎኒ ወርቁ ኣቐምጦ። ነቲ ግሲ ሰም ዓቅቦ። ነቲ ግሲ ወርቅ ኣይትበሎ።", "ሁለት ዐረፍተ ነገሮች በሦስት እርምጃ አንድ መስመር ይሆናሉ። እያንዳንዱን የሰም ስም በወርቁ አጠገብ አስቀምጥ። የሰሙን ግስ ያዝ። የወርቁን ግስ አትናገረው።"),
        { type: "line", words: VINE_LINE, tr: T("John, the vine, bore the Gospel as fruit.", "ዮሃንስ፣ እቲ ወይኒ፣ ወንጌል ከም ፍረ ፈረየ።", "ዮሐንስ፣ ወይኑ፣ ወንጌልን እንደ ፍሬ አፈራ።") },
        text("Each wax with its gold is called a ምሳሌ, a likeness: ዮሐንስ and ወይን are one; ፍሬ and ወንጌል are another.", "ሰም ምስ ወርቁ ምሳሌ ይበሃል፦ ዮሐንስን ወይንን ሓደ ምሳሌ፤ ፍሬን ወንጌልን ድማ ካልእ።", "ሰም ከወርቁ ጋር ምሳሌ ይባላል፦ ዮሐንስና ወይን አንድ ምሳሌ፤ ፍሬና ወንጌል ሌላ ምሳሌ።"),
        text("The first pair may stand either way: ዮሐንስ ወይን or ወይን ዮሐንስ. And see: alone it was ወንጌለ; beside its wax it stands plain, ወንጌል. Lesson 10 shows why.", "እቲ ቀዳማይ ጽምዲ ብኽልቲኡ መንገዲ ክቐውም ይኽእል፦ ዮሐንስ ወይን ወይ ወይን ዮሐንስ። ርአ'ውን፦ በይኑ ከሎ ወንጌለ ነበረ፤ ኣብ ጎኒ ሰሙ ግን ወንጌል ጥራይ ኮይኑ። ምኽንያቱ ትምህርቲ ፲ ተርኢ።", "የመጀመሪያው ጥንድ በሁለቱም መንገድ ሊቆም ይችላል፦ ዮሐንስ ወይን ወይም ወይን ዮሐንስ። ይህንም ተመልከት፦ ብቻውን ሳለ ወንጌለ ነበረ፤ በሰሙ አጠገብ ግን ወንጌል ብቻ ሆነ። ምክንያቱን ትምህርት ፲ ያሳያል።"),
      ],
      questions: [
        { id: "Q1.4a", kind: "order", items: ["ዮሐንስ", "ወይን", "ፍሬ", "ወንጌል", "ፈረየ"], orders: [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4]], prompt: T("Build the joined line as in the lesson: who, what, and the verb.", "ነቲ ዝተጸምበረ መስመር ከምቲ ኣብ ትምህርቲ ስርሓዮ፦ መን፣ እንታይ፣ ደሓር እቲ ግሲ።", "የተዋሐደውን መስመር እንደ ትምህርቱ ሥራው፦ ማን፣ ምን፣ ከዚያ ግሱ።"), why: T("ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ. ወይን ዮሐንስ may open it just as well.", "ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ። ወይን ዮሐንስ ኢልካ'ውን ክትከፍቶ ትኽእል።", "ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ። ወይን ዮሐንስ ብለህም ልትከፍተው ትችላለህ።") },
        { id: "Q1.4b", kind: "mark", prompt: T("Tap every ወርቅ word.", "ንኹሉ ቃል ወርቅ ጠውቖ።", "የወርቅ ቃላትን ሁሉ ተጫን።"), words: [{ g: "ዮሐንስ", on: true }, { g: "ወይን" }, { g: "ፍሬ" }, { g: "ወንጌል", on: true }, { g: "ፈረየ" }], why: T("ዮሐንስ and ወንጌል are what is meant. The vine, the fruit and the bearing are wax.", "እቶም ዝተሓስቡ ዮሐንስን ወንጌልን እዮም። ወይንን ፍረን ምፍራይን ሰም እዮም።", "የታሰቡት ዮሐንስና ወንጌል ናቸው። ወይኑ፣ ፍሬውና ማፍራቱ ሰም ናቸው።") },
        { id: "Q1.4c", kind: "choose", prompt: T("Which word of the two plain sentences is not said in the joined line?", "ካብቶም ክልተ ንጹር ሓረጋት፣ ኣብቲ ዝተጸምበረ መስመር ዘይተባህለ ቃል ኣየናይ እዩ?", "ከሁለቱ ግልጽ ዐረፍተ ነገሮች በተዋሐደው መስመር ያልተነገረው ቃል የትኛው ነው?"), choices: [
          yes("ሰበከ", T("It is understood inside ፈረየ.", "ኣብ ውሽጢ ፈረየ ይርዳእ።", "በፈረየ ውስጥ ይታወቃል።")),
          no("ፈረየ", T("ፈረየ closes the line. The wax verb stays.", "ፈረየ ነቲ መስመር ይዓጽዎ። ግሲ ሰም ይተርፍ።", "ፈረየ መስመሩን ይዘጋል። የሰሙ ግስ ይቀራል።")),
          no("ወንጌል", T("It is there, beside its wax ፍሬ.", "ኣብ ጎኒ ሰሙ፣ ፍሬ፣ ኣሎ።", "በሰሙ በፍሬ አጠገብ አለ።")),
        ] },
        { id: "Q1.4d", kind: "choose", prompt: T("What is a wax together with its gold called?", "ሰም ምስ ወርቁ ብሓባር እንታይ ይበሃል?", "ሰም ከወርቁ ጋር በአንድነት ምን ይባላል?"), choices: [
          yes("ምሳሌ"),
          no("ማኅደር", T("ማኅደር is the wax alone: the house. The two together are a ምሳሌ.", "ማኅደር እቲ ሰም ጥራይ እዩ፦ እቲ ቤት። ክልቲኦም ብሓባር ምሳሌ ይበሃሉ።", "ማኅደር ሰሙ ብቻ ነው፦ ቤቱ። ሁለቱ በአንድነት ምሳሌ ይባላሉ።")),
          no("ዘርፍ", T("A ዘርፍ tells whose a thing is, as ሰማይ in መልአከ ሰማይ, the angel of heaven. A likeness is a ምሳሌ.", "ዘርፍ እቲ ነገር ናይ መን ምዃኑ ይነግር፣ ከም ሰማይ ኣብ መልአከ ሰማይ፣ መልኣኽ ሰማይ። ምምሳል ግን ምሳሌ ይበሃል።", "ዘርፍ ነገሩ የማን እንደሆነ ይናገራል፣ እንደ ሰማይ በመልአከ ሰማይ። መመሳሰሉ ግን ምሳሌ ይባላል።")),
        ] },
      ],
    },
    {
      id: "Q1.5",
      goal: T("The wax's verb binds the line", "ንመስመር ዝኣስሮ ግሲ ሰም እዩ", "መስመሩን የሚያስረው የሰሙ ግስ ነው"),
      ref: "ቅኔ ቍንቍኔ 41, 46–47 (ማስታወሻ)",
      blocks: [
        text("When wax and gold are likened, the verb that binds the line is the wax's, never the gold's.", "ሰምን ወርቅን ክምሰሉ ከለዉ፣ ነቲ መስመር ዝኣስሮ ግሲ ናይ ሰም እዩ፣ ናይ ወርቅ ፈጺሙ ኣይኮነን።", "ሰምና ወርቅ ሲመሰሉ መስመሩን የሚያስረው ግስ የሰሙ ነው እንጂ የወርቁ አይደለም።"),
        { type: "rows", rows: [["ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ", T("Right. ፈረየ, he bore, is the vine's verb; ሰበከ, he taught, is understood inside it.", "ልክዕ። ፈረየ ግሲ ናይቲ ወይኒ እዩ፤ ሰበከ ኣብ ውሽጡ ይርዳእ።", "ትክክል። ፈረየ የወይኑ ግስ ነው፤ ሰበከ በውስጡ ይታወቃል።")], ["ዮሐንስ ወይን ፍሬ ወንጌል ሰበከ", T("A fault. The gold's verb stands in the open.", "ጌጋ። ግሲ ናይ ወርቅ ብግልጺ ቆይሙ።", "ስሕተት። የወርቁ ግስ በግልጽ ቆሟል።")]] },
        text("The fault has a name: ጽድቅ ሆነ, “it became plain truth”. The gold has been stripped of its clothing of wax, and anyone understands it at once.", "እቲ ጌጋ ስም ኣለዎ፦ ጽድቅ ሆነ፣ «ግሉጽ ሓቂ ኮይኑ»። እቲ ወርቅ ክዳን ሰሙ ተቐንጢጡ፣ ዝኾነ ሰብ ብቕጽበት ይርደኦ።", "ስሕተቱ ስም አለው፦ ጽድቅ ሆነ። ወርቁ ከሰም ልብሱ ተራቁቷል፤ ማንኛውም ሰው ፈጥኖ ይረዳዋል።"),
        text("The same in በልዐ ኅብስተ ሃይማኖት: በልዐ, he ate, belongs to the bread. Under it stands an unseen verb for the faith: አጽንዐ, he held it firm.", "ኣብ በልዐ ኅብስተ ሃይማኖት'ውን ከምኡ እዩ፦ በልዐ ናይቲ እንጀራ እዩ። ኣብ ትሕቲኡ ንእምነት ዝኸውን ዘይረአ ግሲ ኣሎ፦ አጽንዐ፣ ኣጽኒዑ ሓዘ።", "በበልዐ ኅብስተ ሃይማኖትም እንዲሁ ነው፦ በልዐ የእንጀራው ነው። ከሥሩ ለሃይማኖት የሚሆን የማይታይ ግስ አለ፦ አጽንዐ፣ አጸና።"),
      ],
      questions: [
        { id: "Q1.5a", kind: "choose", prompt: T("Which line is bound rightly?", "ብልክዕ ዝተኣስረ መስመር ኣየናይ እዩ?", "በትክክል የታሰረው መስመር የትኛው ነው?"), choices: [
          yes("ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ", T("ፈረየ is the vine's own verb.", "ፈረየ ናይቲ ወይኒ ግሲ እዩ።", "ፈረየ የወይኑ የራሱ ግስ ነው።")),
          no("ዮሐንስ ወይን ፍሬ ወንጌል ሰበከ", T("ሰበከ, he taught, is the gold's verb. The secret is out: ጽድቅ ሆነ.", "ሰበከ ግሲ ናይ ወርቅ እዩ። እቲ ምስጢር ወጺኡ፦ ጽድቅ ሆነ።", "ሰበከ የወርቁ ግስ ነው። ምስጢሩ ወጣ፦ ጽድቅ ሆነ።")),
        ] },
        { id: "Q1.5b", kind: "choose", prompt: T("The gold's verb binds the line. What do teachers say of it?", "ግሲ ናይ ወርቅ ነቲ መስመር ኣሲርዎ። መምህራን እንታይ ይብልዎ?", "የወርቁ ግስ መስመሩን አሰረው። መምህራን ምን ይሉታል?"), choices: [
          yes("ጽድቅ ሆነ"),
          no("ምሳሌ", T("A ምሳሌ is a wax with its gold, which is what we want. This is a fault.", "ምሳሌ ሰም ምስ ወርቁ እዩ፤ ንሱ እቲ እንደልዮ እዩ። እዚ ግን ጌጋ እዩ።", "ምሳሌ ሰም ከወርቁ ጋር ነው፤ የምንፈልገውም እሱን ነው። ይህ ግን ስሕተት ነው።")),
          no("ማኅደር", T("ማኅደር is the wax as a house. Here the gold has left the house.", "ማኅደር እቲ ሰም ከም ቤት እዩ። ኣብዚ ግን እቲ ወርቅ ካብቲ ቤት ወጺኡ።", "ማኅደር ሰሙ እንደ ቤት ነው። እዚህ ግን ወርቁ ከቤቱ ወጥቷል።")),
        ] },
        { id: "Q1.5c", kind: "choose", prompt: T("Why is that a fault?", "ስለምንታይ እዩ ጌጋ ዝኾነ?", "ለምን ስሕተት ሆነ?"), choices: [
          yes(T("The hidden story is told openly, with no wax over it.", "እቲ ዝተሓብአ ታሪኽ፣ ሰም ከይሸፈኖ፣ ብግልጺ ይንገር።", "የተሰወረው ታሪክ ሰም ሳይሸፍነው በግልጽ ይነገራል።")),
          no(T("The line has too many words.", "እቲ መስመር ብዙሕ ቃላት ኣለዎ።", "መስመሩ ቃላት በዝተውበታል።"), T("Both lines have five words. Only the verb differs.", "ክልቲኡ መስመር ሓሙሽተ ቃላት ኣለዎ። ዝፈላለ እቲ ግሲ ጥራይ እዩ።", "ሁለቱም መስመሮች አምስት ቃላት አሏቸው። የሚለየው ግሱ ብቻ ነው።")),
          no(T("What it says about John is untrue.", "ብዛዕባ ዮሃንስ ዝብሎ ሓቂ ኣይኮነን።", "ስለ ዮሐንስ የሚለው እውነት አይደለም።"), T("It is quite true. That is the trouble: the truth stands bare.", "ሓቂ እዩ። እቲ ጸገም'ውን ንሱ እዩ፦ እቲ ሓቂ ዕርቃኑ ቆይሙ።", "እውነት ነው። ችግሩም ይኸው ነው፦ እውነቱ ራቁቱን ቆሟል።")),
        ] },
        { id: "Q1.5d", kind: "choose", prompt: T("በልዐ ኅብስተ ሃይማኖት. Which verb is there for the faith, but unseen?", "በልዐ ኅብስተ ሃይማኖት። ንእምነት ዝኸውን፣ ግን ዘይረአ ግሲ ኣየናይ እዩ?", "በልዐ ኅብስተ ሃይማኖት። ለሃይማኖት የሚሆነው፣ ግን የማይታየው ግስ የትኛው ነው?"), choices: [
          yes("አጽንዐ", T("He held the faith firm. በልዐ covers it.", "ንእምነቱ ኣጽኒዑ ሓዘ። በልዐ ይሽፍኖ።", "ሃይማኖቱን አጸና። በልዐ ይሸፍነዋል።")),
          no("በልዐ", T("That one is seen: it is the wax's verb, for the bread.", "ንሱ ይርአ እዩ፦ ግሲ ናይ ሰም፣ ናይቲ እንጀራ።", "እሱ ይታያል፦ የሰሙ፣ የእንጀራው ግስ ነው።")),
          no("ፈረየ", T("That is the vine's verb, in the other line.", "ንሱ ግሲ ናይቲ ወይኒ እዩ፣ ኣብቲ ካልእ መስመር።", "እሱ የወይኑ ግስ ነው፣ በሌላው መስመር።")),
        ] },
      ],
    },
    {
      id: "Q1.6",
      goal: T("Give the joined line its ሙያ", "ነቲ ዝተጸምበረ መስመር ሙያኡ ሃቦ", "ለተዋሐደው መስመር ሙያ ስጠው"),
      ref: "ቅኔ ቍንቍኔ 46–47 (የሙያ አሰጣጥ)",
      blocks: [
        text("ሙያ is the work each word does in the line. In a joined line one thing is new: a ምሳሌ does one work together. Wax and gold share a single ሙያ.", "ሙያ ነፍሲ ወከፍ ቃል ኣብቲ መስመር ዝሰርሖ ስራሕ እዩ። ኣብ ዝተጸምበረ መስመር ሓደ ሓድሽ ነገር ኣሎ፦ ሓደ ምሳሌ ብሓባር ሓደ ስራሕ ይሰርሕ። ሰምን ወርቅን ሓንቲ ሙያ ይካፈሉ።", "ሙያ እያንዳንዱ ቃል በመስመሩ የሚሠራው ሥራ ነው። በተዋሐደ መስመር አንድ አዲስ ነገር አለ፦ ምሳሌው በአንድነት አንድ ሥራ ይሠራል። ሰምና ወርቅ አንድ ሙያ ይጋራሉ።"),
        { type: "line", words: VINE_LINE },
        { type: "rows", rows: [["ዮሐንስ – ወይን", ROLE.who], ["ፍሬ – ወንጌል", ROLE.what], ["ፈረየ", ROLE.binds]] },
        text("The students' way of saying it: “ዮሐንስ – ወይን፡ ምሳሌ፤ ተመስሎ የፈረየ ባለቤት.” ተመስሎ means “being likened”. Cover the answers and say all three yourself.", "ተማሃሮ ከምዚ ይብሉዎ፦ «ዮሐንስ – ወይን፡ ምሳሌ፤ ተመስሎ የፈረየ ባለቤት»። ተመስሎ ማለት 'ተመሳሲሉ' ማለት እዩ። ነቶም መልስታት ሸፊንካ ንሰለስቲኦም ባዕልኻ በሎም።", "ተማሪዎች እንዲህ ይላሉ፦ «ዮሐንስ – ወይን፡ ምሳሌ፤ ተመስሎ የፈረየ ባለቤት»። መልሶቹን ሸፍነህ ሦስቱንም ራስህ በል።"),
        { type: "rows", hide: true, rows: [["ዮሐንስ – ወይን", T("ምሳሌ; ተመስሎ የፈረየ ባለቤት", "ምሳሌ፤ ተመስሎ የፈረየ ባለቤት", "ምሳሌ፤ ተመስሎ የፈረየ ባለቤት")], ["ፍሬ – ወንጌል", T("ምሳሌ; ተመስሎ የፈረየ ተሳቢ", "ምሳሌ፤ ተመስሎ የፈረየ ተሳቢ", "ምሳሌ፤ ተመስሎ የፈረየ ተሳቢ")], ["ፈረየ", T("ማሰሪያ አንቀጽ; ይስባል እንጂ አይሳብም", "ማሰሪያ አንቀጽ፤ ይስባል እንጂ አይሳብም", "ማሰሪያ አንቀጽ፤ ይስባል እንጂ አይሳብም")]] },
      ],
      questions: [
        { id: "Q1.6a", kind: "choose", prompt: T("ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ. What is the ሙያ of ዮሐንስ – ወይን?", "ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ። ሙያ ናይ ዮሐንስ – ወይን እንታይ እዩ?", "ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ። የዮሐንስ – ወይን ሙያ ምንድን ነው?"), choices: [
          yes(ROLE.who, T("Who bore? John, the vine.", "መን ፈረየ? ዮሃንስ፣ እቲ ወይኒ።", "ማን አፈራ? ዮሐንስ፣ ወይኑ።")),
          no(ROLE.what, T("That is ፍሬ – ወንጌል: what was borne. Ask “who bore?”", "ንሱ ፍሬ – ወንጌል እዩ፦ እቲ ዝተፈርየ። «መን ፈረየ?» ኢልካ ሕተት።", "እሱ ፍሬ – ወንጌል ነው፦ የተፈራው። «ማን አፈራ?» ብለህ ጠይቅ።")),
          no(ROLE.binds, T("That is ፈረየ, the only verb here.", "ንሱ ፈረየ እዩ፣ ኣብዚ ዘሎ እንኮ ግሲ።", "እሱ ፈረየ ነው፣ እዚህ ያለው ብቸኛ ግስ።")),
        ] },
        { id: "Q1.6b", kind: "choose", prompt: T("And ፍሬ – ወንጌል?", "ፍሬ – ወንጌልከ?", "ፍሬ – ወንጌልስ?"), choices: [
          yes(ROLE.what, T("Bore what? Fruit, the Gospel.", "እንታይ ፈረየ? ፍረ፣ ወንጌል።", "ምን አፈራ? ፍሬን፣ ወንጌልን።")),
          no(ROLE.who, T("The subject is the one who bore: ዮሐንስ – ወይን.", "ባለቤት እቲ ዝፈረየ እዩ፦ ዮሐንስ – ወይን።", "ባለቤቱ ያፈራው ነው፦ ዮሐንስ – ወይን።")),
          no(T("two roles: ፍሬ has one and ወንጌል another", "ክልተ ሙያ፦ ፍሬ ናይ በይኑ፣ ወንጌል ናይ በይኑ", "ሁለት ሙያ፦ ፍሬ የራሱ፣ ወንጌል የራሱ"), T("A ምሳሌ works as one. Wax and gold take a single ሙያ together.", "ምሳሌ ከም ሓደ እዩ ዝሰርሕ። ሰምን ወርቅን ብሓባር ሓንቲ ሙያ ይወስዱ።", "ምሳሌ እንደ አንድ ይሠራል። ሰምና ወርቅ በአንድነት አንድ ሙያ ይወስዳሉ።")),
        ] },
        { id: "Q1.6c", kind: "choose", prompt: T("ፈረየ ይስባል እንጂ አይሳብም. What does that mean?", "«ፈረየ ይስባል እንጂ አይሳብም»። እንታይ ማለት እዩ?", "ፈረየ ይስባል እንጂ አይሳብም። ምን ማለት ነው?"), choices: [
          yes(T("It draws another word, and no word draws it.", "ንሱ ንኻልእ ቃል ይስሕብ፣ ንዕኡ ግን ዝስሕቦ ቃል የልቦን።", "እሱ ሌላ ቃል ይስባል፤ እሱን የሚስብ ቃል ግን የለም።"), T("It draws ፍሬ – ወንጌል. Being drawn by nothing, it can bind the line.", "ንፍሬ – ወንጌል ይስሕብ። ዝስሕቦ ስለ ዘየለ፣ ነቲ መስመር ክኣስሮ ይኽእል።", "ፍሬ – ወንጌልን ይስባል። የሚስበው ስለሌለ መስመሩን ሊያስር ይችላል።")),
          no(T("Another word draws it.", "ካልእ ቃል ይስሕቦ።", "ሌላ ቃል ይስበዋል።"), T("The other way round: a verb drawn by another could not bind the line.", "ብኣንጻሩ እዩ፦ ብኻልእ ዝተሳሕበ ግሲ ንመስመር ክኣስር ኣይክእልን።", "ተቃራኒው ነው፦ በሌላ የተሳበ ግስ መስመሩን ሊያስር አይችልም።")),
          no(T("It is gold, not wax.", "ወርቅ እዩ፣ ሰም ኣይኮነን።", "ወርቅ ነው እንጂ ሰም አይደለም።"), T("ፈረየ is the vine's verb, so it is wax. And the saying is about drawing (ሳቢ, ተሳቢ).", "ፈረየ ግሲ ናይቲ ወይኒ ስለ ዝኾነ ሰም እዩ። እቲ ኣበሃህላ ድማ ብዛዕባ ምስሓብ እዩ (ሳቢ፣ ተሳቢ)።", "ፈረየ የወይኑ ግስ ስለሆነ ሰም ነው። አባባሉም ስለ መሳብ ነው (ሳቢ፣ ተሳቢ)።")),
        ] },
        { id: "Q1.6d", kind: "choose", prompt: T("በልዐ ኅብስተ ሃይማኖት. What is the ሙያ of ኅብስት – ሃይማኖት?", "በልዐ ኅብስተ ሃይማኖት። ሙያ ናይ ኅብስት – ሃይማኖት እንታይ እዩ?", "በልዐ ኅብስተ ሃይማኖት። የኅብስት – ሃይማኖት ሙያ ምንድን ነው?"), choices: [
          yes(ROLE.what, T("He ate what? Bread, the faith. The eater is inside በልዐ.", "እንታይ በልዐ? እንጀራ፣ እምነት። እቲ ዝበልዐ ኣብ ውሽጢ በልዐ ኣሎ።", "ምን በላ? እንጀራን፣ ሃይማኖትን። የበላው በበልዐ ውስጥ አለ።")),
          no(ROLE.who, T("The bread did not eat; it was eaten.", "እንጀራ ኣይበልዐን፤ ተበሊዑ እዩ።", "እንጀራ አልበላም፤ ተበላ እንጂ።")),
          no(ROLE.binds, T("That is በልዐ.", "ንሱ በልዐ እዩ።", "እሱ በልዐ ነው።")),
        ] },
      ],
    },
    {
      id: "Q1.7",
      goal: T("A second story: George and the lily", "ካልኣይ ታሪኽ፦ ጊዮርጊስን ደንጐላን", "ሁለተኛ ታሪክ፦ ጊዮርጊስና ደንጐላ"),
      ref: "ቅኔ ቍንቍኔ 47–48 (ፅጌ ፀገየ ብሎ ያትማል)",
      blocks: [
        text("The story: George took up his struggle in the days of the martyrs. Here are the two plain sentences.", "እቲ ታሪኽ፦ ጊዮርጊስ ብዘመነ ሰማዕታት ተጋድሎ ተቐበለ። እዞም ክልተ ንጹር ሓረጋት እኒሆ።", "ታሪኩ፦ ጊዮርጊስ በዘመነ ሰማዕታት ተጋድሎን ተቀበለ። ሁለቱ ግልጽ ዐረፍተ ነገሮች እነሆ።"),
        { type: "line", words: [wax("ደንጐላ", M.lily), wax("ጽጌ", M.flower), wax("ጸገየ", M.bloomed)] },
        { type: "line", words: [gold("ጊዮርጊስ", M.george), gold("ገብረ", T("made", "ገበረ", "አደረገ")), gold("ተጋድሎ", M.struggle)] },
        text("Joined, in the same pattern as John and the vine:", "ተጸምቢሮም፣ ከምቲ ናይ ዮሃንስን ወይንን፦", "ሲዋሐዱ፣ እንደ ዮሐንስና ወይን፦"),
        { type: "line", words: [wax("ደንጐላ", M.lily), gold("ጊዮርጊስ", M.george), wax("ጽጌ", M.flower), gold("ተጋድሎ", M.struggle), wax("ጸገየ", M.bloomed)], tr: T("George, the lily, bloomed: his struggle was the flower.", "ጊዮርጊስ፣ እቲ ዕምባባ በረኻ፣ ዓምበበ፤ ተጋድሎኡ እታ ዕምባባ እያ።", "ሱፍ ጊዮርጊስ መጋደል አበባን አበበ።") },
        text("This is what መመሰል, likening, means: to show George as the lily, his struggle as its flower, and his finishing it as its blooming.", "መመሰል፣ ምምሳል፣ እዚ ማለት እዩ፦ ንጊዮርጊስ ከም ደንጐላ፣ ንተጋድሎኡ ከም ዕምባባ፣ ንምፍጻሙ ድማ ከም ምዕምባብ ጌርካ ምቕራብ።", "መመሰል ማለት ይህ ነው፦ ጊዮርጊስን እንደ ሱፍ፣ ተጋድሎውን እንደ አበባ፣ መፈጸሙን እንደ ማበብ አድርጎ ማቅረብ።"),
      ],
      questions: [
        { id: "Q1.7a", kind: "match", prompt: T("Which gold lives in each wax?", "ኣብ ነፍሲ ወከፍ ሰም ዝነብር ወርቅ ኣየናይ እዩ?", "በእያንዳንዱ ሰም የሚኖረው ወርቅ የትኛው ነው?"), pairs: [["ደንጐላ", "ጊዮርጊስ"], ["ጽጌ", "ተጋድሎ"], ["ጸገየ", "ገብረ"]], why: T("The lily is George, the flower his struggle, and the blooming his finishing it.", "ደንጐላ ጊዮርጊስ እዩ፣ እታ ዕምባባ ተጋድሎኡ፣ እቲ ምዕምባብ ድማ ምፍጻሙ።", "ደንጐላው ጊዮርጊስ፣ አበባው ተጋድሎው፣ ማበቡም መፈጸሙ ነው።") },
        { id: "Q1.7b", kind: "order", items: ["ደንጐላ", "ጊዮርጊስ", "ጽጌ", "ተጋድሎ", "ጸገየ"], orders: [[0, 1, 2, 3, 4], [1, 0, 2, 3, 4]], prompt: T("Build the joined line: who, what, and the verb.", "ነቲ ዝተጸምበረ መስመር ስርሓዮ፦ መን፣ እንታይ፣ ደሓር እቲ ግሲ።", "የተዋሐደውን መስመር ሥራው፦ ማን፣ ምን፣ ከዚያ ግሱ።"), why: T("ደንጐላ ጊዮርጊስ ጽጌ ተጋድሎ ጸገየ. ጊዮርጊስ ደንጐላ may open it too.", "ደንጐላ ጊዮርጊስ ጽጌ ተጋድሎ ጸገየ። ጊዮርጊስ ደንጐላ ኢልካ'ውን ይኽፈት።", "ደንጐላ ጊዮርጊስ ጽጌ ተጋድሎ ጸገየ። ጊዮርጊስ ደንጐላ ተብሎም ይከፈታል።") },
        { id: "Q1.7c", kind: "choose", prompt: T("ደንጐላ ጊዮርጊስ ጽጌ ተጋድሎ … Which verb closes the line?", "ደንጐላ ጊዮርጊስ ጽጌ ተጋድሎ … ነቲ መስመር ዝዓጽዎ ግሲ ኣየናይ እዩ?", "ደንጐላ ጊዮርጊስ ጽጌ ተጋድሎ … መስመሩን የሚዘጋው ግስ የትኛው ነው?"), choices: [
          yes("ጸገየ", T("The wax's own verb: a lily blooms.", "ናይቲ ሰም ግሲ፦ ደንጐላ ይዕምብብ።", "የሰሙ የራሱ ግስ፦ ደንጐላ ያብባል።")),
          no("ገብረ", T("That is the gold's verb. Said openly it is ጽድቅ ሆነ.", "ንሱ ግሲ ናይ ወርቅ እዩ። ብግልጺ እንተ ተባህለ ጽድቅ ሆነ ይኸውን።", "እሱ የወርቁ ግስ ነው። በግልጽ ከተነገረ ጽድቅ ሆነ ይባላል።")),
          no("ፈረየ", T("Wax, but of the vine. A lily ጸገየ, bloomed.", "ሰም እዩ፣ ግን ናይ ወይኒ። ደንጐላ ግን ጸገየ፣ ዓምበበ።", "ሰም ነው፤ ግን የወይኑ። ደንጐላ ግን ጸገየ፣ አበበ።")),
        ] },
        { id: "Q1.7d", kind: "choose", prompt: T("What is the ሙያ of ጽጌ – ተጋድሎ?", "ሙያ ናይ ጽጌ – ተጋድሎ እንታይ እዩ?", "የጽጌ – ተጋድሎ ሙያ ምንድን ነው?"), choices: [
          yes(ROLE.what, T("The same pattern as ፍሬ – ወንጌል.", "ከምቲ ናይ ፍሬ – ወንጌል።", "እንደ ፍሬ – ወንጌል ነው።")),
          no(ROLE.who, T("The subject is the one who bloomed: ደንጐላ – ጊዮርጊስ.", "ባለቤት እቲ ዝዓምበበ እዩ፦ ደንጐላ – ጊዮርጊስ።", "ባለቤቱ ያበበው ነው፦ ደንጐላ – ጊዮርጊስ።")),
          no(ROLE.binds, T("That is ጸገየ.", "ንሱ ጸገየ እዩ።", "እሱ ጸገየ ነው።")),
        ] },
      ],
    },
    {
      id: "Q1.8",
      goal: T("Tell the two stories apart", "ነቶም ክልተ ታሪኻት ፈላልዮም", "ሁለቱን ታሪኮች ለይተህ ተናገር"),
      ref: "ቅኔ ቍንቍኔ 46, 48–49 (ሲራቀቅ)",
      blocks: [
        text("To open a ቅኔ, tell the wax story whole, then the gold story whole, and never mix them. The teachers call this ማራቀቅ. Here is a real one; its first two words say: “the stew, death”. Only the two halves of a ምሳሌ are marked; the other words are said openly.", "ንቅኔ ንምፍታሕ፣ ንታሪኽ ሰም ምሉእ ንገር፣ ደሓር ንታሪኽ ወርቅ ምሉእ፤ ፈጺምካ ኣይትሓውሶም። መምህራን ነዚ ማራቀቅ ይብልዎ። ሓደ ሓቀኛ ቅኔ እኒሆ፤ ቀዳሞት ክልተ ቃላቱ፦ «ነታ ጸብሒ፣ ሞት»። ምልክት ዘለዎም ክልቲኡ ወገን ናይ ምሳሌ ጥራይ እዩ፤ እቶም ካልኦት ቃላት ብግልጺ ዝተባህሉ እዮም።", "ቅኔን ለመፍታት የሰሙን ታሪክ በሙሉ፣ ከዚያ የወርቁን ታሪክ በሙሉ ተናገር፤ ፈጽሞ አትቀላቅላቸው። መምህራን ይህን ማራቀቅ ይሉታል። እውነተኛ ቅኔ እነሆ፤ የመጀመሪያዎቹ ሁለት ቃላት፦ «ወጥን፣ ሞትን»። ምልክት ያላቸው የምሳሌ ሁለት ወገኖች ብቻ ናቸው፤ ሌሎቹ ቃላት በግልጽ የተነገሩ ናቸው።"),
        { type: "line", words: [wax("ለፀብሕ", M.stew), gold("ሞት", M.death), { g: "መልአከ ሰማይ", tr: T("the angel of heaven", "መልኣኽ ሰማይ", "የሰማይ መልአክ") }, { g: "ኀደጋ", tr: T("left it", "ገደፋ", "ተዋት") }] },
        { type: "line", words: [wax("ፀብሕ", M.stew), gold("ሞት", M.death), { g: "እስመ ተሠርዐት", tr: T("for it is made", "ተሰሪሓ እያ እሞ", "ተሠርታለችና") }, { g: "በሥጋ", tr: T("with flesh", "ብሥጋ", "በሥጋ") }], tr: DEATH_TR },
        text("In a fasting season someone visits a relative and is served meat stew. Seeing it, the guest says, “I do not eat meat stew in the fast,” and leaves it.", "ብወርሒ ጾም ሓደ ሰብ ንዘመዱ ክበጽሕ ከደ፤ ጸብሒ ሥጋ ቀሪባትሉ። ምስ ረኣያ፦ «ብጾም ጸብሒ ሥጋ ኣይበልዕን» ኢሉ ገደፋ።", "አንድ ሰው በጾም ወቅት ከዘመድ ቤት ሲስተናገድ የሥጋ ወጥ ይቀርብለታል። አይቶም «በጾም ወቅት የሥጋ ወጥ አልበላም» ብሎ ይተወዋል።", { side: "sem" }),
        text("An angel does not die, for he has not put on the flesh to which death is due.", "መልኣኽ ኣይመውትን፤ ሞት ዝግብኣ ሥጋ ኣይለበሰን እሞ።", "መልአክ አይሞትም፤ ሞት የሚገባትን ሥጋ አልለበሰምና።", { side: "werq" }),
      ],
      questions: [
        { id: "Q1.8a", kind: "choose", prompt: T("Which is the wax story of ለፀብሕ ሞት …, told whole and unmixed?", "ታሪኽ ሰም ናይ ለፀብሕ ሞት …፣ ምሉእን ዘይተሓወሰን፣ ኣየናይ እዩ?", "የለፀብሕ ሞት … የሰም ታሪክ፣ ሙሉና ያልተቀላቀለ፣ የትኛው ነው?"), choices: [
          yes(T("In the fast, a guest leaves the meat stew.", "ብጾም፣ ሓደ ጋሻ ንጸብሒ ሥጋ ገደፋ።", "በጾም ወቅት እንግዳው የሥጋ ወጡን ተወ።")),
          no(T("An angel does not die, having no flesh.", "መልኣኽ ሥጋ ስለ ዘይብሉ ኣይመውትን።", "መልአክ ሥጋ ስለሌለው አይሞትም።"), T("That is the gold story.", "እዚ ታሪኽ ወርቅ እዩ።", "ይህ የወርቁ ታሪክ ነው።")),
          no(T("In the fast, a guest leaves death.", "ብጾም፣ ሓደ ጋሻ ንሞት ገደፎ።", "በጾም ወቅት እንግዳው ሞትን ተወ።"), T("This mixes the two. Death belongs to the gold story; the guest leaves a stew.", "እዚ ንኽልቲኡ ይሕውስ። ሞት ናይ ታሪኽ ወርቅ እዩ፤ እቲ ጋሻ ዝገደፋ ጸብሒ እያ።", "ይህ ሁለቱን ይቀላቅላል። ሞት የወርቁ ታሪክ ነው፤ እንግዳው የተወው ወጥን ነው።")),
        ] },
        { id: "Q1.8b", kind: "choose", prompt: T("And the gold story?", "ታሪኽ ወርቅከ?", "የወርቁ ታሪክስ?"), choices: [
          yes(T("An angel does not die, having no flesh.", "መልኣኽ ሥጋ ስለ ዘይብሉ ኣይመውትን።", "መልአክ ሥጋ ስለሌለው አይሞትም።")),
          no(T("An angel does not eat meat stew.", "መልኣኽ ጸብሒ ሥጋ ኣይበልዕን።", "መልአክ የሥጋ ወጥ አይበላም።"), T("This mixes the two. The stew belongs to the wax story; in the gold, its place is death.", "እዚ ንኽልቲኡ ይሕውስ። ጸብሒ ናይ ታሪኽ ሰም እያ፤ ኣብ ወርቅ ቦታኣ ሞት እዩ።", "ይህ ሁለቱን ይቀላቅላል። ወጡ የሰሙ ታሪክ ነው፤ በወርቁ ቦታው ሞት ነው።")),
          no(T("In the fast, a guest leaves the meat stew.", "ብጾም፣ ሓደ ጋሻ ንጸብሒ ሥጋ ገደፋ።", "በጾም ወቅት እንግዳው የሥጋ ወጡን ተወ።"), T("That is the wax story.", "እዚ ታሪኽ ሰም እዩ።", "ይህ የሰሙ ታሪክ ነው።")),
        ] },
        { id: "Q1.8c", kind: "mark", prompt: T("This line holds one ምሳሌ: a wax, with its gold beside it. Tap the ወርቅ of that ምሳሌ.", "ኣብዚ መስመር ሓደ ምሳሌ ኣሎ፦ ሰም፣ ኣብ ጎኑ ድማ ወርቁ። ነቲ ወርቅ ናይቲ ምሳሌ ጠውቖ።", "በዚህ መስመር አንድ ምሳሌ አለ፦ ሰም፣ ከጎኑም ወርቁ። የምሳሌውን ወርቅ ተጫን።"), words: [{ g: "ለፀብሕ" }, { g: "ሞት", on: true }, { g: "መልአከ ሰማይ" }, { g: "ኀደጋ" }], why: T("ፀብሕ, stew, is the house; ሞት, death, lives in it. The angel has no wax beside him: he is named openly.", "ፀብሕ እቲ ቤት እዩ፤ ሞት ኣብኡ ይነብር። መልአከ ሰማይ ኣብ ጎኑ ሰም የብሉን፤ ብግልጺ እዩ ተጠቒሱ።", "ፀብሕ፣ ወጥ፣ ቤቱ ነው፤ ሞት በውስጡ ይኖራል። መልአከ ሰማይ ከጎኑ ሰም የለውም፤ በግልጽ ነው የተጠራው።") },
        { id: "Q1.8d", kind: "choose", prompt: T("Which of these three words serves both stories as it stands?", "ካብዞም ሰለስተ ቃላት፣ ከምዘለዎ ንኽልቲኡ ታሪኽ ዘገልግል ኣየናይ እዩ?", "ከእነዚህ ሦስት ቃላት እንዳለ ለሁለቱም ታሪኮች የሚያገለግለው የትኛው ነው?"), choices: [
          yes("ሥጋ", T("Meat in the stew; flesh in the body.", "ኣብ ጸብሒ ዝኣቱ ሥጋ፤ ከምኡ'ውን ሥጋ ናይ ሰብ።", "የወጡ ሥጋ፤ እንዲሁም የሰው ሥጋ።")),
          no("ፀብሕ", T("A stew is in the wax story only.", "ጸብሒ ኣብ ታሪኽ ሰም ጥራይ እያ ዘላ።", "ወጥ በሰሙ ታሪክ ብቻ ነው ያለው።")),
          no("ሞት", T("Death is in the gold story only.", "ሞት ኣብ ታሪኽ ወርቅ ጥራይ እዩ ዘሎ።", "ሞት በወርቁ ታሪክ ብቻ ነው ያለው።")),
        ] },
      ],
    },
    {
      id: "Q1.9",
      goal: T("Four steps to open any ቅኔ", "ንዝኾነ ቅኔ ንምፍታሕ ኣርባዕተ ስጕምቲ", "ማንኛውንም ቅኔ ለመፍታት አራት እርምጃዎች"),
      ref: "ቅኔ ቍንቍኔ 49–50 (ንባቡ ዝማ፣ ትርጉሙና ሙያው ዘማ ይላል) · ነገረ ቅኔ 74–75",
      blocks: [
        { type: "rows", rows: [
          [T("1 · ንባብ", "፩ · ንባብ", "፩ · ንባብ"), T("Read the words aloud.", "ነቶም ቃላት ዓው ኢልካ ኣንብቦም።", "ቃላቱን ጮክ ብለህ አንብብ።")],
          [T("2 · ትርጉም", "፪ · ትርጉም", "፪ · ትርጉም"), T("Translate it as it stands, wax and gold side by side.", "ከምዘለዎ ተርጕሞ፣ ሰምን ወርቅን ጎኒ ንጎኒ።", "እንዳለ ተርጕመው፣ ሰምና ወርቅ ጎን ለጎን።")],
          [T("3 · ሙያ", "፫ · ሙያ", "፫ · ሙያ"), T("Give each word its work.", "ንነፍሲ ወከፍ ቃል ስርሑ ሃቦ።", "ለእያንዳንዱ ቃል ሥራውን ስጠው።")],
          [T("4 · ሰምና ወርቅ", "፬ · ሰምና ወርቅ", "፬ · ሰምና ወርቅ"), T("Tell the two stories apart.", "ነቶም ክልተ ታሪኻት ፈላልዮም።", "ሁለቱን ታሪኮች ለይ።")],
        ] },
        text("Now all four on one ጉባኤ ቃና. “The son of thunder” is John the Evangelist.", "ሕጂ ኣርባዕቲኡ ኣብ ሓደ ጉባኤ ቃና። «ወልደ ነጎድጓድ» ዮሃንስ ወንጌላዊ እዩ።", "አሁን አራቱንም በአንድ ጉባኤ ቃና ላይ። «ወልደ ነጎድጓድ» ዮሐንስ ወንጌላዊ ነው።"),
        { type: "line", words: [wax("ዘማ", T("a harlot", "ኣመንዝራ", "ዘማ")), gold("መቅበርት", T("the grave", "መቓብር", "መቃብር")), { g: "ለወልደ ነጎድጓድ", tr: T("to the son of thunder", "ንወልደ ነጎድጓድ", "ወልደ ነጎድጓድን") }, { g: "ትቤሎ", tr: T("said to him", "በለቶ", "አለችው") }] },
        { type: "line", words: [{ g: "እመ ትጸልአኒ", tr: T("if you hate me", "እንተ ጸላእካኒ", "ብትጠላኝ") }, { g: "አንተ", tr: T("you", "ንስኻ", "አንተ") }, { g: "ዘያፈቅረኒ", tr: T("one who loves me", "ዘፍቅረኒ", "የሚወደኝ") }, { g: "ሀሎ", tr: T("there is", "ኣሎ", "አለ") }], tr: GRAVE_TR },
        { type: "rows", rows: [["ዘማ – መቅበርት", T("one ምሳሌ, the subject of ትቤሎ", "ሓደ ምሳሌ፣ ባለቤት ናይ ትቤሎ", "አንድ ምሳሌ፣ የትቤሎ ባለቤት")], ["ትቤሎ", T("the verb that binds", "ማእሰርያ", "ማሰሪያ አንቀጽ")]] },
        text("A woman who goes from man to man is refused by one. “If you hate me,” she says, “there is another who loves me.”", "ካብ ሰብኣይ ናብ ሰብኣይ እትኸይድ ሰበይቲ፣ ሓደ ሰብኣይ ኣብዩዋ። «ንስኻ እንተ ጸላእካኒ፣ ዘፍቅረኒ ካልእ ኣሎ» በለቶ።", "በአንድ ወንድ ያልተወሰነች ሴት የጠየቀችው ወንድ እምቢ አላት። «አንተ ብትጠላኝ የሚወደኝ ሌላ አለ» አለችው።", { side: "sem" }),
        text("The grave did not get John: he has not died, and is in the land of the living.", "መቓብር ንዮሃንስ ኣይረኸበቶን፦ ክሳዕ ሕጂ ኣይሞተን፣ ኣብ ብሔረ ሕያዋን ኣሎ።", "መቃብር ዮሐንስን አላገኘችውም፦ እስካሁን አልሞተም፤ በብሔረ ሕያዋን አለ።", { side: "werq" }),
        { type: "note", en: "Some teachers tell the two stories apart before giving the ሙያ, and add more steps, such as the message of the whole ቅኔ.", ti: "ገለ መምህራን ቅድሚ ሙያ ነቶም ክልተ ታሪኻት ይፈላልዩ፤ ካልእ ስጕምቲ'ውን ይውስኹ፣ ከም መልእኽቲ ናይቲ ምሉእ ቅኔ።", am: "አንዳንድ መምህራን ከሙያው በፊት ሰሙንና ወርቁን ይለያሉ፤ ሌሎች እርምጃዎችንም ይጨምራሉ፣ ለምሳሌ የቅኔውን ዋና መልእክት።" },
      ],
      questions: [
        { id: "Q1.9a", kind: "order", items: ["ንባብ", "ትርጉም", "ሙያ", "ሰምና ወርቅ"], orders: [[0, 1, 2, 3], [0, 1, 3, 2]], prompt: T("Put the four steps in order.", "ነቶም ኣርባዕተ ስጕምቲ ብተርታ ኣቐምጦም።", "አራቱን እርምጃዎች በተርታ አስቀምጥ።"), why: T("Read, translate, give the ሙያ, then tell wax and gold apart. Some teachers put the last two the other way round.", "ኣንብብ፣ ተርጕም፣ ሙያ ሃብ፣ ደሓር ሰምን ወርቅን ፈላሊ። ገለ መምህራን ነቶም ናይ መወዳእታ ክልተ ይገላብጥዎም።", "አንብብ፣ ተርጕም፣ ሙያ ስጥ፣ ከዚያ ሰምና ወርቁን ለይ። አንዳንድ መምህራን የመጨረሻዎቹን ሁለት ያገላብጧቸዋል።") },
        { id: "Q1.9b", kind: "mark", prompt: T("This line holds one ምሳሌ: a wax, with its gold beside it. Tap the ወርቅ of that ምሳሌ.", "ኣብዚ መስመር ሓደ ምሳሌ ኣሎ፦ ሰም፣ ኣብ ጎኑ ድማ ወርቁ። ነቲ ወርቅ ናይቲ ምሳሌ ጠውቖ።", "በዚህ መስመር አንድ ምሳሌ አለ፦ ሰም፣ ከጎኑም ወርቁ። የምሳሌውን ወርቅ ተጫን።"), words: [{ g: "ዘማ" }, { g: "መቅበርት", on: true }, { g: "ለወልደ ነጎድጓድ" }, { g: "ትቤሎ" }], why: T("መቅበርት, the grave, is meant. ዘማ houses it. The son of thunder has no wax beside him: he is named openly.", "እቲ ዝተሓስበ መቅበርት፣ መቓብር፣ እዩ። ዘማ ማኅደሩ እያ። ወልደ ነጎድጓድ ኣብ ጎኑ ሰም የብሉን፤ ብግልጺ እዩ ተጠቒሱ።", "የታሰበው መቅበርት፣ መቃብር፣ ነው። ዘማ ማኅደሩ ናት። ወልደ ነጎድጓድ ከጎኑ ሰም የለውም፤ በግልጽ ነው የተጠራው።") },
        { id: "Q1.9c", kind: "choose", prompt: T("“ዘማ – መቅበርት: a ምሳሌ, the subject of ትቤሎ.” Which step is this?", "«ዘማ – መቅበርት፦ ምሳሌ፣ ባለቤት ናይ ትቤሎ።» እዚ ኣየናይ ስጕምቲ እዩ?", "«ዘማ – መቅበርት፦ ምሳሌ፣ የትቤሎ ባለቤት።» ይህ የትኛው እርምጃ ነው?"), choices: [
          yes("ሙያ"),
          no("ትርጉም", T("ትርጉም says what the words mean. This says what work they do.", "ትርጉም ቃላት እንታይ ማለት ምዃኖም ይነግር። እዚ ግን እንታይ ስራሕ ከም ዝሰርሑ እዩ ዝነግር።", "ትርጉም የቃላቱን ፍቺ ይናገራል። ይህ ግን የሚሠሩትን ሥራ ነው።")),
          no("ንባብ", T("ንባብ is only reading the words aloud.", "ንባብ ነቶም ቃላት ዓው ኢልካ ምንባብ ጥራይ እዩ።", "ንባብ ቃላቱን ማንበብ ብቻ ነው።")),
        ] },
        { id: "Q1.9d", kind: "choose", prompt: T("What is the gold story?", "ታሪኽ ወርቅ እንታይ እዩ?", "የወርቁ ታሪክ ምንድን ነው?"), choices: [
          yes(T("The grave has not taken John: he lives.", "መቓብር ንዮሃንስ ኣይወሰደቶን፦ ብህይወት ኣሎ።", "መቃብር ዮሐንስን አልወሰደችውም፦ በሕይወት አለ።")),
          no(T("A woman is refused by a man.", "ሓንቲ ሰበይቲ ብሓደ ሰብኣይ ተኣብያ።", "አንዲት ሴት ወንድ እምቢ አላት።"), T("That is the wax story.", "እዚ ታሪኽ ሰም እዩ።", "ይህ የሰሙ ታሪክ ነው።")),
          no(T("John refused a woman.", "ዮሃንስ ንሓንቲ ሰበይቲ ኣብዩዋ።", "ዮሐንስ አንዲትን ሴት እምቢ አላት።"), T("This mixes the two. The woman is only the house of the grave.", "እዚ ንኽልቲኡ ይሕውስ። እታ ሰበይቲ ማኅደር ናይ መቓብር ጥራይ እያ።", "ይህ ሁለቱን ይቀላቅላል። ሴቲቱ የመቃብር ማኅደር ብቻ ናት።")),
        ] },
      ],
    },
    {
      id: "Q1.10",
      goal: T("What the wax lends the gold", "ሰም ንወርቅ ዘለቅሖ", "ሰም ለወርቅ የሚያተርፍለት"),
      ref: "ቅኔ ቍንቍኔ 39–41 · ፈለገ ግዕዝ 58 (የታተመ 112) · ሠረገላ 27 · (ቍጥሩ፦ አገባብ ፮፣ ቍንቍኔና ፈለገ ግስ ፭)",
      blocks: [
        text("The gold often stands as one bare word. What it lacks it borrows from its wax. You have met one loan already: the verb, አጽንዐ hidden under በልዐ. Here are three more.", "ወርቅ መብዛሕትኡ ግዜ ሓደ ጥራይ ቃል ኮይኑ ይቐውም። ዝጐደሎ ካብ ሰሙ ይልቃሕ። ሓደ ልቓሕ ድሮ ርኢኻ ኣለኻ፦ እቲ ግሲ፣ አጽንዐ ኣብ ትሕቲ በልዐ። ተወሳኺ ሰለስተ እኒሆ።", "ወርቅ ብዙ ጊዜ አንድ ባዶ ቃል ሆኖ ይቆማል። የጐደለውን ከሰሙ ይዋሳል። አንዱን አስቀድመህ አይተሃል፦ ግሱን፣ አጽንዐ ከበልዐ ሥር። ሦስት ተጨማሪ እነሆ።"),
        { type: "rows", rows: [
          ["ጊዮርጊስ ርኁብ በልዐ ኅብስቶ ሃይማኖተ", T("Whose it is. ኅብስቶ is “his bread”, so ሃይማኖተ is understood as “his faith”. Here the two are not ተናባቢ, so ሃይማኖተ carries its own ending.", "ናይ መን ምዃኑ (ዝርዝር)። ኅብስቶ 'እንጀራኡ' ማለት እዩ፤ ስለዚ ሃይማኖተ 'እምነቱ' ተባሂሉ ይርዳእ። ኣብዚ ስለ ዘይተናበቡ፣ ሃይማኖተ ናይ ገዛእ ርእሳ መወዳእታ ትሕዝ።", "የማን መሆኑን (ዝርዝር)። ኅብስቶ 'እንጀራውን' ነው፤ ስለዚህ ሃይማኖተ 'ሃይማኖቱን' ተብሎ ይተረጐማል። እዚህ ስላልተናበቡ ሃይማኖተ የራሱን መድረሻ ይይዛል።")],
          ["በልዐ ኅብስተ ሃይማኖት ጥዑመ", T("A describing word. ጥዑም, tasty, suits the bread; for the faith it means ጽኑዕ, firm.", "ቅጽል። ጥዑም ንእንጀራ ይሰማማዕ፤ ንእምነት ግን ጽኑዕ ማለት ይኸውን።", "ቅጽልን። ጥዑም ለእንጀራ ይስማማል፤ ለሃይማኖት ግን ጽኑዕ የሚል ቅጽል ያተርፍለታል።")],
          ["ኅብስተ ሃይማኖት", T("An ending. ኅብስተ takes the ተ that shows it is drawn, and ሃይማኖት needs none.", "መወዳእታ። ተሳቢ ምዃኑ እተርኢ 'ተ' ኅብስተ ይወስዳ፤ ሃይማኖት ኣየድልዮን።", "መድረሻን። ተሳቢነቱን የሚያሳየውን 'ተ' ኅብስተ ይይዛል፤ ሃይማኖት አያስፈልገውም።")],
        ] },
        text("When the two are joined like that (ተናባቢ), the wax must come first and the gold after: ኅብስተ ሃይማኖት, never ሃይማኖተ ኅብስት. The wrong order is called ግንባር ፀያፍ, the forehead fault: like a forehead, it cannot be hidden. ዮሐንስ ወይን is not joined as ተናባቢ, so it may stand either way round.", "ክልቲኦም ከምዚ ተናቢቦም ክጽምበሩ ከለዉ፣ ሰም ክቕድም ወርቅ ድማ ክስዕብ ኣለዎ፦ ኅብስተ ሃይማኖት እምበር ሃይማኖተ ኅብስት ኣይበሃልን። እቲ ግጉይ ተርታ ግንባር ፀያፍ ይበሃል፦ ከም ግንባር ክሕባእ ስለ ዘይክእል። ዮሐንስ ወይን ግን ተናቢቡ ስለ ዘይተጸምበረ፣ ብኽልቲኡ መንገዲ ይቐውም።", "ሁለቱ እንዲህ ተናበው ሲመሰሉ ሰም ቀድሞ ወርቅ ይከተላል፦ ኅብስተ ሃይማኖት እንጂ ሃይማኖተ ኅብስት አይባልም። የተሳሳተው ተርታ ግንባር ፀያፍ ይባላል፦ እንደ ግንባር ሊደበቅ ስለማይችል። ዮሐንስ ወይን ግን ስላልተናበበ በሁለቱም መንገድ ይቆማል።"),
        { type: "note", en: "Teachers sort these loans differently: some count five, some six. The idea is the same.", ti: "መምህራን ነዚ ልቓሓት ብዝተፈላለየ መንገዲ ይሰርዕዎ፦ ገሊኦም ሓሙሽተ፣ ገሊኦም ሽዱሽተ ይቖጽሩ። እቲ ሓሳብ ግን ሓደ እዩ።", am: "መምህራን እነዚህን በተለያየ መንገድ ይመድቧቸዋል፦ አንዳንዶቹ አምስት፣ አንዳንዶቹ ስድስት ይቈጥራሉ። ሐሳቡ ግን አንድ ነው።" },
      ],
      questions: [
        { id: "Q1.10a", kind: "choose", prompt: T("Bread and faith, joined as ተናባቢ. Which is right?", "እንጀራን እምነትን ተናቢቦም። ልክዕ ኣየናይ እዩ?", "እንጀራና ሃይማኖት ተናበው። ትክክሉ የትኛው ነው?"), choices: [
          yes("ኅብስተ ሃይማኖት", T("Wax first, gold after.", "ሰም ቅድሚ፣ ወርቅ ድሕሪ።", "ሰም ቀድሞ፣ ወርቅ ተከትሎ።")),
          no("ሃይማኖተ ኅብስት", T("The gold has gone first: ግንባር ፀያፍ.", "እቲ ወርቅ ቀዲሙ፦ ግንባር ፀያፍ።", "ወርቁ ቀድሟል፦ ግንባር ፀያፍ።")),
        ] },
        { id: "Q1.10b", kind: "choose", prompt: T("What is that wrong order called?", "እቲ ግጉይ ተርታ እንታይ ይበሃል?", "ያ የተሳሳተ ተርታ ምን ይባላል?"), choices: [
          yes("ግንባር ፀያፍ", T("Like a forehead, it cannot be hidden.", "ከም ግንባር፣ ክሕባእ ኣይክእልን።", "እንደ ግንባር ሊደበቅ አይችልም።")),
          no("ጽድቅ ሆነ", T("That is when the gold's verb binds the line. This fault is about order.", "ንሱ ግሲ ናይ ወርቅ ንመስመር ክኣስር ከሎ እዩ። እዚ ጌጋ ግን ብዛዕባ ተርታ እዩ።", "እሱ የወርቁ ግስ መስመሩን ሲያስር ነው። ይህ ስሕተት ግን ስለ ተርታ ነው።")),
          no("ምሳሌ", T("A ምሳሌ is the pair itself, not a fault.", "ምሳሌ እቲ ጽምዲ ባዕሉ እዩ፣ ጌጋ ኣይኮነን።", "ምሳሌ ጥንዱ ራሱ ነው እንጂ ስሕተት አይደለም።")),
        ] },
        { id: "Q1.10c", kind: "choose", prompt: T("በልዐ ኅብስቶ ሃይማኖተ. How is ሃይማኖተ understood?", "በልዐ ኅብስቶ ሃይማኖተ። ሃይማኖተ ብኸመይ ይርዳእ?", "በልዐ ኅብስቶ ሃይማኖተ። ሃይማኖተ እንዴት ይተረጐማል?"), choices: [
          yes(T("his faith", "እምነቱ", "ሃይማኖቱን"), T("It borrows “his” from ኅብስቶ, his bread.", "ነቲ 'ናቱ' ካብ ኅብስቶ፣ እንጀራኡ፣ ይልቃሕ።", "'የእርሱን' ከኅብስቶ፣ ከእንጀራው፣ ይዋሳል።")),
          no(T("your faith", "እምነትካ", "ሃይማኖትህን"), T("The ending of ኅብስቶ says “his”, not “your”.", "መወዳእታ ናይ ኅብስቶ 'ናቱ' እዩ ዝብል፣ 'ናትካ' ኣይኮነን።", "የኅብስቶ መድረሻ 'የእርሱ' ነው የሚለው እንጂ 'የአንተ' አይደለም።")),
          no(T("nobody's faith in particular", "ናይ ዝኾነ ሰብ ዘይኮነት እምነት", "የማንም ያልሆነ ሃይማኖት"), T("The word alone does not say whose, but its wax does, and the gold borrows it.", "እቲ ቃል በይኑ ናይ መን ምዃኑ ኣይነግርን፤ ሰሙ ግን የርኢ፣ ወርቅ ድማ ይልቃሖ።", "ቃሉ ብቻውን የማን እንደሆነ አያሳይም፤ ሰሙ ግን ያሳያል፤ ወርቁም ይዋሰዋል።")),
        ] },
        { id: "Q1.10d", kind: "match", prompt: T("በልዐ ኅብስተ ሃይማኖት ጥዑመ. What does each wax word stand for?", "በልዐ ኅብስተ ሃይማኖት ጥዑመ። ነፍሲ ወከፍ ቃል ሰም ንምንታይ ይውክል?", "በልዐ ኅብስተ ሃይማኖት ጥዑመ። እያንዳንዱ የሰም ቃል ለምን ይቆማል?"), pairs: [["በልዐ", "አጽንዐ"], ["ኅብስት", "ሃይማኖት"], ["ጥዑም", "ጽኑዕ"]], why: T("He ate tasty bread: he held a firm faith.", "ጥዑም እንጀራ በልዐ፦ ጽኑዕ እምነት ሓዘ።", "ጥዑም እንጀራ በላ፦ ጽኑዕ ሃይማኖትን አጸና።") },
      ],
    },
    {
      id: "Q1.11",
      goal: T("Make one line of your own", "ናይ ገዛእ ርእስኻ ሓደ መስመር ስራሕ", "የራስህን አንድ መስመር ሥራ"),
      ref: "ንድፉ ቅኔ ቍንቍኔ 46–49፤ የጳውሎስ መስመርና ልምምዱ የመተግበሪያው ነው",
      blocks: [
        text("Everything so far, on a line we made for practice. First the two plain sentences.", "ክሳዕ ሕጂ ዝተማሃርካዮ ኩሉ፣ ኣብ ንልምምድ ዝሰራሕናዮ መስመር። ቅድም እቶም ክልተ ንጹር ሓረጋት።", "እስካሁን የተማርኸው ሁሉ፣ ለልምምድ በሠራነው መስመር ላይ። መጀመሪያ ሁለቱ ግልጽ ዐረፍተ ነገሮች።", ours),
        { type: "rows", rows: [["ጳውሎስ ሃይማኖተ መሀረ", T("gold: Paul taught the faith", "ወርቅ፦ ጳውሎስ እምነት መሃረ", "ወርቅ፦ ጳውሎስ ሃይማኖትን አስተማረ")], ["ነዳቂ ቤተ ሐነጸ", T("wax: a mason built a house", "ሰም፦ ነዳቓይ ቤት ሃነጸ", "ሰም፦ ግንበኛ ቤትን ሠራ")]] },
        { type: "line", words: [gold("ጳውሎስ", T("Paul", "ጳውሎስ", "ጳውሎስ")), wax("ነዳቂ", T("a mason", "ነዳቓይ", "ግንበኛ")), wax("ቤተ", T("a house", "ቤት", "ቤትን")), gold("ሃይማኖት", M.faith), wax("ሐነጸ", T("built", "ሃነጸ", "ሠራ"))], tr: T("Paul, the mason, built the faith as a house.", "ጳውሎስ፣ እቲ ነዳቓይ፣ ንእምነት ከም ቤት ሃነጻ።", "ጳውሎስ፣ ግንበኛው፣ ሃይማኖትን እንደ ቤት ሠራ።") },
        text("Use this order for your first line: gold who · wax who · wax what · gold what · wax verb. The wax “what” takes the ending (ቤተ); the gold after it stays plain (ሃይማኖት). Words like ፍሬ and ጽጌ look the same with or without the ending. Later you may turn the first pair round.", "ንቀዳማይ መስመርካ በዚ ተርታ ተጠቐም፦ ወርቅ መን · ሰም መን · ሰም እንታይ · ወርቅ እንታይ · ግሲ ሰም። እቲ 'እንታይ' ናይ ሰም ነታ መወዳእታ ይወስድ (ቤተ)፤ እቲ ድሕሪኡ ዝመጽእ ወርቅ ከምዘለዎ ይተርፍ (ሃይማኖት)። ከም ፍሬን ጽጌን ዝኣመሰሉ ቃላት ኣይልወጡን። ደሓር ነቲ ቀዳማይ ጽምዲ ክትገላብጦ ትኽእል።", "ለመጀመሪያ መስመርህ በዚህ ተርታ ተጠቀም፦ ወርቅ ማን · ሰም ማን · ሰም ምን · ወርቅ ምን · የሰም ግስ። የሰሙ 'ምን' መድረሻውን ይይዛል (ቤተ)፤ ከእርሱ በኋላ ያለው ወርቅ እንዳለ ይቀራል (ሃይማኖት)። እንደ ፍሬና ጽጌ ያሉ ቃላት አይለወጡም። በኋላ የመጀመሪያውን ጥንድ ልታገላብጠው ትችላለህ።"),
        text("No idea yet? Take a saint you love and one thing they did. Then look around you: a shepherd with his sheep, a lamp in a room, rain on dry ground.", "ሓሳብ የብልካን? ሓደ እትፈትዎ ቅዱስን ሓደ ዝገበሮ ነገርን ውሰድ። ደሓር ኣብ ዙርያኻ ጠምት፦ ጓሳ ምስ ኣባጊዑ፣ መብራህቲ ኣብ ክፍሊ፣ ዝናብ ኣብ ንቑጽ መሬት።", "ሐሳብ የለህም? የምትወደውን አንድ ቅዱስና ያደረገውን አንድ ነገር ያዝ። ከዚያ ዙሪያህን ተመልከት፦ እረኛ ከበጎቹ ጋር፣ መብራት በክፍል ውስጥ፣ ዝናብ በደረቅ መሬት ላይ።", ours),
      ],
      questions: [
        { id: "Q1.11a", kind: "mark", prompt: T("ጳውሎስ ነዳቂ ቤተ ሃይማኖት ሐነጸ. Tap every ሰም word.", "ጳውሎስ ነዳቂ ቤተ ሃይማኖት ሐነጸ። ንኹሉ ቃል ሰም ጠውቖ።", "ጳውሎስ ነዳቂ ቤተ ሃይማኖት ሐነጸ። የሰም ቃላትን ሁሉ ተጫን።"), words: [{ g: "ጳውሎስ" }, { g: "ነዳቂ", on: true }, { g: "ቤተ", on: true }, { g: "ሃይማኖት" }, { g: "ሐነጸ", on: true }], why: T("The mason, the house and the building are wax. Three wax words, and the verb is one of them.", "ነዳቂ፣ ቤትን ምህናጽን ሰም እዮም። ሰለስተ ቃላት ሰም፤ እቲ ግሲ ሓደ ካብኣቶም እዩ።", "ግንበኛው፣ ቤቱና መሥራቱ ሰም ናቸው። ሦስት የሰም ቃላት፤ ግሱም ከእነርሱ አንዱ ነው።") },
        { id: "Q1.11b", kind: "choose", prompt: T("A student ends the line with መሀረ, “he taught”. What is it?", "ሓደ ተማሃራይ ነቲ መስመር ብመሀረ ዛዚምዎ። እንታይ ኮይኑ?", "አንድ ተማሪ መስመሩን በመሀረ፣ 'አስተማረ'፣ ጨረሰው። ምን ሆነ?"), choices: [
          yes("ጽድቅ ሆነ", T("መሀረ is the gold's verb; ሐነጸ should bind.", "መሀረ ግሲ ናይ ወርቅ እዩ፤ ሐነጸ ክኣስር ነይርዎ።", "መሀረ የወርቁ ግስ ነው፤ ማሰር ያለበት ሐነጸ ነው።")),
          no("ግንባር ፀያፍ", T("That is about order: gold before wax in a joined pair. Here the verb is at fault.", "ንሱ ብዛዕባ ተርታ እዩ፦ ኣብ ዝተናበበ ጽምዲ ወርቅ ምስ ዝቕድም። ኣብዚ እቲ ጌጋ ኣብቲ ግሲ እዩ።", "እሱ ስለ ተርታ ነው፦ በተናበበ ጥንድ ወርቅ ሲቀድም። እዚህ ስሕተቱ በግሱ ነው።")),
          no(T("nothing is wrong", "ጌጋ የብሉን", "ስሕተት የለውም"), T("The gold's verb has told the secret.", "ግሲ ናይ ወርቅ ነቲ ምስጢር ነጊርዎ።", "የወርቁ ግስ ምስጢሩን ተናግሯል።")),
        ] },
        { id: "Q1.11c", kind: "make", prompt: T("Now yours. Write one Ge'ez word in each place.", "ሕጂ ተራኻ። ኣብ ነፍሲ ወከፍ ቦታ ሓደ ቃል ግእዝ ጽሓፍ።", "አሁን ተራህ ነው። በእያንዳንዱ ቦታ አንድ የግእዝ ቃል ጻፍ።"), checks: [
          T("Each gold word has a wax word that houses it.", "ነፍሲ ወከፍ ቃል ወርቅ ማኅደር ዝኾኖ ቃል ሰም ኣለዎ።", "እያንዳንዱ የወርቅ ቃል ማኅደር የሚሆነው የሰም ቃል አለው።"),
          T("The verb belongs to the wax.", "እቲ ግሲ ናይ ሰም እዩ።", "ግሱ የሰሙ ነው።"),
          T("The gold's own verb is not said.", "ግሲ ናይ ወርቅ ኣይተባህለን።", "የወርቁ ግስ አልተነገረም።"),
          T("I can tell the wax story alone, without the gold.", "ንታሪኽ ሰም በይኑ፣ ብዘይ ወርቅ፣ ክነግሮ እኽእል።", "የሰሙን ታሪክ ብቻውን፣ ያለ ወርቁ፣ መናገር እችላለሁ።"),
          T("I can tell the gold story alone, without the wax.", "ንታሪኽ ወርቅ በይኑ፣ ብዘይ ሰም፣ ክነግሮ እኽእል።", "የወርቁን ታሪክ ብቻውን፣ ያለ ሰሙ፣ መናገር እችላለሁ።"),
        ] },
      ],
    },
  ],
};
