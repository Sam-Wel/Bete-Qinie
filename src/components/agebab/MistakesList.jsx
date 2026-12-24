import { StyleSheet, Text, View } from "react-native";
import { Button, EmptyState } from "../ui";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { choiceText } from "./Quiz";

// the questions missed so far, grouped by lesson: what was asked and the right answer
export function MistakesList({ items, lessons, loading, onReview }) {
  const t = useT();
  const { lang } = useAppLanguage();
  if (!loading && !items.length) {
    return (
      <View style={styles.wrap}>
        <EmptyState icon="checkmark-circle-outline" message={t("agebab.mistakes.empty")} />
      </View>
    );
  }
  const groups = lessons.filter((l) => items.some((q) => q.lesson === l.id));
  return (
    <View style={styles.wrap}>
      <Text style={styles.hint}>{t("agebab.mistakes.hint")}</Text>
      <Button onPress={onReview} disabled={!items.length}>{t("agebab.quiz.reviewMistakes")}</Button>
      {groups.map((l) => (
        <View key={l.id} style={styles.group}>
          <Text style={styles.title}>{l.title}</Text>
          <View style={styles.list}>
            {items.filter((q) => q.lesson === l.id).map((q, i, all) => (
              <View key={q.id} style={[styles.row, i === all.length - 1 && styles.last]}>
                <Text style={styles.ask}>
                  {q.kind === "label" ? t("agebab.quiz.askLabel", { w: q.example.words[q.target].w })
                    : q.kind === "meaning" ? q.example.words.map((w) => w.w).join(" ")
                    : t("agebab.quiz.askWhat", { w: q.kind === "term" ? q.name : q.cell })}
                </Text>
                <Text style={styles.answer}>{`${t("agebab.quiz.rightAnswer")}: ${choiceText(q, q.answer, lang)}`}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  hint: { ...typography.caption, color: colors.textSecondary },
  group: { gap: spacing.sm },
  title: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: colors.primaryDark },
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, backgroundColor: colors.surface, overflow: "hidden" },
  row: { gap: 2, paddingVertical: 12, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  last: { borderBottomWidth: 0 },
  ask: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 25, color: colors.rubric },
  answer: { ...typography.bodyEthiopic, fontSize: 14, lineHeight: 22, color: colors.textSecondary },
});
