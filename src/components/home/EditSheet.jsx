import { Pressable, StyleSheet, Text, View } from "react-native";
import { Sheet } from "../ui/Sheet";
import { Icon } from "../ui/Icon";
import { useT } from "../../hooks/useAppLanguage";
import { colors, fontFamily, radii, spacing } from "../../theme";

// Show or hide each block of the home page and move it up or down. prefs: from useHomePrefs.
export function EditSheet({ open, onClose, home }) {
  const t = useT();
  const { prefs, toggle, move, reset } = home;
  return (
    <Sheet visible={open} onClose={onClose} label={t("home.edit.title")}>
      <View style={{ gap: spacing.md }}>
        <Text style={styles.title}>{t("home.edit.title")}</Text>
        <Text style={styles.hint}>{t("home.edit.hint")}</Text>
        <View style={styles.list}>
          {prefs.order.map((block, i) => {
            const shown = !prefs.hidden.includes(block);
            return (
              <View key={block} style={[styles.row, i > 0 && styles.line]}>
                <Text style={[styles.name, !shown && { color: colors.textMuted }]} numberOfLines={2}>{t(`home.block.${block}`)}</Text>
                <Pressable onPress={() => move(block, -1)} disabled={i === 0} accessibilityRole="button" accessibilityLabel={`${t("home.edit.up")}: ${t(`home.block.${block}`)}`} style={[styles.icon, i === 0 && { opacity: 0.3 }]}>
                  <Icon name="chevron-up" size={20} color={colors.primaryDark} />
                </Pressable>
                <Pressable onPress={() => move(block, 1)} disabled={i === prefs.order.length - 1} accessibilityRole="button" accessibilityLabel={`${t("home.edit.down")}: ${t(`home.block.${block}`)}`} style={[styles.icon, i === prefs.order.length - 1 && { opacity: 0.3 }]}>
                  <Icon name="chevron-down" size={20} color={colors.primaryDark} />
                </Pressable>
                <Pressable onPress={() => toggle(block)} accessibilityRole="switch" accessibilityState={{ checked: shown }} accessibilityLabel={t(`home.block.${block}`)} style={[styles.toggle, shown && styles.toggleOn]}>
                  <Text style={[styles.toggleText, shown && { color: colors.onPrimary }]}>{shown ? t("home.edit.show") : t("home.edit.hide")}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
        <View style={styles.actions}>
          <Pressable onPress={reset} accessibilityRole="button" style={styles.reset}>
            <Text style={styles.resetText}>{t("home.edit.reset")}</Text>
          </Pressable>
          <Pressable onPress={onClose} accessibilityRole="button" style={styles.done}>
            <Text style={styles.doneText}>{t("home.edit.done")}</Text>
          </Pressable>
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 28, color: colors.textPrimary },
  hint: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 20, color: colors.textSecondary },
  list: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: spacing.md, paddingRight: 6, minHeight: 52 },
  line: { borderTopWidth: 1, borderTopColor: colors.borderMuted },
  name: { flex: 1, minWidth: 0, fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  icon: { width: 40, height: 44, alignItems: "center", justifyContent: "center" },
  toggle: { minWidth: 64, height: 36, paddingHorizontal: 10, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  toggleOn: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  toggleText: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, color: colors.textSecondary },
  actions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: spacing.md, flexWrap: "wrap" },
  reset: { minHeight: 44, justifyContent: "center" },
  resetText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.primaryDark },
  done: { minHeight: 46, paddingHorizontal: 22, borderRadius: radii.md + 2, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  doneText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.onPrimary },
});
