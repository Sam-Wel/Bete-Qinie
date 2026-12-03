import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, Icon, ScreenContainer } from "../../components/ui";
import CALENDAR from "../../data/calendar.json";
import { addDays, ethDayLabel, ethYearLabel, ETH_WEEKDAYS, toEthiopian } from "../../lib/ethiopianDate";
import { toGeez } from "../../lib/geezNumerals";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { dateLocale } from "../../i18n";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";

// ዝክረ ዕለት: who is commemorated on a day, what to tell for ቅኔ and what they are compared
// with (የወር ታሪክ), and the day's ወርቅ words (ሰምና ወርቅ). Opens on today; ‹ › move a day.

// the books run the comparisons together ("… ናቸው። … ናቸው።"); one per line reads better
const sentences = (text) => text.split(/\s*(?:።|::|፡፡)\s*/).map((s) => s.trim()).filter(Boolean).map((s) => `${s}።`);
const pagesLabel = (pages) => (pages.length > 1 ? `${pages[0]}–${pages[pages.length - 1]}` : `${pages[0]}`);

function Chip({ children, tone }) {
  return (
    <View style={[styles.chip, tone === "rubric" && styles.chipRubric]}>
      <Text style={[styles.chipText, tone === "rubric" && styles.chipTextRubric]}>{children}</Text>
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

function SaintCard({ entry, kicker }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <Card style={styles.card}>
      {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
      <Text style={styles.saintTitle}>{entry.title}</Text>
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

export default function Zikir() {
  const t = useT();
  const { lang } = useAppLanguage();
  const [offset, setOffset] = useState(0);
  const date = useMemo(() => addDays(new Date(), offset), [offset]);
  const eth = toEthiopian(date);

  const month = CALENDAR.monthDays[eth.day] || { wer: [], sem: [] };
  const year = CALENDAR.yearDays[`${eth.month}-${eth.day}`];
  const weekday = CALENDAR.weekdays.find((w) => w.weekday === eth.weekday + 1);
  const names = [...month.wer.map((e) => e.title), ...(year?.wer || []).map((e) => e.title)];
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
          <Text style={styles.ethYear}>{ethYearLabel(eth)}</Text>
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

      {names.length ? (
        <View style={styles.summary}>
          <Text style={styles.gloss}>{t("zikir.commemorated")}</Text>
          <View style={styles.chips}>
            {names.map((n, i) => <Chip key={i} tone="rubric">{n}</Chip>)}
          </View>
        </View>
      ) : null}

      {(year?.wer || []).map((e) => <SaintCard key={e.id} entry={e} kicker={t("zikir.yearTitle")} />)}
      {(year?.sem || []).map((s) => <WerqCard key={s.id} section={s} kicker={t("zikir.yearTitle")} />)}

      {month.wer.map((e) => <SaintCard key={e.id} entry={e} />)}
      {month.sem.map((s) => <WerqCard key={s.id} section={s} />)}

      {weekday ? <SaintCard entry={{ ...weekday, title: `የዕለት ታሪክ · ${weekday.title}` }} kicker={t("zikir.weekdayTitle")} /> : null}

      {!names.length && !month.sem.length && !year ? <Text style={styles.note}>{t("zikir.empty")}</Text> : null}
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
  card: { gap: spacing.md },
  kicker: { ...typography.label, fontSize: 12, letterSpacing: 0.6, color: colors.textSecondary, textTransform: "uppercase" },
  saintTitle: { ...typography.h2Ethiopic, color: colors.rubric },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radii.md, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.borderMuted },
  chipRubric: { backgroundColor: colors.accentLight, borderColor: colors.accentLight },
  chipText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textPrimary },
  chipTextRubric: { fontFamily: fontFamily.ethiopicBold, color: colors.accentDark },
  block: { gap: 6 },
  bookLabel: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
  bookLabelText: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, color: colors.rubric },
  gloss: { ...typography.caption, color: colors.textSecondary },
  text: { ...typography.bodyEthiopic, fontSize: 17, lineHeight: 29, color: colors.textPrimary },
  story: { paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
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
