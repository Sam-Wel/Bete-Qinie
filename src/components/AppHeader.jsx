import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsWide } from "../hooks/useIsWide";
import { isEthiopic, pageInfo } from "../lib/navigation";
import { colors, fontFamily, spacing } from "../theme";
import { Brand } from "./DrawerContent";
import { HelpButton } from "./HelpButton";
import { Icon } from "./ui/Icon";
import { InkReveal } from "./manuscript/InkReveal";
import { useT } from "../hooks/useAppLanguage";

// Sections with pages inside them (a blog post, a chanted ቅኔ): Back returns to the list.
const NESTED = {
  blog: { back: "/blog", section: "ቅኔ አበው", englishKey: "nav.blog" },
  zema: { back: "/zema", section: "ዜማ", englishKey: "nav.chant" },
};

// Matches ScreenContainer's content column, so the title lines up with the page.
const COLUMN = 760;

// The header of every page: section, title and English name, with Back on
// pages that open from a hub (games, a blog post).
export function AppHeader({ route }) {
  const wide = useIsWide();
  const pathname = usePathname();
  const t = useT();
  const info = pageInfo(route.name, t);
  const nest = NESTED[route.name];
  const inPost = Boolean(nest) && pathname.startsWith(`${nest.back}/`);
  const backTo = inPost ? nest.back : info.backTo;
  const section = inPost ? nest.section : info.section;
  const english = inPost ? t(nest.englishKey) : info.english;
  const titleFont = isEthiopic(info.title) ? styles.titleEthiopic : styles.titleLatin;

  const back = backTo ? (
    <Pressable
      onPress={() => router.navigate(backTo)}
      accessibilityRole="link"
      accessibilityLabel={t("nav.backTo", { page: section || t("nav.previousPage") })}
      hitSlop={6}
      style={({ hovered }) => [styles.back, hovered && styles.backHover]}
    >
      <Icon name="chevron-back" size={22} color={colors.primaryDark} strokeWidth={2.2} />
    </Pressable>
  ) : null;

  if (!wide) {
    return (
      <SafeAreaView edges={["top"]} style={styles.bar}>
        <View style={styles.phoneRow}>
          {back || <Brand compact />}
          <View style={{ flex: 1, minWidth: 0 }}>
            {backTo && section ? <Text style={styles.phoneSection}>{section}</Text> : null}
            <InkReveal key={route.name} id={route.name}>
              <Text style={[titleFont, styles.phoneTitle]} numberOfLines={1}>
                {inPost ? nest.section : info.title}
              </Text>
            </InkReveal>
            {!backTo && english ? <Text style={styles.phoneEnglish}>{english}</Text> : null}
          </View>
          <HelpButton route={route.name} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.bar}>
      <View style={styles.column}>
        {back}
        <View style={{ flex: 1, minWidth: 0 }}>
          {section ? <Text style={styles.section}>{isEthiopic(section) ? section : section.toUpperCase()}</Text> : null}
          <View style={styles.titleRow}>
            <InkReveal key={route.name} id={route.name}>
              <Text style={[titleFont, styles.title]} numberOfLines={1}>
                {inPost ? nest.section : info.title}
              </Text>
            </InkReveal>
            {english && !inPost ? <Text style={styles.english}>{english}</Text> : null}
          </View>
        </View>
        <HelpButton route={route.name} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.rubric,
    boxShadow: `inset 0 -2px 0 ${colors.primaryLight}`,
  },
  column: {
    width: "100%",
    maxWidth: COLUMN,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  section: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, letterSpacing: 1, color: colors.textSecondary },
  titleRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.md, flexWrap: "wrap" },
  title: { fontSize: 24, lineHeight: 32 },
  titleEthiopic: { fontFamily: fontFamily.ethiopicBold, color: colors.textPrimary },
  titleLatin: { fontFamily: fontFamily.latinBold, color: colors.textPrimary },
  english: { fontFamily: fontFamily.latinRegular, fontSize: 15, color: colors.textSecondary },
  back: {
    width: 40,
    height: 40,
    marginLeft: -10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  backHover: { backgroundColor: colors.surfaceMuted },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    minHeight: 60,
  },
  phoneSection: { fontFamily: fontFamily.ethiopicBold, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  phoneTitle: { fontSize: 20, lineHeight: 27 },
  phoneEnglish: { fontFamily: fontFamily.latinRegular, fontSize: 12, lineHeight: 16, color: colors.textSecondary },
});
