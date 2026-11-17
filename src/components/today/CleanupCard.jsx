import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../ui";
import { shared } from "../verbQuiz/shared";
import { legacyPile } from "../../lib/daily";
import { resetStat } from "../../lib/verbQuiz";
import { useStudyPlan } from "../../hooks/useStudyPlan";
import { colors, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

// The one-time clean-up: words that only flashed past in games before daily
// sets existed (seen once or twice, never past the first box) go back to new,
// so ክለሳ holds only what was really studied. They return through daily sets.
export function CleanupCard({ progress }) {
  const t = useT();
  const [plan, setPlan] = useStudyPlan();
  const pile = useMemo(() => legacyPile(progress.stats), [progress.stats]);
  if (!plan.loaded || plan.keptPile || !pile.length) return null;

  return (
    <View style={[shared.card, styles.card]}>
      <Text style={styles.title}>{t("cleanup.title")}</Text>
      <Text style={shared.hint}>
        {t("cleanup.body", { n: pile.length })}
      </Text>
      <View style={shared.row}>
        <Button size="sm" onPress={() => progress.updateWords(() => Object.fromEntries(pile.map((id) => [id, resetStat()])))}>
          {t("cleanup.move", { n: pile.length })}
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setPlan({ keptPile: true })}>
          {t("cleanup.keep")}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, borderColor: colors.primary },
  title: { ...typography.bodySemiBold, color: colors.textPrimary },
});
