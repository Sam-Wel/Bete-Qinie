import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Icon } from "../ui";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { PART_ORDER, afterAnswer, buildPractice, countLabel, isCellRight, shuffle } from "../../lib/learn";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { useFill } from "./Blocks";

// what a choice reads: a word, a part, a reading or a count
function useChoiceText() {
  const t = useT();
  const { lang } = useAppLanguage();
  return (c) => (c.w ? c.w[0] : c.part ? t(`part.${c.part}`) : c.reading ? t(`nibab.${c.reading}`) : c.n ? countLabel(c.n, lang) : t("learn.never"));
}

function Verdict({ right, children }) {
  const t = useT();
  return (
    <View accessibilityLiveRegion="polite" style={[styles.verdict, right ? styles.good : styles.bad]}>
      <Text style={[styles.verdictTitle, { color: right ? colors.success : colors.dangerDark }]}>{t(right ? "learn.right" : "learn.look")}</Text>
      {children}
    </View>
  );
}

// Choose one. Several may be right: any of them counts, and the others are named after.
function Choose({ q, onDone }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const fill = useFill();
  const textOf = useChoiceText();
  const [picked, setPicked] = useState(null);
  const [choices] = useState(() => (q.kind === "cell" ? q.choices.map((n) => ({ n, right: isCellRight(q, n) })) : q.choices.some((c) => c.n) ? q.choices.slice().sort((a, b) => a.n[0] - b.n[0] || a.n[1] - b.n[1]) : shuffle(q.choices)));
  const prompt = q.kind !== "cell" ? fill(q.prompt) : t(q.after ? "learn.cellAfter" : "learn.cell", { part: t(`part.${q.part}`), after: q.after && t(`bet.after.${q.after}`), reading: t(`nibab.${q.reading}`) });
  const mine = picked == null ? null : choices[picked];
  const others = choices.filter((c, i) => c.right && i !== picked).map(textOf).join(lang === "en" ? ", " : "፣ ");
  return (
    <>
      <Text style={styles.ask}>{prompt}</Text>
      <View style={styles.choices}>
        {choices.map((c, i) => {
          const on = mine && (c.right || i === picked);
          return (
            <Pressable key={i} disabled={Boolean(mine)} onPress={() => setPicked(i)} accessibilityRole="button"
              style={({ hovered }) => [styles.choice, on && (c.right ? styles.choiceGood : styles.choiceBad), !mine && hovered && styles.hover]}>
              <View style={styles.choiceBody}>
                <Text style={styles.choiceText}>{textOf(c)}</Text>
                {c.w ? <Text style={styles.small}>{`${t(`nibab.${c.w[1]}`)} ${countLabel([c.w[2], c.w[2]], lang)}`}</Text> : null}
              </View>
              {on ? <Icon name={c.right ? "checkmark" : "close"} size={20} color={c.right ? colors.success : colors.dangerDark} /> : null}
            </Pressable>
          );
        })}
      </View>
      {mine ? (
        <>
          <Verdict right={mine.right}>
            {mine.why ? <Text style={styles.why}>{fill(mine.why)}</Text> : null}
            {others ? <Text style={styles.why}>{t(mine.right ? "learn.also" : "learn.answer", { list: others })}</Text> : null}
            {mine.right ? null : <Text style={styles.small}>{t("learn.comesBack")}</Text>}
          </Verdict>
          <Button onPress={() => onDone(Boolean(mine.right))}>{t("learn.nextQuestion")}</Button>
        </>
      ) : null}
    </>
  );
}

// Tap the pieces in their order. A slip is mended on the spot, and brings the question back once.
function Order({ q, form, again, onDone }) {
  const t = useT();
  const fill = useFill();
  const answer = q.items === "parts" ? PART_ORDER.map((p) => t(`part.${p}`)) : form.examples[q.example].grid.flat().map((w) => w[0]);
  const [tiles] = useState(() => shuffle(answer.map((_, i) => i)));
  const [placed, setPlaced] = useState([]);
  const [wrong, setWrong] = useState(null); // the piece just tapped out of turn
  const [missed, setMissed] = useState(false);
  const done = placed.length === answer.length;
  const tap = (i) => {
    if (i === placed.length) {
      setPlaced([...placed, i]);
      setWrong(null);
    } else {
      setWrong(i);
      setMissed(true);
    }
  };
  return (
    <>
      <Text style={styles.ask}>{fill(q.prompt)}</Text>
      <View style={styles.slots}>
        {answer.map((a, i) => (
          <View key={i} style={[styles.slot, i < placed.length && styles.slotFull]}>
            <Text style={styles.choiceText}>{i < placed.length ? a : "…"}</Text>
          </View>
        ))}
      </View>
      {done ? (
        <>
          <Verdict right={!missed}>
            <Text style={styles.why}>{fill(q.why)}</Text>
            {missed && !again ? <Text style={styles.small}>{t("learn.comesBack")}</Text> : null}
          </Verdict>
          <Button onPress={() => onDone(!missed)}>{t("learn.nextQuestion")}</Button>
        </>
      ) : (
        <>
        {wrong != null ? <Text accessibilityLiveRegion="polite" style={styles.why}>{t("learn.notYet", { w: answer[wrong] })}</Text> : null}
        <View style={styles.tiles}>
          {tiles.filter((i) => !placed.includes(i)).map((i) => (
            <Pressable key={i} onPress={() => tap(i)} accessibilityRole="button" style={({ hovered }) => [styles.tile, wrong === i && styles.choiceBad, hovered && styles.hover]}>
              <Text style={styles.choiceText}>{answer[i]}</Text>
            </Pressable>
          ))}
        </View>
        </>
      )}
    </>
  );
}

// One sitting: every question until it has been answered rightly once (an ordering, two rounds at most).
export function Practice({ lesson, form, onFinish }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [queue, setQueue] = useState(() => buildPractice(lesson, form));
  const [turn, setTurn] = useState(0);
  const [missed, setMissed] = useState(() => new Set());
  const q = queue[0];
  const again = missed.has(q?.id);
  const done = (right) => {
    const miss = right ? missed : new Set(missed).add(q.id);
    const rest = afterAnswer(queue, right, again);
    setMissed(miss);
    setQueue(rest);
    setTurn(turn + 1);
    if (!rest.length) onFinish(miss.size);
  };
  if (!q) return null;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.small}>{again ? t("learn.again") : t("learn.practice")}</Text>
        <Text style={styles.small}>{t("learn.left", { n: countLabel([queue.length, queue.length], lang) })}</Text>
      </View>
      {q.kind === "order" ? <Order key={turn} q={q} form={form} again={again} onDone={done} /> : <Choose key={turn} q={q} onDone={done} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  head: { flexDirection: "row", justifyContent: "space-between" },
  small: { ...typography.caption, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  ask: { fontFamily: fontFamily.ethiopicBold, fontSize: 19, lineHeight: 31, color: colors.textPrimary },
  choices: { gap: spacing.sm },
  choice: { flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 52, paddingVertical: 8, paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  choiceBody: { flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: spacing.sm },
  choiceGood: { backgroundColor: colors.successLight, borderColor: colors.success },
  choiceBad: { backgroundColor: colors.dangerLight, borderColor: colors.dangerDark },
  hover: { borderColor: colors.primary },
  choiceText: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 29, color: colors.textPrimary },
  verdict: { gap: 6, padding: spacing.md, borderRadius: radii.md },
  good: { backgroundColor: colors.successLight },
  bad: { backgroundColor: colors.dangerLight },
  verdictTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 27 },
  why: { ...typography.bodyEthiopic, fontSize: 15, lineHeight: 25, color: colors.textPrimary },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  slot: { minWidth: 44, alignItems: "center", paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.sm, borderWidth: 1, borderStyle: "dashed", borderColor: colors.border },
  slotFull: { borderStyle: "solid", borderColor: colors.success, backgroundColor: colors.successLight },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  tile: { minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceMuted },
});
