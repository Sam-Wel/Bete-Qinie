import { toGeez } from "./geezNumerals.js";

// The Ethiopian calendar: 12 months of 30 days and ጳጉሜን of 5 (6 in the year before a
// Gregorian leap year), counted by day number (Julian Day Number) from its epoch.
export const ETH_MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"];
// Date.getDay() order: 0 = Sunday
export const ETH_WEEKDAYS = ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"];

const ETH_EPOCH = 1723856; // day number of መስከረም 1 of year 1, less one

function dayNumber(date) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

// A local date → { year, month (1–13), day, weekday (0 = Sunday) }
export function toEthiopian(date = new Date()) {
  const jdn = dayNumber(date);
  const r = (jdn - ETH_EPOCH) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  return {
    year: 4 * Math.floor((jdn - ETH_EPOCH) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460),
    month: Math.floor(n / 30) + 1,
    day: (n % 30) + 1,
    weekday: date.getDay(),
  };
}

// The other way: an Ethiopian date → its day number, and the weekday it falls on (0 = Sunday)
export const ethDayNumber = (year, month, day) =>
  ETH_EPOCH + 1461 * Math.floor(year / 4) + 365 * (year % 4) + 30 * (month - 1) + day - 1;
export const ethWeekday = (year, month, day) => (ethDayNumber(year, month, day) + 1) % 7;

export const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);

// "ኅዳር ፳፬" and "፳፻፲፱ ዓ.ም."
export const ethDayLabel = (e) => `${ETH_MONTHS[e.month - 1]} ${toGeez(e.day)}`;
export const ethYearLabel = (e) => `${toGeez(e.year)} ዓ.ም.`;
