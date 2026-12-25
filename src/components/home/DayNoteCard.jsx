import { Pressable, StyleSheet, Text, View } from "react-native";
import { useDayNoteCard } from "../../hooks/useDayNoteCard";
import { useT } from "../../hooks/useAppLanguage";
import { colors, fontFamily, radii } from "../../theme";

// One tap to get the day's word every morning: "Allow" asks the browser for permission and
// subscribes (6:00, this device's time zone); "Not now" hides the card for good on this device.
// Change the time or turn it off later at /day-note.
export function DayNoteCard() {
  const t = useT();
  const { show, allow, dismiss, busy } = useDayNoteCard();
  if (!show) return null;
  return (
    <View accessibilityRole="summary" style={styles.card}>
      <Text style={styles.text}>{show === "ios" ? t("daynote.card.ios") : t("daynote.card.text")}</Text>
      <View style={styles.row}>
        {show === "allow" ? (
          <Pressable onPress={allow} disabled={busy} accessibilityRole="button" style={styles.primary}>
            <Text style={styles.primaryText}>{t("daynote.card.allow")}</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={dismiss} accessibilityRole="button" style={styles.ghost}>
          <Text style={styles.ghostText}>{show === "ios" ? t("daynote.card.dismiss") : t("daynote.card.notNow")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10, padding: 14, borderRadius: radii.lg, backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.border },
  text: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 23, color: colors.textPrimary },
  row: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  primary: { minHeight: 44, paddingHorizontal: 20, borderRadius: radii.md, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  primaryText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.onPrimary },
  ghost: { minHeight: 44, paddingHorizontal: 16, borderRadius: radii.md, alignItems: "center", justifyContent: "center" },
  ghostText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, color: colors.textSecondary },
});
