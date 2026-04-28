# Stride

An Expo React Native AI companion mobile app that helps users take action and build discipline.

## Overview

- **Frontend artifact:** `artifacts/stride` (Expo + Expo Router + React Native)
- **Backend artifact:** `artifacts/api-server` (Express + TypeScript) exposes AI endpoints
- **AI:** OpenAI via Replit AI Integrations (gpt-5.4) — no user API key required
- **Persistence:** AsyncStorage (no database)
- **Theme:** Soft Blue `#A8D8FF`, Light Purple `#CBA6F7`, Off-white `#FAF7FF`, Gold `#F7D774`

## App Structure (artifacts/stride)

- `app/_layout.tsx` — providers (User, Tasks, Chat) + Stack
- `app/index.tsx` — auth gate (account → onboarding → tabs)
- `app/auth.tsx` — local email + password signup/sign-in
- `app/onboarding.tsx` — 3 steps: user name, AI companion name, tone
- `app/(tabs)/` — Today, Chat, Skills, Progress
- `app/task-add.tsx` — modal for adding daily action (max 3/day enforced)
- `app/skills/[id].tsx` — lesson reader (modal)
- `components/Mascot.tsx` — animated SVG mascot (reanimated + svg)
- `components/{Button,TaskCard,MessageBubble,ProgressRing}.tsx`
- `contexts/{User,Tasks,Chat}Context.tsx` — AsyncStorage-backed
- `lib/api.ts` — fetch helpers for `/api/chat`, `/api/breakdown`, `/api/feedback`
- `constants/{colors,skills}.ts`

## Backend (artifacts/api-server)

- `src/routes/chat.ts` — three endpoints:
  - `POST /api/chat` — chat completion with system prompt built from user/AI name + tone
  - `POST /api/breakdown` — micro-step breakdown of a task as JSON
  - `POST /api/feedback` — honest progress assessment from user stats

## Features

- Email signup/sign-in (local-only single-user device auth)
- Onboarding (your name, AI name, tone: supportive | balanced | strict)
- Daily actions: max 3/day, micro-step breakdown via AI
- AI chat with persona (uses chosen name + tone)
- Skills library: 4 modules × 4 lessons (Focus, Discipline, Emotional Control, Decision Making)
- Progress dashboard: streak, 7-day consistency ring, weekly bar chart, AI-written honest feedback
- Animated floating mascot

## Conventions

- No emojis in UI; uses `@expo/vector-icons` (Feather)
- Web platform insets handled (67px top, tab bar 84px) per Expo skill
- Icons over text on buttons where possible
- All API calls use `process.env.EXPO_PUBLIC_DOMAIN` (no hardcoded host)

## Environment variables

- `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY` — set automatically by the Replit AI Integration; consumed by `@workspace/integrations-openai-ai-server`.
