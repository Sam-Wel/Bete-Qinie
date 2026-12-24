import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { colors, fontFamily, radii, spacing } from "../../theme";

// Small pieces the home page's blocks share.

export const SOOT = "#2B2013"; // the hero's ink-brown, the same in light and dark
export const CREAM = "#F3E8D0";
export const GILT = "#E6B85C";

// a block on the page: white card, thin border
export function Block({ label, style, children }) {
  return (
    <View accessibilityLabel={label} style={[styles.block, style]}>
      {children}
    </View>
  );
}

export function Eyebrow({ children, style }) {
  return <Text style={[styles.eyebrow, style]}>{children}</Text>;
}

// a tappable line of text ("Write on this →")
export function TextLink({ children, onPress, color = colors.primaryDark, style }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={6} style={({ hovered }) => [styles.link, hovered && { opacity: 0.75 }, style]}>
      <Text style={[styles.linkText, { color }]}>{children}</Text>
    </Pressable>
  );
}

// a gold-brown button, like the mock's Resume / Start review
export function SolidButton({ children, onPress, style, grow }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ hovered, pressed }) => [styles.solid, grow && { alignSelf: "stretch" }, (hovered || pressed) && { backgroundColor: colors.accentDark }, style]}>
      <Text style={styles.solidText}>{children}</Text>
    </Pressable>
  );
}

// A progress ring with a name in the middle. fraction 0..1; nothing drawn when 0.
export function Ring({ fraction, color, name, size = 76 }) {
  const r = 31;
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, fraction || 0));
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} viewBox="0 0 76 76" style={{ position: "absolute" }}>
        <Circle cx="38" cy="38" r={r} fill="none" stroke={colors.surfaceMuted} strokeWidth="7" />
        {f > 0 ? <Circle cx="38" cy="38" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${c * f} ${c}`} transform="rotate(-90 38 38)" /> : null}
      </Svg>
      <Text style={[styles.ringName, name.length > 2 && { fontSize: 15 }]}>{name}</Text>
    </View>
  );
}

// the ጧፍ: a lit candle
export function Taf({ size = 14 }) {
  return (
    <Svg width={size} height={size * (18 / 14)} viewBox="0 0 14 18">
      <Path d="M7 1C9 4 10 5.5 10 7a3 3 0 0 1-6 0c0-1.5 1-3 3-6Z" fill={colors.primary} />
      <Path d="M5 11a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v6.5H5Z" fill={colors.primaryDark} />
    </Svg>
  );
}

// the ጧፍ chip: the streak count
export function StreakChip({ n, label, style }) {
  return (
    <View accessibilityLabel={label} style={[styles.chip, style]}>
      <Taf />
      <Text style={styles.chipText}>{n}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  block: { gap: spacing.md, padding: spacing.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg + 2 },
  eyebrow: { fontFamily: fontFamily.latinSemiBold, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase", color: colors.textMuted },
  link: { alignSelf: "flex-start", minHeight: 28, justifyContent: "center" },
  linkText: { fontFamily: fontFamily.ethiopicBold, fontSize: 14, lineHeight: 20 },
  solid: { minHeight: 46, paddingHorizontal: spacing.lg, borderRadius: radii.md + 2, backgroundColor: colors.primaryDark, alignItems: "center", justifyContent: "center" },
  solidText: { fontFamily: fontFamily.ethiopicBold, fontSize: 15, lineHeight: 22, color: colors.onPrimary },
  ringName: { fontFamily: fontFamily.ethiopicBold, fontSize: 18, lineHeight: 26, color: colors.rubric },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, minHeight: 36, paddingHorizontal: 12, borderRadius: radii.pill, backgroundColor: colors.primaryLight },
  chipText: { fontFamily: fontFamily.latinBold, fontSize: 14, color: colors.primaryDark },
});
