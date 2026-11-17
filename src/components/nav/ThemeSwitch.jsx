import { Pressable, StyleSheet, Text, View } from "react-native";
import { THEME_CHOICES, useColorTheme } from "../../hooks/useColorTheme";
import { colors, fontFamily, spacing, typography } from "../../theme";
import { useT } from "../../hooks/useAppLanguage";

// System / Light / Dark. Web only, so it renders nothing in a native build.
export function ThemeSwitch({ large = false }) {
  const { choice, setChoice, available } = useColorTheme();
  const t = useT();
  if (!available) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{t("theme.label")}</Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {THEME_CHOICES.map((c) => {
          const on = c.key === choice;
          return (
            <Pressable
              key={c.key}
              onPress={() => setChoice(c.key)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={({ hovered }) => [styles.option, large && styles.optionLarge, hovered && !on && styles.hover, on && styles.on]}
            >
              <Text style={[styles.text, on && styles.textOn]}>{t(`theme.${c.key}`)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs + 2 },
  label: { ...typography.caption, fontSize: 11, color: colors.textSecondary, letterSpacing: 1, fontFamily: fontFamily.latinSemiBold },
  row: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  option: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6, borderRadius: 7, borderWidth: 1, borderColor: "transparent" },
  optionLarge: { height: 40 },
  hover: { backgroundColor: colors.border },
  on: { backgroundColor: colors.surface, borderColor: colors.primary },
  text: { ...typography.label, fontSize: 13, color: colors.textSecondary },
  textOn: { color: colors.textPrimary },
});
