import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useColors } from "@/hooks/useColors";

interface ProgressRingProps {
  size?: number;
  stroke?: number;
  progress: number;
  label?: string;
  sublabel?: string;
}

export function ProgressRing({
  size = 160,
  stroke = 12,
  progress,
  label,
  sublabel,
}: ProgressRingProps) {
  const colors = useColors();
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.muted}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.primaryDeep}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        {label ? (
          <Text style={[styles.label, { color: colors.foreground }]}>
            {label}
          </Text>
        ) : null}
        {sublabel ? (
          <Text style={[styles.sublabel, { color: colors.mutedForeground }]}>
            {sublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  center: { position: "absolute", alignItems: "center", justifyContent: "center" },
  label: { fontSize: 36, fontFamily: "Inter_700Bold", letterSpacing: -1 },
  sublabel: { fontSize: 12, fontFamily: "Inter_500Medium", marginTop: 2, textTransform: "uppercase", letterSpacing: 1 },
});
