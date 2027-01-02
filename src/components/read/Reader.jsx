import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { recordActivity } from "../../hooks/useActivity";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { markLessonDone } from "../../hooks/useLearn";
import { countLabel, pick } from "../../lib/learn";
import { VERSES, explained, layout, readKey, stepsOf } from "../../lib/reader";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { BookRef, usePlainRefs } from "../BookRef";
import { Practice } from "../learn/Practice";
import { Button, Card, Icon } from "../ui";

const READING_COLOR = { tenesh: colors.readTenesh, tetay: colors.readTetay, seyaf: colors.readSeyaf, wedaqi: colors.readWedaqi };
const SIDE_COLOR = { werq: colors.readSeyaf, sem: colors.readTetay };

// The verse. What its words show depends on the step: their ሙያ, their side, or their reading
function Verse({ verse, step, at, hidden, onWord }) {
  const { lang } = useAppLanguage();
  if (!verse.notes) return <View style={styles.verse}>{verse.lines.map((l, i) => <Text key={i} style={styles.line}>{l}</Text>)}</View>;
  const readings = verse.ex.grid?.flat().map((c) => c[1]);
  const tapped = step === "words" || step === "muya";
  return (
    <View style={styles.verse}>
      {layout(verse).map((rows, n) => (
        <View key={n} style={styles.rows}>
          {rows.map((row, r) => (
            <View key={r} style={styles.row}>
              {row.map((w) => {
                const on = tapped && at === w.i;
                const color = (step === "wax" || step === "story") && w.side ? SIDE_COLOR[w.side] : step === "measure" && readings ? READING_COLOR[readings[w.i]] : colors.textPrimary;
                const body = (
                  <>
                    <Text style={[styles.geez, { color }]}>{w.g}</Text>
                    {step === "muya" ? <Text style={styles.label}>{hidden && !on ? "· · ·" : pick(w.short, lang)}</Text> : null}
                    {step === "wax" && w.side ? <Text style={[styles.label, { color }]}>{w.side === "werq" ? "ወርቅ" : "ሰም"}</Text> : null}
                  </>
                );
                return tapped ? (
                  <Pressable key={w.i} onPress={() => onWord(w.i)} accessibilityRole="button" accessibilityState={{ selected: on }} aria-pressed={on} style={({ hovered }) => [styles.word, hovered && styles.hover, on && styles.wordOn]}>{body}</Pressable>
                ) : <View key={w.i} style={styles.word}>{body}</View>;
              })}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function Guess({ verse, onGuess }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const guesses = verse.notes?.guesses || [];
  return (
    <View style={styles.part}>
      <Text style={styles.ask} accessibilityRole="header">{t("read.guessAsk")}</Text>
      <Text style={styles.soft}>{t("read.guessHow")}</Text>
      {guesses.map((g, i) => (
        <Pressable key={i} onPress={() => onGuess(i)} accessibilityRole="button" style={({ hovered }) => [styles.choice, hovered && styles.hover]}>
          <Text style={styles.body}>{pick(g, lang)}</Text>
        </Pressable>
      ))}
      <Button variant={guesses.length ? "secondary" : undefined} onPress={() => onGuess(null)}>{t(guesses.length ? "read.noGuess" : "read.guessed")}</Button>
    </View>
  );
}

// what the verse says (ትግርኛ and English are our drafts)
function Meaning({ verse }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const plain = usePlainRefs();
  return (
    <View>
      <Text style={styles.body}>{plain(pick(verse.ex.tr, lang))}</Text>
      {verse.caveat?.meaning ? <Text style={styles.soft}>{pick(verse.caveat, lang)}</Text> : null}
      {lang !== "am" ? <Text style={styles.label2}>{t("bet.draft")}</Text> : null}
    </View>
  );
}

function Words({ verse, word }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [whole, setWhole] = useState(false);
  return (
    <View style={styles.part}>
      <Text style={styles.soft}>{t("read.tapWord")}</Text>
      <Card style={styles.card}>
        <Text style={styles.big}>{word.g}</Text>
        <Text style={styles.strong}>{pick(word.tr, lang)}</Text>
        <Text style={styles.soft}>{pick(word.form, lang)}</Text>
      </Card>
      <Button variant="secondary" onPress={() => setWhole((x) => !x)}>{t(whole ? "read.hideWhole" : "read.showWhole")}</Button>
      {whole ? <Meaning verse={verse} /> : null}
    </View>
  );
}

function Muya({ word, hidden, onHide }) {
  const t = useT();
  const { lang } = useAppLanguage();
  return (
    <View style={styles.part}>
      <Text style={styles.soft}>{t("read.muyaHow")}</Text>
      {word ? <Card style={styles.card}>
        {word.muya.map((x, i) => (
          <View key={i}>
            <Text style={styles.strong}><Text style={styles.red}>{x.g}</Text>{` · ${pick(x.name, lang)}`}</Text>
            <Text style={styles.soft}>{pick(x.what, lang)}</Text>
          </View>
        ))}
      </Card> : null}
      <Button variant="secondary" onPress={onHide}>{t(hidden ? "read.showMuya" : "read.hideMuya")}</Button>
    </View>
  );
}

function Wax({ notes }) {
  const t = useT();
  const { lang } = useAppLanguage();
  return (
    <View style={styles.part}>
      <Text style={styles.body}>{pick(notes.waxHow, lang)}</Text>
      {notes.pairs.map(([wax, gold], i) => (
        <Card key={i} style={styles.pair}>
          <View style={styles.side}>
            <Text style={[styles.sideName, { color: SIDE_COLOR.sem }]}>ሰም</Text>
            <Text style={styles.body}>{pick(wax, lang)}</Text>
          </View>
          <View accessible accessibilityRole="image" accessibilityLabel={t("read.stands")}><Icon name="arrow-forward" size={18} color={colors.textMuted} /></View>
          <View style={styles.side}>
            <Text style={[styles.sideName, { color: SIDE_COLOR.werq }]}>ወርቅ</Text>
            <Text style={styles.body}>{pick(gold, lang)}</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

function Story({ verse, guess }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const plain = usePlainRefs();
  const { ex, notes } = verse;
  const tell = (title, text, color) => (
    <View>
      <Text style={[styles.tellTitle, color && { color }]} accessibilityRole="header">{title}</Text>
      <Text style={styles.body}>{plain(text)}</Text>
    </View>
  );
  return (
    <Card style={styles.card}>
      {guess != null ? <Text style={styles.soft}>{t("read.yourGuess", { text: pick(notes.guesses[guess], lang) })}</Text> : null}
      {tell(t("read.saysSem"), pick(ex.sem, lang), SIDE_COLOR.sem)}
      {tell(t("read.saysWerq"), pick(ex.werq, lang), SIDE_COLOR.werq)}
      {verse.caveat && !verse.caveat.meaning ? <Text style={styles.soft}>{pick(verse.caveat, lang)}</Text> : null}
      {notes ? tell(t(notes.why.title), pick(notes.why.text, lang)) : null}
    </Card>
  );
}

function Measure({ verse }) {
  const t = useT();
  const { lang } = useAppLanguage();
  return (
    <Card style={styles.card}>
      <Text style={styles.body}>{t("read.measureHow")}</Text>
      {verse.ex.grid.map((line, i) => (
        <View key={i} style={styles.bars}>
          {line.map(([, reading, count], k) => (
            <View key={k} style={[styles.barCell, { flexGrow: count }]}>
              <View style={[styles.bar, { backgroundColor: READING_COLOR[reading] }]}><Text style={styles.barText}>{countLabel([count, count], lang)}</Text></View>
              <Text style={[styles.label, { color: READING_COLOR[reading] }]}>{t(`nibab.${reading}`)}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text style={styles.soft}>{t("read.rhyme", { l: verse.ex.bet })}</Text>
    </Card>
  );
}

// One ቅኔ, opened little by little: a guess, then the steps that something stands behind (stepsOf)
export function Reader({ verse, onOpen }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const steps = stepsOf(verse);
  const [step, setStep] = useState("guess"); // guess → the steps → done
  const [guess, setGuess] = useState(null);
  const [at, setAt] = useState(0);
  const [hidden, setHidden] = useState(false);
  const { notes, ex, type } = verse;
  const n = steps.indexOf(step);
  const finish = (missed) => {
    markLessonDone(readKey(verse), missed);
    recordActivity("learn");
    setStep("done");
  };
  const restart = () => {
    setGuess(null);
    setAt(0);
    setHidden(false);
    setStep("guess");
  };
  const next = steps[n + 1];
  const another = VERSES[(VERSES.indexOf(verse) + 1) % VERSES.length];
  return (
    <>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text style={styles.soft}>{`${type.name} · ${verse.author ? t("read.by", { name: verse.author }) : t("read.noAuthor")}`}</Text>
          <Text style={styles.title} accessibilityRole="header">{verse.title}</Text>
        </View>
        {notes?.zema ? (
          <Pressable onPress={() => router.push(`/zema/${notes.zema}`)} accessibilityRole="link" style={({ hovered }) => [styles.hear, hovered && styles.hover]}>
            <Icon name="play" size={15} color={colors.primaryDark} />
            <Text style={styles.link}>{t("read.hear")}</Text>
          </Pressable>
        ) : null}
      </View>
      <BookRef><Text style={styles.soft}>{notes?.ref || `ቅኔ ቍንቍኔ ${[].concat(ex.page || []).join("–")}`}</Text></BookRef>
      <Card style={styles.verseCard}><Verse verse={verse} step={step} at={step === "words" ? at ?? 0 : at} hidden={hidden} onWord={setAt} /></Card>

      {n >= 0 ? (
        <View style={styles.tabs}>
          {steps.filter((s) => s !== "ask").map((s) => (
            <Pressable key={s} onPress={() => setStep(s)} accessibilityRole="button" accessibilityState={{ selected: s === step }} aria-pressed={s === step} style={({ hovered }) => [styles.tab, hovered && styles.hover, s === step && styles.tabOn]}>
              <Text style={[styles.tabText, s === step && styles.tabTextOn]}>{t(`read.step.${s}`)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {step === "guess" ? <Guess verse={verse} onGuess={(g) => { setGuess(g); setStep(steps[0]); }} /> : null}
      {step === "words" ? <Words verse={verse} word={notes.words[at ?? 0]} /> : null}
      {step === "meaning" ? <View style={styles.part}><Meaning verse={verse} />{explained(verse) ? null : <Text style={styles.soft}>{t("read.notYet")}</Text>}</View> : null}
      {step === "muya" ? <Muya word={notes.words[at]} hidden={hidden} onHide={() => { setHidden(!hidden); setAt(hidden ? 0 : null); }} /> : null}
      {step === "wax" ? <Wax notes={notes} /> : null}
      {step === "story" ? <Story verse={verse} guess={guess} /> : null}
      {step === "measure" ? <Measure verse={verse} /> : null}
      {step === "ask" ? <Practice lesson={notes} onFinish={finish} /> : null}

      {n >= 0 ? (
        <View style={styles.nav}>
          <View style={styles.flex}><Button variant="secondary" onPress={() => setStep(steps[n - 1] || "guess")}>{t("read.prev")}</Button></View>
          {step === "ask" ? null : <View style={styles.wide}><Button onPress={() => (next ? setStep(next) : finish(0))}>{next ? t("read.next", { name: t(`read.step.${next}`) }) : t("read.finish")}</Button></View>}
        </View>
      ) : null}

      {step === "done" ? (
        <Card style={styles.card}>
          <Text style={styles.ask}>{t("read.doneTitle")}</Text>
          <Text style={styles.body}>{t("read.doneWhat")}</Text>
          <Button onPress={() => onOpen(another.id)}>{t("read.another", { name: another.title })}</Button>
          <Button variant="secondary" onPress={restart}>{t("read.again")}</Button>
          <Pressable onPress={() => router.push({ pathname: "/bet", params: { t: type.id } })} accessibilityRole="link" style={styles.linkRow}><Text style={styles.link}>{t("read.form", { name: type.name })}</Text></Pressable>
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  wide: { flex: 2 },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  title: { fontFamily: fontFamily.ethiopicBold, fontSize: 27, lineHeight: 41, color: colors.rubric },
  hear: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.borderGold },
  link: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.primaryDark },
  linkRow: { minHeight: 44, justifyContent: "center" },
  verseCard: { paddingHorizontal: spacing.sm },
  verse: { gap: spacing.lg },
  rows: { gap: 4 },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 4 },
  word: { alignItems: "center", minHeight: 46, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.md, borderWidth: 1, borderColor: "transparent" },
  wordOn: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  geez: { fontFamily: fontFamily.ethiopicBold, fontSize: 24, lineHeight: 38 },
  line: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 35, color: colors.textPrimary, textAlign: "center" },
  label: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 20, color: colors.textSecondary, textAlign: "center" },
  label2: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 20, color: colors.textSecondary },
  tabs: { flexDirection: "row", gap: 4 },
  tab: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderBottomWidth: 3, borderBottomColor: colors.border },
  tabOn: { borderBottomColor: colors.primary },
  tabText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 20, color: colors.textSecondary, textAlign: "center" },
  tabTextOn: { color: colors.textPrimary },
  part: { gap: spacing.md },
  card: { gap: spacing.md },
  ask: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 32, color: colors.textPrimary },
  choice: { minHeight: 52, justifyContent: "center", paddingVertical: 8, paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  hover: { backgroundColor: colors.surfaceMuted },
  body: { ...typography.bodyEthiopic, fontSize: 17, lineHeight: 28, color: colors.textPrimary },
  soft: { ...typography.bodyEthiopic, fontSize: 15, lineHeight: 25, color: colors.textSecondary },
  strong: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 30, color: colors.textPrimary },
  big: { fontFamily: fontFamily.ethiopicBold, fontSize: 26, lineHeight: 40, color: colors.rubric },
  red: { color: colors.rubric },
  pair: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  side: { flex: 1 },
  sideName: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 22 },
  tellTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 28, color: colors.textPrimary },
  bars: { flexDirection: "row", gap: 3 },
  barCell: { flexBasis: 0, minWidth: 46, gap: 2 },
  bar: { height: 36, borderRadius: radii.sm, alignItems: "center", justifyContent: "center" },
  barText: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 28, color: colors.surface },
  nav: { flexDirection: "row", gap: spacing.md },
});
