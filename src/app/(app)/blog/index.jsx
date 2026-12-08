import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { useBlogPosts } from "../../../hooks/useBlogPosts";
import { useAuth } from "../../../context/AuthContext";
import { BLOG_CONTENT_TYPES } from "../../../util/blogContentTypes";
import { toVerseLines } from "../../../util/renderBlogContent";
import { ScreenContainer, Card, TextField, Button, EmptyState, Select, Tabs } from "../../../components/ui";
import { colors, fontFamily, spacing, typography } from "../../../theme";
import { useT } from "../../../hooks/useAppLanguage";

// A ቅኔ is short; four verses is enough to recognise one in a list.
const PREVIEW_LINES = 4;

// The view last chosen (your own ቅኔ or the fathers'), kept while the app is open,
// so Back from a ቅኔ returns to the same list.
let lastChosen = null;

export default function BlogList() {
  const t = useT();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [chosen, setChosen] = useState(lastChosen);
  const [searchText, setSearchText] = useState("");
  const {
    paginatedPosts,
    page,
    totalPages,
    nextPage,
    prevPage,
    loading,
    fetchError,
    filterContentType,
    handleSearch,
    handleFilterContentType,
    view,
    mineCount,
    eldersCount,
  } = useBlogPosts({ view: chosen, userId });

  const choose = (next) => {
    lastChosen = next;
    setChosen(next);
  };

  if (loading) {
    return (
      <ScreenContainer center>
        <ActivityIndicator color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer contentContainerStyle={styles.noPadding}>
      <View style={styles.controls}>
        {/* Signed in, a person switches between their own ቅኔ and the fathers'. */}
        {userId ? (
          <Tabs
            tabs={[
              { key: "mine", label: t("blog.view.mine", { count: mineCount }) },
              { key: "elders", label: t("blog.view.elders", { count: eldersCount }) },
            ]}
            value={view}
            onChange={choose}
            style={styles.tabs}
          />
        ) : null}
        <TextField
          value={searchText}
          onChangeText={(value) => {
            setSearchText(value);
            handleSearch(value);
          }}
          placeholder={t("blog.search")}
        />
        <Select
          value={filterContentType}
          onValueChange={handleFilterContentType}
          items={[{ label: t("blog.allTypes"), value: "" }, ...BLOG_CONTENT_TYPES]}
        />
      </View>

      {fetchError && <Text style={styles.error}>{fetchError}</Text>}

      <FlatList
        data={paginatedPosts}
        keyExtractor={(post) => String(post.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !fetchError && (
            <EmptyState
              message={view === "mine" && mineCount === 0 ? t("blog.noneMine") : t("blog.none")}
              icon="document-text-outline"
            />
          )
        }
        renderItem={({ item: post }) => {
          const lines = toVerseLines(post.content);
          const shown = lines.slice(0, PREVIEW_LINES);

          return (
            <Link href={`/blog/${post.id}`} asChild>
              <Pressable>
                <Card style={styles.card}>
                  <Text style={styles.cardTitle}>{post.title}</Text>
                  {post.written_by ? <Text style={styles.cardMeta}>{post.written_by}</Text> : null}

                  <View style={styles.verses}>
                    {shown.map((line, index) => (
                      <Text key={index} style={styles.verse} numberOfLines={1}>
                        {line}
                      </Text>
                    ))}
                    {lines.length > shown.length ? <Text style={styles.more}>…</Text> : null}
                  </View>
                </Card>
              </Pressable>
            </Link>
          );
        }}
        ListFooterComponent={
          totalPages > 1 && (
            <View style={styles.pagination}>
              <Button
                variant="secondary"
                size="sm"
                onPress={prevPage}
                disabled={page === 1}
              >
                {t("blog.previous")}
              </Button>
              <Text style={styles.pageLabel}>
                {t("blog.page", { page, total: totalPages })}
              </Text>
              <Button
                variant="secondary"
                size="sm"
                onPress={nextPage}
                disabled={page === totalPages}
              >
                {t("blog.next")}
              </Button>
            </View>
          )
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  noPadding: { padding: 0 },
  controls: {
    padding: spacing.lg,
    gap: spacing.sm + 2,
  },
  tabs: { marginBottom: spacing.xs },
  error: {
    ...typography.body,
    color: colors.dangerDark,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  card: {
    gap: spacing.xs + 2,
  },
  cardTitle: {
    fontFamily: fontFamily.ethiopicBold,
    fontSize: 18,
    color: colors.primary,
  },
  cardMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  verses: { gap: 2 },
  verse: {
    fontFamily: fontFamily.ethiopicRegular,
    fontSize: 15,
    lineHeight: 23,
    color: colors.textSecondary,
  },
  more: { ...typography.caption, color: colors.textMuted },
  cardPreview: {
    fontFamily: fontFamily.ethiopicRegular,
    fontSize: 14,
    color: colors.textSecondary,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  pageLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
