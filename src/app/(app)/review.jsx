import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useWordProgress } from "../../context/WordProgressContext";
import { useVerbBank } from "../../hooks/useVerbBank";
import { supabase } from "../../lib/supabaseClient";
import { applyAnswer, dueQueue, inReview, reviewSummary, startOfDay, stateOf } from "../../lib/verbQuiz";
import { ScreenContainer, Button } from "../../components/ui";
import { ReportMistake } from "../../components/ReportMistake";
import { useNow } from "../../lib/appResume";
import { BonePage } from "../../components/ui/Skeleton";
import { languageName } from "../../components/WordCard";
import { CleanupCard } from "../../components/today/CleanupCard";
import { reviewPlan } from "../../lib/daily";
import { STATE_COLORS, scriptFont, shared } from "../../components/verbQuiz/shared";
import { Harag } from "../../components/manuscript/Harag";
import { FolioTurn } from "../../components/manuscript/FolioTurn";
import { useLabPiece } from "../../hooks/useLab";
import { colors, fontFamily, radii, shadows, spacing, typography } from "../../theme";
import { dateLocale } from "../../i18n";
import { appLanguageNow, tNow, useT } from "../../hooks/useAppLanguage";

const DAY = 24 * 3600 * 1000;

function whenLabel(time, now = Date.now()) {
  if (time == null) return "—";
  if (time <= now) return tNow("when.today");
  const days = Math.round((startOfDay(time) - startOfDay(now)) / DAY);
  if (days <= 1) return tNow("when.tomorrow");
  if (days < 7) return tNow("when.inDays", { n: days });
  return new Date(time).toLocaleDateString(dateLocale(appLanguageNow()), { month: "short", day: "numeric" });
}

// Words that aren't verbs (saved from the Dictionary) aren't in the verb bank,
// so their text is looked up by id.
function useWordTexts(ids, bank) {
  const [texts, setTexts] = useState({});
  const missing = useMemo(
    () => (bank ? ids.filter((id) => !bank.byId[id] && !(id in texts)) : []),
    [ids, bank, texts]
  );
  useEffect(() => {
    if (!missing.length) return;
    let cancelled = false;
    supabase
      .from("words")
      .select("word_id, word")
      .in("word_id", missing.slice(0, 500))
      .then(({ data }) => {
        if (cancelled) return;
        const found = Object.fromEntries((data || []).map((w) => [w.word_id, w.word.trim()]));
        setTexts((current) => ({ ...current, ...Object.fromEntries(missing.map((id) => [id, found[id] ?? null])) }));
      });
    return () => {
      cancelled = true;
    };
  }, [missing]);
  return (id) => bank?.byId[id]?.word ?? texts[id] ?? null;
}

function Card({ wordId, word, onAnswer, stat }) {
  const t = useT();
  const pageTurn = useLabPiece("pageTurn");
  const [shown, setShown] = useState(false);
  const [translations, setTranslations] = useState(null);
  const [examples, setExamples] = useState([]);
  const [languageNames, setLanguageNames] = useState({});

  useEffect(() => {
    supabase
      .from("languages")
      .select("*")
      .then(({ data }) => setLanguageNames(Object.fromEntries((data || []).map((l) => [l.language_code, l.language_name]))));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setShown(false);
    setTranslations(null);
    setExamples([]);
    (async () => {
      const { data } = await supabase.rpc("get_translations", { search_word: word, language: "gz" });
      if (cancelled) return;
      setTranslations(data || []);
      if (data?.length) {
        const { data: sewasew } = await supabase
          .from("sewasew")
          .select("sewasew_id, sewasew_text")
          .in("word_id", [...new Set(data.map((t) => t.word_id))]);
        if (!cancelled) setExamples(sewasew || []);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [word]);

  const grouped = Object.entries(
    (translations || []).reduce((acc, t) => {
      (acc[t.target_language] = acc[t.target_language] || []).push(t.translated_word);
      return acc;
    }, {})
  );

  // What each answer would do to the next review, so the choice is concrete.
  const ifRight = whenLabel(applyAnswer(stat, true).due);
  const ifEasy = whenLabel(applyAnswer(stat, true, Date.now(), { easy: true }).due);
  const ifWrong = whenLabel(applyAnswer(stat, false).due);

  const Box = pageTurn ? FolioTurn : View;
  return (
    <Box style={[shared.card, styles.card]}>
      <Harag thickness={12} />
      <Text style={styles.cardWord}>{word}</Text>
      {!shown ? (
        <>
          <Text style={shared.hint}>{t("review.say")}</Text>
          <Button onPress={() => setShown(true)} style={styles.wide}>
            {t("review.show")}
          </Button>
        </>
      ) : translations == null ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          <View style={styles.answer}>
            {grouped.length ? (
              grouped.map(([code, words]) => (
                <Text key={code} style={styles.answerLine}>
                  <Text style={styles.answerLang}>{languageName(code, languageNames[code])}  </Text>
                  <Text style={scriptFont(words[0])}>{words.join(", ")}</Text>
                </Text>
              ))
            ) : (
              <Text style={shared.hint}>{t("review.noTranslations")}</Text>
            )}
            {examples.slice(0, 2).map((e) => (
              <Text key={e.sewasew_id} style={styles.example}>
                {e.sewasew_text}
              </Text>
            ))}
          </View>
          <View style={styles.answerButtons}>
            <Pressable style={[styles.choice, styles.choiceWrong]} onPress={() => onAnswer(false)}>
              <Text style={[styles.choiceTitle, { color: colors.accentDark }]}>{t("review.didntKnow")}</Text>
              <Text style={styles.choiceSub}>{t("review.again", { when: ifWrong })}</Text>
            </Pressable>
            <Pressable style={[styles.choice, styles.choiceRight]} onPress={() => onAnswer(true)}>
              <Text style={[styles.choiceTitle, { color: colors.success }]}>{t("review.gotIt")}</Text>
              <Text style={styles.choiceSub}>{t("review.nextAt", { when: ifRight })}</Text>
            </Pressable>
            <Pressable style={[styles.choice, styles.choiceEasy]} onPress={() => onAnswer(true, true)}>
              <Text style={[styles.choiceTitle, { color: colors.primaryDark }]}>{t("review.easy")}</Text>
              <Text style={styles.choiceSub}>{t("review.nextAt", { when: ifEasy })}</Text>
            </Pressable>
          </View>
          {wordId ? <ReportMistake wordId={wordId} word={word} /> : null}
        </>
      )}
    </Box>
  );
}

// ክለሳ: the daily review. Whatever is due today, from the games, ግሲ ፈተና and
// words saved by hand, as recall cards; every answer moves the same record.
export default function Review() {
  const t = useT();
  const progress = useWordProgress();
  const { bank } = useVerbBank();
  const [session, setSession] = useState(null); // { queue, index, right }
  const [done, setDone] = useState(null);

  const { stats } = progress;
  const now = useNow(); // a new day, or coming back, brings in what has fallen due since
  const summary = reviewSummary(stats, Math.max(now, Date.now()));
  const savedIds = useMemo(
    () =>
      Object.entries(stats)
        .filter(([, s]) => s?.saved)
        .sort(([, a], [, b]) => (a.due ?? 0) - (b.due ?? 0))
        .map(([id]) => Number(id)),
    [stats]
  );
  const plan = reviewPlan(stats, Math.max(now, Date.now()));
  // Today's share first; once it is done, "Review more" takes the next 20 anyway.
  const queueNow = useMemo(() => {
    const t = Math.max(now, Date.now());
    return dueQueue(stats, t, Math.min(20, reviewPlan(stats, t).left || 20));
  }, [stats, now]);
  const textOf = useWordTexts(useMemo(() => [...new Set([...savedIds, ...queueNow])], [savedIds, queueNow]), bank);

  const start = () => {
    setDone(null);
    setSession({ queue: queueNow.filter((id) => textOf(id)), index: 0, right: 0 });
  };

  const answer = (correct, easy = false) => {
    const id = session.queue[session.index];
    progress.recordAnswer(id, correct, { kind: "review", easy });
    const next = { ...session, index: session.index + 1, right: session.right + (correct ? 1 : 0) };
    if (next.index >= next.queue.length) {
      progress.flush();
      setSession(null);
      setDone({ total: next.queue.length, right: next.right });
    } else {
      setSession(next);
    }
  };

  if (!progress.ready || !bank) {
    return (
      <ScreenContainer scroll>
        <BonePage cards={[{ tall: true, lines: 2 }, { lines: 3 }]} />
      </ScreenContainer>
    );
  }

  if (session) {
    const id = session.queue[session.index];
    return (
      <ScreenContainer scroll>
        <View style={styles.sessionTop}>
          <Text style={styles.counter}>
            {t("review.position", { i: session.index + 1, n: session.queue.length })}
          </Text>
          <Pressable onPress={() => setSession(null)} hitSlop={8}>
            <Text style={styles.link}>{t("learn.stop")}</Text>
          </Pressable>
        </View>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${(session.index / session.queue.length) * 100}%` }]} />
        </View>
        <Card key={id} wordId={Number(id)} word={textOf(id)} stat={stats[id]} onAnswer={answer} />
      </ScreenContainer>
    );
  }

  const nextDue = Object.values(stats)
    .filter((s) => inReview(s) && s.due > Date.now())
    .reduce((min, s) => Math.min(min, s.due), Infinity);

  return (
    <ScreenContainer scroll>
      <View style={{ marginBottom: spacing.lg }}>
        <CleanupCard progress={progress} />
      </View>

      <View style={[shared.card, styles.hero]}>
        {done ? (
          <Text style={styles.doneLine}>
            {t("review.done", { total: done.total, right: done.right, wrong: done.total - done.right })}
          </Text>
        ) : null}
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroNumber}>{plan.left || summary.due}</Text>
            <Text style={styles.heroLabel}>{plan.left ? (plan.later ? t("review.forToday", { later: plan.later }) : t("review.dueToday")) : summary.due ? t("review.moreIfYouWant") : t("review.dueToday")}</Text>
          </View>
          <View>
            <Text style={[styles.heroNumber, styles.heroSmall]}>{summary.week}</Text>
            <Text style={styles.heroLabel}>{t("review.thisWeek")}</Text>
          </View>
          <View>
            <Text style={[styles.heroNumber, styles.heroSmall]}>{summary.saved}</Text>
            <Text style={styles.heroLabel}>{t("review.savedByYou")}</Text>
          </View>
        </View>
        {summary.due ? (
          <Button onPress={start} style={styles.wide}>
            {plan.left ? t("review.button", { n: queueNow.length, of: plan.left > queueNow.length ? plan.left : null }) : t("review.more", { n: queueNow.length })}
          </Button>
        ) : (
          <View style={{ gap: spacing.sm }}>
            <Text style={styles.caughtUp}>
              {Number.isFinite(nextDue) ? t("review.caughtUp", { when: whenLabel(nextDue) }) : t("review.nothing")}
            </Text>
            <View style={shared.row}>
              <Button size="sm" onPress={() => router.push("/today")}>
                {t("review.goToday")}
              </Button>
              <Button size="sm" variant="secondary" onPress={() => router.push("/game")}>
                {t("review.playGame")}
              </Button>
            </View>
          </View>
        )}
        {progress.mode === "account" ? null : <Text style={shared.muted}>{t("review.onDevice")}</Text>}
      </View>

      <Text style={styles.sectionTitle}>{t("review.savedTitle")}</Text>
      {savedIds.length ? (
        <View style={styles.list}>
          {savedIds.map((id) => {
            const s = stats[id];
            const state = stateOf(s);
            return (
              <View key={id} style={styles.row}>
                <View style={[styles.dot, { backgroundColor: STATE_COLORS[state] }]} />
                <Text style={styles.rowWord}>{textOf(id) ?? "…"}</Text>
                <Text style={styles.rowState}>{t(`state.${state}`)}</Text>
                <Text style={styles.rowDue}>{whenLabel(s.due)}</Text>
                <Pressable onPress={() => progress.unsave(id)} hitSlop={8}>
                  <Text style={styles.remove}>{t("review.remove")}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={shared.hint}>{t("review.savedEmpty")}</Text>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.md, marginBottom: spacing.xl, ...shadows.card },
  heroRow: { flexDirection: "row", gap: spacing.xl, alignItems: "flex-end" },
  heroNumber: { fontFamily: fontFamily.latinBold, fontSize: 40, lineHeight: 46, color: colors.textPrimary },
  heroSmall: { fontSize: 24, lineHeight: 30, color: colors.textSecondary },
  heroLabel: { ...typography.caption, color: colors.textMuted },
  doneLine: { ...typography.bodySemiBold, color: colors.success },
  caughtUp: { ...typography.body, color: colors.textSecondary },
  wide: { alignSelf: "stretch" },
  sectionTitle: { ...typography.label, color: colors.textMuted, letterSpacing: 1, marginBottom: spacing.sm },
  list: { gap: 0 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  dot: { width: 9, height: 9, borderRadius: 5 },
  rowWord: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, color: colors.textPrimary, flex: 1 },
  rowState: { ...typography.caption, color: colors.textSecondary, width: 110 },
  rowDue: { ...typography.caption, color: colors.textMuted, width: 70 },
  remove: { ...typography.caption, color: colors.accent },
  sessionTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.sm },
  counter: { ...typography.label, color: colors.textSecondary },
  link: { ...typography.label, color: colors.textMuted, textDecorationLine: "underline" },
  track: { height: 6, borderRadius: radii.pill, backgroundColor: colors.borderMuted, overflow: "hidden", marginBottom: spacing.lg },
  trackFill: { height: 6, backgroundColor: colors.primary },
  card: { alignItems: "center", gap: spacing.lg, paddingVertical: spacing.xl },
  cardWord: { fontFamily: fontFamily.ethiopicBold, fontSize: 40, lineHeight: 56, color: colors.rubric },
  answer: { alignSelf: "stretch", gap: spacing.xs },
  answerLine: { fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  answerLang: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, color: colors.textMuted },
  example: { ...typography.caption, fontFamily: fontFamily.ethiopicRegular, color: colors.textSecondary, marginTop: spacing.xs },
  answerButtons: { flexDirection: "row", gap: spacing.md, alignSelf: "stretch" },
  choice: { flex: 1, alignItems: "center", paddingVertical: spacing.md, borderRadius: radii.md, borderWidth: 1 },
  choiceWrong: { borderColor: colors.accent, backgroundColor: colors.accentLight },
  choiceRight: { borderColor: colors.success, backgroundColor: colors.successLight },
  choiceEasy: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  choiceTitle: { ...typography.bodySemiBold },
  choiceSub: { ...typography.caption, color: colors.textSecondary },
});
