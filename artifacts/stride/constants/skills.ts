export interface Lesson {
  title: string;
  body: string;
  tryThis: string;
}

export interface Skill {
  id: string;
  name: string;
  tagline: string;
  icon: "target" | "trending-up" | "heart" | "git-branch";
  color: "primary" | "secondary" | "accent";
  lessons: Lesson[];
}

export const SKILLS: Skill[] = [
  {
    id: "focus",
    name: "Focus",
    tagline: "Train your attention like a muscle",
    icon: "target",
    color: "primary",
    lessons: [
      {
        title: "The 5-Minute Rule",
        body: "When you don't feel like starting, commit to just five minutes. Most resistance fades once you begin. The hardest part of any task is the first thirty seconds, not the work itself.",
        tryThis: "Pick the task you've been avoiding most. Set a timer for 5 minutes. Start now.",
      },
      {
        title: "One Thing at a Time",
        body: "Multitasking is a myth. Your brain switches between tasks, leaking energy on every jump. Single-tasking feels slower but ships more. Close every tab except the one you're working in.",
        tryThis: "Close every browser tab and app you're not using right now. Notice how your mind settles.",
      },
      {
        title: "Distraction is a Decision",
        body: "Notifications don't pull you. You answer them. Treat your phone like a tool, not a roommate. Silence what doesn't earn your attention.",
        tryThis: "Turn on Do Not Disturb for the next hour. Notice how often your hand still reaches for the phone.",
      },
      {
        title: "The Two-List Trap",
        body: "Warren Buffett said: write your top 25 goals, circle the top 5, then avoid the other 20 at all costs. Most people work on the bottom 20 forever. Focus is what you say no to.",
        tryThis: "Write down everything you're trying to do this week. Cross out anything that isn't in your top three.",
      },
    ],
  },
  {
    id: "discipline",
    name: "Discipline",
    tagline: "Show up when you don't feel like it",
    icon: "trending-up",
    color: "secondary",
    lessons: [
      {
        title: "Don't Break the Chain",
        body: "Discipline is built one repetition at a time. The chain is more powerful than any single day. Even a tiny version of the habit counts. Two minutes of writing beats zero minutes of writing.",
        tryThis: "Pick one habit. Do the smallest possible version of it today. Then again tomorrow.",
      },
      {
        title: "Motivation is a Liar",
        body: "Motivation is a feeling that comes and goes. Discipline is the system that runs whether you feel like it or not. Stop waiting to feel ready. Ready is what shows up after you start.",
        tryThis: "Identify one thing you've been waiting to feel like doing. Start it today, badly, in under 10 minutes.",
      },
      {
        title: "Identity Over Outcome",
        body: "Don't say 'I'm trying to write a book.' Say 'I'm a writer.' Identity-based habits are unbreakable because they don't depend on results. You don't have to be good. You just have to keep being.",
        tryThis: "Pick one identity you want to grow into. Do one tiny act today that proves it to yourself.",
      },
      {
        title: "The 1% Rule",
        body: "Get one percent better today. That's it. One percent compounds. One percent is undeniable. One percent is not exhausting. The trap is wanting to be ten percent better in a day.",
        tryThis: "Ask: what's the smallest improvement I can make to my current effort? Make that change.",
      },
    ],
  },
  {
    id: "emotion",
    name: "Emotional Control",
    tagline: "Respond instead of react",
    icon: "heart",
    color: "accent",
    lessons: [
      {
        title: "Name It to Tame It",
        body: "When you label an emotion, your brain calms down. Saying 'I feel anxious right now' is more powerful than just feeling anxious. Words create distance. Distance creates choice.",
        tryThis: "Right now, name what you're feeling in one sentence. Out loud if you can.",
      },
      {
        title: "The 90-Second Rule",
        body: "A pure emotion lasts about 90 seconds in the body. Anything longer is your thoughts feeding it. Breathe through the wave. Don't argue with it. Don't run from it. Let it pass.",
        tryThis: "Next time a strong feeling hits, set a 90 second timer. Just breathe until it ends.",
      },
      {
        title: "STOP Before You React",
        body: "Stop. Take a breath. Observe what's happening inside you. Proceed. Four steps. Twenty seconds. Use it before you reply to that message, before you make that decision, before you say something you can't take back.",
        tryThis: "Use STOP the next time you feel a sharp impulse to react. See what changes.",
      },
      {
        title: "Feelings Are Data, Not Orders",
        body: "Your feelings tell you something matters. They do not tell you what to do. You can feel angry and not yell. You can feel scared and still act. Emotions inform. They don't command.",
        tryThis: "Notice one feeling today. Write down what it might be telling you. Then choose your action separately.",
      },
    ],
  },
  {
    id: "decisions",
    name: "Decision Making",
    tagline: "Choose with clarity, not noise",
    icon: "git-branch",
    color: "primary",
    lessons: [
      {
        title: "10-10-10",
        body: "Before any decision, ask: how will I feel about this in 10 minutes, 10 months, and 10 years. The short term often shouts. The long term whispers. This question lets you hear the whisper.",
        tryThis: "Apply 10-10-10 to a decision you're stuck on right now. Notice which timeframe shifts your answer.",
      },
      {
        title: "Two-Way vs One-Way Doors",
        body: "Some decisions are reversible. Some are not. Move fast on the reversible ones. Slow down on the irreversible ones. People waste their lives over-analyzing two-way doors and rushing through one-way ones.",
        tryThis: "Pick a decision you're stuck on. Ask: is this a one-way door or a two-way door? Decide accordingly.",
      },
      {
        title: "Default to Action",
        body: "When the upside is large and the downside is recoverable, choose action. When you can't choose between two things, the choice often matters less than choosing. Indecision is its own decision.",
        tryThis: "If you've been stuck on a small choice for more than a day, flip a coin. Notice your real reaction.",
      },
      {
        title: "The Regret Test",
        body: "Imagine yourself at 80 years old looking back. Which choice would you regret more, the one you took or the one you didn't. Use future regret as a compass. It's almost always pointing somewhere honest.",
        tryThis: "Apply the regret test to one decision today. Let your future self vote.",
      },
    ],
  },
];
