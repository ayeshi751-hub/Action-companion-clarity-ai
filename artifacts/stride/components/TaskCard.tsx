import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import { useTasks, type Task } from "@/contexts/TasksContext";
import { useUser } from "@/contexts/UserContext";
import { sendBreakdown } from "@/lib/api";

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const colors = useColors();
  const { toggleTask, toggleStep, removeTask, setSteps } = useTasks();
  const { profile } = useUser();
  const [expanded, setExpanded] = useState(task.steps.length > 0);
  const [breaking, setBreaking] = useState(false);
  const isDone = task.status === "completed";

  const onBreakdown = async () => {
    if (!profile) return;
    setBreaking(true);
    try {
      const steps = await sendBreakdown({
        task: task.title,
        userName: profile.name,
        aiName: profile.aiName,
      });
      if (steps.length > 0) {
        await setSteps(task.id, steps);
        setExpanded(true);
      }
    } catch {
      // ignore
    } finally {
      setBreaking(false);
    }
  };

  const onCheck = () => {
    Haptics.notificationAsync(
      isDone
        ? Haptics.NotificationFeedbackType.Warning
        : Haptics.NotificationFeedbackType.Success,
    ).catch(() => {});
    toggleTask(task.id);
  };

  const completedSteps = task.steps.filter((s) => s.done).length;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: isDone ? colors.success : colors.border,
        },
      ]}
    >
      <View style={styles.row}>
        <Pressable
          onPress={onCheck}
          hitSlop={10}
          style={[
            styles.check,
            {
              borderColor: isDone ? colors.success : colors.border,
              backgroundColor: isDone ? colors.success : "transparent",
            },
          ]}
        >
          {isDone ? <Feather name="check" size={16} color="#FFFFFF" /> : null}
        </Pressable>
        <View style={styles.titleWrap}>
          <Text
            style={[
              styles.title,
              {
                color: colors.foreground,
                textDecorationLine: isDone ? "line-through" : "none",
                opacity: isDone ? 0.5 : 1,
              },
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>
          <View style={styles.metaRow}>
            <Feather name="clock" size={12} color={colors.mutedForeground} />
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {task.time}
            </Text>
            {task.steps.length > 0 ? (
              <>
                <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
                <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                  {completedSteps}/{task.steps.length} steps
                </Text>
              </>
            ) : null}
          </View>
        </View>
        <Pressable
          onPress={() => removeTask(task.id)}
          hitSlop={10}
          style={styles.iconBtn}
        >
          <Feather name="x" size={18} color={colors.mutedForeground} />
        </Pressable>
      </View>

      {task.steps.length === 0 ? (
        <Pressable
          onPress={onBreakdown}
          disabled={breaking}
          style={[styles.breakdownBtn, { borderColor: colors.border }]}
        >
          {breaking ? (
            <ActivityIndicator color={colors.foreground} size="small" />
          ) : (
            <>
              <Feather name="zap" size={14} color={colors.foreground} />
              <Text style={[styles.breakdownText, { color: colors.foreground }]}>
                Break into micro-steps
              </Text>
            </>
          )}
        </Pressable>
      ) : (
        <View style={styles.steps}>
          <Pressable
            onPress={() => setExpanded((v) => !v)}
            style={styles.stepsHeader}
          >
            <Text style={[styles.stepsHeaderText, { color: colors.mutedForeground }]}>
              Micro-steps
            </Text>
            <Feather
              name={expanded ? "chevron-up" : "chevron-down"}
              size={16}
              color={colors.mutedForeground}
            />
          </Pressable>
          {expanded
            ? task.steps.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    toggleStep(task.id, s.id);
                  }}
                  style={styles.stepRow}
                >
                  <View
                    style={[
                      styles.stepCheck,
                      {
                        borderColor: s.done ? colors.foreground : colors.border,
                        backgroundColor: s.done ? colors.foreground : "transparent",
                      },
                    ]}
                  >
                    {s.done ? <Feather name="check" size={11} color="#FFFFFF" /> : null}
                  </View>
                  <Text
                    style={[
                      styles.stepText,
                      {
                        color: s.done ? colors.mutedForeground : colors.foreground,
                        textDecorationLine: s.done ? "line-through" : "none",
                      },
                    ]}
                  >
                    {s.text}
                  </Text>
                </Pressable>
              ))
            : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  titleWrap: { flex: 1, gap: 6 },
  title: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 22,
  },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  meta: { fontSize: 12, fontFamily: "Inter_500Medium" },
  dot: { width: 3, height: 3, borderRadius: 1.5, opacity: 0.5 },
  iconBtn: { padding: 4 },
  breakdownBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 12,
  },
  breakdownText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  steps: { gap: 10 },
  stepsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stepsHeaderText: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, textTransform: "uppercase" },
  stepRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  stepCheck: {
    width: 18,
    height: 18,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
