import { ETH_MONTHS, ethDayNumber } from "./ethiopianDate.js";
import { toGeez } from "./geezNumerals.js";

// The church's year, reckoned by ባሕረ ሐሳብ: the feasts of the Lord, the seven fasts (አጽዋማተ
// አዋጅ) and the weeks of ዐቢይ ጾም. Days are counted through the Ethiopian year,
// n = (month − 1) × 30 + day: መስከረም 1 is 1 and ጳጉሜን 6 is 366. Every movable feast falls
// between ጥር and ሐምሌ, so none crosses into the next year.

export const dayOfYear = (month, day) => (month - 1) * 30 + day;
const monthDay = (n) => ({ month: Math.floor((n - 1) / 30) + 1, day: ((n - 1) % 30) + 1 });
const weekdayOf = (year, n) => (ethDayNumber(year, 1, 1) + n) % 7; // 0 = Sunday

const EVANGELISTS = ["ዮሐንስ", "ማቴዎስ", "ማርቆስ", "ሉቃስ"]; // ዓመተ ዓለም ÷ 4 leaves 0, 1, 2, 3
const TEWSAK = [7, 6, 5, 4, 3, 2, 8]; // the ተውሳክ of the weekday በዓለ መጥቅዕ falls on, እሑድ … ቅዳሜ

// ዓመተ ዓለም → ወንበር → አበቅቴ and መጥቅዕ → በዓለ መጥቅዕ → መባጃ ሐመር → ጾመ ነነዌ
export function bahireHasab(year) {
  const ameteAlem = 5500 + year;
  const wenber = (ameteAlem - 1) % 19;
  const abeqte = (wenber * 11) % 30;
  const metqi = (wenber * 19) % 30 || 30; // a መጥቅዕ of 0 is counted as 30
  // in መስከረም when the መጥቅዕ is over 14, otherwise in ጥቅምት
  const bealeMetqi = dayOfYear(metqi > 14 ? 1 : 2, metqi);
  const tewsak = TEWSAK[weekdayOf(year, bealeMetqi)];
  return {
    ameteAlem,
    evangelist: EVANGELISTS[ameteAlem % 4],
    wenber,
    abeqte,
    metqi,
    bealeMetqi,
    mebajaHamer: metqi + tewsak,
    // ነነዌ is the መባጃ ሐመር day four months on: in ጥር after a መስከረም በዓለ መጥቅዕ, in የካቲት
    // after a ጥቅምት one (past 30 it runs into the next month). It is always a Monday.
    nenewe: bealeMetqi + 120 + tewsak,
  };
}

// days from ጾመ ነነዌ to each movable feast and fast: the ተውሳክ table (ዐቢይ ጾም 14, ደብረ ዘይት 11,
// ሆሳዕና 2, ስቅለት 7, ትንሣኤ 9, ርክበ ካህናት 3, ዕርገት 18, ጰራቅሊጦስ 28, ጾመ ሐዋርያት 29, ጾመ ድኅነት 1)
// with the whole months added back
export const FROM_NENEWE = {
  abiyTsom: 14,
  debreZeit: 41,
  hosanna: 62,
  siqlet: 67,
  tinsae: 69,
  rikbeKahnat: 93,
  erget: 108,
  peraklitos: 118,
  tsomeHawaryat: 119,
  tsomeDihnet: 121,
};

const LENT_WEEKS = [
  ["zewerede", "ዘወረደ"],
  ["qidist", "ቅድስት"],
  ["mkurab", "ምኩራብ"],
  ["metsagu", "መጻጉዕ"],
  ["debreZeit", "ደብረ ዘይት"],
  ["gebrHer", "ገብር ኄር"],
  ["nikodimos", "ኒቆዲሞስ"],
];

function firstSundayFrom(year, n) {
  return n + ((7 - weekdayOf(year, n)) % 7);
}

const cache = new Map();

export function churchYear(year) {
  if (cache.has(year)) return cache.get(year);
  const bahire = bahireHasab(year);
  const at = Object.fromEntries(Object.entries(FROM_NENEWE).map(([k, v]) => [k, bahire.nenewe + v]));
  // ልደት keeps to the same day of the sun: ታኅሣሥ 29, or 28 in ዘመነ ዮሐንስ, after ጳጉሜን's sixth day
  const lidet = dayOfYear(4, bahire.ameteAlem % 4 === 0 ? 28 : 29);
  // ዘመነ ስብከት: its Sundays are those from ታኅሣሥ 7
  const sibket = firstSundayFrom(year, dayOfYear(4, 7));

  const feasts = [
    // ዘጠኙ ዓበይት በዓላተ እግዚእ
    { id: "tisbiet", n: dayOfYear(7, 29), name: "ትስብእት (ብሥራት)", rank: "major" },
    { id: "lidet", n: lidet, name: "ልደት (ገና)", rank: "major" },
    { id: "timqet", n: dayOfYear(5, 11), name: "ጥምቀት", rank: "major" },
    { id: "debreTabor", n: dayOfYear(12, 13), name: "ደብረ ታቦር", rank: "major" },
    { id: "hosanna", n: at.hosanna, name: "ሆሳዕና", rank: "major" },
    { id: "siqlet", n: at.siqlet, name: "ስቅለት", rank: "major" },
    { id: "tinsae", n: at.tinsae, name: "ትንሣኤ (ፋሲካ)", rank: "major" },
    { id: "erget", n: at.erget, name: "ዕርገት", rank: "major" },
    { id: "peraklitos", n: at.peraklitos, name: "ጰራቅሊጦስ", rank: "major" },
    // ዘጠኙ ንዑሳን በዓላተ እግዚእ
    { id: "sibket", n: sibket, name: "ስብከት", rank: "minor" },
    { id: "birhan", n: sibket + 7, name: "ብርሃን", rank: "minor" },
    { id: "nolawi", n: sibket + 14, name: "ኖላዊ", rank: "minor" },
    { id: "gizret", n: dayOfYear(5, 6), name: "ግዝረት", rank: "minor" },
    { id: "qana", n: dayOfYear(5, 12), name: "ቃና ዘገሊላ", rank: "minor" },
    { id: "lideteSimon", n: dayOfYear(6, 8), name: "ልደተ ስምዖን", rank: "minor" },
    { id: "debreZeit", n: at.debreZeit, name: "ደብረ ዘይት", rank: "minor" },
    { id: "meskel", n: dayOfYear(1, 17), name: "በዓለ መስቀል", rank: "minor" },
    { id: "megabitMeskel", n: dayOfYear(7, 10), name: "በዓለ መስቀል", rank: "minor" },
    // other days of the year the church keeps
    { id: "newYear", n: dayOfYear(1, 1), name: "ርእሰ ዐውደ ዓመት" },
    { id: "demera", n: dayOfYear(1, 16), name: "ደመራ" },
    { id: "ketera", n: dayOfYear(5, 10), name: "ከተራ" },
    { id: "tselotHamus", n: at.siqlet - 1, name: "ጸሎተ ሐሙስ" },
    { id: "qedamSiur", n: at.tinsae - 1, name: "ቀዳም ሥዑር" },
    // the Sunday after ትንሣኤ, when the Lord came again to the disciples and to ቶማስ (ዮሐ. 20፥26)
    { id: "dagmTinsae", n: at.tinsae + 7, name: "ዳግም ትንሣኤ" },
    { id: "rikbeKahnat", n: at.rikbeKahnat, name: "ርክበ ካህናት" },
    { id: "tsion", n: dayOfYear(3, 21), name: "ጽዮን ማርያም" },
    { id: "asterio", n: dayOfYear(5, 21), name: "አስተርእዮ ማርያም" },
    { id: "debreMitmaq", n: dayOfYear(9, 21), name: "ደብረ ምጥማቅ" },
    { id: "tsinseta", n: dayOfYear(12, 7), name: "ፅንሰታ ለማርያም" },
    { id: "filseta", n: dayOfYear(12, 16), name: "ፍልሰታ ለማርያም" },
  ];

  // ሰባቱ አጽዋማተ አዋጅ; the seventh, ጾመ ድኅነት (ረቡዕና ዓርብ), is worked out day by day
  const fasts = [
    { id: "nebiyat", name: "ጾመ ነቢያት", from: dayOfYear(3, 15), to: lidet - 1 },
    { id: "gehad", name: "ጾመ ገሀድ", from: dayOfYear(5, 10), to: dayOfYear(5, 10) },
    { id: "nenewe", name: "ጾመ ነነዌ", from: bahire.nenewe, to: bahire.nenewe + 2 },
    { id: "abiy", name: "ዐቢይ ጾም", from: at.abiyTsom, to: at.tinsae - 1 },
    { id: "hawaryat", name: "ጾመ ሐዋርያት", from: at.tsomeHawaryat, to: dayOfYear(11, 4) },
    { id: "filseta", name: "ጾመ ፍልሰታ", from: dayOfYear(12, 1), to: dayOfYear(12, 15) },
  ];

  // each week of ዐቢይ ጾም takes the name of the Sunday it starts on; ሆሳዕና's week is ሕማማት
  const weeks = LENT_WEEKS.map(([id, name], i) => ({ id, name, from: at.abiyTsom - 1 + 7 * i, to: at.abiyTsom + 5 + 7 * i }));
  weeks.push({ id: "himamat", name: "ሰሙነ ሕማማት", from: at.hosanna + 1, to: at.tinsae - 1 });

  const out = { year, bahire, at, lidet, feasts, fasts, weeks };
  cache.set(year, out);
  return out;
}

// What the church keeps on one day: its feasts, the fast, the week of ዐቢይ ጾም, and when a
// Wednesday or Friday is not fasted, why. `periods` names them all ("fast:nebiyat", "week:qidist",
// "feast:tinsae") for the ሰምና ወርቅ sections that belong to a season.
export function churchDay({ year, month, day, weekday }) {
  const y = churchYear(year);
  const n = dayOfYear(month, day);
  const feasts = y.feasts.filter((f) => f.n === n);
  // ጾመ ገሀድ on a Saturday or Sunday is kept by not eating ጥሉላት, not by fasting until evening
  const fasts = y.fasts
    .filter((f) => f.from <= n && n <= f.to)
    .map((f) => (f.id === "gehad" && (weekday === 6 || weekday === 0) ? { ...f, onlyTilulat: true } : f));
  const week = y.weeks.find((w) => w.from <= n && n <= w.to) || null;
  let noFast = null;
  if ((weekday === 3 || weekday === 5) && !fasts.length) {
    const feast = feasts.find((f) => f.id === "lidet" || f.id === "timqet");
    if (n > y.at.tinsae && n <= y.at.peraklitos) noFast = { reason: "fifty" };
    else if (feast) noFast = { reason: "feast", feast: feast.name };
    else fasts.push({ id: "dihnet", name: "ጾመ ድኅነት" });
  }
  const periods = new Set([
    ...feasts.map((f) => `feast:${f.id}`),
    ...fasts.map((f) => `fast:${f.id}`),
    ...(week ? [`week:${week.id}`] : []),
  ]);
  return { n, evangelist: y.bahire.evangelist, feasts, fasts, week, noFast, periods };
}

// "ኅዳር ፲፭ – ታኅሣሥ ፳፰", "ነሐሴ ፩ – ፲፭", "ጥር ፲"
export function rangeLabel(from, to) {
  const a = monthDay(from);
  const b = monthDay(to);
  const start = `${ETH_MONTHS[a.month - 1]} ${toGeez(a.day)}`;
  if (from === to) return start;
  return a.month === b.month ? `${start} – ${toGeez(b.day)}` : `${start} – ${ETH_MONTHS[b.month - 1]} ${toGeez(b.day)}`;
}
