import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { SKILLS } from "@/constants/skills";

export default function SkillDetail() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const skill = SKILLS.find((s) => s.id === id);
  const [activeIdx, setActiveIdx] = useState(0);

  if (!skill) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background, alignItems: "center", justifyContent: "center" }]}>
        <Text style={{ color: colors.foreground }}>Skill not found</Text>
      </View>
    );
  }

  const lesson = skill.lessons[activeIdx];
  if (!lesson) return null;

  const accentMap = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
  };
  const accent = accentMap[skill.color];

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <View style={[styles.iconPill, { backgroundColor: accent }]}>
          <Feather name={skill.icon} size={14} color={colors.foreground} />
          <Text style={[styles.iconPillText, { color: colors.foreground }]}>
            {skill.name}
          </Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        <Text style={[styles.lessonNum, { color: colors.mutedForeground }]}>
          Lesson {activeIdx + 1} of {skill.lessons.length}
        </Text>
        <Text style={[styles.lessonTitle, { color: colors.foreground }]}>
          {lesson.title}
        </Text>
        <Text style={[styles.lessonBody, { color: colors.foreground }]}>
          {lesson.body}
        </Text>

        <View
          style={[
            styles.tryThis,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <View style={[styles.tryIcon, { backgroundColor: accent }]}>
            <Feather name="zap" size={16} color={colors.foreground} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.tryLabel, { color: colors.mutedForeground }]}>
              Try this now
            </Text>
            <Text style={[styles.tryText, { color: colors.foreground }]}>
              {lesson.tryThis}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.nav,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        <Pressable
          onPress={() => setActiveIdx((i) => Math.max(0, i - 1))}
          disabled={activeIdx === 0}
          style={[
            styles.navBtn,
            {
              borderColor: colors.border,
              opacity: activeIdx === 0 ? 0.4 : 1,
            },
          ]}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </Pressable>
        <View style={styles.dots}>
          {skill.lessons.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === activeIdx ? colors.foreground : colors.muted,
                  width: i === activeIdx ? 22 : 8,
                },
              ]}
            />
          ))}
        </View>
        {activeIdx < skill.lessons.length - 1 ? (
          <Pressable
            onPress={() => setActiveIdx((i) => i + 1)}
            style={[styles.navBtn, { backgroundColor: colors.foreground, borderColor: colors.foreground }]}
          >
            <Feather name="arrow-right" size={18} color="#FFFFFF" />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => router.back()}
            style={[styles.navBtn, { backgroundColor: colors.foreground, borderColor: colors.foreground }]}
          >
            <Feather name="check" size={18} color="#FFFFFF" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  iconPillText: { fontSize: 12, fontFamily: "Inter_600SemiBold", letterSpacing: 0.3 },
  scroll: { paddingHorizontal: 24, paddingTop: 24, gap: 14 },
  lessonNum: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  lessonTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.6,
    lineHeight: 34,
  },
  lessonBody: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    lineHeight: 26,
    marginTop: 6,
  },
  tryThis: {
    flexDirection: "row",
    gap: 14,
    padding: 18,
    borderWidth: 1,
    marginTop: 16,
    alignItems: "flex-start",
  },
  tryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  tryLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  tryText: { fontSize: 15, fontFamily: "Inter_500Medium", marginTop: 4, lineHeight: 22 },
  nav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dots: { flexDirection: "row", gap: 6, alignItems: "center" },
  dot: { height: 8, borderRadius: 4 },
});
