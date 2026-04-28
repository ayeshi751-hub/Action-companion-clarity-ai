import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  RadialGradient,
  Stop,
} from "react-native-svg";

import { useColors } from "@/hooks/useColors";

interface MascotProps {
  size?: number;
  thinking?: boolean;
}

export function Mascot({ size = 140, thinking = false }: MascotProps) {
  const colors = useColors();
  const float = useSharedValue(0);
  const glow = useSharedValue(0.7);
  const eyeBlink = useSharedValue(1);

  useEffect(() => {
    float.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    glow.value = withRepeat(
      withTiming(1, {
        duration: thinking ? 800 : 1800,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
    eyeBlink.value = withRepeat(
      withTiming(1, { duration: 3000 }),
      -1,
      false,
    );
  }, [float, glow, eyeBlink, thinking]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -8 + float.value * 16 }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + glow.value * 0.45,
    transform: [{ scale: 0.9 + glow.value * 0.2 }],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: 0.85 + (1 - float.value) * 0.25 }],
    opacity: 0.15 + (1 - float.value) * 0.15,
  }));

  return (
    <View
      style={[styles.wrapper, { width: size * 1.6, height: size * 1.6 }]}
      pointerEvents="none"
    >
      <Animated.View style={[styles.glow, glowStyle, { width: size * 1.6, height: size * 1.6 }]}>
        <Svg width={size * 1.6} height={size * 1.6} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={colors.glow1} stopOpacity={0.55} />
              <Stop offset="55%" stopColor={colors.glow2} stopOpacity={0.25} />
              <Stop offset="100%" stopColor={colors.glow3} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#glow)" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.shadow,
          shadowStyle,
          { width: size * 0.7, bottom: size * 0.05, backgroundColor: colors.foreground },
        ]}
      />

      <Animated.View style={[styles.body, bodyStyle, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="body" cx="35%" cy="30%" r="80%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
              <Stop offset="40%" stopColor={colors.secondary} stopOpacity={1} />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity={1} />
            </RadialGradient>
            <RadialGradient id="cheek" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={colors.accent} stopOpacity={0.9} />
              <Stop offset="100%" stopColor={colors.accent} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="52" r="42" fill="url(#body)" />
          <Ellipse cx="32" cy="62" rx="10" ry="6" fill="url(#cheek)" />
          <Ellipse cx="68" cy="62" rx="10" ry="6" fill="url(#cheek)" />
          <Circle cx="38" cy="46" r="6" fill="#1A1B2E" />
          <Circle cx="62" cy="46" r="6" fill="#1A1B2E" />
          <Circle cx="40" cy="44" r="2" fill="#FFFFFF" />
          <Circle cx="64" cy="44" r="2" fill="#FFFFFF" />
          <Ellipse cx="50" cy="62" rx="6" ry="3" fill="#1A1B2E" opacity={0.85} />
          <Circle cx="50" cy="20" r="3" fill={colors.accent} opacity={0.9} />
          <Circle cx="42" cy="14" r="1.6" fill={colors.accent} opacity={0.7} />
          <Circle cx="60" cy="13" r="2" fill={colors.accent} opacity={0.8} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    position: "absolute",
  },
  body: {
    alignItems: "center",
    justifyContent: "center",
  },
  shadow: {
    position: "absolute",
    height: 10,
    borderRadius: 999,
  },
});
