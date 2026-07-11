# Jackie Jeans — Smart Fit Onboarding

A mobile-first onboarding quiz for Jackie Jeans with two flows:
1. **Manual Quiz** — tap through 10 questions
2. **AI Voice Quiz** — speak with an AI stylist powered by Claude + Web Speech API

## Stack
- Next.js 14 (App Router)
- Tailwind CSS
- Framer Motion
- Claude (Haiku) for voice NLU + fit recommendation
- Web Speech API (browser-native STT/TTS)

---

## Deploy to Vercel (5 minutes)

### 1. Push to GitHub
```bash
cd jackie-jeans
git init
git add .
git commit -m "Initial commit"
gh repo create jackie-jeans-onboarding --public --push
# OR manually create repo on github.com and push
```

### 2. Deploy to Vercel
Go to [vercel.com](https://vercel.com) → New Project → Import your GitHub repo

### 3. Add Environment Variable
In Vercel dashboard → Settings → Environment Variables:
```
ANTHROPIC_API_KEY = sk-ant-your-key-here
```
Get your key at: https://console.anthropic.com

### 4. Deploy!
Vercel auto-deploys. Your live URL will be:
`https://jackie-jeans-onboarding.vercel.app`

---

## Local Development
```bash
npm install
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local
npm run dev
# Open http://localhost:3000
```

---

## Features
- ✅ Intro screen with mode selection
- ✅ Manual flow: all 10 questions, correct input types, conditional Q9→Q8, validation
- ✅ Voice flow: real STT + AI NLU via Claude, TTS confirmation, re-ask on unclear
- ✅ AI fit recommendation on completion
- ✅ Redirect to jackie-jeans.vercel.app
- ✅ Mobile-first, premium design
- ✅ Progress tracking, back/edit, skip optional

## Voice Notes
- Works best in Chrome (Android) and Safari (iOS)
- Requires microphone permission
- Claude Haiku interprets free-form speech into structured answers
- Handles: "about thirty inches", "Levi's and Gap", "skip", unclear answers
