import { Pressable, StyleSheet, Text, View } from "react-native";
import { APP_LANGUAGES } from "../../i18n";
import { setAppLanguage, useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { colors, fontFamily, spacing, typography } from "../../theme";

// ትግርኛ / አማርኛ / English for the app's own words, beside Appearance in the sidebar
// and on More. Each name is written in its own language.
export function LanguageSwitch({ large = false }) {
  const { lang } = useAppLanguage();
  const t = useT();
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{t("lang.label")}</Text>
      <View style={styles.row} accessibilityRole="radiogroup">
        {APP_LANGUAGES.map((l) => {
          const on = l.code === lang;
          return (
            <Pressable
              key={l.code}
              onPress={() => setAppLanguage(l.code)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={({ hovered }) => [styles.option, large && styles.optionLarge, hovered && !on && styles.hover, on && styles.on]}
            >
              <Text style={[l.code === "en" ? styles.text : styles.textEthiopic, on && styles.textOn]}>{l.name}</Text>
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
  row: { flexDirection: "row", padding: 3, borderRadius: 10, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  option: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 6, borderRadius: 7, borderWidth: 1, borderColor: "transparent" },
  optionLarge: { height: 44 },
  hover: { backgroundColor: colors.border },
  on: { backgroundColor: colors.surface, borderColor: colors.primary },
  text: { ...typography.label, fontSize: 13, color: colors.textSecondary },
  textEthiopic: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.textSecondary },
  textOn: { color: colors.textPrimary },
});
