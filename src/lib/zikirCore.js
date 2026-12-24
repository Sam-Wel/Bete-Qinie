import { churchDay } from "./churchYear.js";
import { toEthiopian } from "./ethiopianDate.js";

// zikirToday without the data file: the calendar is passed in, so a server (api/day-note.mjs,
// which reads src/data/calendar.json itself) can use the very same selection as the app.
// Imports here carry their .js extension so plain Node can load this file too.

const yearlyOf = (CALENDAR) => {
  const YEARLY = {};
  for (const { wer } of Object.values(CALENDAR.monthDays)) {
    for (const entry of wer) for (const a of entry.annual || []) (YEARLY[`${a.m}-${a.d}`] ||= []).push({ entry, ...a });
  }
  return YEARLY;
};

const cache = new WeakMap();

export function zikirFor(CALENDAR, date = new Date(), limit = 2) {
  if (!cache.has(CALENDAR)) cache.set(CALENDAR, yearlyOf(CALENDAR));
  const YEARLY = cache.get(CALENDAR);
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
