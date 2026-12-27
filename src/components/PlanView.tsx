import { useState } from 'react'
import type { Plan } from '../types'
import { countDone, weekStreak } from '../lib/stats'
import ProgressRing from './ProgressRing'
import WeekCard from './WeekCard'
import { ScreenHeader } from './ui'

type Props = {
  plan: Plan
  notice: string | null
  retrying: boolean
  onDismissNotice: () => void
  onRetry: () => void
  onToggle: (week: number) => void
  onRename: (week: number, title: string) => void
  onBack: () => void
}

export default function PlanView({
  plan,
  notice,
  retrying,
  onDismissNotice,
  onRetry,
  onToggle,
  onRename,
  onBack,
}: Props) {
  const done = countDone(plan)
  const streak = weekStreak(plan)
  const [dismissed, setDismissed] = useState(false)
  const showNotice = !dismissed && (notice !== null || plan.source === 'template')
  const message =
    notice ??
    'This plan came from the built-in template. Add your Gemini key in Settings and retry to build one for your resolution.'

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader
        title="Twelve week plan"
        subtitle={plan.source === 'gemini' ? 'From your Gemini key' : 'Built-in plan'}
        onBack={onBack}
      />

      <div className="mt-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">Your resolution</p>
        <h2 className="mt-2 text-[23px] font-semibold leading-snug tracking-tight">{plan.resolution}</h2>
      </div>

      {showNotice && (
        <div className="mt-5 rounded-2xl border border-line bg-raised p-4">
          <p className="text-[13px] leading-relaxed text-white/85">{message}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="min-h-[44px] rounded-xl bg-accent px-4 text-[14px] font-semibold text-ink disabled:opacity-50"
            >
              {retrying ? 'Trying again' : 'Retry'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDismissed(true)
                onDismissNotice()
              }}
              className="min-h-[44px] rounded-xl border border-line px-4 text-[14px] text-white/80"
            >
              Keep this plan
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center gap-4 rounded-2xl border border-line bg-panel p-4">
        <ProgressRing value={done} total={12} size={60} stroke={6}>
          <span className="text-[13px] font-semibold text-white">{done}</span>
        </ProgressRing>
        <div className="flex-1">
          <p className="text-[15px] font-medium">{done} of 12 weeks done</p>
          <p className="mt-0.5 text-[13px] text-muted">
            {streak > 0 ? `${streak} week streak` : 'Tick week 1 to start'}
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-3">
        {plan.weeks.map((item) => (
          <WeekCard
            key={item.week}
            item={item}
            onToggle={() => onToggle(item.week)}
            onRename={(title) => onRename(item.week, title)}
          />
        ))}
      </ul>

      <p className="mt-6 text-center text-[12px] text-muted">Tap a week title to rename it.</p>

      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="mt-4 min-h-[44px] w-full rounded-2xl border border-line text-[13px] text-white/70 disabled:opacity-50"
      >
        {retrying ? 'Generating' : 'Regenerate plan'}
      </button>
    </div>
  )
}
