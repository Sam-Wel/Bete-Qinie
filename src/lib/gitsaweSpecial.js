import { churchYear, dayOfYear as D } from "./churchYear";
import { ethDayNumber } from "./ethiopianDate";
import { toGeez } from "./geezNumerals";

// After its calendar, the ግጻዌ (ዘመምህር አሚናዳብ አፈ ጉባኤ, pp. 354–411) has two parts whose days are
// not fixed dates:
//  · "በተውሳክ ለሚወጡ ለሚወርዱ በዓላትና አጽዋማት": the readings of ጾመ ነነዌ, of every weekday of ዐቢይ ጾም,
//    of ተዕዒኖ and the Saturday after it, ርክበ ካህናት, ዕርገት and ጾመ ሐዋርያት, set by the ባሕረ ሐሳብ;
//  · "ግጻዌ ዘሰናብት ዘይኀብር ምስለ መዝሙራት": readings for the Sundays, to go with the ድጓ's መዝሙር. A
//    season's Sundays are counted one by one (፩ኛ, ፪ኛ … of ጽጌ, of አስተምህሮ, after ልደት …), and a
//    feast that falls on a Sunday takes it ("ለእመ ኮነ … በእሑድ"). The movable Sundays (ዐቢይ ጾም,
//    ሆሳዕና, the fifty days) come from the ባሕረ ሐሳብ like the rest.
// specialReadings() says which of these (ids of public/zikir-days/special.json) belong to a day and
// why, the book's choice first. The rules are the book's headings; where a heading leaves the day
// open, the rule says `assumed`, and a note below says what was assumed.

const LENT_WEEKS = ["hirqal", "qidist", "mkurab", "metsagu", "debreZeit", "gebrHer", "nikodimos"];
const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat"];
const LENT_SUNDAYS = ["zewerede", "qidist", "mkurab", "metsagu", "debreZeit", "gebrHer", "nikodimos"];

// Entries that only say "read the day's own readings" (ምንባብ የዘወትሩን በል): on their day the
// Sunday of the season gives way to them.
export const REGULAR_IDS = ["amanuel", "lidet", "timqet", "simon", "debreTabor"];

// ማኅበር, where the book's ክረምት passes from "መብረቅ ነጐድጓድ …" (from ቂርቆስ, ሐምሌ ፲፱) to "ዕጕለ ቋዓት
// ደስያት ዓይነ ኵሉ" (until አብርሃም, ነሐሴ ፳፰). The book does not date it. Taken here as ነሐሴ ፲፮:
// the book lists ደብረ ታቦር (ነሐሴ ፲፫) before it, and the number of its መዝሙራት fits the Sundays
// on either side only then. (A Mahibere Kidusan article ends that part on ነሐሴ ፲.)
export const MAHBER = D(12, 16);

const ORDER = { movable: 0, date: 1, season: 2 };
const cache = new Map();

function build(year) {
  const y = churchYear(year);
  const { at } = y;
  const first = ethDayNumber(year, 1, 1);
  const lastDay = 360 + (ethDayNumber(year + 1, 1, 1) - ethDayNumber(year, 13, 1));
  const sunday = (n) => (first + n) % 7 === 0;
  const sibket = y.feasts.find((f) => f.id === "sibket").n;
  const days = new Map();
  const add = (n, id, why) => {
    if (n < 1 || n > lastDay) return;
    if (!days.has(n)) days.set(n, []);
    days.get(n).push({ id, ...why });
  };
  const movable = { type: "movable" };

  // ጾመ ነነዌ, and each weekday of ዐቢይ ጾም: its first week is ጾመ ሕርቃል, the rest take the name of
  // the Sunday they follow (ቅድስት, ምኵራብ …); ኒቆዲሞስ's week stops at Thursday
  ["mon", "tue", "wed"].forEach((d, i) => add(y.bahire.nenewe + i, `nenewe-${d}`, movable));
  LENT_WEEKS.forEach((week, k) =>
    WEEKDAYS.slice(0, week === "nikodimos" ? 4 : 6).forEach((d, i) => add(at.abiyTsom + 7 * k + i, `${week}-${d}`, movable)),
  );
  add(at.hosanna - 2, "teini", movable); // ዓርብ, the end of the forty days
  add(at.hosanna - 1, "qedamit", movable); // the Saturday after it
  add(at.rikbeKahnat, "rikbeKahnat", movable);
  add(at.erget, "erget", movable);
  add(at.tsomeHawaryat, "tsomeHawaryat", movable);

  // the Sundays of ዐቢይ ጾም, ሆሳዕና (its eve, night and morning), ቀዳም ሥዑር and the fifty days
  LENT_SUNDAYS.forEach((id, k) => add(at.abiyTsom - 1 + 7 * k, id, movable));
  add(at.hosanna - 1, "hosanna-eve", movable);
  add(at.hosanna, "hosanna", movable);
  add(at.hosanna, "hosanna-night", movable);
  add(at.tinsae - 1, "qedamSiur", movable);
  add(at.tinsae, "tinsae", movable);
  ["dagmTinsae", "tinsae-3", "tinsae-4", "tinsae-5", "tinsae-6", "tinsae-7", "peraklitos"].forEach((id, k) =>
    add(at.tinsae + 7 * (k + 1), id, movable),
  );
  // a feast that takes the Sunday it falls on
  const onSunday = (n, id, extra = {}) => sunday(n) && add(n, id, { type: "date", n, ...extra });
  onSunday(D(1, 8), "zekarias");
  onSunday(D(1, 16), "hintset");
  onSunday(D(1, 24), "meskel-2");
  onSunday(D(1, 25), "tseatKiremt");
  onSunday(D(2, 17), "estifanos");
  onSunday(D(2, 19), "melaekt");
  onSunday(D(2, 29), "egziewemariam");
  // "ጥቅምት ወይም ኅዳር ፫" as printed; the ስንክሳር keeps ዕንባቆም on ጥቅምት ፮
  onSunday(D(2, 3), "enbaqom", { assumed: true });
  onSunday(D(3, 3), "enbaqom");
  onSunday(D(4, 28), "amanuel");
  onSunday(y.lidet, "lidet");
  onSunday(D(5, 11), "timqet");
  // ልደተ ስምዖን is the ፮ተኛ Sunday after ልደት: only before ዐቢይ ጾም
  if (D(6, 8) < at.abiyTsom - 1) onSunday(D(6, 8), "simon");
  onSunday(D(10, 12), "sene12");
  onSunday(D(10, 17), "abbaGerima");
  onSunday(D(10, 25), "sene25");
  onSunday(D(11, 5), "hawaryat");
  onSunday(D(11, 19), "qirqos");
  onSunday(D(12, 5), "nehase5");
  onSunday(D(12, 13), "debreTabor");
  for (let n = D(13, 1); n <= lastDay; n++) onSunday(n, "pagume");

  // a season's Sundays, counted: the first Sunday in it takes the first መዝሙር, and so on
  const season = (name, from, to, ids, extra = {}) => {
    let k = 0;
    for (let n = from; n <= to; n++) {
      if (!sunday(n)) continue;
      const id = ids[k++];
      if (id) add(n, id, { type: "season", season: name, k, from, to, ...extra });
    }
  };
  // a part with one መዝሙር: every Sunday in it
  const part = (name, from, to, id) => {
    for (let n = from; n <= to; n++) if (sunday(n)) add(n, id, { type: "season", season: name, from, to });
  };
  part("ዮሐንስ", D(1, 1), D(1, 7), "yohannes");
  part("ፍሬ", D(1, 9), D(1, 15), "fire");
  part("መስቀል", D(1, 17), D(1, 23), "meskel-1");
  season("ጽጌ", D(1, 26), D(3, 5), ["tsige-1", "tsige-2", "tsige-3", "tsige-4", "tsige-5", "tsige-6"]);
  season("አስተምህሮ", D(3, 6), sibket - 1, ["astemhro-1", "astemhro-2", "astemhro-3", "astemhro-4", "astemhro-5"]);
  // ስብከት, ብርሃን, ኖላዊ: the three Sundays from ታኅሣሥ ፯ to ፳፯ (ስብከት is the first, as in churchYear)
  season("ስብከት", sibket, D(4, 27), ["sibket", "birhan", "nolawi"]);
  // after ልደት: ፩ኛ … ፱ኛ until ዘወረደ. The ፮ተኛ has no readings of its own: when it is ልደተ ስምዖን
  // (የካቲት ፰) the book says to read the day's own
  const afterLidet = ["lidet-1", "lidet-2", "lidet-3", "lidet-4", "lidet-5", null, "lidet-7", "lidet-8", "lidet-9"];
  season("ልደት", y.lidet + 1, at.abiyTsom - 2, afterLidet, { after: true });
  // "እምጰራቅሊጦስ እስከ ፲ወ፯ ለሰኔ": the Sundays after ጰራቅሊጦስ, until ሰኔ ፲፯
  season("ጰራቅሊጦስ", at.peraklitos + 1, D(10, 16), ["peraklitos-1", "peraklitos-2", "peraklitos-3", "peraklitos-4"], { after: true });
  part("አስተምህሮ", D(10, 17), D(10, 24), "seneAstemhro"); // ሰኔ ፲፯ and ፳፬ can both be Sundays
  // ክረምት: the book numbers its መዝሙራት through the whole season, feasts among them (፫ ሐዋርያት,
  // ፮ ቂርቆስ, ፲ ነሐሴ ፭); here the other ones are given to the Sundays of each part in turn
  const kiremt = { assumed: true };
  season("ዘርዕ ደመና", D(10, 26), D(11, 18), ["kiremt-1", "kiremt-2", "kiremt-4", "kiremt-5"], kiremt);
  season("መብረቅ ነጐድጓድ", D(11, 19), MAHBER - 1, ["kiremt-7", "kiremt-8", "kiremt-9", "kiremt-11"], kiremt);
  season("ዕጕለ ቋዓት", MAHBER, D(12, 27), ["kiremt-12", "kiremt-13"], kiremt);
  season("ጎህ ጽባሕ", D(12, 28), lastDay, ["kiremt-14"], kiremt);

  for (const [n, list] of days) {
    // a feast that says "read the day's own" takes the place of the season's Sunday
    const regular = list.some((e) => REGULAR_IDS.includes(e.id));
    const kept = list.filter((e) => !(regular && e.type === "season"));
    kept.sort((a, b) => ORDER[a.type] - ORDER[b.type]);
    days.set(n, kept);
  }
  return { days, lastDay, sunday };
}

function yearOf(year) {
  if (!cache.has(year)) cache.set(year, build(year));
  return cache.get(year);
}

// The entries of the movable part and of the Sundays that belong to one day, the book's choice
// first: [{ id, type: "movable" | "date" | "season", n? (a date's day of the year), season?, k?, from?, to?,
// after? (counted after a feast: "the 3rd Sunday after ልደት"), assumed? }]
export function specialReadings({ year, month, day }) {
  return yearOf(year).days.get(D(month, day)) || [];
}

// for the tests: every day of a year that has any, with its entries
export function specialYear(year) {
  return yearOf(year);
}

// A short name for an entry, for its tab: "ምኵራብ · ረቡዕ", "ጽጌ ፪", "ሆሳዕና". The book's own heading
// is shown under it.
const WEEKDAY_NAMES = { mon: "ሰኑይ", tue: "ሠሉስ", wed: "ረቡዕ", thu: "ሐሙስ", fri: "ዓርብ", sat: "ቀዳሚት" };
const NAMES = {
  nenewe: "ጾመ ነነዌ", hirqal: "ጾመ ሕርቃል", qidist: "ቅድስት", mkurab: "ምኵራብ", metsagu: "መጻጕዕ", debreZeit: "ደብረ ዘይት",
  gebrHer: "ገብር ኄር", nikodimos: "ኒቆዲሞስ", teini: "ተዕዒኖ", qedamit: "ቀዳሚት", rikbeKahnat: "ርክበ ካህናት", erget: "ዕርገት",
  tsomeHawaryat: "ጾመ ሐዋርያት", mihla: "ዕለተ ምህላ",
  yohannes: "ዮሐንስ", zekarias: "ዘካርያስ", fire: "ፍሬ", hintset: "ሕንጸተ ቤተ መቅደስ", meskel: "መስቀል", tseatKiremt: "ፀአተ ክረምት",
  tsige: "ጽጌ", estifanos: "እስጢፋኖስ", melaekt: "በዓለ መላእክት", egziewemariam: "በዓለ እግዚእ ወማርያም", enbaqom: "ዕንባቆም",
  astemhro: "አስተምህሮ", sibket: "ስብከት", birhan: "ብርሃን", nolawi: "ኖላዊ", amanuel: "መርዓዊ (ታኅሣሥ ፳፰)", lidet: "ልደት",
  timqet: "ጥምቀት", simon: "ልደተ ስምዖን", zewerede: "ዘወረደ", "hosanna-eve": "ዋዜማ ሆሳዕና", "hosanna-night": "ሌሊተ ሆሳዕና",
  hosanna: "ሆሳዕና", qedamSiur: "ቀዳም ሥዑር", tinsae: "ትንሣኤ", dagmTinsae: "ዳግም ትንሣኤ", peraklitos: "ጰራቅሊጦስ",
  sene12: "ሰኔ ፲፪", abbaGerima: "አባ ገሪማ", seneAstemhro: "አስተምህሮ (ሰኔ)", sene25: "ሰኔ ፳፭", kiremt: "ክረምት",
  hawaryat: "በዓለ ሐዋርያት", qirqos: "ቂርቆስ", nehase5: "ነሐሴ ፭", debreTabor: "ደብረ ታቦር", pagume: "ጳጕሜን",
};
// the Sundays the book numbers: "ጽጌ ፪" is its ፪ተኛ መዝሙር ዘጽጌ; the ones after ጰራቅሊጦስ are its ፱ … ፲፪
const NUMBERED = { tsige: "ጽጌ", astemhro: "አስተምህሮ", lidet: "ልደት", tinsae: "ትንሣኤ", peraklitos: "ድኅረ ጰራቅሊጦስ", kiremt: "ክረምት", meskel: "መስቀል" };

export function specialLabel(id) {
  const day = /^(.+)-(mon|tue|wed|thu|fri|sat)$/.exec(id);
  if (day) return `${NAMES[day[1]]} · ${WEEKDAY_NAMES[day[2]]}`;
  const k = /^(.+)-(\d+)$/.exec(id);
  if (k && NUMBERED[k[1]]) return `${NUMBERED[k[1]]} ${toGeez(Number(k[2]))}`;
  return NAMES[id] || id;
}
