'use client'
import { useState } from 'react'
import IntroScreen from '@/components/IntroScreen'
import ManualFlow from '@/components/ManualFlow'
import VoiceFlow from '@/components/VoiceFlow'
import CompleteScreen from '@/components/CompleteScreen'
import { Answers } from '@/lib/questions'

export type Screen = 'intro' | 'manual' | 'voice' | 'complete'

export default function Home() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [answers, setAnswers] = useState<Answers>({})
  const [mode, setMode] = useState<'manual' | 'voice'>('manual')

  const handleStart = (selectedMode: 'manual' | 'voice') => {
    setMode(selectedMode)
    setScreen(selectedMode)
  }

  const handleComplete = (finalAnswers: Answers) => {
    setAnswers(finalAnswers)
    setScreen('complete')
  }

  const handleRestart = () => {
    setAnswers({})
    setScreen('intro')
  }

  return (
    <main className="min-h-screen bg-cream flex flex-col">
      {screen === 'intro' && <IntroScreen onStart={handleStart} />}
      {screen === 'manual' && <ManualFlow onComplete={handleComplete} onBack={() => setScreen('intro')} />}
      {screen === 'voice' && <VoiceFlow onComplete={handleComplete} onBack={() => setScreen('intro')} />}
      {screen === 'complete' && <CompleteScreen answers={answers} mode={mode} onRestart={handleRestart} />}
    </main>
  )
}
