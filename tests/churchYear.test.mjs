import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { bahireHasab, churchDay, churchYear, dayOfYear, rangeLabel } from "../src/lib/churchYear.js";
import { ethDayNumber, ethWeekday, toEthiopian } from "../src/lib/ethiopianDate.js";

// Easter by the Julian computus (Meeus), the reckoning every Orthodox church shares, as a local date
function orthodoxEaster(Y) {
  const a = Y % 4, b = Y % 7, c = Y % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  const aa = Math.floor((14 - month) / 12), yy = Y + 4800 - aa, mm = month + 12 * aa - 3;
  const jdn = day + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083; // Julian calendar
  return fromDayNumber(jdn);
}

// a day number → that day as a local date (toEthiopian reads local dates)
function fromDayNumber(jdn) {
  const utc = new Date((jdn - 2440588) * 86400000);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

const at = (year, n) => ({ year, month: Math.floor((n - 1) / 30) + 1, day: ((n - 1) % 30) + 1 });

test("ethDayNumber undoes toEthiopian", () => {
  for (let i = 0; i < 3000; i += 7) {
    const e = toEthiopian(new Date(2020, 0, 1 + i));
    const back = toEthiopian(fromDayNumber(ethDayNumber(e.year, e.month, e.day)));
    assert.deepEqual([back.year, back.month, back.day], [e.year, e.month, e.day]);
  }
  assert.equal(ethWeekday(2019, 3, 24), 4); // ኅዳር 24, 2019 is Thursday, 3 December 2026
});

test("the ባሕረ ሐሳብ numbers of 2019 ዓ.ም.", () => {
  const b = bahireHasab(2019);
  assert.equal(b.ameteAlem, 7519);
  assert.equal(b.evangelist, "ሉቃስ");
  assert.deepEqual([b.wenber, b.abeqte, b.metqi], [13, 23, 7]);
  assert.equal(b.bealeMetqi, dayOfYear(2, 7)); // ጥቅምት 7
  assert.equal(b.nenewe, dayOfYear(6, 15)); // ነነዌ የካቲት 15
});

test("ትንሣኤ for recent years", () => {
  const tinsae = (y) => at(y, churchYear(y).at.tinsae);
  assert.deepEqual(tinsae(2016), { year: 2016, month: 8, day: 27 }); // 5 May 2024
  assert.deepEqual(tinsae(2017), { year: 2017, month: 8, day: 12 }); // 20 April 2025
  assert.deepEqual(tinsae(2018), { year: 2018, month: 8, day: 4 }); // 12 April 2026
  assert.deepEqual(tinsae(2019), { year: 2019, month: 8, day: 24 }); // 2 May 2027
});

test("ባሕረ ሐሳብ gives the Orthodox Easter in every year from 1000 to 3000 ዓ.ም.", () => {
  for (let year = 1000; year <= 3000; year++) {
    const y = churchYear(year);
    const e = toEthiopian(orthodoxEaster(year + 8));
    assert.equal(e.year, year);
    assert.equal(dayOfYear(e.month, e.day), y.at.tinsae, `ትንሣኤ ${year}`);
    const nenewe = at(year, y.bahire.nenewe);
    assert.equal(ethWeekday(year, nenewe.month, nenewe.day), 1, `ነነዌ ${year} is a Monday`);
    assert.ok(y.at.abiyTsom >= dayOfYear(6, 1) && y.at.abiyTsom <= dayOfYear(7, 5), `ዐቢይ ጾም ${year}`);
    assert.ok(y.at.peraklitos >= dayOfYear(9, 15) && y.at.peraklitos <= dayOfYear(10, 19), `ጰራቅሊጦስ ${year}`);
  }
});

test("ልደት is always 7 January: ታኅሣሥ 29, or 28 in ዘመነ ዮሐንስ", () => {
  for (let year = 1893; year <= 2091; year++) {
    const e = toEthiopian(new Date(year + 8, 0, 7));
    assert.equal(dayOfYear(e.month, e.day), churchYear(year).lidet, `ልደት ${year}`);
  }
  assert.equal(churchYear(2020).lidet, dayOfYear(4, 28));
  assert.equal(churchYear(2019).lidet, dayOfYear(4, 29));
});

test("today, ኅዳር 24 2019, is in ጾመ ነቢያት", () => {
  const day = churchDay({ year: 2019, month: 3, day: 24, weekday: 4 });
  assert.deepEqual(day.fasts.map((f) => f.name), ["ጾመ ነቢያት"]);
  assert.equal(rangeLabel(day.fasts[0].from, day.fasts[0].to), "ኅዳር ፲፭ – ታኅሣሥ ፳፰");
  assert.equal(day.evangelist, "ሉቃስ");
  assert.ok(day.periods.has("fast:nebiyat"));
});

test("feasts of the Lord fall where they should", () => {
  const names = (y, m, d) => churchDay({ year: y, month: m, day: d, weekday: ethWeekday(y, m, d) }).feasts.map((f) => f.name);
  assert.ok(names(2019, 5, 11).includes("ጥምቀት"));
  assert.ok(names(2019, 8, 24).includes("ትንሣኤ (ፋሲካ)"));
  assert.ok(names(2019, 8, 22).includes("ስቅለት"));
  assert.ok(names(2019, 1, 17).includes("በዓለ መስቀል"));
  assert.ok(names(2020, 4, 28).includes("ልደት (ገና)"));
  // ስብከት, ብርሃን, ኖላዊ are the Sundays from ታኅሣሥ 7; in 2018 the first was ታኅሣሥ 12
  assert.ok(names(2018, 4, 12).includes("ስብከት"));
  assert.ok(names(2018, 4, 19).includes("ብርሃን"));
  assert.ok(names(2018, 4, 26).includes("ኖላዊ"));
});

test("ጾመ ገሀድ on a Saturday or Sunday is kept by not eating ጥሉላት only", () => {
  assert.equal(ethWeekday(2017, 5, 10), 6); // ጥር 10, 2017 was a Saturday (18 January 2025)
  const sat = churchDay({ year: 2017, month: 5, day: 10, weekday: 6 });
  assert.equal(sat.fasts.find((f) => f.id === "gehad").onlyTilulat, true);
  assert.equal(ethWeekday(2019, 5, 10), 1); // ጥር 10, 2019 is a Monday
  const mon = churchDay({ year: 2019, month: 5, day: 10, weekday: 1 });
  assert.equal(mon.fasts.find((f) => f.id === "gehad").onlyTilulat, undefined);
  assert.equal(churchYear(2017).fasts.find((f) => f.id === "gehad").onlyTilulat, undefined); // the year's own list is untouched
});

test("ያዕቆብ ወልደ ዘብዴዎስ keeps his yearly feast on the ስንክሳር's day, ሚያዝያ 17", () => {
  const cal = JSON.parse(readFileSync(new URL("../src/data/calendar.json", import.meta.url), "utf8"));
  const yaqob = cal.monthDays[17].wer.find((e) => e.id === "day-17-02");
  assert.deepEqual(yaqob.annual.map((a) => [a.m, a.d, a.synaxarium, a.printed]), [[8, 17, true, "የአመቱ ሚያዝያ አስራ ስምንት ነው"]]);
});

test("the great yearly feasts have their histories, each with sources", () => {
  const cal = JSON.parse(readFileSync(new URL("../src/data/calendar.json", import.meta.url), "utf8"));
  for (const key of ["3-12", "3-21", "13-3", "10-12", "4-19", "11-19", "11-7", "5-21", "12-16", "5-3", "9-19"]) {
    const [story] = cal.feastStories[key] || [];
    assert.ok(story, `story for ${key}`);
    assert.ok(story.paragraphs.join("").length > 200, `${key} has a story`);
    assert.ok(story.sources.some((s) => s.url), `${key} has a web source`);
    assert.ok(story.sources.every((s) => !s.url || /^https:\/\//.test(s.url)), `${key}: web sources are https`);
  }
  // where ሰምና ወርቅ's year ወርቅ has the day, the story names that page among its sources; but the
  // book's ፲፱ቀን ታህሣሥ is ሳሙኤል's, not ገብርኤል's
  for (const key of Object.keys(cal.feastStories)) {
    if (!cal.yearDays[key]?.sem.length || key === "4-19") continue;
    assert.ok(cal.feastStories[key][0].sources.some((s) => !s.url && s.label.startsWith("ሰምና ወርቅ ገጽ")), `${key} cites ሰምና ወርቅ`);
  }
  assert.equal(cal.feastStories["3-21"][0].title, "ጽዮን ማርያም");
});

test("every feast story tells what to say in ቅኔ and what it is compared with, as the የወር ታሪክ does", () => {
  const cal = JSON.parse(readFileSync(new URL("../src/data/calendar.json", import.meta.url), "utf8"));
  for (const [key, stories] of Object.entries(cal.feastStories)) {
    for (const s of stories) {
      assert.ok(s.forQine.length && s.forQine.every((x) => x.endsWith("ነው።")), `${key}: ለቅኔ የሚያስነግረው`);
      assert.ok(s.compare.length >= 3 && s.compare.every((x) => x.endsWith("።")), `${key}: የሚነጻጸሩት`);
    }
  }
  // the feasts of the Lord, the named Sundays and the great yearly feasts the books leave untold
  for (const key of ["5-6", "5-11", "5-12", "6-8", "7-29", "12-13", "3-8", "4-22", "9-11", "10-30"]) assert.ok(cal.feastStories[key], `story for ${key}`);
  for (const key of ["feast:sibket", "feast:birhan", "feast:nolawi", "fast:nenewe", "week:zewerede", "week:qidist", "week:mkurab", "week:metsagu",
    "week:debreZeit", "week:gebrHer", "week:nikodimos", "feast:hosanna", "feast:tselotHamus", "feast:siqlet", "feast:qedamSiur",
    "feast:tinsae", "feast:dagmTinsae", "feast:erget", "feast:peraklitos"]) assert.ok(cal.feastStories[key], `story for ${key}`);
});

test("a movable feast's story is keyed by a period the church year really has", () => {
  const cal = JSON.parse(readFileSync(new URL("../src/data/calendar.json", import.meta.url), "utf8"));
  const periods = new Set();
  for (const year of [2018, 2019]) {
    for (let n = 1; n <= 365; n++) {
      const month = Math.floor((n - 1) / 30) + 1, day = ((n - 1) % 30) + 1;
      for (const p of churchDay({ year, month, day, weekday: ethWeekday(year, month, day) }).periods) periods.add(p);
    }
  }
  for (const key of Object.keys(cal.feastStories)) {
    if (/^\d{1,2}-\d{1,2}$/.test(key)) continue;
    assert.ok(periods.has(key), `${key} is a church-year period`);
  }
});

test("ዳግም ትንሣኤ is the Sunday after ትንሣኤ", () => {
  for (const year of [2017, 2018, 2019, 2020]) {
    const y = churchYear(year);
    const f = y.feasts.find((x) => x.id === "dagmTinsae");
    assert.equal(f.n, y.at.tinsae + 7);
    const month = Math.floor((f.n - 1) / 30) + 1, day = ((f.n - 1) % 30) + 1;
    assert.equal(ethWeekday(year, month, day), 0, `ዳግም ትንሣኤ ${year} is a Sunday`);
  }
});

test("ሰምና ወርቅ's year ወርቅ: sections inside sections, and the notes at a section's foot", () => {
  const cal = JSON.parse(readFileSync(new URL("../src/data/calendar.json", import.meta.url), "utf8"));
  const [meskerem10] = cal.yearDays["1-10"].sem;
  assert.equal(meskerem10.words.at(-1), "ማርታ");
  const [meskerem21] = cal.yearDays["1-21"].sem;
  assert.equal(meskerem21.heading, "፳፩ መስከረም");
  assert.deepEqual([meskerem21.words[0], meskerem21.words.at(-1)], ["ማርያም", "ውግዘት"]);
  assert.ok(meskerem21.words.includes("ኒቅያ"));
  assert.deepEqual(meskerem21.notes, ["የዘመኑ ፅጌ እንደ ወሩ ነው"]);
  assert.deepEqual(cal.yearDays["5-21"].sem[0].notes, ["የኪዳነ ምሕረት እንደ ወሩ"]);
  assert.deepEqual(cal.yearDays["10-12"].sem[0].notes, ["አመ ፳ሁ ለሰኔ ህንፀተ ቤታ"]);
  assert.equal(cal.yearDays["10-12"].sem[0].words.at(-1), "መንክር");
  assert.equal(cal.yearDays["11-19"].sem[0].words.at(-1), "ማይ");
  assert.deepEqual(cal.yearDays["12-1"].sem[0].notes, ["ዘፆም ፍልሰታ"]);
  // ዘሕማማት starts the ወርቅ of ሰሙነ ሕማማት; it is not a name compared under ሆሳዕና's በአርምሞ
  const hosanna = cal.seasonal.find((s) => s.heading === "ዘሆሣዕና");
  assert.deepEqual(hosanna.compare.map((c) => [c.label, c.names]), [["በአርምሞ", ["አጋቶን", "ሙሴ", "ዘካርያስ", "ኢሳይያስ"]]]);
  const himamat = cal.seasonal.find((s) => s.heading === "ዘሕማማት");
  assert.deepEqual(himamat.when, { period: "week:himamat" });
  assert.deepEqual([himamat.words[0], himamat.words.at(-1)], ["አይሁድ", "ስምዖን"]);
});

test("ሥላሴ keeps both yearly feasts: ጥር 7 (ሰናዖር, the book's story) and ሐምሌ 7 (ቤተ አብርሃም)", () => {
  const cal = JSON.parse(readFileSync(new URL("../src/data/calendar.json", import.meta.url), "utf8"));
  const selassie = cal.monthDays[7].wer.find((e) => e.id === "day-07-01");
  assert.deepEqual(selassie.annual.map((a) => [a.m, a.d]), [[5, 7], [11, 7]]);
});

test("Wednesdays and Fridays: fasted, except in the fifty days and on ልደት and ጥምቀት", () => {
  const day = (y, m, d) => churchDay({ year: y, month: m, day: d, weekday: ethWeekday(y, m, d) });
  assert.equal(ethWeekday(2019, 2, 4), 3);
  assert.deepEqual(day(2019, 2, 4).fasts.map((f) => f.id), ["dihnet"]);
  assert.equal(day(2019, 8, 27).noFast.reason, "fifty"); // the Wednesday after ትንሣኤ
  assert.deepEqual(day(2019, 8, 27).fasts, []);
  const wedTimqet = [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021].find((y) => [3, 5].includes(ethWeekday(y, 5, 11)));
  assert.equal(day(wedTimqet, 5, 11).noFast.reason, "feast");
  // a Wednesday inside ዐቢይ ጾም shows the season's fast, with its week
  const lent = churchDay({ year: 2019, month: 7, day: 1, weekday: ethWeekday(2019, 7, 1) });
  assert.deepEqual(lent.fasts.map((f) => f.id), ["abiy"]);
  assert.ok(lent.week);
});
