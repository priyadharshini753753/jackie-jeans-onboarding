'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { QUESTIONS, Answers } from '@/lib/questions'

declare global {
  interface Window {
    SpeechRecognition?: any
    webkitSpeechRecognition?: any
  }
}

interface Props {
  onComplete: (answers: Answers) => void
  onBack: () => void
}

type VoiceState = 'idle' | 'speaking' | 'listening' | 'thinking' | 'confirming'

export default function VoiceFlow({ onComplete, onBack }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [transcript, setTranscript] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [started, setStarted] = useState(false)

  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<any>(null)
  const stepRef = useRef(step)
  stepRef.current = step

  const q = QUESTIONS[step]
  const total = QUESTIONS.length
  const progress = ((step) / total) * 100

  useEffect(() => {
    synthRef.current = window.speechSynthesis
    return () => {
      if (synthRef.current) synthRef.current.cancel()
      if (recognitionRef.current) { try { recognitionRef.current.stop() } catch { /* ok */ } }
    }
  }, [])

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!synthRef.current) return
    synthRef.current.cancel()
    setCaption(text)
    const utt = new SpeechSynthesisUtterance(text)
    utt.rate = 0.9
    utt.pitch = 1.05
    // Pick a natural voice if available
    const voices = synthRef.current.getVoices()
    const preferred = voices.find((v: any) =>
      v.name.includes('Samantha') || v.name.includes('Karen') ||
      v.name.includes('Google US') || v.lang === 'en-US'
    )
    if (preferred) utt.voice = preferred
    utt.onend = () => { setCaption(''); onEnd?.() }
    utt.onerror = () => { setCaption(''); onEnd?.() }
    synthRef.current.speak(utt)
  }, [])

  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setError('Voice recognition not supported in this browser. Please use Chrome on Android or Safari on iOS.')
      return
    }
    const rec = new SR()
    rec.continuous = false
    rec.interimResults = true
    rec.lang = 'en-US'
    recognitionRef.current = rec

    rec.onstart = () => setVoiceState('listening')
    rec.onresult = (e: any) => {
      const t = Array.from(e.results).map((r: any) => r[0].transcript).join(' ')
      setTranscript(t)
    }
    rec.onend = () => {
      const currentTranscript = transcript
      if (currentTranscript.trim()) {
        handleTranscript(currentTranscript)
      } else {
        setVoiceState('idle')
      }
    }
    rec.onerror = () => {
      setVoiceState('idle')
      setError('Could not hear you. Tap the mic and try again.')
    }
    rec.start()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript])

  const handleTranscript = async (text: string) => {
    setVoiceState('thinking')
    setTranscript(text)
    setError('')

    const currentQ = QUESTIONS[stepRef.current]

    // Check for explicit skip on optional question
    if (currentQ.optional && /\b(skip|pass|no thanks|don't|dont|rather not)\b/i.test(text)) {
      const conf = "No problem at all — moving on!"
      setConfirmation(conf)
      setVoiceState('confirming')
      speak(conf, () => {
        saveAndAdvance(stepRef.current, 'skip')
      })
      return
    }

    try {
      const res = await fetch('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          questionId: currentQ.id,
          questionText: currentQ.text,
          options: currentQ.options,
          selectedBrands: currentQ.id === 9 ? answers[8] : undefined,
        }),
      })
      const data = await res.json()

      if (data.unclear) {
        setVoiceState('idle')
        const retry = "I didn't quite catch that — could you say it again?"
        setConfirmation(retry)
        speak(retry)
        return
      }

      if (data.skip) {
        const conf = data.confirmation || "Got it, skipping that one!"
        setConfirmation(conf)
        setVoiceState('confirming')
        speak(conf, () => saveAndAdvance(stepRef.current, 'skip'))
        return
      }

      setConfirmation(data.confirmation)
      setVoiceState('confirming')
      speak(data.confirmation, () => saveAndAdvance(stepRef.current, data.value))
    } catch {
      setVoiceState('idle')
      setError("Something went wrong. Please try again.")
    }
  }

  const saveAndAdvance = (currentStep: number, value: Answers[number]) => {
    const q = QUESTIONS[currentStep]
    setAnswers(prev => ({ ...prev, [q.id]: value }))
    setTranscript('')
    setConfirmation('')

    const nextStep = currentStep + 1
    if (nextStep < total) {
      setStep(nextStep)
      setVoiceState('idle')
      // Auto-speak next question after short pause
      setTimeout(() => {
        askQuestion(nextStep)
      }, 400)
    } else {
      // Complete
      speak("Amazing — that's everything I need! Let me pull together your fit profile.", () => {
        setAnswers(prev => {
          onComplete({ ...prev, [q.id]: value })
          return prev
        })
      })
    }
  }

  const askQuestion = (idx: number) => {
    const question = QUESTIONS[idx]
    setVoiceState('speaking')
    speak(question.voiceText, () => {
      setVoiceState('idle')
    })
  }

  const handleStart = () => {
    setStarted(true)
    setVoiceState('speaking')
    const intro = "Hey! I'm your Jackie Jeans fit assistant. I'll ask you ten quick questions and find jeans that actually fit. Just speak naturally — I'll handle the rest. " + QUESTIONS[0].voiceText
    speak(intro, () => setVoiceState('idle'))
  }

  const handleMicTap = () => {
    if (voiceState === 'listening') {
      recognitionRef.current?.stop()
      return
    }
    if (voiceState === 'speaking') {
      synthRef.current?.cancel()
      setCaption('')
      setVoiceState('idle')
      return
    }
    if (voiceState === 'idle') {
      setTranscript('')
      setError('')
      startListening()
    }
  }

  const replayQuestion = () => {
    setTranscript('')
    setError('')
    askQuestion(step)
  }

  const stateLabel = {
    idle: 'Tap to answer',
    speaking: 'Listening…',
    listening: 'Speak now',
    thinking: 'Got it, thinking…',
    confirming: 'Confirmed!',
  }[voiceState]

  const orbColor = {
    idle: 'bg-white border-cream-dark',
    speaking: 'bg-gold/5 border-gold/40',
    listening: 'bg-gold/10 border-gold animate-pulse-gold',
    thinking: 'bg-denim/5 border-denim/30',
    confirming: 'bg-green-50 border-green-300',
  }[voiceState]

  return (
    <div className="flex flex-col min-h-screen bg-cream">
      {/* Header */}
      <div className="px-5 pt-10 pb-4 sticky top-0 bg-cream z-10">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="p-2 -ml-2 text-denim/50 active:text-denim">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-xs font-medium text-denim/40 tracking-widest uppercase">Voice Quiz</span>
          <span className="text-xs font-medium text-denim/40">{started ? `${step + 1}/${total}` : ''}</span>
        </div>
        {started && (
          <div className="h-1 bg-cream-dark rounded-full overflow-hidden">
            <div
              className="h-full bg-gold rounded-full transition-all duration-500"
              style={{ width: `${progress + (1/total)*100}%` }}
            />
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-between px-5 py-6">
        {!started ? (
          /* Pre-start screen */
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mb-6">
              <span className="text-4xl">🎙️</span>
            </div>
            <h2 className="text-2xl font-medium text-denim mb-3">Voice mode</h2>
            <p className="text-sm text-denim/50 leading-relaxed max-w-xs mb-8">
              Your AI stylist will ask each question out loud. Just speak your answers naturally — no tapping required.
            </p>
            <div className="bg-white rounded-2xl border border-cream-dark p-4 text-left w-full max-w-xs mb-8 space-y-2">
              {["Speaks each question aloud", "Understands natural speech", "Confirms what it heard", "Re-asks if unclear"].map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-denim/70">
                  <span className="text-gold">✓</span>{f}
                </div>
              ))}
            </div>
            <button
              onClick={handleStart}
              className="w-full max-w-xs py-4 bg-denim text-cream rounded-2xl text-base font-medium shadow-md active:scale-[0.98] transition-transform"
            >
              Start voice quiz →
            </button>
            <p className="text-xs text-denim/30 mt-3">Allow microphone access when prompted</p>
          </div>
        ) : (
          <>
            {/* Current question card */}
            <div className="w-full animate-slide-up">
              <div className="bg-white rounded-2xl border border-cream-dark p-5 mb-6 shadow-sm">
                <p className="text-xs font-medium text-gold uppercase tracking-widest mb-2">Question {q.id}</p>
                <p className="text-base font-medium text-denim leading-snug">{q.text}</p>
                {q.optional && (
                  <span className="inline-block mt-2 text-xs bg-cream-dark text-denim/50 px-2 py-0.5 rounded-full">Optional</span>
                )}
              </div>

              {/* Caption / AI speech */}
              {(caption || confirmation) && (
                <div className="bg-denim/5 rounded-xl px-4 py-3 mb-4 animate-fade-in">
                  <p className="text-xs text-gold font-medium mb-1 uppercase tracking-wide">
                    {voiceState === 'confirming' ? 'Confirmed' : 'AI speaking'}
                  </p>
                  <p className="text-sm text-denim leading-relaxed italic">"{caption || confirmation}"</p>
                </div>
              )}

              {/* User transcript */}
              {transcript && voiceState !== 'confirming' && (
                <div className="bg-gold/5 border border-gold/20 rounded-xl px-4 py-3 mb-4 animate-fade-in">
                  <p className="text-xs text-denim/40 font-medium mb-1 uppercase tracking-wide">You said</p>
                  <p className="text-sm text-denim">{transcript}</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </div>

            {/* Orb */}
            <div className="flex flex-col items-center gap-4 my-4">
              <button
                onClick={handleMicTap}
                disabled={voiceState === 'thinking'}
                className={`w-28 h-28 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${orbColor} ${voiceState !== 'thinking' ? 'active:scale-95' : ''}`}
              >
                {voiceState === 'thinking' ? (
                  <div className="flex gap-1">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-2 h-2 rounded-full bg-denim/30 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                ) : voiceState === 'confirming' ? (
                  <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                ) : voiceState === 'listening' ? (
                  <div className="flex gap-1 items-end h-8">
                    {[0,1,2,3,4].map(i => (
                      <div key={i} className="w-1.5 bg-gold rounded-full animate-bounce" style={{ height: `${12 + Math.random() * 16}px`, animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </div>
                ) : (
                  <svg className={`w-10 h-10 ${voiceState === 'speaking' ? 'text-gold' : 'text-denim/40'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                )}
              </button>

              <p className="text-sm font-medium text-denim/60">{stateLabel}</p>

              <div className="flex gap-3">
                {voiceState === 'idle' && step > 0 && (
                  <button onClick={replayQuestion} className="text-xs text-denim/40 underline underline-offset-2 active:text-denim">
                    Replay question
                  </button>
                )}
                {q.optional && voiceState === 'idle' && (
                  <button onClick={() => saveAndAdvance(step, 'skip')} className="text-xs text-denim/40 underline underline-offset-2 active:text-denim">
                    Skip
                  </button>
                )}
              </div>
            </div>

            {/* Past answers summary */}
            {step > 0 && (
              <div className="w-full mt-auto">
                <div className="flex flex-wrap gap-2 justify-center">
                  {QUESTIONS.slice(0, step).map(pq => {
                    const a = answers[pq.id]
                    if (!a) return null
                    const display = Array.isArray(a) ? `${a.length} selected` : typeof a === 'object' ? 'sizes noted' : a === 'skip' ? 'skipped' : String(a).slice(0, 12)
                    return (
                      <span key={pq.id} className="text-xs bg-white border border-cream-dark text-denim/50 px-2 py-1 rounded-full">
                        Q{pq.id}: {display}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
