import { useState } from "react";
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
import { useT } from "../../hooks/useAppLanguage";

function Row({ icon, title, english, badge, last, onPress, latin }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ hovered, pressed }) => [styles.row, !last && styles.rowLine, (hovered || pressed) && styles.rowHover]}>
      <Icon name={icon} size={18} color={colors.primaryDark} />
      <Text style={latin ? styles.rowTitleLatin : styles.rowTitle}>{title}</Text>
      <View style={styles.rowEnd}>{badge || (english ? <Text style={styles.rowEnglish}>{english}</Text> : null)}</View>
    </Pressable>
  );
}

// Phones: every section of the app in its group, plus account and appearance.
export default function More() {
  const lab = useLab();
  const { user, profile, canEdit } = useAuth();
  const t = useT();
  const badges = useBadges();
  const [query, setQuery] = useState("");
  const search = () => query.trim() && router.navigate({ pathname: "/dictionary", params: { q: query.trim() } });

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
