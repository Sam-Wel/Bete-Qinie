import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { Button } from "../../components/ui";
import { DifficultyPicker, FocusPicker, GameFrame, LanguagePicker, ProgressBar, StartCard } from "../../components/games/GameFrame";
import { Choices } from "../../components/games/Choices";
import { GameResults } from "../../components/games/GameResults";
import { Meanings } from "../../components/verbQuiz/QuizPlay";
import { shared } from "../../components/verbQuiz/shared";
import { fetchHeadQuiz, useLexicon } from "../../hooks/useLexicon";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "expo-router";
import { useVerbGame } from "../../hooks/useVerbGame";
import {
  HEAD_DIFFICULTIES,
  bookGloss,
  headItems,
  headPattern,
  headQuestion,
  isRightHead,
  linkToBank,
  pickBalanced,
} from "../../lib/lexicon";
import { LANGUAGES } from "../../lib/verbQuiz";
import { isDailyLimit } from "../../lib/lexicon";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

const ROUND = 10;
const BONUS = { easy: 0, medium: 25, hard: 50 };

// One head's pattern: ቀተለ · ይቀትል · ይቅትል · ቀቲል, each with its ርባታ name.
function Pattern({ lexicon, head }) {
  const slots = headPattern(lexicon, head);
  if (!slots.length) return null;
  return (
    <View style={styles.pattern}>
      {slots.map((s) => (
        <View key={s.slot} style={styles.patternCell}>
          <Text style={styles.patternForm}>{s.forms.join(" · ")}</Text>
          <Text style={styles.patternName}>{s.name}</Text>
        </View>
      ))}
    </View>
  );
}

// ርእስ: a verb as the book prints it; pick the head verb (አርእስት) whose ርባታ it
// follows. The heads come from the book's printed class marks (a lexicon "core"
// release). Practice only: answers don't change ዛሬ or ክለሳ, only the best score.
export default function Heads() {
  const t = useT();
  const game = useVerbGame("verb_heads");
  const { lexicon, release, available, loading } = useLexicon();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [limited, setLimited] = useState(false);
  const [difficulty, setDifficulty] = useState("easy");
  const [round, setRound] = useState(null); // { questions, index, chosen, right, streak, best, score, missed }
  const [result, setResult] = useState(null);

  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);
  const langs = [game.lang, ...LANGUAGES.map((l) => l.code).filter((c) => c !== game.lang)];

  const start = async () => {
    if (starting) return;
    setStarting(true);
    setFailed(false);
    setLimited(false);
    let items;
    try {
      // A fresh random draw from the database, plus today's words (focus) so they come first.
      const focus = game.bank && game.focusIds ? game.bank.words.filter((e) => game.focusIds.has(e.id)).map((e) => e.word) : [];
      const drawn = await fetchHeadQuiz(focus);
      items = headItems(drawn, game.bank ? linkToBank(drawn, game.bank) : {});
    } catch (err) {
      if (isDailyLimit(err)) setLimited(true);
      else setFailed(true);
      setStarting(false);
      return;
    }
    setStarting(false);
    if (items.length < 4) {
      setFailed(true);
      return;
    }
    const picked = pickBalanced(items, Math.min(ROUND, items.length), Math.random, game.focusIds);
    setRound({
      questions: picked.map((item) => headQuestion(item, difficulty)),
      index: 0,
      chosen: null,
      right: 0,
      streak: 0,
      best: 0,
      score: 0,
      missed: [],
    });
    setResult(null);
    game.start();
  };

  const answer = (i) => {
    const r = round;
    if (!r || r.chosen != null) return;
    const q = r.questions[r.index];
    const correct = isRightHead(q, i);
    const streak = correct ? r.streak + 1 : 0;
    const points = correct ? 100 + Math.min(streak - 1, 4) * 20 + BONUS[difficulty] : 0;
    setRound({
      ...r,
      chosen: i,
      right: r.right + (correct ? 1 : 0),
      streak,
      best: Math.max(r.best, streak),
      score: r.score + points,
      missed: correct ? r.missed : [...r.missed, q.item],
    });
  };

  const next = async () => {
    if (round.index + 1 < round.questions.length) {
      setRound({ ...round, index: round.index + 1, chosen: null });
      return;
    }
    const res = { ...round, isBest: false };
    setResult(res);
    setRound(null);
    const isBest = await game.finish({
      score: round.score,
      rounds: round.questions.length,
      state: { difficulty, right: round.right, release: release?.tag },
    });
    setResult({ ...res, isBest });
  };

  let body;
  if (loading) {
    body = <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />;
  } else if (result) {
    body = (
      <GameResults
        title={t("guess.done")}
        score={result.score}
        isBest={result.isBest}
        stats={[
          { value: `${result.right}/${result.questions.length}`, label: t("stat.right"), tone: colors.success },
          { value: result.best, label: t("stat.bestStreak") },
        ]}
        bank={game.bank}
        lang={game.lang}
        signedIn={game.signedIn}
        onAgain={start}
        progressNote={t("heads.practiceNote")}
        won={result.right === result.questions.length}
      >
        {result.missed.length ? (
          <View style={styles.missed}>
            <Text style={styles.missedTitle}>{t("heads.again")}</Text>
            {result.missed.map((item) => (
              <Text key={item.key} style={styles.missedLine}>
                <Text style={styles.missedForm}>{item.form}</Text>
                {"  →  "}
                <Text style={styles.missedHead}>{item.answers.join(" / ")}</Text>
                {item.mark ? <Text style={styles.mark}>{`  (${item.mark})`}</Text> : null}
              </Text>
            ))}
          </View>
        ) : null}
      </GameResults>
    );
  } else if (round) {
    const q = round.questions[round.index];
    const { item } = q;
    const answered = round.chosen != null;
    const correct = answered && isRightHead(q, round.chosen);
    const shown = correct ? round.chosen : q.answerIndex; // a spelling read two ways accepts either
    const gloss = item.entry ? null : bookGloss(item.word, game.lang === "ti" ? "ti" : "am");
    body = (
      <View style={styles.play}>
        <View style={styles.hud}>
          <Text style={styles.hudText}>
            {t("play.position", { i: round.index + 1, n: round.questions.length, score: round.score })}
          </Text>
          <Text style={styles.hudText}>{t(`diff.${difficulty}`)}</Text>
        </View>
        <ProgressBar value={(round.index + (answered ? 1 : 0)) / round.questions.length} />

        <Animated.View key={round.index} entering={ZoomIn.duration(220)} style={[shared.card, styles.prompt]}>
          <Text style={styles.word}>{item.form}</Text>
          {item.entry ? (
            <Meanings entry={item.entry} langs={[game.lang]} style={styles.meaning} />
          ) : gloss ? (
            <Text style={styles.gloss}>{gloss}</Text>
          ) : null}
          <Text style={styles.ask}>{t("heads.ask")}</Text>
        </Animated.View>

        <Choices options={q.options} answerIndex={shown} chosen={round.chosen} onPick={answer} geez />

        {answered ? (
          <Animated.View entering={FadeIn.duration(200)} style={[styles.feedback, correct ? styles.feedbackRight : styles.feedbackWrong]}>
            <Text style={[styles.feedbackTitle, { color: correct ? colors.success : colors.accentDark }]}>
              {correct ? (round.streak > 1 ? t("play.rightRun", { n: round.streak }) : t("play.right")) : t("play.notQuite")}
            </Text>
            <Text style={styles.feedbackWord}>
              {item.form} → {item.answers.join(" / ")}
              {item.mark ? <Text style={styles.mark}>{`   ${item.mark}`}</Text> : null}
            </Text>
            {item.answers.length > 1 ? (
              <Text style={shared.hint}>{t("heads.both")}</Text>
            ) : null}
            {item.answers.map((head) => (
              <Pattern key={head} lexicon={lexicon} head={head} />
            ))}
            {item.entry ? <Meanings entry={item.entry} langs={langs} /> : null}
            <Button size="sm" onPress={next} style={styles.next}>
              {round.index + 1 < round.questions.length ? t("play.next") : t("play.seeResults")}
            </Button>
          </Animated.View>
        ) : null}
      </View>
    );
  } else {
    const signedOut = !authLoading && !user;
    const ready = available && !starting && !signedOut && !limited;
    body = (
      <StartCard
        emoji="📜"
        lead={t("heads.lead")}
        rules={[
          ...t("heads.rules"),
          ready && release?.words ? t("heads.count", { n: release.words }) : null,
        ].filter(Boolean)}
        best={game.best}
        onStart={start}
        disabled={!ready}
        note={signedOut ? t("lex.signIn") : limited ? t("lex.limit") : failed || (!available && !loading) ? t("heads.notLoaded") : null}
      >
        <LanguagePicker lang={game.lang} onChange={game.setLang} />
        <FocusPicker game={game} />
        <DifficultyPicker value={difficulty} onChange={setDifficulty} options={HEAD_DIFFICULTIES} />
        <Text style={shared.hint}>{t(`heads.diff.${difficulty}`)}</Text>
      </StartCard>
    );
  }

  return (
    <GameFrame title="ርእስ" game={game}>
      {body}
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  play: { gap: spacing.md, maxWidth: 640, width: "100%", alignSelf: "center" },
  hud: { flexDirection: "row", justifyContent: "space-between" },
  hudText: { ...typography.label, color: colors.textSecondary },
  prompt: { alignItems: "center", paddingVertical: spacing.lg, gap: spacing.xs },
  word: { fontFamily: fontFamily.ethiopicBold, fontSize: 40, lineHeight: 56, color: colors.textPrimary },
  meaning: { alignItems: "center" },
  gloss: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 24, color: colors.textSecondary },
  ask: { ...typography.label, color: colors.textSecondary, marginTop: spacing.xs },
  feedback: { borderRadius: radii.lg, borderWidth: 1, padding: spacing.lg, gap: spacing.sm },
  feedbackRight: { borderColor: colors.success, backgroundColor: colors.successLight },
  feedbackWrong: { borderColor: colors.accent, backgroundColor: colors.accentLight },
  feedbackTitle: { ...typography.label, textTransform: "uppercase", letterSpacing: 1 },
  feedbackWord: { fontFamily: fontFamily.ethiopicBold, fontSize: 22, lineHeight: 32, color: colors.textPrimary },
  mark: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, color: colors.accentDark },
  pattern: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  patternCell: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  patternForm: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.textPrimary },
  patternName: { fontFamily: fontFamily.ethiopicRegular, fontSize: 11, lineHeight: 16, color: colors.textSecondary },
  next: { alignSelf: "flex-end", marginTop: spacing.xs },
  missed: { gap: 4, marginTop: spacing.sm, alignSelf: "stretch" },
  missedTitle: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, letterSpacing: 1, color: colors.textSecondary },
  missedLine: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  missedForm: { fontFamily: fontFamily.ethiopicBold },
  missedHead: { fontFamily: fontFamily.ethiopicBold, color: colors.primaryDark },
});
