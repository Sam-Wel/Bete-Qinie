import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import BET from "../data/bet.json";
import { exampleForPoem } from "../lib/poems";
import { verseOf } from "../lib/reader";
import { toGeez } from "../lib/geezNumerals";
import { useAppLanguage, useT } from "../hooks/useAppLanguage";
import { usePlainRefs, useShowRefs } from "./BookRef";
import { Icon } from "./ui";
import { colors, fontFamily, radii, spacing, typography } from "../theme";

// Under a ቅኔ whose verse is an example on የቅኔ ቤቶች: what it says, its ሰም and ወርቅ, and its
// form. Nothing is shown for any other ቅኔ.
export function PoemNotes({ content }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const plain = usePlainRefs();
  const showRefs = useShowRefs();
  const found = exampleForPoem(BET, content);
  if (!found) return null;
  const { type, example: ex } = found;
  const num = (n) => (lang === "en" ? String(n) : toGeez(n));
  const pages = [...new Set([].concat(ex.page || []))].map(num).join("–");
  const verse = verseOf(ex);
  return (
    <View style={styles.wrap}>
      {verse ? (
        <Pressable onPress={() => router.push({ pathname: "/read", params: { v: verse.id } })} accessibilityRole="link" style={({ hovered }) => [styles.link, hovered && styles.hover]}>
          <Text style={styles.linkText}>{t("read.open")}</Text>
          <Icon name="chevron-forward" size={16} color={colors.primaryDark} />
        </Pressable>
      ) : null}
      {[["bet.translation", ex.tr], ["bet.sem", ex.sem], ["bet.werq", ex.werq]].map(([label, value]) =>
        value ? (
          <View key={label} style={styles.box}>
            <Text style={styles.kicker}>{t(label)}{label === "bet.translation" && lang !== "am" ? ` · ${t("bet.draft")}` : ""}</Text>
            <Text style={styles.body}>{plain(value[lang] || value.en)}</Text>
          </View>
        ) : null
      )}
      <Pressable onPress={() => router.navigate({ pathname: "/bet", params: { t: type.id } })} accessibilityRole="link" style={({ hovered }) => [styles.link, hovered && styles.hover]}>
        <Text style={styles.linkText}>{t("blog.form", { name: type.name })}</Text>
        <Icon name="chevron-forward" size={16} color={colors.primaryDark} />
      </Pressable>
      {showRefs && pages ? <Text style={styles.ref}>{`ቅኔ ቍንቍኔ · ${t("bet.page", { p: pages })}`}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginTop: spacing.lg },
  box: { gap: 4, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.surfaceMuted },
  kicker: { ...typography.label, fontSize: 12, color: colors.textSecondary },
  body: { ...typography.bodyEthiopic, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
  link: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", minHeight: 44, borderRadius: radii.md },
  hover: { backgroundColor: colors.surfaceMuted },
  linkText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.primaryDark, textDecorationLine: "underline" },
  ref: { ...typography.caption, color: colors.textMuted },
});
