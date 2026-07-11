'use client'
import { useState, useEffect } from 'react'
import { QUESTIONS, Answers } from '@/lib/questions'

interface Props {
  onComplete: (answers: Answers) => void
  onBack: () => void
}

export default function ManualFlow({ onComplete, onBack }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [animating, setAnimating] = useState(false)

  const q = QUESTIONS[step]
  const total = QUESTIONS.length
  const progress = ((step) / total) * 100

  const getAnswer = () => answers[q.id]

  const canProceed = () => {
    if (q.optional || q.type === 'brand-sizes') return true
    const a = getAnswer()
    if (!a) return false
    if (Array.isArray(a) && a.length === 0) return false
    return true
  }

  const navigate = (direction: 'next' | 'back') => {
    setAnimating(true)
    setTimeout(() => {
      if (direction === 'next') {
        if (step < total - 1) setStep(s => s + 1)
        else onComplete(answers)
      } else {
        if (step > 0) setStep(s => s - 1)
        else onBack()
      }
      setAnimating(false)
    }, 150)
  }

  const setAnswer = (val: Answers[number]) => {
    setAnswers(prev => ({ ...prev, [q.id]: val }))
  }

  const toggleMulti = (option: string) => {
    const current = (getAnswer() as string[]) || []
    const next = current.includes(option)
      ? current.filter(x => x !== option)
      : [...current, option]
    setAnswer(next)
  }

  const setBrandSize = (brand: string, size: string) => {
    const current = (getAnswer() as Record<string, string>) || {}
    setAnswer({ ...current, [brand]: size })
  }

  useEffect(() => {
    // Auto-init brand-sizes when brands are selected
    if (q.type === 'brand-sizes') {
      const brands = (answers[8] as string[]) || []
      const current = (getAnswer() as Record<string, string>) || {}
      const updated: Record<string, string> = {}
      brands.forEach(b => { updated[b] = current[b] || '' })
      setAnswer(updated)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  return (
    <div className="flex flex-col min-h-screen bg-cream">
      {/* Header */}
      <div className="px-5 pt-10 pb-4 bg-cream sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigate('back')} className="p-2 -ml-2 text-denim/50 active:text-denim">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-xs font-medium text-denim/40 tracking-widest uppercase">Fit Quiz</span>
          <span className="text-xs font-medium text-denim/40">{step + 1}/{total}</span>
        </div>
        <div className="h-1 bg-cream-dark rounded-full overflow-hidden">
          <div
            className="h-full bg-gold rounded-full transition-all duration-500"
            style={{ width: `${progress + (1/total)*100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div
        className={`flex-1 px-5 pt-6 pb-32 transition-opacity duration-150 ${animating ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="mb-6 animate-slide-up">
          <p className="text-xs font-medium text-gold uppercase tracking-widest mb-2">Question {q.id}</p>
          <h2 className="text-xl font-medium text-denim leading-snug">{q.text}</h2>
          {q.hint && <p className="text-sm text-denim/40 mt-1">{q.hint}</p>}
        </div>

        <div className="animate-slide-up" style={{ animationDelay: '0.05s' }}>
          {/* DROPDOWN */}
          {q.type === 'dropdown' && (
            <div className="space-y-2">
              {q.options!.map(opt => (
                <button
                  key={opt}
                  onClick={() => setAnswer(opt)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-150 text-sm font-medium flex items-center justify-between ${
                    getAnswer() === opt
                      ? 'border-gold bg-gold/5 text-denim'
                      : 'border-cream-dark bg-white text-denim/70 active:border-gold/50'
                  }`}
                >
                  {opt}
                  {getAnswer() === opt && (
                    <svg className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* SINGLE SELECT */}
          {q.type === 'single' && (
            <div className="space-y-2">
              {q.options!.map(opt => (
                <button
                  key={opt}
                  onClick={() => setAnswer(opt)}
                  className={`w-full text-left px-4 py-4 rounded-xl border-2 transition-all duration-150 text-sm font-medium flex items-center justify-between ${
                    getAnswer() === opt
                      ? 'border-gold bg-gold/5 text-denim'
                      : 'border-cream-dark bg-white text-denim/70 active:border-gold/50'
                  }`}
                >
                  <span>{opt}</span>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    getAnswer() === opt ? 'border-gold bg-gold' : 'border-cream-dark'
                  }`}>
                    {getAnswer() === opt && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* NUMBER */}
          {q.type === 'number' && (
            <div>
              <div className="relative">
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder={q.placeholder}
                  value={(getAnswer() as string) === 'skip' ? '' : (getAnswer() as string) || ''}
                  onChange={e => setAnswer(e.target.value)}
                  className="w-full px-4 py-4 rounded-xl border-2 border-cream-dark bg-white text-denim text-lg font-medium focus:border-gold focus:outline-none transition-colors pr-14"
                />
                {q.unit && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-denim/40 font-medium">{q.unit}</span>
                )}
              </div>
              <button
                onClick={() => setAnswer('skip')}
                className="mt-3 text-sm text-denim/40 underline underline-offset-2 active:text-denim"
              >
                Skip this question
              </button>
            </div>
          )}

          {/* MULTI SELECT */}
          {q.type === 'multi' && (
            <div className="grid grid-cols-2 gap-2">
              {q.options!.map(opt => {
                const selected = ((getAnswer() as string[]) || []).includes(opt)
                return (
                  <button
                    key={opt}
                    onClick={() => toggleMulti(opt)}
                    className={`px-3 py-3 rounded-xl border-2 text-xs font-medium text-center transition-all duration-150 ${
                      selected
                        ? 'border-gold bg-gold/5 text-denim'
                        : 'border-cream-dark bg-white text-denim/60 active:border-gold/40'
                    }`}
                  >
                    {selected && '✓ '}{opt}
                  </button>
                )
              })}
            </div>
          )}

          {/* BRAND SIZES */}
          {q.type === 'brand-sizes' && (() => {
            const brands = (answers[8] as string[]) || []
            const sizes = (getAnswer() as Record<string, string>) || {}
            if (!brands.length) {
              return (
                <div className="bg-white rounded-xl border border-cream-dark p-4">
                  <p className="text-sm text-denim/50">No brands selected in the previous question.</p>
                </div>
              )
            }
            return (
              <div className="space-y-3">
                {brands.map(brand => (
                  <div key={brand} className="bg-white rounded-xl border border-cream-dark p-4">
                    <p className="text-xs font-medium text-denim/50 mb-2 uppercase tracking-wide">{brand}</p>
                    <input
                      type="text"
                      placeholder="e.g. 32x30 or 31"
                      value={sizes[brand] || ''}
                      onChange={e => setBrandSize(brand, e.target.value)}
                      className="w-full text-sm text-denim font-medium focus:outline-none placeholder:text-denim/25"
                    />
                  </div>
                ))}
              </div>
            )
          })()}
        </div>
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-cream border-t border-cream-dark px-5 py-4 safe-bottom">
        <button
          onClick={() => canProceed() && navigate('next')}
          disabled={!canProceed()}
          className={`w-full py-4 rounded-2xl text-base font-medium transition-all duration-200 ${
            canProceed()
              ? 'bg-denim text-cream shadow-md active:scale-[0.98]'
              : 'bg-denim/15 text-denim/30'
          }`}
        >
          {step === total - 1 ? 'See my fit profile →' : 'Continue →'}
        </button>
      </div>
    </div>
  )
}
