import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useGameLanguage } from "../hooks/useGameLanguage";
import { colors, fontFamily, radii, spacing } from "../theme";
import { Icon } from "./ui/Icon";
import { WordCard } from "./WordCard";

const LANGS = ["ti", "am", "en"];
const LANG_NAMES = { ti: "ትግርኛ", am: "አማርኛ", en: "English" };

// A result's meanings in `lang`, or in the first other language that has some.
export function rowGloss(meanings = {}, lang = "ti") {
  for (const l of [lang, ...LANGS.filter((x) => x !== lang)]) {
    const list = [...new Set((meanings[l] || []).map((s) => String(s).trim()).filter(Boolean))];
    if (list.length) return { text: list.slice(0, 3).join("፣ "), lang: l };
  }
  return { text: "", lang };
}

// Several words found: one short row each (word, meaning); a tap opens its full page in
// place, and only one is open at a time, so a search like "cover" stays easy to scan.
export function ResultList({ results, searched, examples = [], languageMap = {}, tagOf }) {
  const [lang] = useGameLanguage();
  const [open, setOpen] = useState(null);
  return (
    <View style={styles.list}>
      {results.map((entry, i) => {
        const key = entry.geezId ?? `i${i}`;
        const word = entry.geez ?? searched;
        const g = rowGloss(entry.meanings, lang);
        const isOpen = open === key;
        return (
          <View key={key} style={[styles.item, i > 0 && styles.line]}>
            <Pressable
              onPress={() => setOpen(isOpen ? null : key)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={`${word}, ${g.text}`}
              style={({ hovered }) => [styles.row, hovered && styles.hover]}
            >
              <Text style={styles.word}>{word}</Text>
              <Text style={[styles.gloss, g.lang === "en" && styles.latin]} numberOfLines={1}>
                {g.lang !== lang ? <Text style={styles.langTag}>{`${LANG_NAMES[g.lang]}  `}</Text> : null}
                {g.text}
              </Text>
              <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
            </Pressable>
            {isOpen ? (
              <View style={styles.open}>
                <WordCard
                  word={word}
                  tag={tagOf(entry)}
                  geezId={entry.geezId}
                  meanings={entry.meanings}
                  examples={examples.filter((x) => x.word_id === entry.geezId)}
                  languageMap={languageMap}
                />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, overflow: "hidden" },
  item: {},
  line: { borderTopWidth: 1, borderTopColor: colors.border },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  hover: { backgroundColor: colors.surfaceMuted },
  word: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, color: colors.primaryDark, minWidth: 72 },
  gloss: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 16, color: colors.textSecondary },
  latin: { fontFamily: fontFamily.latinRegular, fontSize: 15 },
  langTag: { fontFamily: fontFamily.ethiopicBold, fontSize: 11, color: colors.accentDark },
  open: { padding: spacing.sm, paddingTop: 0 },
});
