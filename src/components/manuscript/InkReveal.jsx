import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useLabPiece } from "../../hooks/useLab";
import { useReducedMotion } from "../../lib/motion";
import { isOpening, onOpeningChange } from "./BookOpening";
import { colors } from "../../theme";

// "Ink-written titles": each time a page opens, its title is written in letter by
// letter, as by a scribe's reed pen. A red ruling line with a gold nib runs under the
// letters as they appear, then fades, leaving the title as it always is. Waits while
// the book is opening, so it isn't hidden under the cover. Never with Reduce Motion.
// Short titles (ግሲ, ዛሬ) are spread over about a second so the writing can be seen;
// long ones are quicker per letter.
const stepFor = (n) => Math.min(260, Math.max(120, Math.round(1000 / Math.max(1, n))));
const LETTER = 480; // ms for one letter to settle
const HOLD = 300; // ms the ruling stays once the title is written
const FADE = 400; // ms for the ruling to fade

function Glyph({ ch, index, step, clock, style }) {
  const look = useAnimatedStyle(() => {
    const p = Math.min(1, Math.max(0, (clock.value - index * step) / LETTER));
    const e = 1 - (1 - p) * (1 - p);
    return { opacity: e, transform: [{ translateY: (1 - e) * 4 }, { scale: 1 + (1 - e) * 0.35 }] };
  });
  return (
    <Animated.View style={look}>
      <Text style={style}>{ch === " " ? " " : ch}</Text>
    </Animated.View>
  );
}

export function InkReveal({ text, style, numberOfLines = 1 }) {
  const on = useLabPiece("inkTitles");
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState("wait"); // wait | writing | done
  const [width, setWidth] = useState(0);
  const clock = useSharedValue(0);
  const fade = useSharedValue(1);
  const letters = Array.from(String(text ?? ""));
  const step = stepFor(letters.length);
  const writeMs = Math.max(0, letters.length - 1) * step + LETTER;
  const active = on && !reduced && letters.length > 0;

  useEffect(() => {
    if (!active || phase !== "wait") return;
    const start = () => {
      setPhase("writing");
      clock.value = withTiming(writeMs, { duration: writeMs, easing: Easing.linear });
      fade.value = withDelay(writeMs + HOLD, withTiming(0, { duration: FADE, easing: Easing.in(Easing.quad) }));
    };
    if (!isOpening()) {
      start();
      return undefined;
    }
    return onOpeningChange((open) => {
      if (!open) start();
    });
  }, [active, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== "writing") return undefined;
    const end = setTimeout(() => setPhase("done"), writeMs + HOLD + FADE);
    return () => clearTimeout(end);
  }, [phase, writeMs]);

  const rule = useAnimatedStyle(() => ({
    width: Math.min(1, clock.value / writeMs) * width,
    opacity: fade.value,
  }));
  const nib = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.min(1, clock.value / writeMs) * width - 3 }, { rotate: "-35deg" }],
    opacity: fade.value,
  }));

  if (!active || phase === "done") {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }
  return (
    <View style={styles.wrap} accessible accessibilityRole="header" accessibilityLabel={String(text)}>
      <View style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {letters.map((ch, i) => (
          <Glyph key={i} ch={ch} index={phase === "wait" ? 1e6 : i} step={step} clock={clock} style={style} />
        ))}
      </View>
      <Animated.View pointerEvents="none" style={[styles.rule, rule]} />
      <Animated.View pointerEvents="none" style={[styles.nib, nib]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "flex-start", maxWidth: "100%" },
  row: { flexDirection: "row", flexWrap: "nowrap", overflow: "hidden", alignSelf: "flex-start" },
  rule: { position: "absolute", left: 0, bottom: 1, height: 2, borderRadius: 1, backgroundColor: colors.rubric },
  nib: { position: "absolute", left: 0, bottom: -2, width: 3, height: 9, borderRadius: 1.5, backgroundColor: colors.gold ?? "#C99A2E" },
});
