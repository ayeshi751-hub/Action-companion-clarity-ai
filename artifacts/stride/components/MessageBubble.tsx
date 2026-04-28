import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  aiName?: string;
}

export function MessageBubble({ role, content, aiName }: MessageBubbleProps) {
  const colors = useColors();
  const isUser = role === "user";

  return (
    <View
      style={[
        styles.row,
        { justifyContent: isUser ? "flex-end" : "flex-start" },
      ]}
    >
      <View
        style={[
          styles.bubble,
          isUser
            ? {
                backgroundColor: colors.foreground,
                borderTopRightRadius: 4,
              }
            : {
                backgroundColor: colors.card,
                borderTopLeftRadius: 4,
                borderColor: colors.border,
                borderWidth: 1,
              },
        ]}
      >
        {!isUser && aiName ? (
          <Text style={[styles.author, { color: colors.primaryDeep }]}>
            {aiName}
          </Text>
        ) : null}
        <Text
          style={[
            styles.text,
            { color: isUser ? "#FFFFFF" : colors.foreground },
          ]}
        >
          {content}
        </Text>
      </View>
    </View>
  );
}

export function TypingBubble({ aiName }: { aiName: string }) {
  const colors = useColors();
  return (
    <View style={[styles.row, { justifyContent: "flex-start" }]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
            borderTopLeftRadius: 4,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          },
        ]}
      >
        <Text style={[styles.author, { color: colors.primaryDeep }]}>
          {aiName}
        </Text>
        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
          <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 4 },
  bubble: {
    maxWidth: "82%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 22,
    gap: 4,
  },
  author: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  text: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 21 },
  dots: { flexDirection: "row", gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, opacity: 0.6 },
});
