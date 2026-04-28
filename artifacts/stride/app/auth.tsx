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
import { useUser } from "@/contexts/UserContext";

export default function AuthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn, signUp, profile } = useUser();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        await signUp(email, password);
        router.replace("/onboarding");
      } else {
        await signIn(email, password);
        if (profile) router.replace("/(tabs)");
        else router.replace("/onboarding");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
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
        <View style={styles.mascotWrap}>
          <Mascot size={120} />
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>
          {mode === "signup" ? "Begin your stride" : "Welcome back"}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {mode === "signup"
            ? "Your AI companion for action and discipline."
            : "Pick up where you left off."}
        </Text>

        <View style={styles.form}>
          <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Feather name="mail" size={18} color={colors.mutedForeground} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              style={[styles.input, { color: colors.foreground }]}
            />
          </View>
          <View style={[styles.field, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Feather name="lock" size={18} color={colors.mutedForeground} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry
              style={[styles.input, { color: colors.foreground }]}
            />
          </View>

          {error ? (
            <Text style={[styles.error, { color: colors.destructive }]}>
              {error}
            </Text>
          ) : null}

          <Button
            label={mode === "signup" ? "Create account" : "Sign in"}
            onPress={submit}
            loading={loading}
            disabled={!email || !password}
          />

          <Pressable
            onPress={() => {
              setError(null);
              setMode((m) => (m === "signup" ? "signin" : "signup"));
            }}
            style={styles.switch}
          >
            <Text style={[styles.switchText, { color: colors.mutedForeground }]}>
              {mode === "signup"
                ? "Already have an account? "
                : "New here? "}
              <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold" }}>
                {mode === "signup" ? "Sign in" : "Create one"}
              </Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 24, gap: 16 },
  mascotWrap: { alignItems: "center", marginBottom: 12 },
  title: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
    textAlign: "center",
  },
  sub: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 22,
  },
  form: { marginTop: 28, gap: 12 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    minHeight: 54,
  },
  input: { flex: 1, fontSize: 16, fontFamily: "Inter_500Medium", paddingVertical: 14 },
  error: { fontSize: 13, fontFamily: "Inter_500Medium", textAlign: "center" },
  switch: { alignItems: "center", paddingVertical: 16 },
  switchText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
