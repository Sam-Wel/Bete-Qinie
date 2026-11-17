import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "./Icon";
import { colors, spacing, typography } from "../../theme";
import { Harag } from "../manuscript/Harag";
import { useT } from "../../hooks/useAppLanguage";

// rubric: the title in red, as the books write the openings of their readings.
export function ScreenHeader({ title, titleEthiopic = false, rubric = false, onBack, right, style }) {
  const t = useT();
  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.container}>
        <View style={styles.left}>
          {onBack ? (
            <Pressable onPress={onBack} hitSlop={8} style={styles.backButton}>
              <Icon name="chevron-back" size={20} color={colors.primary} />
              <Text style={styles.backText}>{t("nav.back")}</Text>
            </Pressable>
          ) : null}
          <Text style={[titleEthiopic ? styles.titleEthiopic : styles.title, rubric && { color: colors.rubric }]}>{title}</Text>
        </View>
        {right ? <View>{right}</View> : null}
      </View>
      <Harag thickness={12} style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.lg },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: { gap: spacing.xs, flex: 1 },
  backButton: { flexDirection: "row", alignItems: "center" },
  backText: { ...typography.body, color: colors.primary, marginLeft: 2 },
  title: { ...typography.h2, color: colors.textPrimary },
  titleEthiopic: { ...typography.h2Ethiopic, color: colors.textPrimary },
  divider: { marginVertical: spacing.xs, width: "100%" },
});
