import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { Harag } from "../manuscript/Harag";
import { useT } from "../../hooks/useAppLanguage";
import { fontFamily, radii, spacing } from "../../theme";
import { GILT, SOOT } from "./parts";
import { IdeaCard } from "./blocks";

// An arch with a cross, as on the mock's hero
function Arch() {
  return (
    <Svg width={58} height={80} viewBox="0 0 58 80" accessibilityElementsHidden>
      <Path d="M5 78V30a24 24 0 0 1 48 0v48" fill="none" stroke="#C99A2E" strokeWidth="2" />
      <Path d="M11 78V31a18 18 0 0 1 36 0v47" fill="none" stroke="#C99A2E" strokeWidth="1" opacity="0.6" />
      <Path d="M29 24v34M18 38h22" stroke={GILT} strokeWidth="3" strokeLinecap="round" />
      <Circle cx="29" cy="24" r="3" fill={GILT} />
      <Circle cx="29" cy="58" r="3" fill={GILT} />
      <Circle cx="18" cy="38" r="3" fill={GILT} />
      <Circle cx="40" cy="38" r="3" fill={GILT} />
    </Svg>
  );
}

// The top of the page: the Ethiopian date and fast or feast, the saints the Church remembers
// today and a way into the day's ቅኔ ideas. On a wide screen the two ideas sit inside it.
export function Hero({ d, wide, onIdeas }) {
  const t = useT();
  const s = d.saints;
  const names = s.commemorated.slice(0, 2);
  return (
    <View accessibilityLabel={t("home.remembers")} style={styles.hero}>
      <View style={[styles.top, wide && { flexDirection: "row", flexWrap: "wrap", gap: 24 }]}>
        <View style={[styles.left, wide && { flex: 1, flexBasis: 280 }]}>
          <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
            <Text style={styles.date}>{d.dateLine}</Text>
            <Text style={styles.sub}>{wide ? `${d.gregorian} · ${t("home.remembers")}` : t("home.remembers")}</Text>
            {names.map((n, i) => (
              <Text key={n} style={i === 0 ? (wide ? styles.name1Wide : styles.name1) : (wide ? styles.name2Wide : styles.name2)}>{n}</Text>
            ))}
          </View>
          <Arch />
        </View>
        {wide && s.ideas.length ? (
          <View style={{ flex: 1.4, flexBasis: 420, gap: 10, minWidth: 0 }}>
            <Text style={styles.date}>{t("home.ideasLink")}</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {s.ideas.map((idea) => <IdeaCard key={idea.who} idea={idea} dark />)}
            </View>
          </View>
        ) : null}
      </View>
      {!wide && s.ideas.length ? (
        <Pressable onPress={onIdeas} accessibilityRole="link" style={({ hovered }) => [styles.ideasBtn, hovered && { opacity: 0.9 }]}>
          <Text style={styles.ideasBtnText}>{t("home.ideasLink")} ↓</Text>
        </Pressable>
      ) : null}
      <Harag pattern="braid" thickness={12} tone="gold" style={{ marginHorizontal: -spacing.lg - 2 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 14, paddingTop: spacing.lg + 2, paddingHorizontal: spacing.lg + 2, borderRadius: radii.lg + 6, backgroundColor: SOOT, overflow: "hidden" },
  top: { gap: 14 },
  left: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  date: { fontFamily: fontFamily.ethiopicBold, fontSize: 12, letterSpacing: 1, color: GILT },
  sub: { fontFamily: fontFamily.ethiopicRegular, fontSize: 13, lineHeight: 20, color: "#CDB68C" },
  name1: { fontFamily: fontFamily.ethiopicBold, fontSize: 21, lineHeight: 30, color: "#F6E2AC" },
  name2: { fontFamily: fontFamily.ethiopicBold, fontSize: 17, lineHeight: 26, color: "#F6E2AC" },
  name1Wide: { fontFamily: fontFamily.ethiopicBold, fontSize: 26, lineHeight: 36, color: "#F6E2AC" },
  name2Wide: { fontFamily: fontFamily.ethiopicBold, fontSize: 20, lineHeight: 30, color: "#F6E2AC" },
  ideasBtn: { alignSelf: "flex-start", minHeight: 44, paddingHorizontal: 16, borderRadius: radii.lg, backgroundColor: "#DDB24E", justifyContent: "center" },
  ideasBtnText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, color: SOOT },
});
