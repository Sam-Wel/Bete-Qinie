import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useGameLanguage } from "../hooks/useGameLanguage";
import { colors, fontFamily, radii, spacing } from "../theme";
import { Icon } from "./ui/Icon";
import { useAppLanguage, useT } from "../hooks/useAppLanguage";
import { creditLabel } from "../lib/lexicon";
import { useShowRefs } from "./BookRef";

const LANGS = ["ti", "am", "en"];
const LANG_NAMES = { ti: "ትግርኛ", am: "አማርኛ", en: "English" };
const CAP = 5; // meanings listed before "Show all"

// An item's meaning in `lang`, or in the first other language that has one ({ text, lang }).
function glossOf(item, lang) {
  for (const l of [lang, ...LANGS.filter((x) => x !== lang)]) if (item.gloss[l]) return { text: item.gloss[l], lang: l };
  return { text: "", lang };
}

// An example's translation in `lang`: the Bible's Tigrinya or Amharic, or the English;
// when that is missing, the first other language that has one.
function translationOf(x, lang) {
  const text = (l) => (l === "en" ? x.translation?.en : x.bible?.[l]?.text);
  for (const l of [lang, ...LANGS.filter((y) => y !== lang)]) if (text(l)) return { text: text(l), lang: l };
  return null;
}

// The book (and page) a gloss comes from, small and muted.
function Credit({ list }) {
  const { lang } = useAppLanguage();
  const showRefs = useShowRefs();
  const labels = [...new Set((list || []).map((c) => creditLabel(c, lang)).filter(Boolean))];
  return showRefs && labels.length ? <Text style={styles.credit}>{`  ${labels.join(" · ")}`}</Text> : null;
}

// A small language name before a line that is not in the chosen language.
function LangTag({ lang, chosen }) {
  return lang !== chosen ? <Text style={styles.langTag}>{`${LANG_NAMES[lang]}  `}</Text> : null;
}

// The meaning language: the one ግሲ ፈተና, ግሲ and the games already share, so a choice
// here holds there too and on every other card.
function LangSwitch({ value, onChange }) {
  const t = useT();
  return (
    <View style={styles.switch} accessibilityRole="radiogroup" accessibilityLabel={t("lex.meaningsIn")}>
      {LANGS.map((l) => {
        const on = l === value;
        return (
          <Pressable
            key={l}
            onPress={() => onChange(l)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            style={({ hovered }) => [styles.switchItem, hovered && !on && styles.hover, on && styles.switchOn]}
          >
            <Text style={[l === "en" ? styles.switchLatin : styles.switchText, on && styles.switchTextOn]}>{LANG_NAMES[l]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Example({ x, lang }) {
  const tr = translationOf(x, lang);
  return (
    <View style={styles.example}>
      <Text style={styles.exText}>
        {x.text}
        {x.reference ? <Text style={styles.exRef}>{`  ${x.reference}`}</Text> : null}
      </Text>
      {tr ? (
        <Text style={[styles.exTr, tr.lang === "en" && styles.latin]}>
          <LangTag lang={tr.lang} chosen={lang} />
          {tr.text}
        </Text>
      ) : null}
    </View>
  );
}

// The word's meanings as one list (meaningItems in lib/lexicon.js): one line each in the
// chosen language, numbered as the book numbers them. A tap opens a meaning: its other
// languages, then its examples (ምሳሌ) with their Bible passages. `open` is the item that
// starts open (the first one unless given).
export function Meanings({ items, open: firstOpen = 0 }) {
  const t = useT();
  const [lang, setLang] = useGameLanguage();
  const [open, setOpen] = useState(firstOpen);
  const [all, setAll] = useState(firstOpen >= CAP);
  if (!items.length) return <Text style={styles.none}>{t("card.noTranslations")}</Text>;
  const shown = all ? items : items.slice(0, CAP);
  return (
    <View style={styles.box}>
      <View style={styles.head}>
        <Text style={styles.title}>
          ትርጉም
          {items.length > 1 ? <Text style={styles.titleCount}>{`  · ${items.length}`}</Text> : null}
        </Text>
        <LangSwitch value={lang} onChange={setLang} />
      </View>
      {shown.map((it, i) => {
        const g = glossOf(it, lang);
        const others = LANGS.filter((l) => l !== g.lang && it.gloss[l]);
        const n = it.examples.length;
        const opens = n > 0 || others.length > 0;
        const isOpen = opens && open === i;
        return (
          <View key={`${it.n}-${i}`} style={styles.item}>
            <Pressable
              disabled={!opens}
              onPress={() => setOpen(isOpen ? -1 : i)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen, disabled: !opens }}
              style={({ hovered }) => [styles.row, hovered && opens && styles.hover]}
            >
              <Text style={styles.num}>{it.app ? "•" : it.n}</Text>
              <Text style={[styles.gloss, g.lang === "en" && styles.glossLatin]}>
                {it.app ? <Text style={styles.appTag}>{`${t("lex.fromApp")}  `}</Text> : null}
                <LangTag lang={g.lang} chosen={lang} />
                {g.text}
                <Credit list={it.credit?.[g.lang]} />
                {(it.draftLang ? it.draftLang[g.lang] : it.draft) ? <Text style={styles.draftTag}>{`  ${t("lex.draft")}`}</Text> : null}
              </Text>
              {opens ? (
                <View style={styles.count}>
                  {n ? <Text style={styles.countText}>{`ምሳሌ ${n}`}</Text> : null}
                  <Icon name={isOpen ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
                </View>
              ) : null}
            </Pressable>
            {isOpen ? (
              <View style={styles.detail}>
                {others.map((l) => (
                  <View key={l} style={styles.otherRow}>
                    <Text style={styles.otherLang}>{LANG_NAMES[l]}</Text>
                    <Text style={[styles.otherText, l === "en" && styles.latin]}>
                      {it.gloss[l]}
                      <Credit list={it.credit?.[l]} />
                      {it.draftLang?.[l] ? <Text style={styles.draftTag}>{`  ${t("lex.draft")}`}</Text> : null}
                    </Text>
                  </View>
                ))}
                {it.examples.map((x, k) => (
                  <Example key={k} x={x} lang={lang} />
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
      {items.length > CAP ? (
        <Pressable onPress={() => setAll(!all)} accessibilityRole="button" style={styles.more}>
          <Text style={styles.moreText}>{all ? t("lex.fewer") : t("lex.allMeanings", { n: items.length })}</Text>
          <Icon name={all ? "chevron-up" : "chevron-down"} size={16} color={colors.primaryDark} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 0 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: spacing.sm, paddingBottom: spacing.sm },
  title: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, color: colors.primaryDark },
  titleCount: { fontFamily: fontFamily.latinRegular, fontSize: 14, color: colors.textMuted },
  switch: { flexDirection: "row", borderWidth: 1, borderColor: colors.border, borderRadius: radii.pill, overflow: "hidden" },
  switchItem: { paddingVertical: 4, paddingHorizontal: 10 },
  switchOn: { backgroundColor: colors.primaryLight },
  switchText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, color: colors.textSecondary },
  switchLatin: { fontFamily: fontFamily.latinRegular, fontSize: 13, color: colors.textSecondary },
  switchTextOn: { fontFamily: fontFamily.ethiopicBold, color: colors.primaryDark },
  item: { borderTopWidth: 1, borderTopColor: colors.border },
  row: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm + 2, paddingVertical: spacing.sm + 3, paddingHorizontal: 2, borderRadius: radii.sm },
  hover: { backgroundColor: colors.surfaceMuted },
  num: { fontFamily: fontFamily.latinSemiBold, fontSize: 15, color: colors.rubric, minWidth: 16 },
  gloss: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 18, lineHeight: 27, color: colors.textPrimary },
  glossLatin: { fontFamily: fontFamily.latinRegular, fontSize: 17 },
  appTag: { fontFamily: fontFamily.ethiopicBold, fontSize: 11, color: colors.success },
  credit: { fontFamily: fontFamily.ethiopicRegular, fontSize: 11, color: colors.textMuted },
  draftTag: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12, color: colors.textMuted },
  langTag: { fontFamily: fontFamily.ethiopicBold, fontSize: 11, color: colors.accentDark },
  count: { flexDirection: "row", alignItems: "center", gap: 2 },
  countText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, color: colors.primaryDark },
  detail: { gap: spacing.sm + 2, paddingLeft: 28, paddingRight: 4, paddingBottom: spacing.md },
  otherRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.md },
  otherLang: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12.5, color: colors.textMuted, width: 58 },
  otherText: { flex: 1, fontFamily: fontFamily.ethiopicRegular, fontSize: 15, lineHeight: 22, color: colors.textSecondary },
  latin: { fontFamily: fontFamily.latinRegular },
  example: { gap: 3, borderLeftWidth: 3, borderLeftColor: colors.rubric, paddingLeft: spacing.md, paddingVertical: 2 },
  exText: { fontFamily: fontFamily.ethiopicRegular, fontSize: 16, lineHeight: 25, color: colors.textPrimary },
  exRef: { fontFamily: fontFamily.ethiopicRegular, fontSize: 12.5, color: colors.rubric },
  exTr: { fontFamily: fontFamily.ethiopicRegular, fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  more: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingTop: spacing.sm + 2, borderTopWidth: 0 },
  moreText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, color: colors.primaryDark },
  none: { fontFamily: fontFamily.latinRegular, fontSize: 13, color: colors.textSecondary },
});
