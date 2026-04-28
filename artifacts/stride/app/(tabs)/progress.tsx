import { Feather } from "@expo/vector-icons";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { ProgressRing } from "@/components/ProgressRing";
import { useColors } from "@/hooks/useColors";
import { useTasks } from "@/contexts/TasksContext";
import { useUser, type Tone } from "@/contexts/UserContext";
import { sendFeedback } from "@/lib/api";

function todayKeyOf(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export default function Progress() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, signOut, updateProfile } = useUser();
  const { history, totalCompleted, totalCreated, streak, consistency } =
    useTasks();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const last7 = useMemo(() => {
    const arr: { date: string; rate: number; label: string; today: boolean }[] = [];
    const map = new Map(history.map((h) => [h.date, h]));
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = todayKeyOf(d);
      const day = map.get(key);
      arr.push({
        date: key,
        rate: day && day.total > 0 ? day.completed / day.total : 0,
        label: DAY_LABELS[d.getDay()] ?? "?",
        today: i === 0,
      });
    }
    return arr;
  }, [history]);

  const completionRate = totalCreated > 0 ? totalCompleted / totalCreated : 0;

  const requestFeedback = useCallback(async () => {
    if (!profile) return;
    setLoadingFeedback(true);
    try {
      const text = await sendFeedback({
        userName: profile.name,
        aiName: profile.aiName,
        tone: profile.tone,
        totalCompleted,
        totalCreated,
        streak,
        recentDaysCompletionRate: consistency,
      });
      setFeedback(text || "Keep going. The data is small but it's a start.");
    } catch {
      setFeedback("I couldn't reach the network. Try again in a moment.");
    } finally {
      setLoadingFeedback(false);
    }
  }, [profile, totalCompleted, totalCreated, streak, consistency]);

  const cycleTone = () => {
    if (!profile) return;
    const order: Tone[] = ["supportive", "balanced", "strict"];
    const i = order.indexOf(profile.tone);
    const next = order[(i + 1) % order.length] ?? "balanced";
    updateProfile({ tone: next });
  };

  const onSignOut = () => {
    if (Platform.OS === "web") {
      signOut();
      return;
    }
    Alert.alert("Sign out?", "You can sign back in anytime.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => signOut() },
    ]);
  };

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
        Honest mirror
      </Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Progress</Text>

      <View style={styles.ringWrap}>
        <ProgressRing
          progress={consistency}
          label={`${Math.round(consistency * 100)}%`}
          sublabel="7 day focus"
        />
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.statValue, { color: colors.foreground }]}>{streak}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>day streak</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.statValue, { color: colors.foreground }]}>{totalCompleted}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>actions done</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.statValue, { color: colors.foreground }]}>{Math.round(completionRate * 100)}%</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>completion</Text>
        </View>
      </View>

      <View style={[styles.weekCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
        <Text style={[styles.weekTitle, { color: colors.foreground }]}>Last 7 days</Text>
        <View style={styles.weekRow}>
          {last7.map((d) => {
            const h = 6 + d.rate * 56;
            return (
              <View key={d.date} style={styles.dayCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: h,
                        backgroundColor: d.rate > 0 ? colors.primaryDeep : colors.muted,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.dayLabel,
                    { color: d.today ? colors.foreground : colors.mutedForeground },
                  ]}
                >
                  {d.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View
        style={[
          styles.feedbackCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <View style={styles.feedbackHeader}>
          <View style={[styles.feedbackIcon, { backgroundColor: colors.muted }]}>
            <Feather name="message-square" size={16} color={colors.foreground} />
          </View>
          <Text style={[styles.feedbackTitle, { color: colors.foreground }]}>
            Honest take from {profile?.aiName ?? "Stride"}
          </Text>
        </View>
        {loadingFeedback ? (
          <View style={styles.feedbackLoading}>
            <ActivityIndicator color={colors.foreground} />
          </View>
        ) : feedback ? (
          <Text style={[styles.feedbackText, { color: colors.foreground }]}>
            {feedback}
          </Text>
        ) : (
          <Text style={[styles.feedbackPlaceholder, { color: colors.mutedForeground }]}>
            Get a no-fluff read on where you are and one specific next move.
          </Text>
        )}
        <Button
          label={feedback ? "Get a fresh take" : "Show me the truth"}
          onPress={requestFeedback}
          loading={loadingFeedback}
          variant={feedback ? "outline" : "primary"}
          style={{ marginTop: 12 }}
        />
      </View>

      <View
        style={[
          styles.settingsCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <Text style={[styles.settingsTitle, { color: colors.mutedForeground }]}>
          Settings
        </Text>
        <Pressable onPress={cycleTone} style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.rowLabel, { color: colors.foreground }]}>Tone</Text>
            <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>
              How direct {profile?.aiName ?? "Stride"} should be
            </Text>
          </View>
          <View style={[styles.tonePill, { backgroundColor: colors.muted }]}>
            <Text style={[styles.tonePillText, { color: colors.foreground }]}>
              {profile?.tone ?? "balanced"}
            </Text>
          </View>
        </Pressable>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Pressable onPress={onSignOut} style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.rowLabel, { color: colors.destructive }]}>Sign out</Text>
            <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>
              Your data stays on this device
            </Text>
          </View>
          <Feather name="log-out" size={18} color={colors.destructive} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, gap: 18 },
  eyebrow: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  title: { fontSize: 32, fontFamily: "Inter_700Bold", letterSpacing: -0.8, marginTop: 2 },
  ringWrap: { alignItems: "center", paddingVertical: 12 },
  statsRow: { flexDirection: "row", gap: 10 },
  statBox: { flex: 1, padding: 14, borderWidth: 1, gap: 4, alignItems: "flex-start" },
  statValue: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium", textTransform: "uppercase", letterSpacing: 0.5 },
  weekCard: { padding: 18, borderWidth: 1, gap: 16 },
  weekTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", letterSpacing: -0.2 },
  weekRow: { flexDirection: "row", gap: 6, alignItems: "flex-end", justifyContent: "space-between" },
  dayCol: { flex: 1, alignItems: "center", gap: 8 },
  barTrack: { height: 64, justifyContent: "flex-end", width: 14 },
  bar: { width: 14, borderRadius: 7, minHeight: 6 },
  dayLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  feedbackCard: { padding: 18, borderWidth: 1, gap: 12 },
  feedbackHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  feedbackIcon: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  feedbackTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  feedbackText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22 },
  feedbackPlaceholder: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  feedbackLoading: { paddingVertical: 16, alignItems: "center" },
  settingsCard: { padding: 18, borderWidth: 1, gap: 14 },
  settingsTitle: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1, textTransform: "uppercase" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  rowSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  tonePill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  tonePillText: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "capitalize" },
  divider: { height: 1, opacity: 0.6 },
});
