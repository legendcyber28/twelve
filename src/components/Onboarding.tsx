import { useState } from 'react'
import { Logo } from './Icons'

const EXAMPLES = [
  'Move my body every morning',
  'Read 20 pages a day',
  'Learn to code after work',
  'Cut down on social media',
  'Save 5,000 a month',
  'Sleep before 11pm',
]

type Props = {
  onBuild: (resolution: string) => void
  onSkip: () => void
  busy: boolean
}

export default function Onboarding({ onBuild, onSkip, busy }: Props) {
  const [value, setValue] = useState('')
  const trimmed = value.trim()
  const canSubmit = trimmed.length >= 3 && !busy

  return (
    <div className="flex min-h-screen flex-col px-5">
      <header className="pt-6">
        <Logo />
      </header>

      <div className="flex flex-1 flex-col justify-center py-10">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">Twelve weeks</p>
        <h1 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-tight">
          What do you want to change this year?
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          One resolution. Twelve weekly actions that build on each other.
        </p>

        <label htmlFor="resolution" className="sr-only">
          Your resolution
        </label>
        <input
          id="resolution"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && canSubmit) onBuild(trimmed)
          }}
          maxLength={120}
          autoComplete="off"
          placeholder="Read 20 pages every day"
          className="mt-7 min-h-[56px] w-full rounded-2xl border border-line bg-panel px-4 py-4 text-[16px] text-white placeholder:text-muted/70"
        />

        <p className="mt-6 text-[13px] text-muted">Not sure? Start with one of these.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setValue(example)}
              className={`min-h-[44px] rounded-full border px-3.5 text-[13px] transition-colors ${
                value === example
                  ? 'border-accent/60 bg-accent/10 text-accent'
                  : 'border-line bg-panel text-white/85 active:bg-raised'
              }`}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="pb-2">
        <button
          type="button"
          onClick={() => onBuild(trimmed)}
          disabled={!canSubmit}
          className="min-h-[56px] w-full rounded-2xl bg-accent text-[16px] font-semibold text-ink transition-colors disabled:bg-raised disabled:text-muted"
        >
          {busy ? 'Building your plan' : 'Build my plan'}
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="mt-3 min-h-[44px] w-full text-center text-[13px] text-muted"
        >
          Set up without a plan
        </button>
        <p className="mt-1 pb-4 text-center text-[12px] text-muted">
          Saved on this device only. No account needed.
        </p>
      </div>
    </div>
  )
}
