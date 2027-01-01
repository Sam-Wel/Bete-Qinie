import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import BET from "../../data/bet.json";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { PART_ORDER, READINGS, countLabel, fillText, partOf, pick } from "../../lib/learn";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";

export const formById = (id) => BET.types.find((ty) => ty.id === id);

// text of a lesson in the learner's language, its {names} and {numbers} filled in
export function useFill() {
  const t = useT();
  const { lang } = useAppLanguage();
  return (value) => fillText(pick(value, lang), t, lang);
}

// one verse of the form's page (bet.json), word by word, with what the lesson puts under it.
// only: the parts whose labels show; hide: the learner may hide them; recite: may hide the verse
function Verse({ block, form }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [hidden, setHidden] = useState(Boolean(block.hide));
  const ex = form.examples[block.example];
  const covers = block.recite || block.hide;
  const labelOf = (kind, [, reading, count], i) =>
    kind === "part" ? t(`part.${PART_ORDER[i]}`) : kind === "reading" ? t(`nibab.${reading}`) : countLabel([count, count], lang);
  return (
    <View style={styles.verse}>
      {block.lines.map((n) => (
        <View key={n} style={styles.line}>
          {ex.grid[n].map((word, i) => {
            const on = !block.only || block.only.includes(i);
            return (
              <View key={i} style={[styles.word, { flexGrow: word[2] }]}>
                <Text aria-hidden={Boolean(block.recite && hidden)} style={[styles.geez, !on && styles.dim, block.recite && hidden && styles.gone]}>{word[0]}</Text>
                {(on ? block.show : []).map((kind) => (
                  <Text key={kind} aria-hidden={Boolean(block.hide && hidden)} style={[styles.label, kind === "count" && styles.count, block.hide && hidden && styles.gone]}>{labelOf(kind, word, i)}</Text>
                ))}
              </View>
            );
          })}
        </View>
      ))}
      {covers ? (
        <Pressable onPress={() => setHidden((h) => !h)} accessibilityRole="button" style={({ hovered }) => [styles.toggle, hovered && styles.hover]}>
          <Text style={styles.toggleText}>{t(block.recite ? (hidden ? "learn.showVerse" : "learn.hideVerse") : hidden ? "learn.showLabels" : "learn.hideLabels")}</Text>
        </Pressable>
      ) : null}
      {block.tr ? <Text style={styles.meaning}>{pick(ex.tr, lang)}</Text> : null}
      {block.gold ? <Text style={styles.meaning}>{`${t("bet.werq")}: ${pick(ex.werq, lang)}`}</Text> : null}
    </View>
  );
}

function Cover({ hidden, onPress, labels }) {
  const t = useT();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ hovered }) => [styles.toggle, hovered && styles.hover]}>
      <Text style={styles.toggleText}>{t(hidden ? labels[0] : labels[1])}</Text>
    </Pressable>
  );
}

// A line of words, each marked ሰም or ወርቅ (side) with its meaning (tr). hide: the marks start covered
function Line({ block }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [hidden, setHidden] = useState(Boolean(block.hide));
  return (
    <View style={styles.verse}>
      <View style={styles.line}>
        {block.words.map((w, i) => (
          <View key={i} style={[styles.word, styles.plain, w.side === "werq" && !hidden && styles.goldWord, w.side === "sem" && !hidden && styles.waxWord]}>
            <Text style={styles.geez}>{w.g}</Text>
            {w.side ? <Text aria-hidden={hidden} style={[styles.label, w.side === "werq" && styles.goldLabel, hidden && styles.gone]}>{t(`learn.${w.side}`)}</Text> : null}
            {w.tr ? <Text style={styles.label}>{pick(w.tr, lang)}</Text> : null}
          </View>
        ))}
      </View>
      {block.hide ? <Cover hidden={hidden} onPress={() => setHidden((h) => !h)} labels={["learn.showLabels", "learn.hideLabels"]} /> : null}
      {block.tr ? <Text style={styles.meaning}>{pick(block.tr, lang)}</Text> : null}
    </View>
  );
}

// name → what it is. hide: say the answers yourself first
function Rows({ block }) {
  const { lang } = useAppLanguage();
  const [hidden, setHidden] = useState(Boolean(block.hide));
  return (
    <View style={styles.rows}>
      {block.rows.map(([name, what], i) => (
        <View key={i} style={styles.row}>
          <Text style={styles.name}>{pick(name, lang)}</Text>
          <Text aria-hidden={hidden} style={[styles.gloss, hidden && styles.gone]}>{pick(what, lang)}</Text>
        </View>
      ))}
      {block.hide ? <Cover hidden={hidden} onPress={() => setHidden((h) => !h)} labels={["learn.showAnswers", "learn.hideAnswers"]} /> : null}
    </View>
  );
}

// the four parts, each with what it does
function Parts() {
  const t = useT();
  return (
    <View style={styles.rows}>
      {PART_ORDER.map((p) => (
        <View key={p} style={styles.row}>
          <Text style={styles.name}>{t(`part.${p}`)}</Text>
          <Text style={styles.gloss}>{t(`part.${p}.gloss`)}</Text>
        </View>
      ))}
    </View>
  );
}

// a part's measure, from the same table as the form's page: what came before → each reading's count
function Measure({ block, form }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const part = partOf(form, block.part);
  const groups = [...new Set(part.ranges.map((r) => r.after || ""))];
  return (
    <View style={styles.rows}>
      {groups.map((after) => {
        const here = part.ranges.filter((r) => (r.after || "") === after);
        return (
          <View key={after || "all"} style={styles.group}>
            {after ? <Text style={styles.after}>{t("bet.after", { what: t(`bet.after.${after}`) })}</Text> : null}
            <View style={styles.cells}>
              {READINGS.filter((r) => here.some((x) => x.r.includes(r))).map((r) => (
                <View key={r} style={styles.cell}>
                  <Text style={styles.cellName}>{t(`nibab.${r}`)}</Text>
                  <Text style={styles.cellCount}>{countLabel(here.find((x) => x.r.includes(r)).n, lang)}</Text>
                </View>
              ))}
            </View>
          </View>
        );
      })}
      {part.never ? <Text style={styles.never}>{`${t(`nibab.${part.never}`)}: ${t("learn.never")}`}</Text> : null}
    </View>
  );
}

export function LessonBlock({ block, form }) {
  const t = useT();
  const fill = useFill();
  if (block.type === "verse") return <Verse block={block} form={form} />;
  if (block.type === "line") return <Line block={block} />;
  if (block.type === "rows") return <Rows block={block} />;
  if (block.type === "parts") return <Parts />;
  if (block.type === "table") return <Measure block={block} form={form} />;
  return (
    <View style={[block.ours && styles.ours, block.type === "note" && styles.note, block.side && styles.story, block.side === "werq" && styles.goldStory]}>
      {block.ours ? <Text style={styles.kicker}>{t(block.ours === "practice" ? "learn.oursPractice" : "learn.ours")}</Text> : null}
      {block.side ? <Text style={styles.name}>{t(`learn.${block.side}`)}</Text> : null}
      <Text style={styles.body}>{fill(block)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 27, color: colors.textPrimary },
  verse: { gap: spacing.md, paddingVertical: spacing.sm },
  line: { flexDirection: "row", flexWrap: "wrap", columnGap: 10, rowGap: spacing.md },
  word: { alignItems: "center", borderTopWidth: 2, borderTopColor: colors.primary, paddingTop: 4, minWidth: 60, maxWidth: "100%" },
  geez: { fontFamily: fontFamily.ethiopicBold, fontSize: 23, lineHeight: 38, color: colors.rubric, textAlign: "center" },
  plain: { borderTopColor: colors.borderMuted },
  waxWord: { borderTopColor: colors.textMuted },
  goldWord: { borderTopColor: colors.primary, backgroundColor: colors.primaryLight, paddingHorizontal: 8, borderRadius: radii.sm },
  goldLabel: { fontFamily: fontFamily.ethiopicBold, color: colors.textSecondary },
  dim: { color: colors.textMuted },
  gone: { opacity: 0 },
  label: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary, textAlign: "center" },
  count: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 25, color: colors.primaryDark },
  toggle: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.md, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border },
  toggleText: { ...typography.label, color: colors.primaryDark },
  hover: { backgroundColor: colors.surfaceMuted },
  meaning: { ...typography.bodyEthiopic, fontSize: 15, lineHeight: 25, color: colors.textSecondary },
  rows: { gap: spacing.sm },
  row: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  name: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 27, color: colors.textPrimary },
  gloss: { ...typography.caption, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  group: { gap: 6 },
  after: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.textSecondary },
  cells: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  cell: { flexGrow: 1, flexBasis: 68, alignItems: "center", paddingVertical: 8, borderRadius: radii.md, backgroundColor: colors.surfaceMuted },
  cellName: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  cellCount: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 30, color: colors.textPrimary },
  never: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.dangerDark },
  kicker: { ...typography.label, fontSize: 12, color: colors.textSecondary },
  ours: { gap: 2, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.primaryLight },
  story: { paddingLeft: spacing.md, borderLeftWidth: 3, borderLeftColor: colors.textMuted },
  goldStory: { borderLeftColor: colors.primary },
  note: { paddingLeft: spacing.md, borderLeftWidth: 3, borderLeftColor: colors.border },
});
