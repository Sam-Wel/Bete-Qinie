import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLexiconWord } from "../hooks/useLexicon";
import { useGameLanguage } from "../hooks/useGameLanguage";
import { dayVerse, formParts, headsOf } from "../lib/lexicon";
import { colors, fontFamily, radii, spacing, typography } from "../theme";
import { Icon } from "./ui/Icon";
import { OrnamentDivider } from "./ui/OrnamentDivider";
import { CanonArch } from "./manuscript/CanonArch";
import { useT } from "../hooks/useAppLanguage";

const LANGS = ["ti", "am", "en"];
const LANG_NAMES = { ti: "ትግርኛ", am: "አማርኛ", en: "English" };
const SENSE_CAP = 8; // senses listed before "Show all"

const glossIn = (s, l) =>
  (s?.gloss?.[l] || [])
    .map((g) => g.text)
    .filter(Boolean)
    .join(l === "en" ? ", " : "፣ ");

// A sense's meaning in `lang`, or in the first other language that has one ({ text, lang }).
function senseGloss(s, lang) {
  for (const l of [lang, ...LANGS.filter((x) => x !== lang)]) {
    const text = glossIn(s, l);
    if (text) return { text, lang: l };
  }
  return { text: "", lang };
}

// An example's translation in `lang`: the Bible's Tigrinya or Amharic, or the English;
// when that is missing, the first other language that has one.
function translationOf(x, lang) {
  const text = (l) => (l === "en" ? x.translation?.en : x.bible?.[l]?.text);
  for (const l of [lang, ...LANGS.filter((y) => y !== lang)]) if (text(l)) return { text: text(l), lang: l };
  return null;
}

// A small language name before a line that is not in the chosen language.
function LangTag({ lang, chosen }) {
  return lang !== chosen ? <Text style={styles.langTag}>{`${LANG_NAMES[lang]}  `}</Text> : null;
}

// The head chips under a word's headword. One lexicon word: its head(s), as printed. Several words
// spelled alike (ጸብሐ under ቀተለ and under ቀደሰ): one numbered chip each, with its first
// meaning; the chip picked chooses whose ርባታ and examples the card shows.
export function LexiconHeads({ entries, selected = 0, onSelect }) {
  const [lang] = useGameLanguage();
  if (!entries?.length) return null;
  if (entries.length === 1) {
    if (!headsOf(entries[0]).length) return null;
    return (
      <View style={styles.heads}>
        <Text style={styles.headsLabel}>ርእስ</Text>
        {headsOf(entries[0]).map((h) => (
          <View key={h.head} style={styles.chip}>
            <Text style={styles.chipHead}>{h.head}</Text>
            {h.mark ? <Text style={styles.chipMark}>{h.mark}</Text> : null}
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={styles.heads} accessibilityRole="radiogroup">
      <Text style={styles.headsLabel}>ርእስ</Text>
      {entries.map((e, i) => {
        const on = i === selected;
        const first = senseGloss(e.senses?.[0], lang).text.split(/[፣,]/)[0];
        return (
          <Pressable
            key={e.id}
            onPress={() => onSelect?.(i)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ hovered }) => [styles.chip, styles.choice, hovered && !on && styles.hover, on && styles.choiceOn]}
          >
            <Text style={styles.choiceNum}>{i + 1}</Text>
            <Text style={styles.chipHead}>{headsOf(e).map((h) => h.head).join(" · ")}</Text>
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

// The meaning language: the one ግሲ ፈተና, ግሲ and the games already share, so a choice
// here holds there too and on every other card.
function LangChoice({ value, onChange }) {
  const t = useT();
  return (
    <View style={styles.langRow} accessibilityRole="radiogroup" accessibilityLabel={t("lex.meaningsIn")}>
      <Text style={styles.langLabel}>{t("lex.meaningsIn")}</Text>
      {LANGS.map((l) => {
        const on = l === value;
        return (
          <Pressable
            key={l}
            onPress={() => onChange(l)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ hovered }) => [styles.langChip, hovered && !on && styles.hover, on && styles.langChipOn]}
          >
            <Text style={[l === "en" ? styles.langChipLatin : styles.langChipText, on && styles.langChipTextOn]}>{LANG_NAMES[l]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Example({ x, lang, lines }) {
  const tr = translationOf(x, lang);
  return (
    <View style={styles.example}>
      <Text style={styles.exText}>
        {x.text}
        {x.reference ? <Text style={styles.exRef}>{`  ${x.reference}`}</Text> : null}
      </Text>
      {tr ? (
        <Text numberOfLines={lines} style={[styles.exTr, tr.lang === "en" && styles.latin]}>
          <LangTag lang={tr.lang} chosen={lang} />
          {tr.text}
        </Text>
      ) : null}
    </View>
  );
}

// The word of the day's verse: one example from the book with its Bible passage (dayVerse),
// in the meaning language picked on the word card, under a rubric rule. A long passage is cut
// to four lines; the ምሳሌ panel below shows it whole.
export function DayVerse({ word }) {
  const [lang] = useGameLanguage();
  const x = dayVerse(word, lang);
  if (!x) return null;
  return (
    <View style={styles.dayVerse}>
      <Example x={x} lang={lang} lines={4} />
    </View>
  );
}

// The book's senses as an index, numbered as the book numbers them. A sense with examples
// opens to show them (the first such sense starts open); one without is listed, dimmed.
function Examples({ senses }) {
  const t = useT();
  const [lang, setLang] = useGameLanguage();
  const [open, setOpen] = useState(() => senses.findIndex((s) => s.examples?.length));
  const [all, setAll] = useState(false);
  const shown = all ? senses : senses.slice(0, SENSE_CAP);
  return (
    <View style={styles.exPanel}>
      <LangChoice value={lang} onChange={setLang} />
      <Text style={styles.indexLabel}>{t("lex.bookSenses")}</Text>
      <View style={styles.senseList}>
        {shown.map((s, i) => {
          const n = s.examples?.length || 0;
          const g = senseGloss(s, lang);
          const isOpen = n > 0 && open === i;
          return (
            <View key={`${s.n}-${i}`} style={[styles.senseItem, i > 0 && styles.senseLine]}>
              <Pressable
                disabled={!n}
                onPress={() => setOpen(isOpen ? -1 : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen, disabled: !n }}
                style={({ hovered }) => [styles.senseRow, hovered && n > 0 && styles.hover]}
              >
                <Text style={[styles.senseNum, !n && styles.dim]}>{s.n ?? i + 1}</Text>
                <Text style={[styles.senseGloss, g.lang === "en" && styles.latin, !n && styles.dim]}>
                  <LangTag lang={g.lang} chosen={lang} />
                  {g.text}
                </Text>
                {n ? (
                  <View style={styles.senseCount}>
                    <Text style={styles.countText}>{n}</Text>
                    <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
                  </View>
                ) : null}
              </Pressable>
              {isOpen ? (
                <View style={styles.senseExamples}>
                  {s.examples.map((x, k) => (
                    <Example key={k} x={x} lang={lang} />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      {senses.length > SENSE_CAP ? (
        <Pressable onPress={() => setAll(!all)} accessibilityRole="button" style={styles.more}>
          <Text style={styles.moreText}>{all ? t("lex.fewer") : t("lex.allSenses", { n: senses.length })}</Text>
          <Icon name={all ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
        </Pressable>
      ) : null}
    </View>
  );
}

function Segment({ label, count, open, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      style={({ hovered }) => [styles.segment, hovered && !open && styles.hover, open && styles.segmentOn]}
    >
      <Text style={[styles.segmentText, open && styles.segmentTextOn]}>{label}</Text>
      {count ? <Text style={styles.countText}>{count}</Text> : null}
      <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
    </Pressable>
  );
}

// One lexicon word: ርባታ and ምሳሌ side by side, one panel open at a time.
function LexiconWord({ word, look, formsOpen = false }) {
  const t = useT();
  const exampleCount = (word.senses || []).reduce((n, s) => n + (s.examples?.length || 0), 0);
  const [panel, setPanel] = useState(formsOpen ? "forms" : null);
  const flip = (p) => setPanel(panel === p ? null : p);
  return (
    <View style={styles.word}>
      {word.openQuestions.length ? <Text style={styles.note}>{t("lex.checking")}</Text> : null}
      <View style={styles.segments}>
        <Segment label="ርባታ" open={panel === "forms"} onPress={() => flip("forms")} />
        {exampleCount ? <Segment label="ምሳሌ" count={exampleCount} open={panel === "ex"} onPress={() => flip("ex")} /> : null}
      </View>
      {panel === "forms" ? (
        look === "manuscript" ? (
          <CanonArch>
            <FormsPanel word={word} />
          </CanonArch>
        ) : (
          <FormsPanel word={word} />
        )
      ) : null}
      {panel === "ex" ? <Examples senses={word.senses || []} /> : null}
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
      <OrnamentDivider />
      {lex ? null : <LexiconHeads entries={matches} selected={index} onSelect={setPick} />}
      <LexiconWord key={entry.id} word={entry} look={look} formsOpen={formsOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  word: { gap: spacing.md },
  heads: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: -spacing.xs },
  headsLabel: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, letterSpacing: 1, color: colors.primaryDark, marginRight: 2 },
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
  chipMark: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, color: colors.accentDark },
  choice: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, maxWidth: "100%" },
  choiceOn: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  choiceNum: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, color: colors.rubric },
  choiceGloss: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, color: colors.textSecondary, flexShrink: 1 },
  hover: { backgroundColor: colors.surfaceMuted },
  segments: { flexDirection: "row", gap: spacing.sm },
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
  countText: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, color: colors.textSecondary },
  exPanel: { gap: spacing.sm },
  langRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  langLabel: { fontFamily: fontFamily.ethiopicBold, fontSize: 12, color: colors.textSecondary, marginRight: 2 },
  langChip: { paddingVertical: 4, paddingHorizontal: 12, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border },
  langChipOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  langChipText: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, color: colors.textSecondary },
  langChipLatin: { fontFamily: fontFamily.latinSemiBold, fontSize: 13, color: colors.textSecondary },
  langChipTextOn: { color: colors.textPrimary },
  indexLabel: { fontFamily: fontFamily.ethiopicBold, fontSize: 12, letterSpacing: 0.5, color: colors.primaryDark, marginTop: spacing.xs },
  senseList: { borderRadius: radii.md, backgroundColor: colors.background, paddingHorizontal: spacing.sm },
  senseItem: { paddingVertical: 2 },
  senseLine: { borderTopWidth: 1, borderTopColor: colors.borderMuted },
  senseRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm, paddingVertical: spacing.sm, paddingHorizontal: 4, borderRadius: radii.sm },
  senseNum: { fontFamily: fontFamily.latinSemiBold, fontSize: 13, color: colors.rubric, minWidth: 18, textAlign: "right" },
  senseGloss: { flex: 1, fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.textPrimary },
  senseCount: { flexDirection: "row", alignItems: "center", gap: 2 },
  senseExamples: { gap: spacing.sm + 2, paddingLeft: 30, paddingRight: 4, paddingBottom: spacing.sm + 2 },
  dim: { color: colors.textMuted, fontFamily: fontFamily.ethiopicRegular },
  latin: { fontFamily: fontFamily.latinRegular },
  langTag: { fontFamily: fontFamily.ethiopicBold, fontSize: 11, color: colors.accentDark },
  example: { gap: 2 },
  dayVerse: { borderLeftWidth: 3, borderLeftColor: colors.rubric, paddingLeft: spacing.md, paddingVertical: 2 },
  exText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 17, lineHeight: 26, color: colors.textPrimary },
  exRef: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, color: colors.rubric },
  exTr: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  more: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingVertical: 4 },
  moreText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.primaryDark, textDecorationLine: "underline" },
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
