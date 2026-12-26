import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { BLOCK_VIEWS } from "../../components/home/blocks";
import { DayNoteCard } from "../../components/home/DayNoteCard";
import { EditSheet } from "../../components/home/EditSheet";
import { Hero } from "../../components/home/Hero";
import { Block, StreakChip, TextLink } from "../../components/home/parts";
import { AnnouncementBanner } from "../../components/AnnouncementBanner";
import { Icon, ScreenContainer } from "../../components/ui";
import { useHomeData } from "../../hooks/useHomeData";
import { useHomePrefs } from "../../hooks/useHomePrefs";
import { useT } from "../../hooks/useAppLanguage";
import { useIsWide } from "../../hooks/useIsWide";
import { colors, fontFamily, radii, spacing } from "../../theme";

// ቤተ ቅኔ: the home page. Today's date and saints, what to do today (any one keeps the ጧፍ lit),
// where to continue, review, the day's word, and a look at the whole road. The dictionary is
// at /dictionary; an old /?q=word link still gets there.
export default function Home() {
  const { q } = useLocalSearchParams();
  if (typeof q === "string" && q.trim()) return <Redirect href={{ pathname: "/dictionary", params: { q: q.trim() } }} />;
  return <HomePage />;
}

function SearchBox({ style }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const go = () => query.trim() && router.navigate({ pathname: "/dictionary", params: { q: query.trim() } });
  return (
    <View style={[styles.search, style]}>
      <Icon name="search-outline" size={20} color={colors.primaryDark} />
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={go}
        returnKeyType="search"
        placeholder={t("home.searchHint")}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t("home.searchLabel")}
        style={styles.searchInput}
      />
    </View>
  );
}

function HomePage() {
  const t = useT();
  const wide = useIsWide();
  const d = useHomeData(wide);
  const home = useHomePrefs();
  const [editing, setEditing] = useState(false);
  // wide: the two ideas sit inside the hero, so the carousel block is not repeated
  const blocks = home.blocks.filter((b) => !(wide && b === "ideas"));
  const heroData = wide && !home.blocks.includes("ideas") ? { ...d, saints: { ...d.saints, ideas: [] } } : d;
  const streakLabel = t("home.streakLabel", { n: d.streak.current });
  const toIdeas = () => {
    if (Platform.OS === "web" && typeof document !== "undefined") document.getElementById("home-ideas")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <View style={{ flex: 1 }}>
      {wide ? null : (
        <SafeAreaView edges={["top"]} style={styles.bar}>
          <View style={styles.barRow}>
            <Pressable onPress={() => router.navigate("/more")} accessibilityRole="button" accessibilityLabel={t("home.menu")} style={({ hovered }) => [styles.menu, hovered && { backgroundColor: colors.surfaceMuted }]}>
              <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M4 7h16M4 12h16M4 17h10" stroke={colors.textPrimary} strokeWidth={2} strokeLinecap="round" fill="none" /></Svg>
            </Pressable>
            <Text accessibilityRole="header" style={styles.title}>ቤተ ቅኔ</Text>
            <StreakChip n={d.streak.current} label={streakLabel} />
          </View>
        </SafeAreaView>
      )}
      <ScreenContainer scroll contentContainerStyle={[styles.page, wide && styles.pageWide]}>
        {wide ? (
          <View style={styles.toolbar}>
            <SearchBox style={{ flex: 1, flexBasis: 340 }} />
            <StreakChip n={d.streak.current} label={streakLabel} style={{ minHeight: 44, paddingHorizontal: 14 }} />
            <Pressable onPress={() => setEditing(true)} accessibilityRole="button" style={({ hovered }) => [styles.editBtn, hovered && { backgroundColor: colors.surfaceMuted }]}>
              <Icon name="create-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.editText}>{t("home.edit")}</Text>
            </Pressable>
          </View>
        ) : null}
        <AnnouncementBanner />
        <DayNoteCard />
        <Hero d={heroData} wide={wide} onIdeas={toIdeas} />
        <View style={wide ? styles.grid : styles.column}>
          {blocks.map((key) => {
            const View_ = BLOCK_VIEWS[key];
            return (
              <View key={key} nativeID={key === "ideas" ? "home-ideas" : undefined} style={wide ? styles.cellWide : null}>
                <View_ d={d} wide={wide} />
              </View>
            );
          })}
        </View>
        {d.signedIn ? null : (
          <Block label={t("home.signIn")}>
            <Text style={styles.signedOut}>{t("home.signedOut")}</Text>
            <TextLink onPress={() => router.navigate("/auth/sign-in")}>{t("home.signIn")}</TextLink>
          </Block>
        )}
        {wide ? null : (
          <Pressable onPress={() => setEditing(true)} accessibilityRole="button" style={styles.editLink}>
            <Text style={styles.editText}>{t("home.edit")}</Text>
          </Pressable>
        )}
      </ScreenContainer>
      <EditSheet open={editing} onClose={() => setEditing(false)} home={home} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg },
  pageWide: { maxWidth: 1120, paddingHorizontal: spacing.xxl, paddingTop: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.lg + 2 },
  column: { gap: spacing.lg },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.lg },
  cellWide: { flexGrow: 1, flexShrink: 1, flexBasis: 440, minWidth: 0 },
  bar: { backgroundColor: colors.parchment1, borderBottomWidth: 1, borderBottomColor: colors.border },
  barRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm, paddingHorizontal: 12, paddingVertical: 10 },
  menu: { width: 44, height: 44, borderRadius: radii.lg, alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 28, color: colors.rubric },
  toolbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 },
  search: { flexDirection: "row", alignItems: "center", gap: 10, height: 48, paddingHorizontal: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg },
  searchInput: { flex: 1, minWidth: 0, height: "100%", fontFamily: fontFamily.ethiopicRegular, fontSize: 16, color: colors.textPrimary, outlineStyle: "none" },
  editBtn: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, backgroundColor: colors.surface },
  editLink: { alignSelf: "center", minHeight: 44, justifyContent: "center", paddingHorizontal: spacing.lg },
  editText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, color: colors.textSecondary },
  signedOut: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 22, color: colors.textPrimary },
});
