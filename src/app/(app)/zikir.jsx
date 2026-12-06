import { useEffect, useMemo, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Icon, ScreenContainer, Tabs } from "../../components/ui";
import { Sheet } from "../../components/ui/Sheet";
import { BoneCard } from "../../components/ui/Skeleton";
import CALENDAR from "../../data/calendar.json";
import { churchDay, dayOfYear, rangeLabel } from "../../lib/churchYear";
import { addDays, ethDayLabel, ethYearLabel, ETH_WEEKDAYS, toEthiopian } from "../../lib/ethiopianDate";
import { specialLabel, specialReadings } from "../../lib/gitsaweSpecial";
import { toGeez } from "../../lib/geezNumerals";
import { readingParagraphs, splitVerses, tidy } from "../../lib/zikirText";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { useLab } from "../../hooks/useLab";
import { useReadingSize } from "../../hooks/useReadingSize";
import { useWindowDimensions } from "../../hooks/useWindowDimensions";
import { dateLocale } from "../../i18n";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";

// ዝክረ ዕለት: who is commemorated on a day, what to tell for ቅኔ and what they are compared
// with (የወር ታሪክ), and the day's ወርቅ words (ሰምና ወርቅ). Above them, the day as the church
// keeps it: the feast of the Lord, the fast, whose yearly feast it is (src/lib/churchYear.js,
// by ባሕረ ሐሳብ). Opens on today; ‹ › move a day.

// the yearly feasts the የወር ታሪክ entries name ("የዓመቱ … ነው"), by "month-day"
const YEARLY = {};
for (const { wer } of Object.values(CALENDAR.monthDays)) {
  for (const entry of wer) for (const a of entry.annual || []) (YEARLY[`${a.m}-${a.d}`] ||= []).push({ entry, ...a });
}
// ?date=2027-01-19 opens on that day; ‹ › and "Today" still count from today
function daysFromToday(param) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof param === "string" ? param : "");
  if (!m) return 0;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(+m[1], +m[2] - 1, +m[3]) - today) / 86400000);
}
const inSpan = (n, when) => dayOfYear(...when.from) <= n && n <= dayOfYear(...when.to);

// the books run the comparisons together ("… ናቸው። … ናቸው።"); one per line reads better
const sentences = (text) => text.split(/\s*(?:።|::|፡፡)\s*/).map((s) => s.trim()).filter(Boolean).map((s) => `${s}።`);
const pagesLabel = (pages) => (pages.length > 1 && pages[0] !== pages[pages.length - 1] ? `${pages[0]}–${pages[pages.length - 1]}` : `${pages[0]}`);

function Chip({ children, tone }) {
  return (
    <View style={[styles.chip, tone === "rubric" && styles.chipRubric, tone === "gold" && styles.chipGold]}>
      <Text style={[styles.chipText, tone === "rubric" && styles.chipTextRubric, tone === "gold" && styles.chipTextGold]}>{children}</Text>
    </View>
  );
}

// a heading as the book prints it, with the page's own gloss beside it
function BookLabel({ label, gloss }) {
  return (
    <View style={styles.bookLabel}>
      <Text style={styles.bookLabelText}>{label}</Text>
      {gloss ? <Text style={styles.gloss}>{gloss}</Text> : null}
    </View>
  );
}

// The reader's text at the size chosen with its A / A buttons (src/hooks/useReadingSize.js)
function useReaderType() {
  const { size } = useReadingSize();
  const line = Math.round(size * 1.83);
  return {
    title: { fontSize: Math.round(size * 1.17), lineHeight: Math.round(size * 1.78) },
    text: { fontSize: size, lineHeight: line },
    verseNo: { fontSize: Math.round(size * 0.78), lineHeight: line, width: Math.round(size * 1.45) },
    salam: { fontSize: Math.round(size * 0.94), lineHeight: Math.round(size * 1.7) },
  };
}

// a smaller A and a larger A, side by side
function TextSizeButtons() {
  const t = useT();
  const { smaller, larger } = useReadingSize();
  const button = (onPress, label, glyph) => (
    <Pressable onPress={onPress || undefined} disabled={!onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !onPress }}
      style={({ hovered, pressed }) => [styles.sizeButton, onPress && (hovered || pressed) && styles.storyToggleHover, !onPress && styles.sizeButtonOff]}>
      {glyph}
    </Pressable>
  );
  return (
    <View style={styles.sizeButtons}>
      {button(smaller, t("zikir.smallerText"), <Text style={[styles.sizeA, styles.sizeASmall]}>A</Text>)}
      <View style={styles.sizeDivider} />
      {button(larger, t("zikir.largerText"), <Text style={[styles.sizeA, styles.sizeALarge]}>A</Text>)}
    </View>
  );
}

// A long text opens over the page to be read, so the page itself stays short: a sheet from the
// bottom on a phone, a dialog on a wide screen, set for reading (one column, wide line spacing),
// its text as large as the reader likes
function Reader({ open, onClose, kicker, title, note, children }) {
  const t = useT();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const type = useReaderType();
  const phone = width < 600;
  return (
    <Sheet visible={open} onClose={onClose} label={title} maxWidth={680}>
      <View style={styles.readerHead}>
        <Text style={[styles.kicker, styles.readerKicker]} numberOfLines={1}>{kicker}</Text>
        <TextSizeButtons />
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t("common.close")}
          style={({ hovered }) => [styles.readerClose, hovered && styles.storyToggleHover]}>
          <Icon name="close" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>
      <ScrollView style={{ maxHeight: phone ? height * 0.92 - 96 - insets.bottom : height * 0.8 }} contentContainerStyle={styles.readerBody}>
        <Text style={[styles.readerTitle, type.title]}>{title}</Text>
        {children}
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </ScrollView>
    </Sheet>
  );
}

function Paragraphs({ items }) {
  const type = useReaderType();
  return items.map((p, i) => <Text key={i} style={[styles.readerText, type.text]}>{p}</Text>);
}

// the ስንክሳር verse by verse, each number in a margin of its own
function Verses({ verses }) {
  const type = useReaderType();
  return verses.map(([n, text], i) => (
    <View key={i} style={styles.verse}>
      <Text style={[styles.verseNo, type.verseNo]}>{n ? toGeez(n) : ""}</Text>
      <Text style={[styles.readerText, type.text, styles.verseText]}>{text}</Text>
    </View>
  ));
}

function Salam({ salam }) {
  const t = useT();
  const type = useReaderType();
  return (
    <View style={styles.salam}>
      <BookLabel label="ሰላም" gloss={t("zikir.salam")} />
      {salam.flat().map((stanza, i) => (
        <View key={i} style={styles.stanza}>
          {stanza.map((line, j) => <Text key={j} style={[styles.salamLine, type.salam]}>{tidy(line)}</Text>)}
        </View>
      ))}
    </View>
  );
}

function ReadButton({ onPress }) {
  const t = useT();
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ hovered, pressed }) => [styles.storyToggle, (hovered || pressed) && styles.storyToggleHover]}>
      <Icon name="book-outline" size={16} color={colors.primaryDark} />
      <Text style={styles.storyToggleText}>{t("zikir.readStory")}</Text>
    </Pressable>
  );
}

function SaintCard({ entry, kicker, note }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const pages = `የወር ታሪክ · ${t("zikir.pages", { pages: pagesLabel(entry.pages) })}`;
  return (
    <Card style={styles.card}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.saintTitle}>{entry.title}</Text>
      {note ? <Text style={styles.yearlyNote}>{note}</Text> : null}
      <View style={styles.chips}>
        {entry.era ? <Chip>{`የ${entry.era}`}</Chip> : null}
        {entry.homeland.map((h) => <Chip key={h}>{`አገሩ ${h}`}</Chip>)}
        <Chip>{pages}</Chip>
      </View>

      {entry.forQine.length ? (
        <View style={styles.block}>
          <BookLabel label="ለቅኔ የሚያስነግረው" gloss={t("zikir.forQine")} />
          {entry.forQine.map((x, i) => <Text key={i} style={styles.text}>{x}</Text>)}
        </View>
      ) : null}
      {entry.compare.length ? (
        <View style={styles.block}>
          <BookLabel label="የሚነጻጸሩት" gloss={t("zikir.compare")} />
          {entry.compare.flatMap(sentences).map((x, i) => (
            <View key={i} style={styles.compareLine}>
              <Text style={styles.bullet}>·</Text>
              <Text style={[styles.text, styles.compareText]}>{x}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {entry.seeMonthDay ? <Text style={styles.note}>{t("zikir.seeMonthDay", { n: toGeez(entry.seeMonthDay) })}</Text> : null}

      {entry.story ? (
        <>
          <ReadButton onPress={() => setOpen(true)} />
          <Reader open={open} onClose={() => setOpen(false)} kicker={pages} title={entry.title}>
            <Paragraphs items={readingParagraphs(entry.story)} />
          </Reader>
        </>
      ) : null}
    </Card>
  );
}

function WerqCard({ section, kicker }) {
  const t = useT();
  return (
    <Card style={styles.card}>
      <Text style={styles.kicker}>{kicker || t("zikir.werqTitle")}</Text>
      <Text style={styles.saintTitle}>{`ሰምና ወርቅ · ${section.heading}`}</Text>
      <View style={styles.block}>
        <Text style={styles.gloss}>{t("zikir.werqWords")}</Text>
        <View style={styles.chips}>
          {section.words.map((w, i) => <Chip key={i}>{w}</Chip>)}
        </View>
      </View>
      {/* a note the book underlines at the section's foot: «የኪዳነ ምሕረት እንደ ወሩ» */}
      {(section.notes || []).map((n) => <Text key={n} style={styles.werqNote}>{`«${n}»`}</Text>)}
      {section.compare.length ? (
        <View style={styles.block}>
          <Text style={styles.gloss}>{t("zikir.werqCompare")}</Text>
          {section.compare.map((c, i) => (
            <View key={i} style={styles.compareRow}>
              <Text style={styles.compareLabel}>{c.label}</Text>
              <Text style={styles.compareNames}>{c.names.join(" · ") || "—"}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

// ታሪከ በዓል: why a feast is kept (data/calendar/feast-stories.md), laid out like a saint of the
// የወር ታሪክ: what to tell for ቅኔ and what it is compared with, then the story behind a toggle,
// with its sources: the page of ሰምና ወርቅ whose words it tells, and the web pages
function FeastStoryCard({ story }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const book = story.sources.filter((s) => !s.url);
  const web = story.sources.filter((s) => s.url);
  return (
    <Card style={styles.card}>
      <Text style={styles.kicker}>{t("zikir.feastStory")}</Text>
      <Text style={styles.saintTitle}>{story.title}</Text>
      {book.length ? (
        <View style={styles.chips}>
          {book.map((s) => <Chip key={s.label} tone="rubric">{s.label}</Chip>)}
        </View>
      ) : null}

      <View style={styles.block}>
        <BookLabel label="ለቅኔ የሚያስነግረው" gloss={t("zikir.forQine")} />
        {story.forQine.map((x, i) => <Text key={i} style={styles.text}>{x}</Text>)}
      </View>
      <View style={styles.block}>
        <BookLabel label="የሚነጻጸሩት" gloss={t("zikir.compare")} />
        {story.compare.map((x, i) => (
          <View key={i} style={styles.compareLine}>
            <Text style={styles.bullet}>·</Text>
            <Text style={[styles.text, styles.compareText]}>{x}</Text>
          </View>
        ))}
      </View>

      <ReadButton onPress={() => setOpen(true)} />
      <Reader open={open} onClose={() => setOpen(false)} kicker={t("zikir.feastStory")} title={story.title}>
        <Paragraphs items={story.paragraphs} />
        <View style={styles.sourcesRow}>
          <Text style={styles.gloss}>{t("zikir.feastSources")}</Text>
          {web.map((s) => (
            <Pressable key={s.url} onPress={() => Linking.openURL(s.url)} accessibilityRole="link"
              style={({ hovered }) => [styles.sourceChip, hovered && styles.storyToggleHover]}>
              <Text style={styles.sourceText}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      </Reader>
    </Card>
  );
}

// ስንክሳር and ግጻዌ: the day's saints as the ስንክሳር tells them, and the readings of its prayers
// and ቅዳሴ. Read by OCR from the two books (scripts/make-zikir-days.mjs), one small file a day in
// public/zikir-days, fetched when the day is shown; the web reads it from its own site, the app
// from the website.
const SITE = Platform.OS === "web" ? "" : process.env.EXPO_PUBLIC_SITE_URL || "https://bete-qinie.vercel.app";
const dayBooks = new Map(); // "5-11" -> the day's file, once loaded

function useDayBooks(month, day, enabled) {
  const key = `${month}-${day}`;
  const [state, setState] = useState({});
  useEffect(() => {
    if (!enabled || dayBooks.has(key)) return undefined;
    let live = true;
    setState({ key, loading: true });
    fetch(`${SITE}/zikir-days/${key}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.json();
      })
      .then((data) => {
        dayBooks.set(key, data);
        if (live) setState({ key });
      })
      .catch(() => live && setState({ key, error: true }));
    return () => {
      live = false;
    };
  }, [key, enabled]);
  if (!enabled) return {};
  if (dayBooks.has(key)) return { data: dayBooks.get(key) };
  return state.key === key ? state : { loading: true };
}

// the ግጻዌ's movable days and its Sundays (public/zikir-days/special.json, src/lib/gitsaweSpecial.js),
// one file, loaded the first time a day that has any is shown
let specialBook = null;

function useSpecialBook(enabled) {
  const [state, setState] = useState({});
  useEffect(() => {
    if (!enabled || specialBook) return undefined;
    let live = true;
    fetch(`${SITE}/zikir-days/special.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.json();
      })
      .then((data) => {
        specialBook = data;
        if (live) setState({ done: true });
      })
      .catch(() => live && setState({ error: true }));
    return () => {
      live = false;
    };
  }, [enabled]);
  if (!enabled) return {};
  return specialBook ? { data: specialBook } : state;
}

// a commemoration of the ስንክሳር: its first sentence ("በዛቲ ዕለት አዕረፈ …"), which opens the story
// and its ሰላም to read, verse by verse with the book's numbers
function Commemoration({ item, first, kicker }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const shortTitle = item.title.endsWith(" …") ? "" : item.title;
  const verses = splitVerses(
    item.paras.map(([n, text], i) => [n, i === 0 && shortTitle && text.startsWith(shortTitle) ? text.slice(shortTitle.length).replace(/^[\s።፡፤:]+/, "") : text])
  );
  const title = <Text style={styles.commemorationTitle}>{item.title}</Text>;
  if (!verses.length && !item.salam.length) return <View style={[styles.commemoration, first && styles.commemorationFirst]}>{title}</View>;
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button"
        style={({ hovered, pressed }) => [styles.commemoration, first && styles.commemorationFirst, (hovered || pressed) && styles.commemorationHover]}>
        {title}
        <View style={styles.readLink}>
          <Icon name="book-outline" size={15} color={colors.primaryDark} />
          <Text style={styles.storyToggleText}>{t("zikir.readStory")}</Text>
        </View>
      </Pressable>
      <Reader open={open} onClose={() => setOpen(false)} kicker={kicker} title={item.title} note={t("zikir.machineRead")}>
        <Verses verses={verses} />
        {item.salam.length ? <Salam salam={item.salam} /> : null}
      </Reader>
    </>
  );
}

function SinksarCard({ sinksar, dayLabel }) {
  const t = useT();
  const source = `ስንክሳር · ${t("zikir.pages", { pages: pagesLabel(sinksar.pages) })}`;
  return (
    <Card style={styles.card}>
      <Text style={styles.gloss}>{source}</Text>
      <View>
        {sinksar.items.map((item, i) => <Commemoration key={i} item={item} first={i === 0} kicker={`ስንክሳር · ${dayLabel}`} />)}
      </View>
      <Text style={styles.note}>{t("zikir.machineRead")}</Text>
    </Card>
  );
}

// the readings of the day as the ግጻዌ sets them out: ዘነግህ, ዘቅዳሴ, ዘሠርክ; each reading with its
// reference and the words it opens with (a ምስባክ in full)
const SERVICE_GLOSS = { morning: "zikir.atMorning", liturgy: "zikir.atLiturgy", evening: "zikir.atEvening" };
const KIND_LABEL = { "ቅዳሴ (አኰቴት)": "ቅዳሴ" };

// "the 2nd Sunday of ጽጌ", as each language counts
const ORDINALS = {
  en: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"],
  ti: ["ቀዳማይ", "ካልኣይ", "ሳልሳይ", "ራብዓይ", "ሓሙሻይ", "ሻድሻይ", "ሻውዓይ", "ሻምናይ", "ታሽዓይ"],
  am: ["የመጀመሪያ", "ሁለተኛ", "ሦስተኛ", "አራተኛ", "አምስተኛ", "ስድስተኛ", "ሰባተኛ", "ስምንተኛ", "ዘጠነኛ"],
};

// why an entry of the movable days or the Sundays belongs to this day
function whyLine(t, lang, s) {
  if (s.type === "movable") return t("zikir.why.movable");
  if (s.type === "date") return t("zikir.why.date", { date: rangeLabel(s.n, s.n) });
  const range = rangeLabel(s.from, s.to);
  if (!s.k) return t("zikir.why.part", { season: s.season, range });
  const nth = (ORDINALS[lang] || ORDINALS.en)[s.k - 1];
  return t(s.after ? "zikir.why.after" : "zikir.why.season", { nth, season: s.season, range });
}

function Services({ services }) {
  const t = useT();
  return services.map((s) => (
    <View key={s.id} style={styles.block}>
      <BookLabel label={`ዘ${s.geez}`} gloss={t(SERVICE_GLOSS[s.id])} />
      {s.rows.map((r, i) => (
        <View key={i}>
          {/* a station of the ሆሳዕና procession, "እምድኅረ ቍርባን" */}
          {r.section ? <Text style={styles.readingSection}>{r.section}</Text> : null}
          <View style={[styles.readingRow, i === s.rows.length - 1 && styles.dayRowLast]}>
            <Text style={styles.readingKind}>{KIND_LABEL[r.kind] || r.kind || "·"}</Text>
            <View style={styles.readingBody}>
              {r.ref ? <Text style={styles.readingRef}>{r.ref}</Text> : null}
              {r.lines.map((line, j) => <Text key={j} style={styles.readingLine}>{tidy(line)}</Text>)}
            </View>
          </View>
        </View>
      ))}
    </View>
  ));
}

// The day's readings, and, when the day is one of the book's movable days or Sundays, those too, one
// tab each: the date's first, then the book's choice for the day
function GitsaweCard({ gitsawe, dayLabel, special, book }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const options = book ? special.filter((s) => book[s.id]) : [];
  const [tab, setTab] = useState("date");
  const chosen = options.find((s) => s.id === tab);
  const entry = chosen ? book[chosen.id] : null;
  const pages = entry ? entry.pages : gitsawe.pages;
  const tabs = [{ id: "date", label: dayLabel }, ...options.map((s) => ({ id: s.id, label: specialLabel(s.id) }))];
  const heading = entry ? entry.heading : gitsawe.title;
  return (
    <Card style={styles.card}>
      {options.length ? (
        <View style={styles.tabs} accessibilityRole="tablist">
          {tabs.map((o) => (
            <Pressable key={o.id} onPress={() => setTab(o.id)} accessibilityRole="tab" accessibilityState={{ selected: tab === o.id }}
              style={({ hovered, pressed }) => [styles.tab, (hovered || pressed) && styles.tabHover, tab === o.id && styles.tabActive]}>
              <Text style={[styles.tabText, tab === o.id && styles.tabTextActive]}>{o.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={styles.headingBlock}>
        {heading ? <Text style={styles.cardHeading}>{tidy(heading)}</Text> : null}
        {chosen ? <Text style={styles.why}>{whyLine(t, lang, chosen)}</Text> : null}
        <Text style={styles.gloss}>{`ግጻዌ ዘመምህር አሚናዳብ · ${t("zikir.pages", { pages: pagesLabel(pages) })}`}</Text>
      </View>
      {chosen?.assumed ? <Text style={styles.note}>{t("zikir.gitsaweAssumed")}</Text> : null}
      {entry?.note ? <Text style={styles.werqNote}>{`«${entry.note}»`}</Text> : null}
      {entry?.regular ? (
        <View style={styles.block}>
          <Text style={styles.gloss}>{t("zikir.gitsaweRegular", { date: dayLabel })}</Text>
          <Pressable onPress={() => setTab("date")} accessibilityRole="button"
            style={({ hovered, pressed }) => [styles.storyToggle, (hovered || pressed) && styles.storyToggleHover]}>
            <Text style={styles.storyToggleText}>{t("zikir.gitsaweShowDate", { date: dayLabel })}</Text>
          </Pressable>
        </View>
      ) : null}
      {entry?.sameAs && book[entry.sameAs] ? (
        <>
          <Text style={styles.gloss}>{t("zikir.gitsaweSameAs", { name: specialLabel(entry.sameAs) })}</Text>
          {/* "ዘቅዳሴ የትንሣኤን ምንባብ በል": the ቅዳሴ's readings only */}
          <Services services={book[entry.sameAs].services.filter((s) => !entry.sameAsService || s.id === entry.sameAsService)} />
        </>
      ) : null}
      <Services services={entry ? entry.services : gitsawe.services} />
      <Text style={styles.note}>{t("zikir.machineRead")}</Text>
    </Card>
  );
}

// one line of the day card: "ጾም  ጾመ ነቢያት / ኅዳር ፲፭ – ታኅሣሥ ፳፰"
function DayRow({ label, title, detail, last }) {
  return (
    <View style={[styles.dayRow, last && styles.dayRowLast]}>
      <Text style={styles.dayRowLabel}>{label}</Text>
      <View style={styles.dayRowBody}>
        <Text style={styles.dayRowTitle}>{title}</Text>
        {detail ? <Text style={styles.gloss}>{detail}</Text> : null}
      </View>
    </View>
  );
}

function DayCard({ church, yearly }) {
  const t = useT();
  const rows = [
    ...church.feasts.map((f) => ({ key: f.id, label: t("zikir.feast"), title: f.name, detail: f.rank ? t(`zikir.rank.${f.rank}`) : null })),
    ...church.fasts.map((f) => ({
      key: f.id,
      label: t("zikir.fast"),
      title: f.name,
      detail: f.id === "dihnet" ? t("zikir.dihnet") : f.onlyTilulat ? `${rangeLabel(f.from, f.to)} · ${t("zikir.gehadWeekend")}` : rangeLabel(f.from, f.to),
    })),
    church.noFast && {
      key: "noFast",
      label: t("zikir.fast"),
      title: t("zikir.noFast"),
      detail: church.noFast.reason === "fifty" ? t("zikir.noFastFifty") : t("zikir.noFastFeast", { feast: church.noFast.feast }),
    },
    church.week && { key: "week", label: t("zikir.week"), title: church.week.name },
    yearly.length && { key: "yearly", label: t("zikir.yearly"), title: [...new Set(yearly.map((y) => y.entry.title))].join(" · ") },
  ].filter(Boolean);
  if (!rows.length) return null;
  return (
    <Card style={styles.dayCard}>
      {rows.map(({ key, ...row }, i) => <DayRow key={key} {...row} last={i === rows.length - 1} />)}
    </Card>
  );
}

// the kicker over a ሰምና ወርቅ section that belongs to a season
function seasonKicker(section, church) {
  const [kind, id] = (section.when.period || "").split(":");
  if (kind === "feast") return church.feasts.find((f) => f.id === id)?.name;
  if (kind === "fast") {
    const f = church.fasts.find((x) => x.id === id);
    return f ? `${f.name} · ${rangeLabel(f.from, f.to)}` : "";
  }
  if (kind === "week") return `ዐቢይ ጾም · ${church.week?.name || ""}`;
  return rangeLabel(dayOfYear(...section.when.from), dayOfYear(...section.when.to));
}

// The page's three parts, one at a time: what to tell for ቅኔ (የወር ታሪክ, ሰምና ወርቅ), the ስንክሳር,
// and the ግጻዌ's readings. The last two are on trial behind ?lab=1; without it the page has only
// the first, and no tabs. ?view=sinksar opens on a part.
const VIEWS = ["qine", "sinksar", "gitsawe"];

export default function Zikir() {
  const t = useT();
  const { lang } = useAppLanguage();
  const { date: dateParam, view: viewParam } = useLocalSearchParams();
  const [offset, setOffset] = useState(() => daysFromToday(dateParam));
  const [view, setView] = useState(() => (VIEWS.includes(viewParam) ? viewParam : "qine"));
  const date = useMemo(() => addDays(new Date(), offset), [offset]);
  const eth = toEthiopian(date);

  const church = churchDay(eth);
  // the feast histories are written for the app, not copied from a book: on trial behind ?lab=1
  // until Samuel has read them
  const lab = useLab();
  // a fixed feast by its day, a movable one by the period it is kept in ("feast:tinsae", "week:qidist")
  const feastStories = lab.on ? [`${eth.month}-${eth.day}`, ...church.periods].flatMap((k) => CALENDAR.feastStories?.[k] || []) : [];
  // the ስንክሳር and ግጻዌ, read by OCR: on trial behind ?lab=1 too
  const books = useDayBooks(eth.month, eth.day, lab.on);
  // the ግጻዌ's movable days and Sundays that fall on this day this year
  const special = lab.on ? specialReadings(eth) : [];
  const specialBook = useSpecialBook(special.length > 0);

  const month = CALENDAR.monthDays[eth.day] || { wer: [], sem: [] };
  const year = CALENDAR.yearDays[`${eth.month}-${eth.day}`];
  const weekday = CALENDAR.weekdays.find((w) => w.weekday === eth.weekday + 1);
  // saints keeping their yearly feast today come first, wherever in the month the book tells them
  const yearly = YEARLY[`${eth.month}-${eth.day}`] || [];
  const yearlyIds = new Set(yearly.map((y) => y.entry.id));
  const others = month.wer.filter((e) => !yearlyIds.has(e.id));
  const yearlyNames = [...new Set(yearly.map((y) => y.entry.title))];
  const names = [...new Set([...others.map((e) => e.title), ...(year?.wer || []).map((e) => e.title)])].filter((n) => !yearlyNames.includes(n));
  // ሰምና ወርቅ sections that belong to a season: a movable feast's own goes first, the rest after the day's
  const seasonal = CALENDAR.seasonal.filter((s) => s.when && (s.when.period ? church.periods.has(s.when.period) : inSpan(church.n, s.when)));
  const feastWerq = seasonal.filter((s) => s.when.period?.startsWith("feast:"));
  const seasonWerq = seasonal.filter((s) => !s.when.period?.startsWith("feast:"));
  const gregorian = date.toLocaleDateString(dateLocale(lang), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const shown = lab.on ? view : "qine";
  const dayLabel = ethDayLabel(eth);
  const booksState = books.loading ? <BoneCard lines={4} /> : books.error ? <Text style={styles.note}>{t("zikir.booksError")}</Text> : null;

  return (
    <ScreenContainer scroll contentContainerStyle={styles.page}>
      <View style={styles.dateBar}>
        <Pressable onPress={() => setOffset((o) => o - 1)} accessibilityRole="button" accessibilityLabel={t("zikir.prev")} style={styles.arrow}>
          <Icon name="chevron-back" size={22} color={colors.primaryDark} />
        </Pressable>
        <View style={styles.dateCenter}>
          <Text style={styles.weekday}>{ETH_WEEKDAYS[eth.weekday]}</Text>
          <Text style={styles.ethDate}>{ethDayLabel(eth)}</Text>
          <Text style={styles.ethYear}>{`${ethYearLabel(eth)} · ዘመነ ${church.evangelist}`}</Text>
          <Text style={styles.gregorian}>{gregorian}</Text>
          {offset !== 0 ? (
            <Pressable onPress={() => setOffset(0)} accessibilityRole="button" style={styles.todayButton}>
              <Text style={styles.todayButtonText}>{t("zikir.today")}</Text>
            </Pressable>
          ) : null}
        </View>
        <Pressable onPress={() => setOffset((o) => o + 1)} accessibilityRole="button" accessibilityLabel={t("zikir.next")} style={styles.arrow}>
          <Icon name="chevron-forward" size={22} color={colors.primaryDark} />
        </Pressable>
      </View>

      {lab.on ? (
        <Tabs center tabs={VIEWS.map((key) => ({ key, label: t(`zikir.view.${key}`) }))} value={view} onChange={setView} style={styles.viewTabs} />
      ) : null}

      <DayCard church={church} yearly={yearly} />

      {shown === "qine" ? (
        <>
          {yearlyNames.length || names.length ? (
            <View style={styles.summary}>
              <Text style={styles.gloss}>{t("zikir.commemorated")}</Text>
              <View style={styles.chips}>
                {yearlyNames.map((n) => <Chip key={`y-${n}`} tone="gold">{n}</Chip>)}
                {names.map((n) => <Chip key={n} tone="rubric">{n}</Chip>)}
              </View>
            </View>
          ) : null}

          {feastStories.map((s) => <FeastStoryCard key={s.title} story={s} />)}
          {feastWerq.map((s) => <WerqCard key={s.id} section={s} kicker={seasonKicker(s, church)} />)}

          {(year?.wer || []).map((e) => <SaintCard key={e.id} entry={e} kicker={t("zikir.yearTitle")} />)}
          {(year?.sem || []).map((s) => <WerqCard key={s.id} section={s} kicker={t("zikir.yearTitle")} />)}

          {yearly.map((y) => (
            <SaintCard key={`y-${y.entry.id}`} entry={y.entry} kicker={t("zikir.annualKicker")}
              note={y.printed ? `«${y.printed}»${y.synaxarium ? ` · ${t("zikir.synaxariumSays", { date: ethDayLabel({ month: y.m, day: y.d }) })}` : ""}` : null} />
          ))}
          {others.map((e) => <SaintCard key={e.id} entry={e} />)}
          {month.sem.map((s) => <WerqCard key={s.id} section={s} />)}

          {seasonWerq.map((s) => <WerqCard key={s.id} section={s} kicker={seasonKicker(s, church)} />)}

          {weekday ? <SaintCard entry={{ ...weekday, title: `የዕለት ታሪክ · ${weekday.title}` }} kicker={t("zikir.weekdayTitle")} /> : null}

          {!yearly.length && !names.length && !month.sem.length && !year && !seasonal.length ? <Text style={styles.note}>{t("zikir.empty")}</Text> : null}
          <Text style={styles.sources}>{t("zikir.sources")}</Text>
        </>
      ) : null}

      {/* keyed by the day, so a story opened on one day is closed on the next */}
      {shown === "sinksar"
        ? booksState ||
          (books.data?.sinksar ? (
            <SinksarCard key={`sinksar-${eth.month}-${eth.day}`} sinksar={books.data.sinksar} dayLabel={dayLabel} />
          ) : (
            <Text style={styles.note}>{t("zikir.noneInBook")}</Text>
          ))
        : null}
      {shown === "gitsawe"
        ? booksState ||
          (books.data?.gitsawe ? (
            <GitsaweCard key={`gitsawe-${eth.year}-${eth.month}-${eth.day}`} gitsawe={books.data.gitsawe} dayLabel={dayLabel}
              special={special} book={specialBook.data} />
          ) : (
            <Text style={styles.note}>{t("zikir.noneInBook")}</Text>
          ))
        : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg, paddingBottom: spacing.xl * 2, maxWidth: 760, width: "100%", alignSelf: "center" },
  dateBar: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  arrow: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  dateCenter: { flex: 1, alignItems: "center", gap: 2 },
  weekday: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.textSecondary },
  ethDate: { ...typography.h1Ethiopic, fontSize: 34, lineHeight: 44, color: colors.rubric },
  ethYear: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, color: colors.textSecondary },
  gregorian: { ...typography.caption, color: colors.textSecondary },
  todayButton: { marginTop: 6, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14, backgroundColor: colors.primaryLight },
  todayButtonText: { ...typography.label, color: colors.primaryDark },
  summary: { gap: 6 },
  dayCard: { gap: 0, paddingVertical: spacing.sm },
  dayRow: { flexDirection: "row", gap: spacing.md, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  dayRowLast: { borderBottomWidth: 0 },
  dayRowLabel: { ...typography.label, width: 92, paddingTop: 3, color: colors.textSecondary },
  dayRowBody: { flex: 1, gap: 2 },
  dayRowTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 27, color: colors.rubric },
  sourcesRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  sourceChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  sourceText: { ...typography.caption, color: colors.primaryDark },
  werqNote: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, color: colors.rubric },
  yearlyNote: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.primaryDark },
  card: { gap: spacing.md },
  kicker: { ...typography.label, fontSize: 12, letterSpacing: 0.6, color: colors.textSecondary, textTransform: "uppercase" },
  saintTitle: { ...typography.h2Ethiopic, color: colors.rubric },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radii.md, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.borderMuted },
  chipRubric: { backgroundColor: colors.accentLight, borderColor: colors.accentLight },
  chipText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textPrimary },
  chipTextRubric: { fontFamily: fontFamily.ethiopicBold, color: colors.accentDark },
  chipGold: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  chipTextGold: { fontFamily: fontFamily.ethiopicBold, color: colors.primaryDark },
  block: { gap: 6 },
  bookLabel: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
  bookLabelText: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, color: colors.rubric },
  gloss: { ...typography.caption, color: colors.textSecondary },
  text: { ...typography.bodyEthiopic, fontSize: 17, lineHeight: 29, color: colors.textPrimary },
  storyToggle: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 6, paddingHorizontal: 10, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border },
  storyToggleHover: { backgroundColor: colors.surfaceMuted },
  storyToggleText: { ...typography.label, color: colors.primaryDark },
  compareRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  compareLabel: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.rubric, minWidth: 110 },
  compareNames: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.textPrimary, flex: 1, minWidth: 160 },
  compareLine: { flexDirection: "row", gap: 8 },
  bullet: { ...typography.bodyEthiopic, fontSize: 17, lineHeight: 29, color: colors.rubric },
  compareText: { flex: 1 },
  note: { ...typography.caption, color: colors.textSecondary, fontStyle: "italic" },
  // a row of the ስንክሳር: the whole row opens the story
  commemoration: {
    gap: 4, paddingVertical: spacing.md, paddingHorizontal: spacing.sm, marginHorizontal: -spacing.sm,
    borderTopWidth: 1, borderTopColor: colors.borderMuted, borderRadius: radii.md,
  },
  commemorationFirst: { borderTopWidth: 0, paddingTop: spacing.xs },
  commemorationHover: { backgroundColor: colors.surfaceMuted },
  commemorationTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 28, color: colors.textPrimary },
  readLink: { flexDirection: "row", alignItems: "center", gap: 6 },
  // the reader: one column of text, wide line spacing, the verse numbers in a margin of their own
  readerHead: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingTop: spacing.xs },
  readerKicker: { flex: 1, textTransform: "none", letterSpacing: 0.3 },
  readerClose: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", marginRight: -6 },
  sizeButtons: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, overflow: "hidden" },
  sizeButton: { width: 42, height: 32, alignItems: "center", justifyContent: "center" },
  sizeButtonOff: { opacity: 0.35 },
  sizeDivider: { width: 1, height: 18, backgroundColor: colors.border },
  sizeA: { fontFamily: fontFamily.latinSemiBold, color: colors.primaryDark },
  sizeASmall: { fontSize: 13, lineHeight: 16 },
  sizeALarge: { fontSize: 19, lineHeight: 22 },
  readerBody: { gap: spacing.md, paddingBottom: spacing.lg },
  readerTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 32, color: colors.rubric, marginBottom: spacing.xs },
  readerText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 18, lineHeight: 33, color: colors.textPrimary },
  verse: { flexDirection: "row", gap: 10 },
  verseNo: { width: 26, textAlign: "right", fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 33, color: colors.rubric },
  verseText: { flex: 1 },
  salam: { gap: spacing.sm, marginTop: spacing.sm, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  stanza: { paddingLeft: spacing.md, borderLeftWidth: 2, borderLeftColor: colors.primaryLight, marginBottom: 6 },
  salamLine: { fontFamily: fontFamily.ethiopicRegular, fontSize: 17, lineHeight: 30, color: colors.textPrimary },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tab: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  tabHover: { backgroundColor: colors.surfaceMuted },
  tabActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  tabText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  tabTextActive: { fontFamily: fontFamily.ethiopicBold, color: colors.primaryDark },
  viewTabs: { marginBottom: 0, gap: spacing.lg },
  headingBlock: { gap: 4 },
  cardHeading: { fontFamily: fontFamily.ethiopicBold, fontSize: 19, lineHeight: 30, color: colors.rubric },
  why: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.textSecondary },
  readingSection: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.rubric, paddingTop: spacing.sm },
  readingRow: { flexDirection: "row", gap: spacing.md, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  readingKind: { width: 92, paddingTop: 2, fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.rubric },
  readingBody: { flex: 1, gap: 2 },
  readingRef: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  readingLine: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 24, color: colors.textSecondary },
  sources: { ...typography.caption, color: colors.textSecondary, textAlign: "center" },
});
