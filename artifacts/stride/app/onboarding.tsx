import { Feather } from "@expo/vector-icons";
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
import { Mascot } from "@/components/Mascot";
import { useColors } from "@/hooks/useColors";
import { useUser, type Tone } from "@/contexts/UserContext";

const TONES: { id: Tone; title: string; sub: string }[] = [
  { id: "supportive", title: "Supportive", sub: "Warm and patient. Lots of encouragement." },
  { id: "balanced", title: "Balanced", sub: "Friendly but honest. The default." },
  { id: "strict", title: "Strict", sub: "No-nonsense. Will call out excuses." },
];

export default function Onboarding() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { completeOnboarding } = useUser();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [aiName, setAiName] = useState("Stride");
  const [tone, setTone] = useState<Tone>("balanced");
  const [submitting, setSubmitting] = useState(false);

  const next = () => setStep((s) => Math.min(s + 1, 2));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = async () => {
    setSubmitting(true);
    try {
      await completeOnboarding({
        name: name.trim(),
        aiName: aiName.trim() || "Stride",
        tone,
      });
      router.replace("/(tabs)");
    } finally {
      setSubmitting(false);
    }
  };

  const webPad = Platform.OS === "web" ? insets.top + 67 : insets.top + 24;

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: webPad, paddingBottom: insets.bottom + 40 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.progressRow}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i <= step ? colors.foreground : colors.muted,
                  width: i === step ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.mascotWrap}>
          <Mascot size={110} />
        </View>

        {step === 0 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.q, { color: colors.foreground }]}>
              What should I call you?
            </Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>
              Just a first name is perfect.
            </Text>
            <View
              style={[
                styles.field,
                { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius },
              ]}
            >
              <Feather name="user" size={18} color={colors.mutedForeground} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.input, { color: colors.foreground }]}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={() => name.trim() && next()}
              />
            </View>
            <Button label="Continue" onPress={next} disabled={!name.trim()} />
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.q, { color: colors.foreground }]}>
              What would you like to name your companion?
            </Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>
              This is what I&apos;ll be called when we talk.
            </Text>
            <View
              style={[
                styles.field,
                { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius },
              ]}
            >
              <Feather name="star" size={18} color={colors.mutedForeground} />
              <TextInput
                value={aiName}
                onChangeText={setAiName}
                placeholder="Companion name"
                placeholderTextColor={colors.mutedForeground}
                style={[styles.input, { color: colors.foreground }]}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={() => aiName.trim() && next()}
              />
            </View>
            <View style={styles.btnRow}>
              <Button label="Back" onPress={back} variant="outline" style={styles.flexBtn} />
              <Button
                label="Continue"
                onPress={next}
                disabled={!aiName.trim()}
                style={styles.flexBtn}
              />
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.stepContent}>
            <Text style={[styles.q, { color: colors.foreground }]}>
              How direct should I be?
            </Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>
              You can change this anytime in settings.
            </Text>
            <View style={styles.tones}>
              {TONES.map((t) => {
                const active = tone === t.id;
                return (
                  <Pressable
                    key={t.id}
                    onPress={() => setTone(t.id)}
                    style={[
                      styles.toneCard,
                      {
                        borderColor: active ? colors.foreground : colors.border,
                        backgroundColor: active ? colors.foreground : colors.card,
                        borderRadius: colors.radius,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.toneTitle,
                        { color: active ? "#FFFFFF" : colors.foreground },
                      ]}
                    >
                      {t.title}
                    </Text>
                    <Text
                      style={[
                        styles.toneSub,
                        { color: active ? "rgba(255,255,255,0.7)" : colors.mutedForeground },
                      ]}
                    >
                      {t.sub}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.btnRow}>
              <Button label="Back" onPress={back} variant="outline" style={styles.flexBtn} />
              <Button
                label="Begin"
                onPress={finish}
                loading={submitting}
                style={styles.flexBtn}
              />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 24, gap: 16 },
  progressRow: { flexDirection: "row", gap: 6, justifyContent: "center", marginBottom: 8 },
  dot: { height: 8, borderRadius: 4 },
  mascotWrap: { alignItems: "center", marginBottom: 8 },
  stepContent: { gap: 14 },
  q: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5, textAlign: "center", lineHeight: 32 },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", color: "#888", lineHeight: 20 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    minHeight: 54,
    marginTop: 8,
  },
  input: { flex: 1, fontSize: 16, fontFamily: "Inter_500Medium", paddingVertical: 14 },
  tones: { gap: 10, marginTop: 8 },
  toneCard: { borderWidth: 1, padding: 18, gap: 4 },
  toneTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  toneSub: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  flexBtn: { flex: 1 },
});
