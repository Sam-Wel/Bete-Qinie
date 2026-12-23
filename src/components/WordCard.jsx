import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useWindowDimensions } from "../hooks/useWindowDimensions";
import { router } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { useWordProgress } from "../context/WordProgressContext";
import { LexiconHeads, LexiconSection, WordKind } from "./LexiconSection";
import { Meanings } from "./Meanings";
import { useLexicon, useLexiconWord } from "../hooks/useLexicon";
import { dayVerse, headMarks, headTableWord, meaningItems, withHeadTable } from "../lib/lexicon";
import { ReportMistake } from "./ReportMistake";
import { toast } from "./Toast";
import { Icon } from "./ui/Icon";
import { Harag } from "./manuscript/Harag";
import { colors, fontFamily, radii, spacing, typography } from "../theme";
import { useT } from "../hooks/useAppLanguage";

const ETHIOPIC = /[ሀ-፿]/;
export const LANGUAGE_ORDER = ["gz", "ti", "am", "en"];

// "ትግርኛ - Tigrinya" → "ትግርኛ"; English keeps its Latin name.
export function shortName(name = "") {
  const [first, second] = name.split(" - ");
  return ETHIOPIC.test(first) && !(second && /english/i.test(second)) ? first : second || first;
}

// One spelling of each language's name everywhere in the app, whatever the database's
// languages table says (it spells Amharic አምሓርኛ, the games አማርኛ).
export const LANGUAGE_NAMES = { gz: "ግዕዝ", ti: "ትግርኛ", am: "አማርኛ", en: "English" };
export const languageName = (code, name) => LANGUAGE_NAMES[code] ?? shortName(name || code);

// One Ge'ez word with its meanings in each language and its ሰዋሰው examples,
// as shown by the Dictionary and ግሲ. `meanings` maps a language code to a list.
// For editors and admins, in place of "Report a mistake": straight to the word's editor.
function EditLink({ id }) {
  const t = useT();
  return (
    <Pressable onPress={() => router.push(`/admin/dictionary/${id}`)} hitSlop={8} accessibilityRole="link" style={styles.footerLink}>
      <Icon name="create-outline" size={14} color={colors.primaryDark} />
      <Text style={styles.editText}>{t("card.editInAdmin")}</Text>
    </Pressable>
  );
}

// A ሐረግ opens the entry and the ርባታ stands under a canon arch (look "manuscript", the
// default; "plain" leaves both out). formsOpen shows the ርባታ already open. dayWord (the word
// of the day, from the lexicon) shows one of the book's examples with its Bible passage under
// the meanings, and its ርእስ even when the lexicon is locked to signed-in users (LEXICON_OPEN).
export function WordCard({ word, tag = "ግዕዝ", geezId, meanings, examples = [], languageMap = {}, look = "manuscript", formsOpen = false, dayWord = null }) {
  const t = useT();
  const progress = useWordProgress();
  const { canEdit } = useAuth();
  const saved = Boolean(geezId && progress.stats[geezId]?.saved);
  // Phones: one panel with a row per language, so a word fits on screen with its ርባታ.
  const compact = useWindowDimensions().width < 600;
  // The book's word(s) with this spelling: their head chips sit under the headword; with
  // several (spelled alike, different heads) the chip picked chooses the ርባታ and examples.
  const found = useLexiconWord(tag === "ግዕዝ" ? word : "");
  // A head verb (ቀተለ, ቀደሰ…): its table from the release is its ርባታ, with or without a
  // lexicon word of that spelling (the head tables are in lexicon_release, open to everyone).
  const { lexicon } = useLexicon();
  const table = useMemo(() => (tag === "ግዕዝ" ? headTableWord(lexicon, word) : null), [lexicon, tag, word]);
  // Not for the word of the day when its lookup failed: its own chip and verse stay.
  const lex =
    table && !found.loading && !found.needsSignIn && !found.limitReached && !(dayWord && !found.words.length)
      ? { ...found, words: withHeadTable(found.words, table) }
      : found;
  const [picked, setEntry] = useState(0);
  const entry = Math.max(0, Math.min(picked, lex.words.length - 1));
  // The head's short mark, small above the word as the books print it.
  const shownWord = lex.words.length ? lex.words[entry] : dayWord;
  const marks = shownWord ? headMarks(shownWord, word) : [];
  // One list of meanings: the book's senses with their examples, then what the app's own
  // word list adds (meaningItems). The word of the day opens the meaning with its verse.
  const senses = tag === "ግዕዝ" ? shownWord?.senses : null;
  const items = useMemo(() => meaningItems(senses || [], meanings || {}), [senses, meanings]);
  const dayX = dayWord ? dayVerse(shownWord, "ti") : null;
  const openAt = dayX ? Math.max(0, items.findIndex((it) => it.examples.includes(dayX))) : 0;

  return (
    <View style={styles.card}>
      {look === "manuscript" ? <Harag pattern="checker" thickness={13} /> : null}
      <View style={styles.wordRow}>
        <View>
          {marks.length ? <Text style={styles.headMark}>{marks.join(" ")}</Text> : null}
          <Text style={[styles.word, tag === "ግዕዝ" && styles.geezWord]}>{word}</Text>
        </View>
        {tag ? <Text style={styles.tag}>{tag}</Text> : null}
        {geezId ? (
          <Pressable
            onPress={() => {
              if (saved) {
                progress.unsave(geezId);
                toast(t("card.removed", { word }), { action: { label: t("common.undo"), onPress: () => progress.save([geezId]) } });
              } else {
                progress.save([geezId]);
                toast(t("card.saved", { word }), { action: { label: t("common.undo"), onPress: () => progress.unsave(geezId) } });
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={saved ? t("card.inReviewTap") : t("card.saveToReview")}
            accessibilityState={{ checked: saved }}
            style={({ hovered, pressed }) => [styles.save, compact && styles.saveCompact, saved && styles.saveOn, (hovered || pressed) && !saved && styles.saveHover]}
          >
            <Icon name="bookmark-outline" size={16} color={saved ? colors.success : colors.primaryDark} />
            {/* Phones: a short label, so the button stays beside the word. */}
            <Text style={[styles.saveText, saved && { color: colors.success }]}>
              {compact ? (saved ? t("card.savedShort") : t("card.save")) : saved ? t("card.inReview") : t("card.saveToReview")}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {lex.words.length ? (
        <LexiconHeads entries={lex.words} selected={entry} onSelect={setEntry} />
      ) : null}

      {tag === "ግዕዝ" ? <WordKind word={shownWord} /> : null}

      <Meanings key={`${word}-${shownWord?.id ?? ""}-${openAt}`} items={items} open={openAt} />

      {tag === "ግዕዝ" ? <LexiconSection word={word} look={look} formsOpen={formsOpen} lex={lex} selected={entry} /> : null}

      {examples.length ? (
        <View style={styles.examples}>
          <Text style={styles.label}>ሰዋሰው</Text>
          {examples.map((example) => (
            <Text key={example.sewasew_id} style={styles.example}>
              {example.sewasew_text}
            </Text>
          ))}
        </View>
      ) : null}

      {geezId && tag === "ግዕዝ" ? canEdit ? <EditLink id={geezId} /> : <ReportMistake wordId={geezId} word={word} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg + 4,
    padding: spacing.lg + 4,
  },
  wordRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, flexWrap: "wrap" },
  word: { fontFamily: fontFamily.ethiopicBold, fontSize: 32, lineHeight: 42, color: colors.textPrimary },
  geezWord: { color: colors.rubric },
  headMark: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, lineHeight: 14, color: colors.rubric, marginBottom: -4 },
  tag: {
    ...typography.caption,
    fontFamily: fontFamily.ethiopicBold,
    color: colors.success,
    backgroundColor: colors.successLight,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    overflow: "hidden",
  },
  save: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  saveCompact: { height: 36, paddingHorizontal: spacing.sm + 2, gap: 4 },
  saveHover: { backgroundColor: colors.surfaceMuted },
  footerLink: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 2 },
  editText: { ...typography.caption, fontFamily: fontFamily.latinSemiBold, color: colors.primaryDark, textDecorationLine: "underline" },
  saveOn: { borderColor: colors.success, backgroundColor: colors.successLight },
  saveText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.primaryDark },
  examples: { gap: 4, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  label: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, letterSpacing: 1, color: colors.primaryDark },
  example: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 26, color: colors.textPrimary },
});
