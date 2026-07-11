'use client'
import { useState } from 'react'

interface Props {
  onStart: (mode: 'manual' | 'voice') => void
}

export default function IntroScreen({ onStart }: Props) {
  const [selected, setSelected] = useState<'manual' | 'voice' | null>(null)

  return (
    <div className="flex flex-col min-h-screen bg-cream px-5 pt-14 pb-8 animate-fade-in">
      {/* Brand */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-6">
          <div className="w-8 h-px bg-gold opacity-60" />
          <span className="text-xs tracking-[0.2em] text-gold font-medium uppercase">Smart Fit</span>
          <div className="w-8 h-px bg-gold opacity-60" />
        </div>
        <h1 className="text-4xl font-light text-denim tracking-tight mb-2">Jackie Jeans</h1>
        <div className="stitch-border w-24 mx-auto my-4" />
        <p className="text-base text-denim/60 font-light leading-relaxed max-w-xs mx-auto">
          Jeans that actually fit — no guessing, no returning, no compromising.
        </p>
      </div>

      {/* Illustration area */}
      <div className="flex justify-center mb-10">
        <div className="relative w-36 h-36">
          <div className="absolute inset-0 rounded-full bg-gold/10 border border-gold/20" />
          <div className="absolute inset-3 rounded-full bg-gold/10 border border-gold/20" />
          <div className="absolute inset-6 rounded-full bg-cream-dark flex items-center justify-center border border-gold/30">
            <span className="text-5xl" style={{filter:'grayscale(0.2)'}}>👖</span>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white rounded-2xl border border-cream-dark p-5 mb-8 shadow-sm">
        <p className="text-xs uppercase tracking-widest text-gold font-medium mb-4">How it works</p>
        <div className="space-y-3">
          {[
            { n: '1', t: 'Answer 10 quick questions', s: 'About your measurements and style' },
            { n: '2', t: 'Get your fit profile', s: 'Personalized to your body' },
            { n: '3', t: 'Shop with confidence', s: 'No more guessing your size' },
          ].map(item => (
            <div key={item.n} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-medium text-gold">{item.n}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-denim">{item.t}</p>
                <p className="text-xs text-denim/50">{item.s}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mode selection */}
      <p className="text-xs uppercase tracking-widest text-denim/40 font-medium text-center mb-3">Choose your experience</p>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={() => setSelected('manual')}
          className={`rounded-2xl border-2 p-4 text-left transition-all duration-200 ${
            selected === 'manual'
              ? 'border-gold bg-gold/5 shadow-sm'
              : 'border-cream-dark bg-white'
          }`}
        >
          <div className="text-2xl mb-2">📝</div>
          <p className="font-medium text-denim text-sm">Fill it in</p>
          <p className="text-xs text-denim/50 mt-0.5">Tap through at your own pace</p>
          {selected === 'manual' && (
            <div className="mt-2 inline-flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-gold flex items-center justify-center">
                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 8 8"><path d="M6.5 1.5l-4 4L1 4"/></svg>
              </div>
              <span className="text-xs text-gold font-medium">Selected</span>
            </div>
          )}
        </button>
        <button
          onClick={() => setSelected('voice')}
          className={`rounded-2xl border-2 p-4 text-left transition-all duration-200 ${
            selected === 'voice'
              ? 'border-gold bg-gold/5 shadow-sm'
              : 'border-cream-dark bg-white'
          }`}
        >
          <div className="text-2xl mb-2">🎙️</div>
          <p className="font-medium text-denim text-sm">Talk it out</p>
          <p className="text-xs text-denim/50 mt-0.5">AI stylist guides you by voice</p>
          {selected === 'voice' && (
            <div className="mt-2 inline-flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-gold flex items-center justify-center">
                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 8 8"><path d="M6.5 1.5l-4 4L1 4"/></svg>
              </div>
              <span className="text-xs text-gold font-medium">Selected</span>
            </div>
          )}
        </button>
      </div>

      <button
        onClick={() => selected && onStart(selected)}
        disabled={!selected}
        className={`w-full py-4 rounded-2xl text-base font-medium transition-all duration-200 ${
          selected
            ? 'bg-denim text-cream shadow-md active:scale-[0.98]'
            : 'bg-denim/20 text-denim/30 cursor-not-allowed'
        }`}
      >
        {selected ? 'Start my fit quiz →' : 'Choose an option above'}
      </button>

      <p className="text-center text-xs text-denim/30 mt-4">Takes about 2 minutes</p>
    </div>
  )
}
