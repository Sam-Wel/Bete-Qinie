import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lexiconFamily, useLexiconWord } from "../hooks/useLexicon";
import { formParts, headMarks, meaningItems, wordKind } from "../lib/lexicon";
import { useGameLanguage } from "../hooks/useGameLanguage";
import { colors, fontFamily, radii, spacing, typography } from "../theme";
import { Icon } from "./ui/Icon";
import { OrnamentDivider } from "./ui/OrnamentDivider";
import { CanonArch } from "./manuscript/CanonArch";
import { useAppLanguage, useT } from "../hooks/useAppLanguage";
import { Meanings } from "./Meanings";

// The head chips under a word's headword. One lexicon word: its head(s), as printed. Several words
// spelled alike (ጸብሐ under ቀተለ and under ቀደሰ): one numbered chip each, with its first
// meaning; the chip picked chooses whose ርባታ and examples the card shows.
export function LexiconHeads({ entries, selected = 0, onSelect, single = false }) {
  const [lang] = useGameLanguage();
  if (!entries?.length) return null;
  // One word: its head is the small mark above it (WordCard); chips only to choose between words.
  if (entries.length === 1) {
    // Where no word card shows the mark (the admin page), it sits here instead.
    const marks = single ? headMarks(entries[0]) : [];
    return marks.length ? <Text style={styles.chipMark}>{marks.join(" ")}</Text> : null;
  }
  return (
    <View style={styles.heads} accessibilityRole="radiogroup">
      {entries.map((e, i) => {
        const on = i === selected;
        const g = meaningItems(e.senses)[0]?.gloss || {};
        const first = (g[lang] || g.ti || g.am || g.en || "").split(/[፣,]/)[0];
        return (
          <Pressable
            key={e.id}
            onPress={() => onSelect?.(i)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ hovered }) => [styles.chip, styles.choice, hovered && !on && styles.hover, on && styles.choiceOn]}
          >
            <Text style={styles.choiceNum}>{i + 1}</Text>
            <Text style={styles.chipHead}>{headMarks(e).join(" ")}</Text>
            {first ? (
              <Text style={[styles.choiceGloss, /[a-z]/i.test(first) && styles.latin]} numberOfLines={1}>
                {first}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

// The book's ርባታ: the verb's forms, its ውስጠ ዘ and its nouns, each under its name.
function Forms({ forms }) {
  const t = useT();
  const parts = formParts(forms);
  if (!parts.length) return <Text style={styles.note}>{t("lex.noForms")}</Text>;
  return (
    <View style={styles.parts}>
      {parts.map((p) => (
        <View key={p.key} style={styles.part}>
          {p.label ? <Text style={styles.partLabel}>{p.label}</Text> : null}
          {p.groups.map((g) => (
            <View key={g.slot} style={styles.group}>
              <Text style={styles.groupName}>{g.label}</Text>
              <Text style={styles.groupForms}>{g.forms.join("፣ ")}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

// The ርባታ panel: the word's forms; for a head verb, its table and then, under their own
// heading, the forms the books print besides it.
function FormsPanel({ word }) {
  const t = useT();
  return (
    <View style={styles.parts}>
      <Forms forms={word.forms} />
      {word.bookForms?.length ? (
        <View style={styles.bookAlso}>
          <Text style={styles.bookAlsoLabel}>{t("lex.bookAlso")}</Text>
          <Forms forms={word.bookForms} />
        </View>
      ) : null}
    </View>
  );
}

// A non-verb word's part of speech and its root verb(s) ("ስም · ሱሩ፡ አብደ"). Nothing for verbs.
export function WordKind({ word }) {
  const t = useT();
  const kind = wordKind(word);
  if (!kind) return null;
  const pos = t(`pos.${kind.pos}`);
  const line = kind.roots.length
    ? t("lex.rootLine", { pos, root: kind.roots.map((r) => r.headword).join("፣ ") })
    : pos;
  // Words with no ርባታ panel show the "being checked" note here instead.
  const checking = (word.openQuestions || []).length && !(word.forms || []).length && !word.bookForms?.length;
  return (
    <>
      <Text style={styles.kind}>{line}</Text>
      {checking ? <Text style={styles.note}>{t("lex.checking")}</Text> : null}
    </>
  );
}

// The first forms of a word's ርባታ, for the closed button (ይቄድስ · ይቀድስ · ቀዲሶ).
function preview(word) {
  const seen = new Set([word.headword]);
  const out = [];
  for (const f of word.forms || []) {
    if (!f.form || seen.has(f.form)) continue;
    seen.add(f.form);
    out.push(f.form);
    if (out.length === 3) break;
  }
  return out.join(" · ");
}

// One lexicon word's ርባታ: a button that opens its forms (its meanings and examples are in
// the word card's ትርጉም list).
function LexiconWord({ word, look, formsOpen = false }) {
  const t = useT();
  const [open, setOpen] = useState(formsOpen);
  const hint = preview(word);
  // Nouns, adjectives and the rest have no ርባታ: no button, no empty panel.
  if (wordKind(word) && !(word.forms || []).length && !word.bookForms?.length) return null;
  return (
    <View style={styles.word}>
      {word.openQuestions.length ? <Text style={styles.note}>{t("lex.checking")}</Text> : null}
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ hovered }) => [styles.segment, hovered && !open && styles.hover, open && styles.segmentOn]}
      >
        <Text style={[styles.segmentText, open && styles.segmentTextOn]}>ርባታ</Text>
        <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
        {hint && !open ? (
          <Text style={styles.hint} numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </Pressable>
      {open ? (
        look === "manuscript" ? (
          <CanonArch>
            <FormsPanel word={word} />
          </CanonArch>
        ) : (
          <FormsPanel word={word} />
        )
      ) : null}
    </View>
  );
}

// A verb's root family: the words of the same root (lexicon_family), headword and first meaning
// in the app's language; a tap opens the word. Nothing when there are none.
function RootFamily({ word }) {
  const t = useT();
  const { lang } = useAppLanguage();
  const router = useRouter();
  const [rows, setRows] = useState([]);
  useEffect(() => {
    let cancelled = false;
    setRows([]);
    lexiconFamily(word.id).then((found) => {
      if (!cancelled) setRows(found.filter((r) => !r.self));
    });
    return () => {
      cancelled = true;
    };
  }, [word.id]);
  if (!rows.length) return null;
  return (
    <View style={styles.family}>
      <Text style={styles.bookAlsoLabel}>{t("lex.family")}</Text>
      {rows.map((r) => (
        <Pressable
          key={r.id}
          onPress={() => router.navigate({ pathname: "/dictionary", params: { q: r.headword, t: String(Date.now()) } })}
          accessibilityRole="link"
          style={({ hovered }) => [styles.familyRow, hovered && styles.hover]}
        >
          <Text style={styles.familyHead}>{r.headword}</Text>
          <Text style={[styles.familyGloss, !r.gloss[lang] && !r.gloss.ti && !r.gloss.am && styles.latin]} numberOfLines={2}>
            {r.gloss[lang] || r.gloss.ti || r.gloss.am || r.gloss.en}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// What the books (መጽሐፈ ግስ ወሰዋስው and the others on the About page) say about a Ge'ez
// word: its ርባታ and its examples. WordCard looks the word up itself, shows the head chips
// under the headword and passes `lex` and the word picked; on its own (the admin page)
// this looks the word up and shows the chips above the panels. Nothing shows when the live
// lexicon release has no such word.
export function LexiconSection({ word, look, formsOpen, lex, selected }) {
  const t = useT();
  const router = useRouter();
  const own = useLexiconWord(lex ? "" : word);
  const [pick, setPick] = useState(0);
  const { words: matches, needsSignIn, limitReached } = lex || own;
  if (needsSignIn || limitReached) {
    return (
      <View style={styles.section}>
        <OrnamentDivider />
        {needsSignIn ? (
          <Pressable onPress={() => router.navigate("/auth/sign-in")} accessibilityRole="link">
            <Text style={[styles.note, styles.link]}>{t("lex.signIn")}</Text>
          </Pressable>
        ) : (
          <Text style={styles.note}>{t("lex.limit")}</Text>
        )}
      </View>
    );
  }
  if (!matches.length) return null;
  const index = Math.min(lex ? selected || 0 : pick, matches.length - 1);
  const entry = matches[index];
  return (
    <View style={styles.section}>
      {lex && wordKind(entry) && !(entry.forms || []).length ? null : <OrnamentDivider />}
      {lex ? null : <LexiconHeads entries={matches} selected={index} onSelect={setPick} single />}
      {lex ? null : <WordKind word={entry} />}
      {lex ? null : <Meanings key={`m-${entry.id}`} items={meaningItems(entry.senses)} />}
      <LexiconWord key={entry.id} word={entry} look={look} formsOpen={formsOpen} />
      {(entry.heads || []).length ? <RootFamily key={`f-${entry.id}`} word={entry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  word: { gap: spacing.md },
  kind: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, color: colors.textSecondary },
  heads: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: -spacing.xs },
  chip: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.primaryLight,
  },
  chipHead: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  chipMark: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, color: colors.rubric },
  choice: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, maxWidth: "100%" },
  choiceOn: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  choiceNum: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, color: colors.rubric },
  choiceGloss: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, color: colors.textSecondary, flexShrink: 1 },
  hover: { backgroundColor: colors.surfaceMuted },
  segment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentOn: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  segmentText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: colors.primaryDark },
  segmentTextOn: { color: colors.textPrimary },
  hint: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, color: colors.textMuted, flexShrink: 1, marginLeft: 4 },
  latin: { fontFamily: fontFamily.latinRegular },
  family: { gap: 2, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  familyRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.md, paddingVertical: 5, borderRadius: radii.sm },
  familyHead: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 25, color: colors.textPrimary },
  familyGloss: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  parts: { gap: spacing.md },
  part: { gap: 6 },
  bookAlso: { gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  bookAlsoLabel: { ...typography.caption, fontFamily: fontFamily.ethiopicBold, color: colors.textSecondary },
  partLabel: { fontFamily: fontFamily.ethiopicBold, fontSize: 12, letterSpacing: 0.5, color: colors.rubric },
  group: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, alignItems: "baseline" },
  groupName: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, color: colors.textSecondary, minWidth: 110 },
  groupForms: { fontFamily: fontFamily.ethiopicRegular, fontSize: 17, lineHeight: 26, color: colors.textPrimary, flexShrink: 1 },
  note: { ...typography.caption, color: colors.textSecondary },
  link: { textDecorationLine: "underline", color: colors.primaryDark },
});
