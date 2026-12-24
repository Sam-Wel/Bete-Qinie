import CALENDAR from "../data/calendar.json";
import { zikirFor } from "./zikirCore.js";

// What today's ዝክረ ዕለት offers a ቅኔ student, the same data and order as the "For ቅኔ" view
// of src/app/(app)/zikir.jsx: the names commemorated (yearly feasts first, then the month's,
// then the year's) and what each is told for in ቅኔ (ለቅኔ የሚያስነግረው), plus the feast of the day.
// zikir.jsx keeps its own copy of this selection; it is not changed. The logic is in zikirCore.js.
export const zikirToday = (date = new Date(), limit = 2) => zikirFor(CALENDAR, date, limit);
