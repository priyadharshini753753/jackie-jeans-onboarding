'use client'
import { useEffect, useState } from 'react'
import { QUESTIONS, Answers } from '@/lib/questions'

interface Props {
  answers: Answers
  mode: 'manual' | 'voice'
  onRestart: () => void
}

export default function CompleteScreen({ answers, mode, onRestart }: Props) {
  const [recommendation, setRecommendation] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    })
      .then(r => r.json())
      .then(d => { setRecommendation(d.recommendation); setLoading(false) })
      .catch(() => {
        setRecommendation("You're all set! Head to Jackie Jeans to discover jeans made for your fit.")
        setLoading(false)
      })
  }, [answers])

  const summaryItems = QUESTIONS.map(q => {
    const a = answers[q.id]
    if (!a) return null
    let display = ''
    if (Array.isArray(a)) display = a.length ? a.join(', ') : '—'
    else if (typeof a === 'object') {
      display = Object.entries(a as Record<string, string>)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ') || '—'
    }
    else display = a === 'skip' ? 'Skipped' : String(a)
    return { label: q.text, value: display }
  }).filter(Boolean)

  return (
    <div className="min-h-screen bg-cream px-5 pt-12 pb-10 animate-fade-in">
      {/* Success */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-xs uppercase tracking-widest text-gold font-medium mb-2">Fit profile complete</p>
        <h1 className="text-2xl font-medium text-denim">Your perfect pair awaits</h1>
      </div>

      {/* AI Recommendation */}
      <div className="bg-denim rounded-2xl p-5 mb-6 shadow-md">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded-full bg-gold/30 flex items-center justify-center">
            <span className="text-xs">✦</span>
          </div>
          <span className="text-xs font-medium text-gold uppercase tracking-widest">Your fit recommendation</span>
        </div>
        {loading ? (
          <div className="space-y-2">
            <div className="h-3 bg-white/10 rounded-full animate-pulse w-full" />
            <div className="h-3 bg-white/10 rounded-full animate-pulse w-4/5" />
            <div className="h-3 bg-white/10 rounded-full animate-pulse w-3/4" />
          </div>
        ) : (
          <p className="text-sm text-cream/90 leading-relaxed">{recommendation}</p>
        )}
      </div>

      {/* CTA */}
      <a
        href="https://jackie-jeans.vercel.app/"
        className="block w-full py-4 bg-gold text-denim rounded-2xl text-base font-medium text-center shadow-md active:scale-[0.98] transition-transform mb-3"
      >
        Shop my fit at Jackie Jeans →
      </a>

      {/* Summary */}
      <div className="bg-white rounded-2xl border border-cream-dark overflow-hidden mb-6">
        <div className="px-5 py-3 border-b border-cream-dark">
          <p className="text-xs font-medium text-denim/40 uppercase tracking-widest">Your answers</p>
        </div>
        <div className="divide-y divide-cream-dark">
          {summaryItems.map((item, i) => item && (
            <div key={i} className="px-5 py-3 flex items-start justify-between gap-4">
              <p className="text-xs text-denim/50 leading-snug flex-1">{item.label}</p>
              <p className="text-xs font-medium text-denim text-right max-w-[55%] leading-snug">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <p className="text-xs text-denim/30 mb-2">Completed via {mode === 'voice' ? 'AI voice' : 'manual quiz'}</p>
        <button onClick={onRestart} className="text-sm text-denim/40 underline underline-offset-2 active:text-denim">
          Start over
        </button>
      </div>
    </div>
  )
}
