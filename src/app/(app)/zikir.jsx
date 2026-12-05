import { useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Card, Icon, ScreenContainer } from "../../components/ui";
import CALENDAR from "../../data/calendar.json";
import { churchDay, dayOfYear, rangeLabel } from "../../lib/churchYear";
import { addDays, ethDayLabel, ethYearLabel, ETH_WEEKDAYS, toEthiopian } from "../../lib/ethiopianDate";
import { toGeez } from "../../lib/geezNumerals";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { useLab } from "../../hooks/useLab";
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
const pagesLabel = (pages) => (pages.length > 1 ? `${pages[0]}–${pages[pages.length - 1]}` : `${pages[0]}`);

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

function SaintCard({ entry, kicker, note }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <Card style={styles.card}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.saintTitle}>{entry.title}</Text>
      {note ? <Text style={styles.yearlyNote}>{note}</Text> : null}
      <View style={styles.chips}>
        {entry.era ? <Chip>{`የ${entry.era}`}</Chip> : null}
        {entry.homeland.map((h) => <Chip key={h}>{`አገሩ ${h}`}</Chip>)}
        <Chip>{`የወር ታሪክ · ${t("zikir.pages", { pages: pagesLabel(entry.pages) })}`}</Chip>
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
          <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }}
            style={({ hovered, pressed }) => [styles.storyToggle, (hovered || pressed) && styles.storyToggleHover]}>
            <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
            <Text style={styles.storyToggleText}>{t(open ? "zikir.hideStory" : "zikir.readStory")}</Text>
          </Pressable>
          {open ? <Text style={[styles.text, styles.story]}>{entry.story}</Text> : null}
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

      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }}
        style={({ hovered, pressed }) => [styles.storyToggle, (hovered || pressed) && styles.storyToggleHover]}>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
        <Text style={styles.storyToggleText}>{t(open ? "zikir.hideStory" : "zikir.readStory")}</Text>
      </Pressable>
      {open ? (
        <>
          <View style={styles.storyBlock}>
            {story.paragraphs.map((p, i) => <Text key={i} style={styles.text}>{p}</Text>)}
          </View>
          <View style={styles.sourcesRow}>
            <Text style={styles.gloss}>{t("zikir.feastSources")}</Text>
            {web.map((s) => (
              <Pressable key={s.url} onPress={() => Linking.openURL(s.url)} accessibilityRole="link"
                style={({ hovered }) => [styles.sourceChip, hovered && styles.storyToggleHover]}>
                <Text style={styles.sourceText}>{s.label}</Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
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

export default function Zikir() {
  const t = useT();
  const { lang } = useAppLanguage();
  const { date: dateParam } = useLocalSearchParams();
  const [offset, setOffset] = useState(() => daysFromToday(dateParam));
  const date = useMemo(() => addDays(new Date(), offset), [offset]);
  const eth = toEthiopian(date);

  const church = churchDay(eth);
  // the feast histories are written for the app, not copied from a book: on trial behind ?lab=1
  // until Samuel has read them
  const lab = useLab();
  // a fixed feast by its day, a movable one by the period it is kept in ("feast:tinsae", "week:qidist")
  const feastStories = lab.on ? [`${eth.month}-${eth.day}`, ...church.periods].flatMap((k) => CALENDAR.feastStories?.[k] || []) : [];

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

      <DayCard church={church} yearly={yearly} />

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
  story: { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  storyBlock: { gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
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
  sources: { ...typography.caption, color: colors.textSecondary, textAlign: "center" },
});
