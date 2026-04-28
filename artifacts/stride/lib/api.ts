const DOMAIN = process.env.EXPO_PUBLIC_DOMAIN;

function baseUrl(): string {
  if (!DOMAIN) {
    throw new Error("EXPO_PUBLIC_DOMAIN is not set");
  }
  return `https://${DOMAIN}`;
}

export interface ChatMessageInput {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatRequestBody {
  messages: ChatMessageInput[];
  userName: string;
  aiName: string;
  tone: "supportive" | "balanced" | "strict";
  context?: string;
}

export async function sendChat(
  body: ChatRequestBody,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch(`${baseUrl()}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    throw new Error(`Chat failed: ${res.status}`);
  }
  const data = (await res.json()) as { content?: string };
  return data.content ?? "";
}

export interface BreakdownRequestBody {
  task: string;
  userName: string;
  aiName: string;
}

export async function sendBreakdown(
  body: BreakdownRequestBody,
): Promise<string[]> {
  const res = await fetch(`${baseUrl()}/api/breakdown`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Breakdown failed: ${res.status}`);
  }
  const data = (await res.json()) as { steps?: string[] };
  return data.steps ?? [];
}

export interface FeedbackRequestBody {
  userName: string;
  aiName: string;
  tone: "supportive" | "balanced" | "strict";
  totalCompleted: number;
  totalCreated: number;
  streak: number;
  recentDaysCompletionRate: number;
}

export async function sendFeedback(
  body: FeedbackRequestBody,
): Promise<string> {
  const res = await fetch(`${baseUrl()}/api/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Feedback failed: ${res.status}`);
  }
  const data = (await res.json()) as { content?: string };
  return data.content ?? "";
}
