import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Icon, TextField } from "../ui";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { saveMade, useLearn } from "../../hooks/useLearn";
import { MAKE_FIELDS, PART_ORDER, afterAnswer, buildPractice, countLabel, isCellRight, madeLine, mayPlace, pick, shuffle } from "../../lib/learn";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { useFill } from "./Blocks";

// what a choice reads: a text, a word, a part, a reading or a count
function useChoiceText() {
  const t = useT();
  const { lang } = useAppLanguage();
  return (c) => (c.text ? pick(c.text, lang) : c.w ? c.w[0] : c.part ? t(`part.${c.part}`) : c.reading ? t(`nibab.${c.reading}`) : c.n ? countLabel(c.n, lang) : t("learn.never"));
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
  const { lang } = useAppLanguage();
  const fill = useFill();
  const answer = Array.isArray(q.items) ? q.items.map((x) => pick(x, lang)) : q.items === "parts" ? PART_ORDER.map((p) => t(`part.${p}`)) : form.examples[q.example].grid.flat().map((w) => w[0]);
  const orders = q.orders || [answer.map((_, i) => i)];
  const [tiles] = useState(() => shuffle(answer.map((_, i) => i)));
  const [placed, setPlaced] = useState([]);
  const [wrong, setWrong] = useState(null); // the piece just tapped out of turn
  const [missed, setMissed] = useState(false);
  const done = placed.length === answer.length;
  const tap = (i) => {
    if (mayPlace(orders, placed, i)) {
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
        {answer.map((_, i) => (
          <View key={i} style={[styles.slot, i < placed.length && styles.slotFull]}>
            <Text style={styles.choiceText}>{i < placed.length ? answer[placed[i]] : "…"}</Text>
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

// Tap every word that answers the prompt, then check them together.
function Mark({ q, onDone }) {
  const t = useT();
  const fill = useFill();
  const [on, setOn] = useState(() => new Set());
  const [checked, setChecked] = useState(false);
  const right = q.words.every((w, i) => Boolean(w.on) === on.has(i));
  const tap = (i) => {
    const next = new Set(on);
    if (!next.delete(i)) next.add(i);
    setOn(next);
  };
  return (
    <>
      <Text style={styles.ask}>{fill(q.prompt)}</Text>
      <View style={styles.tiles}>
        {q.words.map((w, i) => (
          <Pressable key={i} disabled={checked} onPress={() => tap(i)} accessibilityRole="checkbox" accessibilityState={{ checked: on.has(i) }} aria-checked={on.has(i)}
            style={({ hovered }) => [styles.tile, on.has(i) && styles.tileOn, !checked && hovered && styles.hover, checked && (w.on ? styles.choiceGood : on.has(i) && styles.choiceBad)]}>
            <Text style={styles.choiceText}>{w.g}</Text>
            {checked && (w.on || on.has(i)) ? <Icon name={w.on ? "checkmark" : "close"} size={18} color={w.on ? colors.success : colors.dangerDark} /> : null}
          </Pressable>
        ))}
      </View>
      {checked ? (
        <>
          <Verdict right={right}>
            <Text style={styles.why}>{fill(q.why)}</Text>
            {right ? null : <Text style={styles.small}>{t("learn.comesBack")}</Text>}
          </Verdict>
          <Button onPress={() => onDone(right)}>{t("learn.nextQuestion")}</Button>
        </>
      ) : <Button disabled={!on.size} onPress={() => setChecked(true)}>{t("learn.check")}</Button>}
    </>
  );
}

// Each left word in turn: tap its partner. A slip is mended on the spot, and brings the question back once.
function Match({ q, again, onDone }) {
  const t = useT();
  const fill = useFill();
  const [tiles] = useState(() => shuffle(q.pairs.map((_, i) => i)));
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState(null);
  const [missed, setMissed] = useState(false);
  const done = at === q.pairs.length;
  const tap = (i) => {
    setWrong(i === at ? null : i);
    if (i === at) setAt(at + 1);
    else setMissed(true);
  };
  return (
    <>
      <Text style={styles.ask}>{fill(q.prompt)}</Text>
      <View style={styles.choices}>
        {q.pairs.map(([a, b], i) => (
          <View key={i} style={[styles.pair, i === at && styles.pairNow, i < at && styles.choiceGood]}>
            <Text style={[styles.choiceText, styles.pairSide]}>{fill(a)}</Text>
            <Text style={[styles.choiceText, styles.pairSide]}>{i < at ? fill(b) : i === at ? "?" : ""}</Text>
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
          {wrong != null ? <Text accessibilityLiveRegion="polite" style={styles.why}>{t("learn.notPair", { w: fill(q.pairs[wrong][1]) })}</Text> : null}
          <View style={styles.tiles}>
            {tiles.filter((i) => i >= at).map((i) => (
              <Pressable key={i} onPress={() => tap(i)} accessibilityRole="button" style={({ hovered }) => [styles.tile, wrong === i && styles.choiceBad, hovered && styles.hover]}>
                <Text style={styles.choiceText}>{fill(q.pairs[i][1])}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </>
  );
}

// A line of the learner's own in the pattern of ዮሐንስ ወይን ፍሬ ወንጌል ፈረየ. The app only sets the words
// in their places; whether the line is good the learner checks with the questions.
function Make({ q, onDone }) {
  const t = useT();
  const fill = useFill();
  const { made } = useLearn();
  const [edits, setEdits] = useState({});
  const [ticks, setTicks] = useState(() => new Set());
  const fields = { ...made[q.id], ...edits };
  const line = madeLine(fields);
  // a line kept before stays kept; a half-typed one is saved for next time
  const putOff = () => {
    const kept = madeLine(made[q.id]);
    if (!kept && Object.keys(edits).length) saveMade(q.id, fields);
    onDone(true, !kept);
  };
  const tick = (i) => {
    const next = new Set(ticks);
    if (!next.delete(i)) next.add(i);
    setTicks(next);
  };
  return (
    <>
      <Text style={styles.ask}>{fill(q.prompt)}</Text>
      {["goldWho", "goldWhat", "waxWho", "waxWhat", "waxVerb"].map((f) => (
        <TextField key={f} label={t(`learn.make.${f}`)} accessibilityLabel={t(`learn.make.${f}`)} value={fields[f] || ""} maxLength={40} autoCapitalize="none" autoComplete="off"
          onChangeText={(v) => { setEdits({ ...edits, [f]: v }); setTicks(new Set()); }} />
      ))}
      {line ? (
        <>
          <View style={styles.made}>
            <Text style={styles.small}>{t("learn.make.line")}</Text>
            <Text style={styles.madeLine}>{line}</Text>
          </View>
          <Text style={styles.why}>{t("learn.make.checks")}</Text>
          <View style={styles.choices}>
            {q.checks.map((c, i) => (
              <Pressable key={i} onPress={() => tick(i)} accessibilityRole="checkbox" accessibilityState={{ checked: ticks.has(i) }} aria-checked={ticks.has(i)}
                style={({ hovered }) => [styles.choice, ticks.has(i) && styles.choiceGood, hovered && styles.hover]}>
                <Text style={[styles.why, styles.choiceBody]}>{fill(c)}</Text>
                {ticks.has(i) ? <Icon name="checkmark" size={20} color={colors.success} /> : null}
              </Pressable>
            ))}
          </View>
          <Text style={styles.small}>{t("learn.make.honest")}</Text>
          <Button onPress={() => { saveMade(q.id, Object.fromEntries(MAKE_FIELDS.map((f) => [f, fields[f].trim()]))); onDone(true); }}>{t("learn.make.keep")}</Button>
        </>
      ) : null}
      <Button variant="secondary" onPress={putOff}>{t("learn.make.later")}</Button>
    </>
  );
}

// Make a form: the letters that never change stand there, the rest is tapped in order, then checked
function Spell({ q, onDone }) {
  const t = useT();
  const fill = useFill();
  const [put, setPut] = useState([]);
  const [checked, setChecked] = useState(false);
  const right = put.join("") === q.answer.join("");
  return (
    <>
      <Text style={styles.ask}>{fill(q.prompt)}</Text>
      <View style={[styles.made, checked && (right ? styles.good : styles.bad)]}>
        <Text accessibilityLiveRegion="polite" style={styles.spelled}>{`${q.given}${put.join("")}${checked ? "" : "…"}`}</Text>
      </View>
      {checked ? (
        <>
          <Verdict right={right}>
            {right ? null : <Text style={styles.why}>{t("learn.answer", { list: q.given + q.answer.join("") })}</Text>}
            <Text style={styles.why}>{fill(q.why)}</Text>
            {right ? null : <Text style={styles.small}>{t("learn.comesBack")}</Text>}
          </Verdict>
          <Button onPress={() => onDone(right)}>{t("learn.nextQuestion")}</Button>
        </>
      ) : (
        <>
          <View style={styles.tiles}>
            {q.tray.map((ch) => (
              <Pressable key={ch} disabled={put.length > 2} onPress={() => setPut([...put, ch])} accessibilityRole="button" style={({ hovered }) => [styles.tile, hovered && styles.hover]}>
                <Text style={styles.choiceText}>{ch}</Text>
              </Pressable>
            ))}
          </View>
          <Button variant="secondary" disabled={!put.length} onPress={() => setPut(put.slice(0, -1))}>{t("learn.undo")}</Button>
          <Button disabled={!put.length} onPress={() => setChecked(true)}>{t("learn.check")}</Button>
        </>
      )}
    </>
  );
}

const KINDS = { spell: Spell, order: Order, mark: Mark, match: Match, make: Make };

// One sitting: every question until it has been answered rightly once (an ordering, two rounds at most).
export function Practice({ lesson, form, onFinish }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [queue, setQueue] = useState(() => buildPractice(lesson, form));
  const [turn, setTurn] = useState(0);
  const [missed, setMissed] = useState(() => new Set());
  const [later, setLater] = useState(false); // the learner's own line was put off: the lesson stays open
  const q = queue[0];
  const again = missed.has(q?.id);
  const done = (right, putOff = false) => {
    const miss = right ? missed : new Set(missed).add(q.id);
    const rest = afterAnswer(queue, right, again);
    setMissed(miss);
    setQueue(rest);
    setTurn(turn + 1);
    if (putOff) setLater(true);
    if (!rest.length) onFinish(miss.size, later || putOff);
  };
  if (!q) return null;
  const Question = KINDS[q.kind] || Choose;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.small}>{again ? t("learn.again") : t("learn.practice")}</Text>
        <Text style={styles.small}>{t("learn.left", { n: countLabel([queue.length, queue.length], lang) })}</Text>
      </View>
      <Question key={turn} q={q} form={form} again={again} onDone={done} />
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
  tileOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  pair: { flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 48, paddingVertical: 6, paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.borderMuted },
  pairNow: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  pairSide: { flex: 1 },
  made: { gap: 2, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.primaryLight },
  spelled: { fontFamily: fontFamily.ethiopicBold, fontSize: 30, lineHeight: 48, color: colors.textPrimary, textAlign: "center" },
  madeLine: { fontFamily: fontFamily.ethiopicBold, fontSize: 23, lineHeight: 38, color: colors.rubric },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  tile: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceMuted },
});
