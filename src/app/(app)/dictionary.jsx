import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useWindowDimensions } from "../../hooks/useWindowDimensions";
import { router, useLocalSearchParams } from "expo-router";
import { useDictionarySearch } from "../../hooks/useDictionarySearch";
import { useRecentSearches } from "../../hooks/useRecentSearches";
import { useBadges } from "../../hooks/useDueCount";
import { Button, EmptyState, Icon, ScreenContainer, Select } from "../../components/ui";
import { LANGUAGE_ORDER, WordCard, languageName } from "../../components/WordCard";
import { ResultList } from "../../components/ResultList";
import { AnnouncementBanner } from "../../components/AnnouncementBanner";
import { useVerbBank } from "../../hooks/useVerbBank";
import { searchLexicon, useLexiconWordOfDay } from "../../hooks/useLexicon";
import { glossesOf, newSearchRows } from "../../lib/lexicon";
import { colors, fontFamily, radii, shadows, spacing, typography } from "../../theme";
import { useAppLanguage, useT } from "../../hooks/useAppLanguage";

const ETHIOPIC = /[ሀ-፿]/;
const ORDER = LANGUAGE_ORDER;
const rank = (code) => (ORDER.includes(code) ? ORDER.indexOf(code) : ORDER.length);

function LanguageChips({ languages, value, onChange }) {
  const t = useT();
  if (languages.length > 6) {
    return (
      <Select
        value={value}
        onValueChange={onChange}
        items={languages.map((l) => ({ label: languageName(l.language_code, l.language_name), value: l.language_code }))}
      />
    );
  }
  return (
    <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={t("dict.searchIn")}>
      {[...languages].sort((a, b) => rank(a.language_code) - rank(b.language_code)).map((l) => {
        const on = l.language_code === value;
        const label = languageName(l.language_code, l.language_name);
        return (
          <Pressable
            key={l.language_code}
            onPress={() => onChange(l.language_code)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ hovered }) => [styles.chip, hovered && !on && styles.chipHover, on && styles.chipOn]}
          >
            <Text style={[ETHIOPIC.test(label) ? styles.chipEthiopic : styles.chipLatin, on && styles.chipTextOn]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const LEXICON_DEBOUNCE_MS = 300;

// The words of the books the typed text matches (lexicon_search), a group under the app's own
// results. Debounced like the suggestions; [] while nothing is typed.
function useLexiconHits(query) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    const text = query.trim();
    if (!text) {
      setRows([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      searchLexicon(text).then((found) => {
        if (!cancelled) setRows(found);
      });
    }, LEXICON_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);
  return rows;
}

// A lexicon word's first meaning, in the app's language when it has one.
function firstGloss(word, lang) {
  for (const l of [lang, "ti", "am", "en"]) {
    for (const s of word.senses || []) {
      const g = (s.gloss?.[l] || []).find((x) => x?.text);
      if (g) return g.text;
    }
  }
  return "";
}

// መዝገበ ቃላት: search a word in any language and see it in the others.
export default function Dictionary() {
  const t = useT();
  const { q, t: stamp } = useLocalSearchParams(); // t: a fresh stamp so the same word searches again // /dictionary?q=word searches that word at once (home page, old /?q= links)
  const {
    query,
    onQueryChange,
    selectedLanguage,
    setSelectedLanguage,
    languages,
    languageMap,
    results,
    suggestions,
    sewasewExamples,
    loading,
    error,
    handleSearch,
  } = useDictionarySearch();
  const { recentSearches, addRecentSearch } = useRecentSearches();
  const badges = useBadges();
  const due = badges.due;
  const toLearn = badges.today - badges.due;
  const [searched, setSearched] = useState(null);
  const [movedTo, setMovedTo] = useState(null); // the language a search was found in, when not the chip's
  const { lang: appLang } = useAppLanguage();
  const lexRows = useLexiconHits(query);
  const lexShown = useMemo(
    () => newSearchRows(lexRows, results.map((e) => e.geez).filter(Boolean)),
    [lexRows, results]
  );
  const current = languages.find((l) => l.language_code === selectedLanguage);

  // One verb a day, the same for everyone that day: a word from the book with a Bible passage
  // (lexicon_word_of_day), shown with that verse. Until the database has that function: a verb
  // with a meaning in every language.
  const { bank } = useVerbBank();
  const lexDay = useLexiconWordOfDay();
  // Phones: the search button sits inside the box instead of taking a row of its own.
  const compact = useWindowDimensions().width < 600;
  const wordOfDay = useMemo(() => {
    if (!bank) return null;
    const full = bank.words.filter((e) => e.tr.ti.length && e.tr.am.length && e.tr.en.length);
    if (!full.length) return null;
    const d = new Date();
    const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return full[(day * 7919) % full.length];
  }, [bank]);
  const dayCard = useMemo(() => {
    if (!bank || lexDay.loading) return null;
    const lex = lexDay.word;
    if (!lex) return wordOfDay && { ...wordOfDay, lex: null };
    // The app's verb with this spelling, for its meanings and the Save button.
    const verb = bank.words.find((e) => e.word === lex.headword) || bank.words.find((e) => lex.spellings.includes(e.word));
    return { word: lex.headword, id: verb?.id ?? null, tr: verb?.tr ?? glossesOf(lex), lex };
  }, [bank, lexDay.loading, lexDay.word, wordOfDay]);

  const runSearch = async (searchQuery, searchLanguage) => {
    const result = await handleSearch(searchQuery, searchLanguage);
    if (result) {
      setSearched(result.query);
      setMovedTo(result.language !== result.asked ? result.language : null);
      addRecentSearch(result.query, result.language, languageName(result.language, languageMap[result.language]));
    }
  };

  useEffect(() => {
    if (typeof q === "string" && q.trim()) runSearch(q.trim());
  }, [q, stamp]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ScreenContainer scroll keyboardAvoiding contentContainerStyle={styles.page}>
      <AnnouncementBanner />
      <View style={styles.searchCard}>
        <LanguageChips languages={languages} value={selectedLanguage} onChange={setSelectedLanguage} />

        <View style={styles.searchRow}>
          <View style={styles.inputBox}>
            <Icon name="search-outline" size={20} color={colors.primaryDark} />
            <TextInput
              value={query}
              onChangeText={onQueryChange}
              onSubmitEditing={() => runSearch()}
              returnKeyType="search"
              placeholder={current ? t("dict.searchInLang", { lang: languageName(current.language_code, current.language_name) }) : t("dict.searchWordHint")}
              placeholderTextColor={colors.textMuted}
              accessibilityLabel={t("dict.searchWord")}
              style={styles.input}
            />
            {compact ? (
              <Pressable
                onPress={() => runSearch()}
                accessibilityRole="button"
                accessibilityLabel={t("dict.search")}
                hitSlop={6}
                style={({ pressed }) => [styles.goButton, pressed && styles.goButtonPressed]}
              >
                <Icon name="chevron-forward" size={22} color={colors.onPrimary} strokeWidth={2.4} />
              </Pressable>
            ) : null}
          </View>
          {compact ? null : (
            <Button onPress={() => runSearch()} style={styles.searchButton}>
              {t("dict.search")}
            </Button>
          )}
        </View>

        {suggestions.length > 0 ? (
          <View style={styles.suggestions}>
            {suggestions.map((item, index) => (
              <Pressable
                key={`${item}-${index}`}
                onPress={() => runSearch(item)}
                style={({ hovered }) => [styles.suggestion, index > 0 && styles.suggestionLine, hovered && styles.chipHover]}
              >
                <Icon name="search-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.suggestionText}>{item}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {recentSearches.length > 0 ? (
          <View style={styles.recent}>
            <Text style={styles.recentLabel}>{t("dict.recent")}</Text>
            {recentSearches.map((item, index) => (
              <Pressable
                key={`${item.language}-${item.query}-${index}`}
                onPress={() => runSearch(item.query, item.language)}
                accessibilityLabel={`${item.query}, ${item.languageLabel}`}
                style={({ hovered }) => [styles.recentChip, hovered && styles.chipHover]}
              >
                <Text style={styles.recentText}>{item.query}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {results.length > 0 && (selectedLanguage !== "gz" || movedTo) && results[0].geez ? (
        <Text style={styles.foundLine}>
          {movedTo ? t("dict.foundIn", { lang: languageName(movedTo, languageMap[movedTo]) }) : ""}
          {searched} · {t("dict.geezWords", { n: results.length })}
        </Text>
      ) : null}

      {results.length > 1 ? (
        <ResultList
          results={results}
          searched={searched}
          examples={sewasewExamples}
          languageMap={languageMap}
          tagOf={(entry) => (entry.geez ? "ግዕዝ" : current ? languageName(current.language_code, current.language_name) : null)}
        />
      ) : results.map((entry, i) => (
        <WordCard
          key={entry.geezId ?? i}
          word={entry.geez ?? searched}
          tag={entry.geez ? "ግዕዝ" : current ? languageName(current.language_code, current.language_name) : null}
          geezId={entry.geezId}
          meanings={entry.meanings}
          examples={sewasewExamples.filter((x) => x.word_id === entry.geezId)}
          languageMap={languageMap}
        />
      ))}

      {lexShown.length > 0 && !loading ? (
        <View style={styles.lexGroup}>
          <Text style={styles.dayWordLabel}>{t("dict.fromBooks")}</Text>
          {lexShown.map((row, i) => (
            <Pressable
              key={row.id}
              onPress={() => runSearch(row.headword, "gz")}
              accessibilityRole="link"
              style={({ hovered }) => [styles.lexRow, i > 0 && styles.suggestionLine, hovered && styles.chipHover]}
            >
              <Text style={styles.lexHead}>{row.headword}</Text>
              <Text style={styles.lexGloss} numberOfLines={2}>{firstGloss(row, appLang)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {!loading && !results.length && searched && query.trim() === searched && !lexShown.length ? (
        <EmptyState message={t("dict.noResults")} icon="search-outline" />
      ) : null}

      {!loading && !results.length && !searched && dayCard ? (
        <View style={styles.dayWord}>
          <Text style={styles.dayWordLabel}>{t("dict.wordOfDay")}</Text>
          <WordCard word={dayCard.word} geezId={dayCard.id} meanings={dayCard.tr} languageMap={languageMap} dayWord={dayCard.lex} />
        </View>
      ) : null}

      {badges.today ? (
        <Pressable
          onPress={() => router.navigate("/today")}
          accessibilityRole="link"
          style={({ hovered }) => [styles.review, hovered && shadows.raised]}
        >
          <View style={styles.reviewCount}>
            <Text style={styles.reviewCountText}>{badges.today}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.reviewTitle}>{t("dict.todayStudy")}</Text>
            <Text style={styles.reviewLine}>
              {[due ? t("dict.dueForReview", { n: due }) : null, toLearn ? t("dict.newToLearn", { n: toLearn }) : null]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
          <Icon name="chevron-forward" size={18} color={colors.primaryLight} />
        </Pressable>
      ) : null}
    </ScreenContainer>
  );
}

const card = {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radii.lg + 4,
  padding: spacing.lg + 4,
  ...shadows.card,
};

const styles = StyleSheet.create({
  dayWord: { gap: spacing.xs },
  lexGroup: { ...card, gap: spacing.xs, padding: spacing.md },
  lexRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.md, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.xs },
  lexHead: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 26, color: colors.textPrimary },
  lexGloss: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 22, color: colors.textSecondary },
  dayWordLabel: { fontFamily: fontFamily.latinSemiBold, fontSize: 11, letterSpacing: 1, color: colors.rubric },
  page: { gap: spacing.lg },
  searchCard: { ...card, gap: spacing.md + 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipHover: { backgroundColor: colors.surfaceMuted },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  chipEthiopic: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  chipLatin: { fontFamily: fontFamily.latinSemiBold, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  chipTextOn: { color: colors.textPrimary },
  searchRow: { flexDirection: "row", gap: spacing.sm + 2, flexWrap: "wrap" },
  inputBox: {
    flexGrow: 4,
    flexBasis: 220,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 2,
    height: 54,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    fontFamily: fontFamily.ethiopicRegular,
    fontSize: 18,
    color: colors.textPrimary,
    outlineStyle: "none",
  },
  searchButton: { flexGrow: 1, flexBasis: 120, height: 54, borderRadius: radii.lg },
  goButton: {
    width: 38,
    height: 38,
    marginRight: -spacing.sm,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  goButtonPressed: { backgroundColor: colors.primaryDark },
  suggestions: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, overflow: "hidden", marginTop: -4 },
  suggestion: { flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md },
  suggestionLine: { borderTopWidth: 1, borderTopColor: colors.borderMuted },
  suggestionText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, color: colors.textPrimary },
  recent: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm },
  recentLabel: { ...typography.caption, color: colors.textSecondary, marginRight: 2 },
  recentChip: { paddingVertical: 4, paddingHorizontal: spacing.md, borderRadius: radii.pill, backgroundColor: colors.surfaceMuted },
  recentText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  error: { ...typography.body, color: colors.dangerDark },
  card: { ...card, gap: spacing.md },
  foundLine: { ...typography.caption, color: colors.textSecondary, marginBottom: -spacing.sm },
  review: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md + 2,
    padding: spacing.lg,
    borderRadius: radii.lg + 4,
    backgroundColor: "#2B2013",
  },
  reviewCount: {
    width: 46,
    height: 46,
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewCountText: { fontFamily: fontFamily.latinBold, fontSize: 20, color: colors.onPrimary },
  reviewTitle: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 24, color: "#FBF6EA" },
  reviewLine: { ...typography.caption, color: "#EBE0C4" },
});
