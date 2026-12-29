import { StyleSheet, Text, View } from "react-native";
import { useAppLanguage, useT } from "../hooks/useAppLanguage";
import { translate } from "../i18n";
import { BASIC_PARTS } from "../lib/partNames";
import { colors, fontFamily } from "../theme";

// the language whose names are shown small beside the learner's own
export const otherLang = (lang) => (lang === "ti" ? "am" : "ti");

// Where the parts of a ቤት are first met on መዐቀኒ: each name, the other language's name once
// and small, and in English what the part does.
export function PartsKey() {
  const t = useT();
  const { lang } = useAppLanguage();
  return (
    <View style={styles.key}>
      {BASIC_PARTS.map((part) => (
        <View key={part} style={styles.item}>
          <Text style={styles.name}>{t(`part.${part}`)}</Text>
          {lang === "en" ? <Text style={styles.other}>{t(`part.${part}.gloss`)}</Text> : null}
          <Text style={styles.other}>{t("part.other", { name: translate(otherLang(lang), `part.${part}`) })}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  key: { flexDirection: "row", flexWrap: "wrap", rowGap: 6 },
  item: { width: "50%", paddingRight: 8 },
  name: { fontFamily: fontFamily.ethiopicBold, fontSize: 13, lineHeight: 19, color: colors.textPrimary },
  other: { fontFamily: fontFamily.ethiopicRegular, fontSize: 11, lineHeight: 16, color: colors.textMuted },
});
