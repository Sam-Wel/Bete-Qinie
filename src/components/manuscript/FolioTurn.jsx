import { useEffect, useState } from "react";
import Animated, { Easing, FadeIn, FadeInRight, Keyframe } from "react-native-reanimated";
import { useLabPiece } from "../../hooks/useLab";
import { useReducedMotion } from "../../lib/motion";

// "Page turn": like taking the top leaf off a pile. When the card is done, it lifts at
// its right edge and turns over towards you around its left edge, uncovering the next
// card, which is already lying underneath. (Before Nov 2026 the new card swung in on
// top instead, which felt like laying cards down rather than picking them up.)
const LIFT_MS = 620;
const LIFT_OFF = new Keyframe({
  0: {
    opacity: 1,
    transform: [{ perspective: 1400 }, { rotateY: "0deg" }, { translateY: 0 }, { scale: 1 }],
  },
  35: {
    opacity: 1,
    transform: [{ perspective: 1400 }, { rotateY: "-24deg" }, { translateY: -6 }, { scale: 1.02 }],
    easing: Easing.out(Easing.quad),
  },
  100: {
    opacity: 0,
    transform: [{ perspective: 1400 }, { rotateY: "-96deg" }, { translateY: -10 }, { scale: 1.02 }],
    easing: Easing.in(Easing.quad),
  },
}).duration(LIFT_MS);

// The next card is simply there underneath, showing through as the top one lifts.
const UNDERNEATH = FadeIn.duration(160);

// Give it a new key for each card; the old one plays LIFT_OFF as it leaves. The leaving
// card must lie on top of the new one while it lifts off, so a new card starts low
// (zIndex 1) and rises (2) once the old one has gone; when it leaves in turn it is on top.
export function CardEnter({ style, children }) {
  const pageTurn = useLabPiece("pageTurn");
  const reduced = useReducedMotion();
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), LIFT_MS + 40);
    return () => clearTimeout(t);
  }, []);
  if (pageTurn && !reduced) {
    return (
      <Animated.View
        entering={UNDERNEATH}
        exiting={LIFT_OFF}
        style={[style, { transformOrigin: "left center", zIndex: settled ? 2 : 1 }]}
      >
        {children}
      </Animated.View>
    );
  }
  return (
    <Animated.View entering={FadeInRight.duration(260)} style={style}>
      {children}
    </Animated.View>
  );
}
