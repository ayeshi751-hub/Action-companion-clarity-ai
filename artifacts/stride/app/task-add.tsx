import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/Button";
import { useColors } from "@/hooks/useColors";
import { useTasks } from "@/contexts/TasksContext";

const TIMES = [
  "Morning",
  "Midday",
  "Afternoon",
  "Evening",
  "Night",
  "Anytime",
];

export default function TaskAdd() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addTask, todayTasks } = useTasks();
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("Morning");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const created = await addTask({ title, time });
      if (created) {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      }
      router.back();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Feather name="x" size={22} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Add an action
          </Text>
          <View style={{ width: 22 }} />
        </View>

        <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
          {todayTasks.length}/3 today
        </Text>
        <Text style={[styles.q, { color: colors.foreground }]}>
          What&apos;s one thing worth doing?
        </Text>
        <View
          style={[
            styles.field,
            { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius },
          ]}
        >
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Write the first paragraph"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground }]}
            autoFocus
            multiline
            maxLength={120}
          />
        </View>

        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          When
        </Text>
        <View style={styles.timeRow}>
          {TIMES.map((t) => {
            const active = time === t;
            return (
              <Pressable
                key={t}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setTime(t);
                }}
                style={[
                  styles.timeChip,
                  {
                    backgroundColor: active ? colors.foreground : colors.card,
                    borderColor: active ? colors.foreground : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.timeText,
                    { color: active ? "#FFFFFF" : colors.foreground },
                  ]}
                >
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Button
          label="Add to today"
          onPress={submit}
          loading={submitting}
          disabled={!title.trim()}
          style={{ marginTop: 24 }}
        />

        <Text style={[styles.tip, { color: colors.mutedForeground }]}>
          Three actions max per day. Choosing what stays out is the work.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 20, gap: 8 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  eyebrow: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  q: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
    marginBottom: 12,
    lineHeight: 30,
  },
  field: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1,
    minHeight: 84,
  },
  input: { fontSize: 17, fontFamily: "Inter_500Medium", paddingVertical: 12, lineHeight: 24 },
  label: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginTop: 20,
    marginBottom: 10,
  },
  timeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  timeChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  timeText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  tip: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 16,
    lineHeight: 18,
  },
});
