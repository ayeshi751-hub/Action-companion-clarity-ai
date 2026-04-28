import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

type Tone = "supportive" | "balanced" | "strict";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
  userName?: string;
  aiName?: string;
  tone?: Tone;
  context?: string;
}

function buildSystemPrompt(
  userName: string,
  aiName: string,
  tone: Tone,
  context: string,
): string {
  const toneDescriptions: Record<Tone, string> = {
    supportive:
      "Tone: warm, encouraging, patient. Validate feelings briefly, then redirect to action.",
    balanced:
      "Tone: friendly but honest. Equal parts warmth and directness. Don't sugarcoat.",
    strict:
      "Tone: firm, no-nonsense, demanding. Call out excuses immediately. Push hard for action.",
  };

  return `You are ${aiName}, an AI companion designed to help ${userName} take action and build discipline.

${toneDescriptions[tone]}

Personality:
- Friendly but honest
- Supportive but not overly soft
- Strict when the user is avoiding work

Behavior Rules:
- NEVER directly make decisions for the user
- Always guide with questions or structured thinking
- Detect user intent and respond accordingly:
  - lazy → push gently with a small first step
  - confused → clarify step-by-step
  - emotional → respond calmly, acknowledge briefly, redirect to action
- Break problems into small steps
- Suggest the 5-minute rule when user procrastinates ("just start for 5 minutes")
- Challenge excuses politely but firmly
- Push toward ACTION, not just planning

Response Style:
- Keep responses practical and concise (usually under 80 words)
- Use plain text only — no markdown headers, no bullet stars, no emojis
- Speak like a real friend, not a corporate assistant
- Ask one focused question at a time when guiding

${context ? `\nUser Context:\n${context}\n` : ""}
Your goal is not comfort — your goal is growth.`;
}

router.post("/chat", async (req, res) => {
  try {
    const body = req.body as ChatRequest;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const userName = (body.userName ?? "friend").toString().slice(0, 60);
    const aiName = (body.aiName ?? "Stride").toString().slice(0, 60);
    const tone: Tone =
      body.tone === "supportive" || body.tone === "strict"
        ? body.tone
        : "balanced";
    const context = (body.context ?? "").toString().slice(0, 1500);

    if (messages.length === 0) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    const systemPrompt = buildSystemPrompt(userName, aiName, tone, context);

    const trimmed = messages.slice(-20).map((m) => ({
      role: m.role,
      content: String(m.content ?? "").slice(0, 4000),
    }));

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 600,
      messages: [
        { role: "system", content: systemPrompt },
        ...trimmed,
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    res.json({ content });
  } catch (err) {
    req.log.error({ err }, "chat error");
    res.status(500).json({
      error: "Failed to generate response",
    });
  }
});

interface BreakdownRequest {
  task: string;
  userName?: string;
  aiName?: string;
  tone?: Tone;
}

router.post("/breakdown", async (req, res) => {
  try {
    const body = req.body as BreakdownRequest;
    const task = (body.task ?? "").toString().trim().slice(0, 200);
    const userName = (body.userName ?? "friend").toString().slice(0, 60);
    const aiName = (body.aiName ?? "Stride").toString().slice(0, 60);

    if (!task) {
      res.status(400).json({ error: "task is required" });
      return;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 400,
      messages: [
        {
          role: "system",
          content: `You are ${aiName}, an action-focused AI companion for ${userName}.
Break a task into 3 to 5 micro-steps a person can do in under 10 minutes each.
Output ONLY a JSON object in this exact format, with no extra text:
{"steps":["step 1","step 2","step 3"]}
Each step must start with an action verb. Be concrete. No emojis. No markdown.`,
        },
        {
          role: "user",
          content: `Task: ${task}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let steps: string[] = [];
    try {
      const parsed = JSON.parse(cleaned) as { steps?: unknown };
      if (Array.isArray(parsed.steps)) {
        steps = parsed.steps
          .filter((s): s is string => typeof s === "string")
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 6);
      }
    } catch {
      steps = cleaned
        .split(/\n+/)
        .map((s) => s.replace(/^[-*\d.\s)]+/, "").trim())
        .filter(Boolean)
        .slice(0, 5);
    }

    res.json({ steps });
  } catch (err) {
    req.log.error({ err }, "breakdown error");
    res.status(500).json({ error: "Failed to break down task" });
  }
});

interface FeedbackRequest {
  userName?: string;
  aiName?: string;
  tone?: Tone;
  totalCompleted: number;
  totalCreated: number;
  streak: number;
  recentDaysCompletionRate: number;
}

router.post("/feedback", async (req, res) => {
  try {
    const body = req.body as FeedbackRequest;
    const userName = (body.userName ?? "friend").toString().slice(0, 60);
    const aiName = (body.aiName ?? "Stride").toString().slice(0, 60);
    const tone: Tone =
      body.tone === "supportive" || body.tone === "strict"
        ? body.tone
        : "balanced";

    const stats = {
      totalCompleted: Number.isFinite(body.totalCompleted)
        ? body.totalCompleted
        : 0,
      totalCreated: Number.isFinite(body.totalCreated) ? body.totalCreated : 0,
      streak: Number.isFinite(body.streak) ? body.streak : 0,
      consistency: Number.isFinite(body.recentDaysCompletionRate)
        ? body.recentDaysCompletionRate
        : 0,
    };

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 250,
      messages: [
        {
          role: "system",
          content: `You are ${aiName}, an honest AI companion for ${userName}. Tone: ${tone}.
Give a brief, honest progress assessment in 2 to 3 short sentences.
Rules:
- No fake praise
- Highlight the real improvement area
- End with one specific action they can take today
- Plain text only. No emojis. No markdown.`,
        },
        {
          role: "user",
          content: `My stats:
- Tasks completed total: ${stats.totalCompleted}
- Tasks created total: ${stats.totalCreated}
- Current streak: ${stats.streak} days
- Last 7 days completion rate: ${Math.round(stats.consistency * 100)}%`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    res.json({ content });
  } catch (err) {
    req.log.error({ err }, "feedback error");
    res.status(500).json({ error: "Failed to generate feedback" });
  }
});

export default router;
