import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Mascot } from "@/components/Mascot";
import { MessageBubble, TypingBubble } from "@/components/MessageBubble";
import { useColors } from "@/hooks/useColors";
import { useChat } from "@/contexts/ChatContext";
import { useUser } from "@/contexts/UserContext";

const QUICK_PROMPTS = [
  "I'm procrastinating right now.",
  "Help me decide.",
  "I feel overwhelmed.",
  "Push me to start.",
];

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const { messages, sending, send, reset } = useChat();
  const [input, setInput] = useState("");
  const inputRef = useRef<TextInput>(null);

  const data = useMemo(() => [...messages].reverse(), [messages]);
  const aiName = profile?.aiName ?? "Stride";

  const submit = useCallback(async () => {
    if (!input.trim() || sending) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const text = input;
    setInput("");
    await send(text);
  }, [input, sending, send]);

  const useQuickPrompt = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const headerHeight = Platform.OS === "web" ? insets.top + 67 : insets.top + 56;
  const tabBarSpace = Platform.OS === "web" ? 100 : 100;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === "web" ? insets.top + 16 : insets.top + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerInfo}>
            <View style={styles.miniMascot}>
              <Mascot size={36} thinking={sending} />
            </View>
            <View>
              <Text style={[styles.headerName, { color: colors.foreground }]}>
                {aiName}
              </Text>
              <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
                {sending ? "thinking..." : "online for you"}
              </Text>
            </View>
          </View>
          {messages.length > 0 ? (
            <Pressable onPress={reset} hitSlop={10} style={styles.headerBtn}>
              <Feather name="rotate-ccw" size={18} color={colors.mutedForeground} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
      >
        <FlatList
          data={data}
          keyExtractor={(m) => m.id}
          inverted={data.length > 0}
          contentContainerStyle={[
            styles.list,
            { paddingTop: 12, paddingBottom: tabBarSpace + insets.bottom + 80 },
            data.length === 0 ? { flex: 1 } : null,
          ]}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            sending ? <TypingBubble aiName={aiName} /> : null
          }
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Mascot size={120} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                Hey {profile?.name ?? "there"}.
              </Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                I&apos;m here to help you act, not just plan. What&apos;s on your mind?
              </Text>
              <View style={styles.quickRow}>
                {QUICK_PROMPTS.map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => useQuickPrompt(p)}
                    style={[
                      styles.quickPill,
                      { borderColor: colors.border, backgroundColor: colors.card },
                    ]}
                  >
                    <Text style={[styles.quickText, { color: colors.foreground }]}>
                      {p}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <MessageBubble
              role={item.role}
              content={item.content}
              aiName={aiName}
            />
          )}
        />

        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: colors.background,
              borderTopColor: colors.border,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 90 : 70),
            },
          ]}
        >
          <View
            style={[
              styles.inputBox,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: 24 },
            ]}
          >
            <TextInput
              ref={inputRef}
              value={input}
              onChangeText={setInput}
              placeholder={`Talk to ${aiName}...`}
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground }]}
              multiline
              maxLength={1000}
              editable={!sending}
            />
            <Pressable
              onPress={submit}
              disabled={!input.trim() || sending}
              style={[
                styles.sendBtn,
                {
                  backgroundColor: input.trim() && !sending ? colors.foreground : colors.muted,
                },
              ]}
            >
              <Feather
                name="arrow-up"
                size={18}
                color={input.trim() && !sending ? "#FFFFFF" : colors.mutedForeground}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerInfo: { flexDirection: "row", alignItems: "center", gap: 8 },
  miniMascot: { width: 50, height: 50, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  headerName: { fontSize: 17, fontFamily: "Inter_700Bold", letterSpacing: -0.3 },
  headerSub: { fontSize: 12, fontFamily: "Inter_500Medium" },
  headerBtn: { padding: 8 },
  list: { paddingVertical: 8 },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 8,
  },
  emptyTitle: { fontSize: 24, fontFamily: "Inter_700Bold", marginTop: 4, letterSpacing: -0.5 },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    marginTop: 16,
  },
  quickPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  quickText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  inputWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    borderWidth: 1,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    paddingVertical: 10,
    maxHeight: 120,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 3,
  },
});
