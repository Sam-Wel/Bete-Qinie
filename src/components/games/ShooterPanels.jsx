import { StyleSheet, Text, View } from "react-native";
import { Button } from "../ui";
import { LANGUAGES } from "../../lib/verbQuiz";
import { rankFor } from "../../lib/shooter";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { Meanings, useSavedToReview } from "../verbQuiz/QuizPlay";
import { Chip, shared } from "../verbQuiz/shared";
import { useT } from "../../hooks/useAppLanguage";
import { VictoryBurst } from "./VictoryBurst";

function Stat({ value, label, tone }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, tone && { color: tone }]}>{value ?? "—"}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// The rank a best score earns, and how far it is to the next one.
function RankCard({ best, rankedUp }) {
  const t = useT();
  const rank = rankFor(best ?? 0);
  const span = rank.next ? rank.next.min - rank.min : 1;
  const into = rank.next ? (best ?? 0) - rank.min : 1;
  return (
    <View style={styles.rank}>
      <View style={styles.rankRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rankKicker}>{t(rankedUp ? "shoot.newRank" : "shoot.yourRank")}</Text>
          <Text style={styles.rankTitle}>{rank.title}</Text>
        </View>
        <Text style={styles.rankStep}>{rank.index + 1} / 6</Text>
      </View>
      <View style={styles.rankTrack}>
        <View style={[styles.rankFill, { width: `${Math.min(100, (into / span) * 100)}%` }]} />
      </View>
      <Text style={styles.rankHint}>
        {rank.next
          ? t("shoot.toNext", { n: rank.next.min - (best ?? 0), title: rank.next.title })
          : t("shoot.top")}
      </Text>
    </View>
  );
}

export function ShooterStart({ lang, onLang, available, best, last, onPlay, children }) {
  const t = useT();
  return (
    <View style={[shared.card, styles.card]}>
      <Text style={styles.lead}>
        {t("shoot.lead")}
      </Text>

      <View style={styles.rules}>
        {t("shoot.rules").map((rule) => (
          <Text key={rule} style={shared.hint}>
            {rule}
          </Text>
        ))}
      </View>

      <RankCard best={best} />

      <View style={styles.statsRow}>
        <Stat label={t("shoot.best")} value={best} />
        <Stat label={t("shoot.last")} value={last} />
      </View>

      <Text style={styles.sectionLabel}>{t("frame.meaningsIn")}</Text>
      <View style={shared.row}>
        {LANGUAGES.map((l) => (
          <Chip key={l.code} label={l.label} active={lang === l.code} onPress={() => onLang(l.code)} />
        ))}
      </View>
      {children}
      <Text style={shared.muted}>{t("shoot.available", { n: available })}</Text>

      <Button onPress={onPlay} disabled={!available} style={styles.play}>
        {t("games.play")}
      </Button>
    </View>
  );
}

export function ShooterOver({ game, bank, isBest, previousBest, nowKnown, signedIn, onAgain, onPractise }) {
  const t = useT();
  const review = useSavedToReview();
  const missed = game.missed.map((id) => bank.byId[id]).filter(Boolean);
  const unsaved = missed.filter((e) => !review.saved(e.id)).map((e) => e.id);
  const best = Math.max(previousBest ?? 0, game.score);
  const rankedUp = rankFor(best).index > rankFor(previousBest ?? 0).index;

  return (
    <View>
      <View style={[shared.card, styles.card, styles.overCard]}>
        {isBest ? <VictoryBurst size={48} /> : null}
        <Text style={styles.kicker}>{t(isBest ? "results.newBest" : "shoot.gameOver")}</Text>
        <Text style={styles.bigScore}>{game.score}</Text>
        <View style={styles.statsRow}>
          <Stat label={t("shoot.practised")} value={game.practised.length} />
          <Stat label={t("stat.firstTime")} value={game.firstTry} tone={colors.success} />
          <Stat label={t("shoot.nowKnown")} value={nowKnown} tone={colors.primaryDark} />
          <Stat label={t("shoot.bestRun")} value={game.bestCombo} />
        </View>
        <Text style={[shared.muted, { textAlign: "center" }]}>
          {t(signedIn ? "shoot.savedAccount" : "shoot.savedDevice")}
        </Text>
        <View style={styles.actions}>
          <Button size="sm" onPress={onAgain}>
            {t("results.playAgain")}
          </Button>
          {missed.length ? (
            <Button size="sm" variant="secondary" onPress={() => onPractise(missed.map((e) => e.id))}>
              {t("shoot.practiseMissed", { n: missed.length })}
            </Button>
          ) : null}
        </View>
      </View>

      <View style={{ marginBottom: spacing.xl }}>
        <RankCard best={best} rankedUp={rankedUp} />
      </View>

      {missed.length ? (
        <View style={styles.missed}>
          <View style={styles.missedHeader}>
            <Text style={styles.sectionLabel}>{t("shoot.gotAway")}</Text>
            <Button size="sm" variant="ghost" disabled={!unsaved.length} onPress={() => review.save(unsaved)}>
              {unsaved.length ? t("results.addToReview", { n: unsaved.length }) : t("results.allInReview")}
            </Button>
          </View>
          {missed.map((entry) => (
            <View key={entry.id} style={styles.missedRow}>
              <Text style={styles.missedWord}>{entry.word}</Text>
              <Meanings
                entry={entry}
                langs={[game.lang, ...LANGUAGES.map((l) => l.code).filter((c) => c !== game.lang)]}
                style={{ flex: 1 }}
              />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  lead: { ...typography.body, color: colors.textPrimary },
  rules: { gap: 4 },
  sectionLabel: { ...typography.label, color: colors.textMuted, letterSpacing: 1 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: spacing.xl, rowGap: spacing.md },
  stat: { alignItems: "center", minWidth: 70 },
  statValue: { fontFamily: fontFamily.latinBold, fontSize: 24, lineHeight: 30, color: colors.textPrimary },
  statLabel: { ...typography.caption, color: colors.textMuted },
  rank: { gap: spacing.sm, padding: spacing.md, borderRadius: radii.md, backgroundColor: "#17110a" },
  rankRow: { flexDirection: "row", alignItems: "flex-end" },
  rankKicker: { fontFamily: fontFamily.latinSemiBold, fontSize: 11, letterSpacing: 1, color: "#c9b48a" },
  rankTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 22, lineHeight: 30, color: "#e0a52a" },
  rankStep: { fontFamily: fontFamily.latinSemiBold, fontSize: 13, color: "#c9b48a" },
  rankTrack: { height: 6, borderRadius: radii.pill, backgroundColor: "#3a2c17", overflow: "hidden" },
  rankFill: { height: 6, borderRadius: radii.pill, backgroundColor: "#e0a52a" },
  rankHint: { ...typography.caption, color: "#c9b48a" },
  play: { alignSelf: "stretch" },
  overCard: { alignItems: "center", paddingVertical: spacing.xl, marginBottom: spacing.lg },
  kicker: { ...typography.label, color: colors.primaryDark, letterSpacing: 1, textTransform: "uppercase" },
  bigScore: { fontFamily: fontFamily.latinBold, fontSize: 52, lineHeight: 60, color: colors.textPrimary },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: spacing.sm, marginTop: spacing.sm },
  missed: { gap: spacing.sm },
  missedHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" },
  missedRow: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  missedWord: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 26, color: colors.textPrimary, minWidth: 80 },
});
