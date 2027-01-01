import { useState } from "react";
import { BookRef } from "../BookRef";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Button, Card, Icon } from "../ui";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { stripPageRefs } from "../../lib/bookRefs";
import { toGeez } from "../../lib/geezNumerals";

// a value in the app's language: {en, ti, am} or a string that is the same in all three
export const pick = (value, lang) => (typeof value === "string" ? value : (value && (value[lang] || value.en)) || "");
const num = (n, lang) => (lang === "en" ? String(n) : toGeez(n));

// the text of one choice of a question, in the app's language, without the page it was taken from
export function choiceText(q, key, lang) {
  return stripPageRefs(pick(q.display[key], lang));
}

// what was asked, and (when `reveal`) the example with its labels
export function QuestionPrompt({ q, renderExample, reveal }) {
  const t = useT();
  if (q.kind === "label") {
    return (
      <>
        <Text style={styles.ask}>{t("agebab.quiz.askLabel", { w: q.example.words[q.target].w })}</Text>
        {renderExample(q.example, { labels: reveal, highlight: q.target, askAt: reveal ? undefined : q.target })}
      </>
    );
  }
  if (q.kind === "meaning") {
    return (
      <>
        <Text style={styles.ask}>{t("agebab.quiz.askMeaning")}</Text>
        {renderExample(q.example, { labels: reveal, bare: !reveal })}
      </>
    );
  }
  if (q.kind === "book") {
    return (
      <>
        {q.match ? <Text style={styles.count}>{t("agebab.quiz.bookMatch")}</Text> : null}
        {q.context ? <Text style={styles.context}>{q.context}</Text> : null}
        <Text style={styles.ask}>{q.q}</Text>
        <BookRef><Text style={styles.source}>{t("agebab.quiz.bookSource", { src: t(`agebab.src.${q.source}`), page: q.page })}</Text></BookRef>
      </>
    );
  }
  return <Text style={styles.ask}>{t("agebab.quiz.askWhat", { w: q.kind === "term" ? q.name : q.cell })}</Text>;
}

function Choice({ q, c, picked, onPick }) {
  const { lang } = useAppLanguage();
  const done = picked != null;
  const right = c === q.answer;
  const mine = c === picked;
  const state = done && right ? styles.choiceRight : done && mine ? styles.choiceWrong : null;
  return (
    <Pressable onPress={() => !done && onPick(c)} accessibilityRole="button" disabled={done}
      style={({ hovered }) => [styles.choice, state, !done && hovered && styles.choiceHover]}>
      <Text style={[q.kind === "label" ? styles.choiceLabel : styles.choiceText, state && styles.choiceTextDone]}>
        {choiceText(q, c, lang)}
      </Text>
      {done && right ? <Icon name="checkmark" size={20} color={colors.success} /> : null}
      {done && mine && !right ? <Icon name="close" size={20} color={colors.dangerDark} /> : null}
    </Pressable>
  );
}

// the quiz: one question at a time, the answer at once, then the score.
export function Quiz({ questions, review, renderExample, progress, lessonId, onBack, onLesson, onReview }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = questions[i];

  const choose = (c) => {
    setPicked(c);
    if (c === q.answer) setScore((s) => s + 1);
    progress.answer(q, c, { review });
  };
  const next = () => {
    if (i + 1 < questions.length) {
      setI(i + 1);
      setPicked(null);
    } else {
      if (!review && lessonId) progress.finish(lessonId, score, questions.length);
      setFinished(true);
    }
  };

  if (!questions.length) {
    return (
      <Card style={styles.card}>
        <Text style={styles.ask}>{t("agebab.quiz.none")}</Text>
        <Button variant="secondary" onPress={onBack}>{t("agebab.quiz.back")}</Button>
      </Card>
    );
  }

  if (finished) {
    const left = progress.mistakes.filter((m) => (review || !lessonId ? true : m.lesson === lessonId)).length;
    return (
      <Card style={[styles.card, styles.center]}>
        <Text style={styles.kicker}>{t("agebab.quiz.done")}</Text>
        <Text style={styles.big}>{t("agebab.quiz.score", { s: num(score, lang), n: num(questions.length, lang) })}</Text>
        <View style={styles.actions}>
          {left ? <Button onPress={onReview}>{t("agebab.quiz.reviewMistakes")}</Button> : null}
          <Button variant={left ? "secondary" : "primary"} onPress={onLesson || onBack}>{t(onLesson ? "agebab.quiz.backToLesson" : "agebab.quiz.back")}</Button>
        </View>
      </Card>
    );
  }

  const ok = picked === q.answer;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.kicker}>{review ? t("agebab.quiz.reviewing") : t("agebab.quiz.count", { i: num(i + 1, lang), n: num(questions.length, lang) })}</Text>
        {review ? <Text style={styles.count}>{t("agebab.quiz.count", { i: num(i + 1, lang), n: num(questions.length, lang) })}</Text> : null}
      </View>
      <View style={styles.bar}><View style={[styles.barFill, { width: `${((i + (picked != null ? 1 : 0)) / questions.length) * 100}%` }]} /></View>
      <QuestionPrompt q={q} renderExample={renderExample} reveal={false} />
      <View style={styles.choices}>
        {q.choices.map((c) => <Choice key={c} q={q} c={c} picked={picked} onPick={choose} />)}
      </View>
      {picked != null ? (
        <View style={[styles.verdict, ok ? styles.verdictRight : styles.verdictWrong]}>
          <Text style={[styles.verdictText, { color: ok ? colors.success : colors.dangerDark }]}>{ok ? t("agebab.quiz.right") : t("agebab.quiz.wrong")}</Text>
          {!ok || q.detail ? (
            <>
              <Text style={styles.kicker}>{t("agebab.quiz.rightAnswer")}</Text>
              <Text style={styles.choiceText}>{q.detail ? stripPageRefs(pick(q.detail[q.answer], lang)) : choiceText(q, q.answer, lang)}</Text>
            </>
          ) : null}
          {q.kind === "label" || q.kind === "meaning" ? (
            <>
              <Text style={styles.kicker}>{t("agebab.quiz.wholeExample")}</Text>
              {renderExample(q.example, { labels: true, highlight: q.kind === "label" ? q.target : undefined })}
            </>
          ) : null}
        </View>
      ) : null}
      {picked != null ? <Button onPress={next}>{t(i + 1 < questions.length ? "agebab.quiz.next" : "agebab.quiz.seeScore")}</Button> : null}
      <Pressable onPress={onBack} accessibilityRole="button" style={styles.leave}>
        <Text style={styles.leaveText}>{t("agebab.quiz.back")}</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  center: { alignItems: "center" },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  kicker: { ...typography.label, fontSize: 12, letterSpacing: 0.6, color: colors.textSecondary, textTransform: "uppercase" },
  count: { ...typography.caption, color: colors.textSecondary },
  bar: { height: 4, borderRadius: 2, backgroundColor: colors.borderMuted, overflow: "hidden" },
  barFill: { height: 4, backgroundColor: colors.primary },
  ask: { fontFamily: fontFamily.ethiopicBold, fontSize: 19, lineHeight: 30, color: colors.rubric },
  context: { ...typography.bodyEthiopic, fontSize: 15, lineHeight: 24, color: colors.textSecondary },
  source: { ...typography.caption, fontFamily: fontFamily.ethiopicRegular, color: colors.textSecondary },
  choices: { gap: spacing.sm },
  choice: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: 12, paddingHorizontal: spacing.md, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  choiceHover: { backgroundColor: colors.surfaceMuted, borderColor: colors.primary },
  choiceRight: { backgroundColor: colors.successLight, borderColor: colors.success },
  choiceWrong: { backgroundColor: colors.dangerLight, borderColor: colors.dangerDark },
  choiceText: { flex: 1, ...typography.bodyEthiopic, fontSize: 15, lineHeight: 24, color: colors.textPrimary },
  choiceLabel: { flex: 1, fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.rubric },
  choiceTextDone: { color: colors.textPrimary },
  verdict: { gap: 6, padding: spacing.md, borderRadius: radii.md },
  verdictRight: { backgroundColor: colors.successLight },
  verdictWrong: { backgroundColor: colors.dangerLight },
  verdictText: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 27 },
  big: { fontFamily: fontFamily.ethiopicBold, fontSize: 30, lineHeight: 42, color: colors.rubric, textAlign: "center" },
  actions: { gap: spacing.sm, alignSelf: "stretch" },
  leave: { alignSelf: "center", paddingVertical: 6 },
  leaveText: { ...typography.label, color: colors.textSecondary },
});
