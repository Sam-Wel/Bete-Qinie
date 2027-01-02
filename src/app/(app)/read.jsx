import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Reader } from "../../components/read/Reader";
import { Card, Icon, ScreenContainer } from "../../components/ui";
import { useT } from "../../hooks/useAppLanguage";
import { useLearn } from "../../hooks/useLearn";
import { useMounted } from "../../hooks/useMounted";
import { VERSES, VERSE_BY_ID, readKey } from "../../lib/reader";
import { colors, fontFamily, spacing, typography } from "../../theme";

// ንባበ ቅኔ: one ቅኔ at a time, opened little by little (src/lib/reader.js). ?v=<form>.<n> opens one.
const open = (v) => router.setParams({ v });

function Group({ title, what, verses, done }) {
  const t = useT();
  return (
    <Card style={styles.card}>
      <View>
        <Text style={styles.name} accessibilityRole="header">{title}</Text>
        <Text style={styles.soft}>{what}</Text>
      </View>
      <View>
        {verses.map((v) => (
          <Pressable key={v.id} onPress={() => open(v.id)} accessibilityRole="button" style={({ hovered }) => [styles.row, hovered && styles.hover]}>
            <View style={styles.flex}>
              <Text style={styles.verse}>{v.title}</Text>
              <Text style={styles.soft}>{v.ex.author ? `${v.type.name} · ${v.ex.author}` : v.type.name}</Text>
            </View>
            {done[readKey(v)] ? <View accessible accessibilityRole="image" accessibilityLabel={t("learn.done")}><Icon name="checkmark" size={20} color={colors.success} /></View> : <Icon name="chevron-forward" size={18} color={colors.textSecondary} />}
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

export default function Read() {
  const t = useT();
  const { v } = useLocalSearchParams();
  const { done } = useLearn();
  // the first draw matches the pre-built page (the list), then the linked ቅኔ opens
  const at = useMounted() ? VERSE_BY_ID[v] : undefined;
  return (
    <ScreenContainer key={at?.id || "list"} scroll contentContainerStyle={styles.page}>
      {at ? (
        <>
          <Pressable onPress={() => open(undefined)} accessibilityRole="button" style={styles.back}>
            <Icon name="chevron-back" size={18} color={colors.primaryDark} />
            <Text style={styles.link}>{t("read.back")}</Text>
          </Pressable>
          <Reader verse={at} onOpen={open} />
        </>
      ) : (
        <>
          <Text style={styles.body}>{t("read.intro")}</Text>
          <Group title={t("read.full")} what={t("read.fullWhat")} verses={VERSES.filter((x) => x.notes)} done={done} />
          <Group title={t("read.short")} what={t("read.shortWhat")} verses={VERSES.filter((x) => !x.notes)} done={done} />
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg, paddingBottom: spacing.xl * 2, maxWidth: 680, width: "100%", alignSelf: "center" },
  flex: { flex: 1 },
  card: { gap: spacing.md },
  name: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 33, color: colors.rubric },
  body: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  soft: { ...typography.caption, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: colors.textSecondary },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 60, paddingVertical: 8, paddingHorizontal: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderMuted },
  hover: { backgroundColor: colors.surfaceMuted },
  verse: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 29, color: colors.textPrimary },
  back: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44, alignSelf: "flex-start" },
  link: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 24, color: colors.primaryDark },
});
