import CALENDAR from "../data/calendar.json";
import { churchDay } from "./churchYear";
import { toEthiopian } from "./ethiopianDate";

// What today's ዝክረ ዕለት offers a ቅኔ student, the same data and order as the "For ቅኔ" view
// of src/app/(app)/zikir.jsx: the names commemorated (yearly feasts first, then the month's,
// then the year's) and what each is told for in ቅኔ (ለቅኔ የሚያስነግረው), plus the feast of the day.
// zikir.jsx keeps its own copy of this selection; it is not changed.

// the yearly feasts the የወር ታሪክ entries name, by "month-day"
const YEARLY = {};
for (const { wer } of Object.values(CALENDAR.monthDays)) {
  for (const entry of wer) for (const a of entry.annual || []) (YEARLY[`${a.m}-${a.d}`] ||= []).push({ entry, ...a });
}

export function zikirToday(date = new Date(), limit = 2) {
  const eth = toEthiopian(date);
  const church = churchDay(eth);
  const month = CALENDAR.monthDays[eth.day] || { wer: [], sem: [] };
  const year = CALENDAR.yearDays[`${eth.month}-${eth.day}`];
  const yearly = YEARLY[`${eth.month}-${eth.day}`] || [];
  const yearlyIds = new Set(yearly.map((y) => y.entry.id));
  const others = month.wer.filter((e) => !yearlyIds.has(e.id));
  const yearlyNames = [...new Set(yearly.map((y) => y.entry.title))];
  const names = [...new Set([...others.map((e) => e.title), ...(year?.wer || []).map((e) => e.title)])].filter((n) => !yearlyNames.includes(n));
  // the saints in the order zikir.jsx lists their cards
  const entries = [...(year?.wer || []), ...yearly.map((y) => y.entry), ...others];
  const ideas = [];
  for (const e of entries) {
    if (ideas.length >= limit) break;
    const text = (e.forQine || [])[0];
    if (text && !ideas.some((i) => i.who === e.title)) ideas.push({ who: e.title, text });
  }
  return {
    eth,
    commemorated: [...yearlyNames, ...names],
    ideas,
    feasts: church.feasts.map((f) => f.name),
    fasts: church.fasts.map((f) => f.name),
  };
}
