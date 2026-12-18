import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLexiconWord } from "../hooks/useLexicon";
import { bookGloss, formsByName, headsOf } from "../lib/lexicon";
import { colors, fontFamily, radii, spacing, typography } from "../theme";
import { Icon } from "./ui/Icon";
import { OrnamentDivider } from "./ui/OrnamentDivider";
import { CanonArch } from "./manuscript/CanonArch";
import { useT } from "../hooks/useAppLanguage";

// The book's ርባታ of one lexicon word: its printed forms grouped by name.
function Forms({ forms }) {
  const t = useT();
  const groups = formsByName(forms);
  if (!groups.length) return <Text style={styles.note}>{t("lex.noForms")}</Text>;
  return (
    <View style={styles.groups}>
      {groups.map((g) => (
        <View key={g.slot} style={styles.group}>
          <Text style={styles.groupName}>{g.label}</Text>
          <Text style={styles.groupForms}>{g.forms.join("፣ ")}</Text>
        </View>
      ))}
    </View>
  );
}

// The book's examples, sense by sense: the Ge'ez line, its translation and the printed reference.
function Examples({ senses }) {
  return (
    <View style={styles.groups}>
      {senses.map((s) => (
        <View key={s.n} style={styles.sense}>
          <Text style={styles.senseHead}>
            {(s.n ? `${s.n}. ` : "") +
              ["am", "ti", "en"]
                .map((l) => (s.gloss?.[l] || []).map((g) => g.text).join("፣ "))
                .filter(Boolean)
                .join(" · ")}
          </Text>
          {s.examples.map((x, i) => (
            <View key={i} style={styles.example}>
              <Text style={styles.exText}>
                {x.text}
                {x.reference ? <Text style={styles.exRef}>{`  ${x.reference}`}</Text> : null}
              </Text>
              {["ti", "am"].map((l) =>
                x.bible?.[l]?.text ? (
                  <Text key={l} style={styles.exBible}>
                    {x.bible[l].text}
                  </Text>
                ) : null,
              )}
              {x.translation?.en ? <Text style={styles.exTr}>{x.translation.en}</Text> : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function Toggle({ label, open, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      style={({ hovered }) => [styles.toggle, hovered && styles.toggleHover]}
    >
      <Text style={styles.toggleText}>{label}</Text>
      <Icon name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
    </Pressable>
  );
}

function LexiconWord({ word, showGloss, look, formsOpen = false }) {
  const t = useT();
  const [open, setOpen] = useState(formsOpen);
  const [exOpen, setExOpen] = useState(false);
  const withExamples = (word.senses || []).filter((s) => s.examples?.length);
  const heads = headsOf(word);
  return (
    <View style={styles.word}>
      <View style={styles.headRow}>
        <Text style={styles.label}>ርእስ</Text>
        {heads.map((h) => (
          <View key={h.head} style={styles.chip}>
            <Text style={styles.chipHead}>{h.head}</Text>
            {h.mark ? <Text style={styles.chipMark}>{h.mark}</Text> : null}
          </View>
        ))}
        {showGloss && bookGloss(word) ? <Text style={styles.gloss}>{bookGloss(word)}</Text> : null}
        <View style={styles.toggles}>
          {withExamples.length ? <Toggle label="ምሳሌ" open={exOpen} onPress={() => setExOpen(!exOpen)} /> : null}
          <Toggle label="ርባታ" open={open} onPress={() => setOpen(!open)} />
        </View>
      </View>
      {word.openQuestions.length ? <Text style={styles.note}>{t("lex.checking")}</Text> : null}
      {open ? (
        look === "manuscript" ? (
          <CanonArch>
            <Forms forms={word.forms} />
          </CanonArch>
        ) : (
          <Forms forms={word.forms} />
        )
      ) : null}
      {exOpen ? <Examples senses={withExamples} /> : null}
    </View>
  );
}

// The word card's lexicon part as it was before the new card (design lab piece "wordCard"):
// kept for everyone else while that is on trial; delete it when the new card is kept.
// What the book (መጽሐፈ ግስ ወሰዋስው) says about a verb: the head it follows and its
// printed forms. Shown on Dictionary and ግሲ word cards when the live lexicon release
// has the word; nothing is shown otherwise. The source and data version are on the About page.
export function LexiconSectionClassic({ word, look, formsOpen }) {
  const t = useT();
  const router = useRouter();
  const { words: matches, needsSignIn, limitReached } = useLexiconWord(word);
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
  return (
    <View style={styles.section}>
      <OrnamentDivider />
      {matches.map((m) => (
        <LexiconWord key={m.id} word={m} showGloss={matches.length > 1} look={look} formsOpen={formsOpen} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  word: { gap: spacing.sm },
  headRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: spacing.sm },
  label: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, letterSpacing: 1, color: colors.primaryDark },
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
  gloss: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, color: colors.textSecondary },
  toggles: { marginLeft: "auto", flexDirection: "row", flexShrink: 0, gap: spacing.sm },
  sense: { gap: 4 },
  senseHead: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 22, color: colors.textSecondary },
  example: { gap: 2, paddingLeft: spacing.sm, borderLeftWidth: 2, borderLeftColor: colors.primaryLight },
  exText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 17, lineHeight: 26, color: colors.textPrimary },
  exRef: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, color: colors.accentDark },
  exTr: { ...typography.caption, color: colors.textSecondary },
  exBible: { fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 23, color: colors.textSecondary },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 32,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleHover: { backgroundColor: colors.surfaceMuted },
  toggleText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.primaryDark },
  groups: { gap: 6 },
  group: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, alignItems: "baseline" },
  groupName: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, color: colors.textSecondary, minWidth: 110 },
  groupForms: { fontFamily: fontFamily.ethiopicRegular, fontSize: 17, lineHeight: 26, color: colors.textPrimary, flexShrink: 1 },
  note: { ...typography.caption, color: colors.textSecondary },
  link: { textDecorationLine: "underline", color: colors.primaryDark },
});
