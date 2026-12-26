import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { DueBadge } from "../../components/DrawerContent";
import { ThemeSwitch } from "../../components/nav/ThemeSwitch";
import { Icon, ScreenContainer } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useBadges } from "../../hooks/useDueCount";
import { NAV_GROUPS, labItems } from "../../lib/navigation";
import { useLab } from "../../hooks/useLab";
import { colors, fontFamily, radii, spacing, typography } from "../../theme";
import { LanguageSwitch } from "../../components/nav/LanguageSwitch";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";
import { searchLexicon } from "../../hooks/useLexicon";
import { firstGloss } from "../../lib/lexicon";

function Row({ icon, title, english, badge, last, onPress, latin }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ hovered, pressed }) => [styles.row, !last && styles.rowLine, (hovered || pressed) && styles.rowHover]}>
      <Icon name={icon} size={18} color={colors.primaryDark} />
      <Text style={latin ? styles.rowTitleLatin : styles.rowTitle}>{title}</Text>
      <View style={styles.rowEnd}>{badge || (english ? <Text style={styles.rowEnglish}>{english}</Text> : null)}</View>
    </Pressable>
  );
}

// Up to 4 words found by spelling, then up to 3 by meaning (a Tigrinya/Amharic/English word typed).
const pickSuggestions = (rows = []) => [
  ...rows.filter((r) => r.match !== "meaning").slice(0, 4),
  ...rows.filter((r) => r.match === "meaning").slice(0, 3),
];

// Phones: every section of the app in its group, plus account and appearance.
export default function More() {
  const lab = useLab();
  const { user, profile, canEdit } = useAuth();
  const t = useT();
  const badges = useBadges();
  const [query, setQuery] = useState("");
  const { lang: appLang } = useAppLanguage();
  const [suggestions, setSuggestions] = useState([]);
  const open = (q) => q && router.navigate({ pathname: "/dictionary", params: { q, t: String(Date.now()) } });
  const search = () => open(query.trim());
  // Suggestions while typing: the dictionaries' words by spelling or meaning (same lookup as the dictionary page).
  useEffect(() => {
    const q = query.trim();
    if (!q) return setSuggestions([]);
    let live = true;
    const timer = setTimeout(() => searchLexicon(q).then((rows) => live && setSuggestions(pickSuggestions(rows))), 250);
    return () => { live = false; clearTimeout(timer); };
  }, [query]);

  return (
    <ScreenContainer scroll contentContainerStyle={styles.page}>
      <View style={styles.searchBox}>
        <Icon name="search-outline" size={20} color={colors.primaryDark} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={search}
          returnKeyType="search"
          placeholder={t("home.searchHint")}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={t("home.searchLabel")}
          style={styles.searchInput}
        />
      </View>
      {suggestions.length && query.trim() ? (
        <View style={styles.list}>
          {suggestions.map((row, i) => (
            <Pressable
              key={row.id}
              onPress={() => open(row.headword)}
              accessibilityRole="link"
              style={({ hovered }) => [styles.suggestion, i > 0 && styles.suggestionLine, hovered && { opacity: 0.85 }]}
            >
              <Text style={styles.suggestionHead}>{row.headword}</Text>
              <Text style={styles.suggestionGloss} numberOfLines={1}>{firstGloss(row, appLang)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {NAV_GROUPS.map((group) => (
        <View key={group.labelKey} style={styles.group}>
          <Text style={styles.groupLabel}>{t(group.labelKey)}</Text>
          <View style={styles.list}>
            {labItems(group.items, lab).map((item, i, items) => (
              <Row
                key={item.route}
                icon={item.icon}
                title={item.title}
                english={t(item.englishKey)}
                badge={badges[item.badge] ? <DueBadge count={badges[item.badge]} label={t(item.badge === "due" ? "badge.due" : "badge.toDo", { n: badges[item.badge] > 99 ? "99+" : badges[item.badge] })} calm={item.badge === "today" && !badges.due} /> : null}
                last={i === items.length - 1}
                onPress={() => router.navigate(item.href)}
              />
            ))}
          </View>
        </View>
      ))}

      <View style={styles.group}>
        <Text style={styles.groupLabel}>{t("nav.group.you")}</Text>
      <View style={styles.list}>
        {user ? (
          <>
            <Row icon="person-circle-outline" title={profile?.display_name || t("nav.account")} english={t("nav.account")} latin onPress={() => router.navigate("/account")} />
            <Row icon="notifications-outline" title={t("daynote.title")} english={t("daynote.menuNote")} latin last onPress={() => router.navigate("/day-note")} />
          </>
        ) : (
          <>
            <Row icon="log-in-outline" title={t("auth.signIn")} english={t("auth.keepEverywhere")} latin onPress={() => router.navigate("/auth/sign-in")} />
            <Row icon="person-add-outline" title={t("auth.createAccount")} latin onPress={() => router.navigate("/auth/sign-up")} />
            <Row icon="notifications-outline" title={t("daynote.title")} english={t("daynote.menuNote")} latin last onPress={() => router.navigate("/day-note")} />
          </>
        )}
      </View>

      </View>

      {canEdit ? (
        <View style={styles.list}>
          <Row icon="shield-checkmark-outline" title={t("more.admin")} latin last onPress={() => router.navigate("/admin")} />
        </View>
      ) : null}

      <View style={styles.list}>
        <Row icon="information-circle-outline" title={t("more.aboutTitle")} english={t("more.aboutNote")} latin last onPress={() => router.navigate("/about")} />
      </View>

      <LanguageSwitch large />
      <ThemeSwitch large />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg },
  group: { gap: 6 },
  searchBox: { flexDirection: "row", alignItems: "center", gap: spacing.sm + 2, height: 50, paddingHorizontal: spacing.md + 2, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  suggestion: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm + 2, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md + 2 },
  suggestionLine: { borderTopWidth: 1, borderTopColor: colors.border },
  suggestionHead: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, color: colors.textPrimary },
  suggestionGloss: { flex: 1, minWidth: 0, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, color: colors.textSecondary },
  searchInput: { flex: 1, minWidth: 0, height: "100%", fontFamily: fontFamily.ethiopicRegular, fontSize: 16, color: colors.textPrimary, outlineStyle: "none" },
  groupLabel: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, letterSpacing: 1, color: colors.textSecondary, paddingLeft: 4 },
  list: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg + 2,
    overflow: "hidden",
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: 14, minHeight: 52 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: colors.borderMuted },
  rowHover: { backgroundColor: colors.surfaceMuted },
  rowTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 16, lineHeight: 24, color: colors.textPrimary },
  rowTitleLatin: { ...typography.bodySemiBold, color: colors.textPrimary },
  rowEnd: { marginLeft: "auto" },
  rowEnglish: { ...typography.caption, color: colors.textSecondary },
});
