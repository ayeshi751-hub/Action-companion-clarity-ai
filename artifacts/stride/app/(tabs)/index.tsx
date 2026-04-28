import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Mascot } from "@/components/Mascot";
import { TaskCard } from "@/components/TaskCard";
import { useColors } from "@/hooks/useColors";
import { useTasks } from "@/contexts/TasksContext";
import { useUser } from "@/contexts/UserContext";

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  if (h < 21) return "Evening";
  return "Late tonight";
}

export default function Today() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useUser();
  const { todayTasks, streak, consistency } = useTasks();

  const completed = todayTasks.filter((t) => t.status === "completed").length;
  const remaining = todayTasks.length - completed;

  const headline = useMemo(() => {
    if (todayTasks.length === 0) return "What will today be about?";
    if (remaining === 0) return "Today is yours. Nice work.";
    if (remaining === 1) return "One thing left. Finish strong.";
    return `${remaining} things left to move on.`;
  }, [todayTasks.length, remaining]);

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
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.hello, { color: colors.mutedForeground }]}>
            {greeting()}, {profile?.name ?? "friend"}
          </Text>
          <Text style={[styles.headline, { color: colors.foreground }]}>
            {headline}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/chat")}
          hitSlop={10}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Feather name="message-circle" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      <View style={styles.mascotPanel}>
        <Mascot size={150} />
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.statIcon, { backgroundColor: colors.muted }]}>
            <Feather name="zap" size={16} color={colors.primaryDeep} />
          </View>
          <Text style={[styles.statValue, { color: colors.foreground }]}>{streak}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>day streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.statIcon, { backgroundColor: colors.muted }]}>
            <Feather name="check-circle" size={16} color={colors.secondaryDeep} />
          </View>
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {completed}/{Math.max(todayTasks.length, 0)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>today</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.statIcon, { backgroundColor: colors.muted }]}>
            <Feather name="trending-up" size={16} color={colors.accentForeground} />
          </View>
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {Math.round(consistency * 100)}%
          </Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>7d focus</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Today&apos;s actions
        </Text>
        {todayTasks.length < 3 ? (
          <Pressable
            onPress={() => router.push("/task-add")}
            hitSlop={10}
            style={[styles.addBtn, { backgroundColor: colors.foreground, borderRadius: colors.radius }]}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        ) : (
          <View style={[styles.maxPill, { backgroundColor: colors.muted }]}>
            <Text style={[styles.maxPillText, { color: colors.mutedForeground }]}>
              3 of 3
            </Text>
          </View>
        )}
      </View>

      {todayTasks.length === 0 ? (
        <View
          style={[
            styles.empty,
            { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        >
          <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
            <Feather name="target" size={22} color={colors.primaryDeep} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Pick three things that matter today.
          </Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            Three is the limit. Choosing is the work.
          </Text>
          <Pressable
            onPress={() => router.push("/task-add")}
            style={[styles.emptyCta, { backgroundColor: colors.foreground, borderRadius: colors.radius }]}
          >
            <Feather name="plus" size={16} color="#FFFFFF" />
            <Text style={styles.emptyCtaText}>Add your first action</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.tasks}>
          {todayTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </View>
      )}

      <Pressable
        onPress={() => router.push("/chat")}
        style={[
          styles.chatBanner,
          { backgroundColor: colors.foreground, borderRadius: colors.radius },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.chatBannerSub}>Stuck or hesitating?</Text>
          <Text style={styles.chatBannerTitle}>
            Talk to {profile?.aiName ?? "your companion"}
          </Text>
        </View>
        <View style={styles.chatBannerIcon}>
          <Feather name="arrow-right" size={20} color={colors.foreground} />
        </View>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, gap: 18 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  hello: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  headline: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.7,
    lineHeight: 32,
    marginTop: 2,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  mascotPanel: {
    alignItems: "center",
    paddingVertical: 8,
  },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  maxPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  maxPillText: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.4, textTransform: "uppercase" },
  tasks: { gap: 12 },
  empty: {
    padding: 28,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 22,
  },
  emptySub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 8,
  },
  emptyCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  emptyCtaText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#FFFFFF" },
  chatBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 18,
    marginTop: 8,
  },
  chatBannerSub: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.6)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chatBannerTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    marginTop: 2,
  },
  chatBannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
});
