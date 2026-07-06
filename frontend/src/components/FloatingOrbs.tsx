import React, { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { colors } from "@/src/theme/tokens";

type Orb = {
  size: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  duration: number;
  color: string;
  opacity: number;
};

const ORBS: Orb[] = [
  { size: 260, x: -60, y: -40, dx: 40, dy: 60, duration: 9000, color: colors.gold, opacity: 0.35 },
  { size: 200, x: 220, y: 120, dx: -50, dy: 40, duration: 11000, color: colors.goldLight, opacity: 0.45 },
  { size: 320, x: -80, y: 400, dx: 60, dy: -50, duration: 13000, color: colors.goldDark, opacity: 0.25 },
  { size: 180, x: 200, y: 520, dx: -40, dy: -60, duration: 10000, color: colors.gold, opacity: 0.3 },
  { size: 140, x: 120, y: 260, dx: 30, dy: 40, duration: 8000, color: colors.goldLight, opacity: 0.4 },
  { size: 220, x: 240, y: 700, dx: -60, dy: 50, duration: 12000, color: colors.gold, opacity: 0.28 },
];

const OrbView: React.FC<{ orb: Orb }> = ({ orb }) => {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration: orb.duration, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
  }, [t, orb.duration]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: orb.x + orb.dx * t.value },
      { translateY: orb.y + orb.dy * t.value },
    ],
    opacity: orb.opacity * (0.7 + 0.3 * t.value),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: orb.size,
          height: orb.size,
          borderRadius: orb.size / 2,
          backgroundColor: orb.color,
        },
        style,
      ]}
    />
  );
};

export const FloatingOrbs: React.FC = () => {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: "hidden", width, height }]}>
      {ORBS.map((orb, i) => (
        <OrbView key={i} orb={orb} />
      ))}
    </View>
  );
};
