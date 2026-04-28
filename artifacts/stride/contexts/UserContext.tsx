import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Tone = "supportive" | "balanced" | "strict";

export interface UserAccount {
  email: string;
  password: string;
}

export interface UserProfile {
  name: string;
  aiName: string;
  tone: Tone;
  createdAt: number;
}

interface UserContextValue {
  hydrated: boolean;
  account: UserAccount | null;
  profile: UserProfile | null;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: (profile: Omit<UserProfile, "createdAt">) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

const ACCOUNT_KEY = "stride.account.v1";
const PROFILE_KEY = "stride.profile.v1";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [a, p] = await Promise.all([
          AsyncStorage.getItem(ACCOUNT_KEY),
          AsyncStorage.getItem(PROFILE_KEY),
        ]);
        if (!mounted) return;
        if (a) setAccount(JSON.parse(a) as UserAccount);
        if (p) setProfile(JSON.parse(p) as UserProfile);
      } catch {
        // ignore
      } finally {
        if (mounted) setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes("@")) throw new Error("Enter a valid email");
    if (password.length < 4) throw new Error("Password must be at least 4 characters");
    const next: UserAccount = { email: trimmed, password };
    await AsyncStorage.setItem(ACCOUNT_KEY, JSON.stringify(next));
    setAccount(next);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const trimmed = email.trim().toLowerCase();
    const stored = await AsyncStorage.getItem(ACCOUNT_KEY);
    if (!stored) throw new Error("No account found. Sign up first.");
    const parsed = JSON.parse(stored) as UserAccount;
    if (parsed.email !== trimmed || parsed.password !== password) {
      throw new Error("Invalid credentials");
    }
    setAccount(parsed);
  }, []);

  const signOut = useCallback(async () => {
    setAccount(null);
  }, []);

  const completeOnboarding = useCallback(
    async (data: Omit<UserProfile, "createdAt">) => {
      const next: UserProfile = { ...data, createdAt: Date.now() };
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      setProfile(next);
    },
    [],
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      setProfile((prev) => {
        if (!prev) return prev;
        const next: UserProfile = { ...prev, ...patch };
        AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [],
  );

  const value = useMemo<UserContextValue>(
    () => ({
      hydrated,
      account,
      profile,
      signUp,
      signIn,
      signOut,
      completeOnboarding,
      updateProfile,
    }),
    [hydrated, account, profile, signUp, signIn, signOut, completeOnboarding, updateProfile],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside UserProvider");
  return ctx;
}
