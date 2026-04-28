import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface MicroStep {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  time: string;
  status: "pending" | "completed";
  createdAt: number;
  completedAt?: number;
  date: string;
  steps: MicroStep[];
}

export interface DayHistory {
  date: string;
  total: number;
  completed: number;
}

interface TasksContextValue {
  hydrated: boolean;
  tasks: Task[];
  history: DayHistory[];
  todayTasks: Task[];
  todayKey: string;
  addTask: (input: { title: string; time: string }) => Promise<Task | null>;
  toggleTask: (id: string) => Promise<void>;
  toggleStep: (taskId: string, stepId: string) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  setSteps: (taskId: string, steps: string[]) => Promise<void>;
  totalCompleted: number;
  totalCreated: number;
  streak: number;
  consistency: number;
}

const TasksContext = createContext<TasksContextValue | undefined>(undefined);

const TASKS_KEY = "stride.tasks.v1";
const HISTORY_KEY = "stride.history.v1";

function todayDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function rid(): string {
  return Date.now().toString() + Math.random().toString(36).substring(2, 9);
}

function computeStreak(history: DayHistory[]): number {
  if (history.length === 0) return 0;
  const map = new Map(history.map((h) => [h.date, h]));
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = todayDateKey(cursor);
    const day = map.get(key);
    if (day && day.completed > 0 && day.completed >= day.total) {
      streak++;
    } else if (i === 0) {
      // today might still be in progress; only break if there was activity but not full
      if (day && day.completed < day.total) break;
      if (!day) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeConsistency(history: DayHistory[]): number {
  const days: number[] = [];
  const cursor = new Date();
  const map = new Map(history.map((h) => [h.date, h]));
  for (let i = 0; i < 7; i++) {
    const key = todayDateKey(cursor);
    const day = map.get(key);
    if (day && day.total > 0) {
      days.push(day.completed / day.total);
    } else {
      days.push(0);
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  if (days.length === 0) return 0;
  return days.reduce((a, b) => a + b, 0) / days.length;
}

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [history, setHistory] = useState<DayHistory[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [t, h] = await Promise.all([
          AsyncStorage.getItem(TASKS_KEY),
          AsyncStorage.getItem(HISTORY_KEY),
        ]);
        if (!mounted) return;
        if (t) setTasks(JSON.parse(t) as Task[]);
        if (h) setHistory(JSON.parse(h) as DayHistory[]);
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

  const persistTasks = useCallback(async (next: Task[]) => {
    setTasks(next);
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(next));
  }, []);

  const persistHistory = useCallback(async (next: DayHistory[]) => {
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  }, []);

  const recomputeHistoryFor = useCallback(
    (date: string, allTasks: Task[]): DayHistory[] => {
      const dayTasks = allTasks.filter((t) => t.date === date);
      const total = dayTasks.length;
      const completed = dayTasks.filter((t) => t.status === "completed").length;
      const filtered = history.filter((h) => h.date !== date);
      if (total === 0) return filtered;
      return [...filtered, { date, total, completed }];
    },
    [history],
  );

  const todayKey = todayDateKey();

  const todayTasks = useMemo(
    () => tasks.filter((t) => t.date === todayKey),
    [tasks, todayKey],
  );

  const addTask = useCallback(
    async (input: { title: string; time: string }) => {
      const title = input.title.trim();
      if (!title) return null;
      const today = todayDateKey();
      const todayCount = tasks.filter((t) => t.date === today).length;
      if (todayCount >= 3) return null;
      const task: Task = {
        id: rid(),
        title,
        time: input.time.trim() || "Anytime",
        status: "pending",
        createdAt: Date.now(),
        date: today,
        steps: [],
      };
      const next = [task, ...tasks];
      await persistTasks(next);
      const nextHistory = recomputeHistoryFor(today, next);
      await persistHistory(nextHistory);
      return task;
    },
    [tasks, persistTasks, persistHistory, recomputeHistoryFor],
  );

  const toggleTask = useCallback(
    async (id: string) => {
      const next = tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === "completed" ? ("pending" as const) : ("completed" as const),
              completedAt: t.status === "completed" ? undefined : Date.now(),
            }
          : t,
      );
      await persistTasks(next);
      const target = tasks.find((t) => t.id === id);
      if (target) {
        const nextHistory = recomputeHistoryFor(target.date, next);
        await persistHistory(nextHistory);
      }
    },
    [tasks, persistTasks, persistHistory, recomputeHistoryFor],
  );

  const toggleStep = useCallback(
    async (taskId: string, stepId: string) => {
      const next = tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              steps: t.steps.map((s) =>
                s.id === stepId ? { ...s, done: !s.done } : s,
              ),
            }
          : t,
      );
      await persistTasks(next);
    },
    [tasks, persistTasks],
  );

  const removeTask = useCallback(
    async (id: string) => {
      const target = tasks.find((t) => t.id === id);
      const next = tasks.filter((t) => t.id !== id);
      await persistTasks(next);
      if (target) {
        const nextHistory = recomputeHistoryFor(target.date, next);
        await persistHistory(nextHistory);
      }
    },
    [tasks, persistTasks, persistHistory, recomputeHistoryFor],
  );

  const setSteps = useCallback(
    async (taskId: string, steps: string[]) => {
      const microSteps: MicroStep[] = steps.map((text) => ({
        id: rid(),
        text,
        done: false,
      }));
      const next = tasks.map((t) =>
        t.id === taskId ? { ...t, steps: microSteps } : t,
      );
      await persistTasks(next);
    },
    [tasks, persistTasks],
  );

  const totalCompleted = useMemo(
    () => tasks.filter((t) => t.status === "completed").length,
    [tasks],
  );
  const totalCreated = tasks.length;
  const streak = useMemo(() => computeStreak(history), [history]);
  const consistency = useMemo(() => computeConsistency(history), [history]);

  const value = useMemo<TasksContextValue>(
    () => ({
      hydrated,
      tasks,
      history,
      todayTasks,
      todayKey,
      addTask,
      toggleTask,
      toggleStep,
      removeTask,
      setSteps,
      totalCompleted,
      totalCreated,
      streak,
      consistency,
    }),
    [
      hydrated,
      tasks,
      history,
      todayTasks,
      todayKey,
      addTask,
      toggleTask,
      toggleStep,
      removeTask,
      setSteps,
      totalCompleted,
      totalCreated,
      streak,
      consistency,
    ],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks(): TasksContextValue {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used inside TasksProvider");
  return ctx;
}
