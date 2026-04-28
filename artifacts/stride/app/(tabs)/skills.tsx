import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { SKILLS, type Skill } from "@/constants/skills";

function SkillCard({ skill, onPress }: { skill: Skill; onPress: () => void }) {
  const colors = useColors();
  const accentMap = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
  };
  const accent = accentMap[skill.color];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: accent }]}>
        <Feather name={skill.icon} size={22} color={colors.foreground} />
      </View>
      <View style={styles.cardInfo}>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>
          {skill.name}
        </Text>
        <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
          {skill.tagline}
        </Text>
        <Text style={[styles.cardMeta, { color: colors.mutedForeground }]}>
          {skill.lessons.length} lessons
        </Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
    </Pressable>
  );
}

export default function Skills() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const webPadTop = Platform.OS === "web" ? insets.top + 67 : insets.top + 16;
  const tabSpace = Platform.OS === "web" ? 100 : 100;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: webPadTop, paddingBottom: tabSpace + insets.bottom },
      ]}
    >
      <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
        Train your inner game
      </Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Skills</Text>
      <Text style={[styles.intro, { color: colors.mutedForeground }]}>
        Short lessons you can read in two minutes and apply in five. Pick one a day.
      </Text>

      <View style={styles.list}>
        {SKILLS.map((s) => (
          <SkillCard
            key={s.id}
            skill={s}
            onPress={() => router.push(`/skills/${s.id}`)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, gap: 6 },
  eyebrow: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.8,
    marginTop: 2,
  },
  intro: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  list: { gap: 12 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
  },
  iconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  cardInfo: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 17, fontFamily: "Inter_700Bold", letterSpacing: -0.2 },
  cardSub: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  cardMeta: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
