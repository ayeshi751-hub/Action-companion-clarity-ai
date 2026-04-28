import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { sendChat, type ChatMessageInput } from "@/lib/api";
import { useTasks } from "@/contexts/TasksContext";
import { useUser } from "@/contexts/UserContext";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

interface ChatContextValue {
  hydrated: boolean;
  messages: ChatMessage[];
  sending: boolean;
  send: (text: string) => Promise<void>;
  reset: () => Promise<void>;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

const KEY = "stride.chat.v1";

function rid(): string {
  return Date.now().toString() + Math.random().toString(36).substring(2, 9);
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const { profile } = useUser();
  const { todayTasks, streak } = useTasks();
  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (mounted && raw) setMessages(JSON.parse(raw) as ChatMessage[]);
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

  const persist = useCallback(async (next: ChatMessage[]) => {
    setMessages(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending || !profile) return;

      const userMsg: ChatMessage = {
        id: rid(),
        role: "user",
        content: trimmed,
        createdAt: Date.now(),
      };
      const nextMessages = [...messages, userMsg];
      await persist(nextMessages);
      setSending(true);

      const apiMessages: ChatMessageInput[] = nextMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const taskSummary =
        todayTasks.length === 0
          ? "No tasks scheduled today yet."
          : todayTasks
              .map(
                (t) =>
                  `- ${t.title} (${t.time}) [${t.status}]`,
              )
              .join("\n");

      const context = `Current streak: ${streak} day(s).\nToday's tasks:\n${taskSummary}`;

      try {
        inFlight.current?.abort();
        inFlight.current = new AbortController();
        const reply = await sendChat(
          {
            messages: apiMessages,
            userName: profile.name,
            aiName: profile.aiName,
            tone: profile.tone,
            context,
          },
          inFlight.current.signal,
        );
        const aiMsg: ChatMessage = {
          id: rid(),
          role: "assistant",
          content: reply.trim() || "Tell me more.",
          createdAt: Date.now(),
        };
        await persist([...nextMessages, aiMsg]);
      } catch (err) {
        const aiMsg: ChatMessage = {
          id: rid(),
          role: "assistant",
          content:
            "I couldn't reach the network just now. Try again in a moment.",
          createdAt: Date.now(),
        };
        await persist([...nextMessages, aiMsg]);
      } finally {
        setSending(false);
      }
    },
    [messages, sending, persist, profile, todayTasks, streak],
  );

  const reset = useCallback(async () => {
    await persist([]);
  }, [persist]);

  const value = useMemo<ChatContextValue>(
    () => ({ hydrated, messages, sending, send, reset }),
    [hydrated, messages, sending, send, reset],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside ChatProvider");
  return ctx;
}
