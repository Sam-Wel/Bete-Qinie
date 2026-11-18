import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, ZoomIn, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { CrossMenuIcon } from "../ui/CrossMenuIcon";
import { LightRays } from "../manuscript/LightRays";
import { useLabPiece } from "../../hooks/useLab";
import { useReducedMotion } from "../../lib/motion";

// The win of any game: the cross rises in a burst of gold light, as over the beaten
// adversary in Boss Battle, and gold sparks fly out from it once and fade. Part of the
// "victory light" piece. With Reduce Motion the cross and the light are simply there.
const GOLD = "#E0A52A";
const SPARKS = 14;

function Spark({ index, reach }) {
  const go = useSharedValue(0);
  useEffect(() => {
    go.value = withDelay(120 + (index % 3) * 70, withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const angle = (index / SPARKS) * Math.PI * 2 + (index % 2 ? 0.12 : 0);
  const far = reach * (index % 2 ? 0.78 : 1);
  const style = useAnimatedStyle(() => ({
    opacity: go.value < 0.6 ? 1 : 1 - (go.value - 0.6) / 0.4,
    transform: [
      { translateX: Math.cos(angle) * far * go.value },
      { translateY: Math.sin(angle) * far * go.value },
      { rotate: "45deg" },
      { scale: 1.2 - go.value * 0.6 },
    ],
  }));
  return <Animated.View pointerEvents="none" style={[styles.spark, index % 2 ? styles.sparkSmall : null, style]} />;
}

export function VictoryBurst({ size = 56 }) {
  const on = useLabPiece("victoryLight");
  const reduced = useReducedMotion();
  if (!on) return null;
  const rays = size * 3.4;
  return (
    <View style={[styles.stage, { height: size * 2.1 }]} pointerEvents="none" aria-hidden accessible={false}>
      <View style={[styles.center, { width: rays, height: rays, marginTop: -rays / 2, marginLeft: -rays / 2 }]}>
        <LightRays size={rays} color={GOLD} />
      </View>
      {reduced ? null : (
        <View style={styles.sparks}>
          {Array.from({ length: SPARKS }, (_, i) => (
            <Spark key={i} index={i} reach={size * 1.9} />
          ))}
        </View>
      )}
      <Animated.View entering={reduced ? undefined : ZoomIn.duration(600)} style={[styles.cross, { borderRadius: size }]}>
        <CrossMenuIcon size={size} color={GOLD} ground="transparent" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignSelf: "stretch", alignItems: "center", justifyContent: "center", overflow: "visible" },
  center: { position: "absolute", top: "50%", left: "50%" },
  sparks: { position: "absolute", top: "50%", left: "50%", width: 0, height: 0 },
  spark: { position: "absolute", width: 11, height: 11, marginLeft: -5.5, marginTop: -5.5, backgroundColor: GOLD, borderRadius: 1 },
  sparkSmall: { width: 7, height: 7, marginLeft: -3.5, marginTop: -3.5, backgroundColor: "#F2C14E" },
  cross: { boxShadow: "0 0 32px rgba(224,165,42,0.6)" },
});
