import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { churchYear, dayOfYear } from "../src/lib/churchYear.js";
import { REGULAR_IDS, specialLabel, specialReadings, specialYear } from "../src/lib/gitsaweSpecial.js";

// The ግጻዌ's movable days and its Sundays (public/zikir-days/special.json) and the rules that give
// each of them its days (src/lib/gitsaweSpecial.js).
const special = JSON.parse(readFileSync(new URL("../public/zikir-days/special.json", import.meta.url), "utf8"));
const YEARS = Array.from({ length: 60 }, (_, i) => 1990 + i); // Ethiopian years, ዓ.ም.
const ids = (year, month, day) => specialReadings({ year, month, day }).map((e) => e.id);
const monthDay = (n) => [Math.floor((n - 1) / 30) + 1, ((n - 1) % 30) + 1];
const SUNDAY_PART = new Set(Object.entries(special).filter(([, e]) => e.part === "sundays").map(([id]) => id));
// Saturday entries of the Sunday part: the eve of ሆሳዕና and ቀዳም ሥዑር
const NOT_SUNDAY = new Set(["hosanna-eve", "qedamSiur"]);

test("the rules and the book's entries name the same ids", () => {
  const used = new Set();
  for (const year of YEARS) for (const list of specialYear(year).days.values()) for (const e of list) used.add(e.id);
  assert.deepEqual([...used].filter((id) => !special[id]), [], "a rule names an entry the book does not have");
  // ዕለተ ምህላ: its day is not worked out yet
  assert.deepEqual(Object.keys(special).filter((id) => !used.has(id)), ["mihla"]);
});

test("the entries that say to read the day's own readings are the ones the rules let through", () => {
  const regular = Object.entries(special).filter(([, e]) => e.regular).map(([id]) => id).sort();
  assert.deepEqual(regular, [...REGULAR_IDS].sort());
  for (const id of regular) assert.equal(special[id].services.length, 0, `${id} should have no readings of its own`);
});

test("every entry with readings has one epistle (ጳውሎስ) in its ቅዳሴ", () => {
  for (const [id, e] of Object.entries(special)) {
    if (e.regular || e.sameAs || id === "hosanna-night") continue;
    const liturgy = e.services.find((s) => s.id === "liturgy");
    assert.ok(liturgy, `${id}: no ቅዳሴ`);
    assert.equal(liturgy.rows.filter((r) => r.kind === "ጳውሎስ").length, 1, `${id}: ${liturgy.rows.map((r) => r.kind).join(" ")}`);
  }
  assert.equal(special.peraklitos.sameAs, "tinsae");
});

test("each service's readings come in the book's order", () => {
  // ጳውሎስ ሐዋርያ ግብረ ሐዋርያት ምስባክ ወንጌል (and the anaphora) at the ቅዳሴ, ምስባክ ወንጌል at ነግህ and ሠርክ.
  // As printed otherwise: ዕለተ ምህላ reads two catholic epistles ("ዓዲ"), ዳግም ትንሣኤ adds a ምስባክ and
  // ወንጌል after communion (እምድኅረ ቍርባን), ትንሣኤ's ነግህ has three Gospels, ሆሳዕና's is the procession.
  const AS_PRINTED = { "mihla:liturgy": "PAAGmW", "dagmTinsae:liturgy": "PAGmWQmW", "tinsae:morning": "mWWW" };
  const short = { "ጳውሎስ": "P", "ሐዋርያ": "A", "ግብረ ሐዋርያት": "G", "ምስባክ": "m", "ወንጌል": "W", "ቅዳሴ (አኰቴት)": "Q" };
  for (const [id, e] of Object.entries(special)) {
    for (const s of e.services) {
      const seq = s.rows.map((r) => short[r.kind] || "?").join("");
      if (id === "hosanna" && s.id === "morning") assert.match(seq, /^(mW)+$/);
      else if (AS_PRINTED[`${id}:${s.id}`]) assert.equal(seq, AS_PRINTED[`${id}:${s.id}`], id);
      else assert.match(seq, s.id === "liturgy" ? /^PAGmWQ?$/ : /^mW$/, `${id} ${s.id}`);
    }
  }
});

test("ትንሣኤ ፳፻፲፰ (12 April 2026) and the days that hang on it", () => {
  assert.ok(ids(2018, 8, 4).includes("tinsae"));
  assert.ok(ids(2018, 8, 3).includes("qedamSiur"));
  assert.deepEqual(ids(2018, 7, 27).slice(0, 2), ["hosanna", "hosanna-night"]); // ሆሳዕና, 5 April
  assert.deepEqual(ids(2018, 7, 26), ["qedamit", "hosanna-eve"]);
  assert.deepEqual(ids(2018, 7, 25), ["teini"]);
  assert.ok(ids(2018, 8, 11).includes("dagmTinsae"));
  // ዕርገት on the 40th day, ጰራቅሊጦስ on the 50th
  assert.ok(ids(2018, 9, 13).includes("erget"));
  assert.ok(ids(2018, 9, 23).includes("peraklitos"));
  assert.ok(ids(2018, 9, 24).includes("tsomeHawaryat"));
});

test("each weekday of ዐቢይ ጾም has its own readings, Monday to Saturday", () => {
  for (const year of YEARS) {
    const { at, bahire } = churchYear(year);
    assert.deepEqual(ids(year, ...monthDay(bahire.nenewe)), ["nenewe-mon"]);
    assert.ok(ids(year, ...monthDay(at.abiyTsom - 1)).includes("zewerede"));
    assert.deepEqual(ids(year, ...monthDay(at.abiyTsom)), ["hirqal-mon"]);
    assert.deepEqual(ids(year, ...monthDay(at.abiyTsom + 12)), ["qidist-sat"]);
    assert.deepEqual(ids(year, ...monthDay(at.abiyTsom + 45)), ["nikodimos-thu"]);
    for (let n = at.abiyTsom; n < at.hosanna - 2; n++) {
      const list = ids(year, ...monthDay(n));
      assert.equal(list.length, 1, `${year} day ${n}: ${list}`);
    }
  }
});

test("every Sunday of the year gets the Sunday readings, the book's choice first", () => {
  for (const year of YEARS) {
    const { days, lastDay, sunday } = specialYear(year);
    const { lidet, at } = churchYear(year);
    for (let n = 1; n <= lastDay; n++) {
      const list = days.get(n) || [];
      const sundayPart = list.filter((e) => SUNDAY_PART.has(e.id) && !NOT_SUNDAY.has(e.id));
      if (!sunday(n)) {
        assert.deepEqual(sundayPart.map((e) => e.id), [], `${year} day ${n} is not a Sunday`);
        continue;
      }
      if (!sundayPart.length) {
        // only the sixth Sunday after ልደት, when it is not ልደተ ስምዖን, has no readings of its own
        let k = 0;
        for (let m = lidet + 1; m <= n; m++) if (sunday(m)) k++;
        assert.ok(k === 6 && n < at.abiyTsom - 1 && n !== dayOfYear(6, 8), `${year} day ${n}: no Sunday readings`);
      }
      const order = list.map((e) => ({ movable: 0, date: 1, season: 2 })[e.type]);
      assert.deepEqual(order, [...order].sort(), `${year} day ${n}: ${list.map((e) => e.id)}`);
    }
  }
});

test("the seasons' Sundays are counted from the season's first day", () => {
  // ፳፻፲፱ begins on a Friday (11 September 2026): its Sundays are መስከረም ፫, ፲, ፲፯, ፳፬, ጥቅምት ፩ …
  assert.deepEqual(ids(2019, 1, 3), ["yohannes"]);
  assert.deepEqual(ids(2019, 1, 10), ["fire"]);
  assert.deepEqual(ids(2019, 1, 17), ["meskel-1"]);
  assert.deepEqual(ids(2019, 1, 24), ["meskel-2"]); // መስከረም ፳፬ on a Sunday
  assert.deepEqual(ids(2019, 2, 1), ["tsige-1"]); // ጽጌ from መስከረም ፳፮: five Sundays this year
  assert.deepEqual(ids(2019, 2, 8), ["tsige-2"]);
  assert.deepEqual(ids(2019, 2, 29), ["egziewemariam", "tsige-5"]);
  assert.deepEqual(ids(2019, 3, 6), ["astemhro-1"]); // አስተምህሮ from ኅዳር ፮
  assert.deepEqual(ids(2019, 4, 4), ["astemhro-5"]);
  assert.deepEqual(ids(2019, 4, 11), ["sibket"]); // the first Sunday from ታኅሣሥ ፯
  assert.deepEqual(ids(2019, 4, 18), ["birhan"]);
  assert.deepEqual(ids(2019, 4, 25), ["nolawi"]);
});

test("a feast on a Sunday comes before the season's Sunday it falls on", () => {
  // ፳፻፲፯ (from 11 September 2024): ጽጌ's first Sunday is መስከረም ፳፮, so ጥቅምት ፲፯ is its fourth
  assert.deepEqual(ids(2017, 2, 17), ["estifanos", "tsige-4"]);
  assert.deepEqual(ids(2017, 2, 3), ["enbaqom", "tsige-2"]);
  // ጥምቀት on a Sunday (ጥር ፲፩ ፳፻፲፯, 19 January 2025): read the day's own, no Sunday of the season
  assert.deepEqual(ids(2017, 5, 11), ["timqet"]);
});

test("a feast on a Sunday after ጰራቅሊጦስ comes before the counted Sunday", () => {
  let seen = 0;
  for (const year of YEARS) {
    const list = ids(year, 10, 12);
    if (!list.some((id) => id.startsWith("peraklitos-"))) continue;
    seen++;
    assert.equal(list[0], "sene12", `${year}: ${list}`);
  }
  assert.ok(seen, "no year had ሰኔ ፲፪ on a Sunday after ጰራቅሊጦስ");
});

test("every entry has a short name for its tab", () => {
  for (const id of Object.keys(special)) {
    const label = specialLabel(id);
    assert.ok(label && label !== id && !label.includes("undefined"), `${id}: ${label}`);
  }
  assert.equal(specialLabel("mkurab-wed"), "ምኵራብ · ረቡዕ");
  assert.equal(specialLabel("tsige-2"), "ጽጌ ፪");
  assert.equal(specialLabel("kiremt-14"), "ክረምት ፲፬");
  assert.equal(specialLabel("hosanna-eve"), "ዋዜማ ሆሳዕና");
});
