import type { DB, WeekItem } from '../types'
import { FIRST_ISO, TOTAL_DAYS, diffDays } from '../lib/dates'
import { Card, PrimaryButton, ScreenHeader, SectionTitle } from './ui'

type Props = {
  db: DB
  today: string
  week: WeekItem | null
  onSettings: () => void
  onOpenGoals: () => void
  onOpenHabits: () => void
  onOpenPlan: () => void
}

export default function PreSeason({ db, today, week, onSettings, onOpenGoals, onOpenHabits, onOpenPlan }: Props) {
  const daysToGo = Math.max(0, diffDays(today, FIRST_ISO))

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader title="Today" subtitle="Before the year starts" onSettings={onSettings} />

      <Card className="mt-4 p-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">Day 1</p>
        <h2 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight">
          1 January 2027
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          {daysToGo === 0
            ? 'The year starts today.'
            : `${daysToGo} ${daysToGo === 1 ? 'day' : 'days'} to go. Check-in opens on the first day and runs for ${TOTAL_DAYS} days.`}
        </p>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          Use this time to set the goals and habits that will fill the year. Nothing is counted until 1 January.
        </p>
      </Card>

      <SectionTitle>Ready so far</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenGoals}
          className="rounded-2xl border border-line bg-panel p-4 text-left active:bg-raised"
        >
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Goals</p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none">{db.goals.length}</p>
          <p className="mt-1.5 text-[11px] text-muted">{db.goals.length ? 'Tap to review' : 'Add your first'}</p>
        </button>
        <button
          type="button"
          onClick={onOpenHabits}
          className="rounded-2xl border border-line bg-panel p-4 text-left active:bg-raised"
        >
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Habits</p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none">
            {db.habits.filter((habit) => habit.status === 'active').length}
          </p>
          <p className="mt-1.5 text-[11px] text-muted">{db.habits.length ? 'Tap to review' : 'Add your first'}</p>
        </button>
      </div>

      {week && (
        <button
          type="button"
          onClick={onOpenPlan}
          className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4 text-left active:bg-raised"
        >
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Week {week.week} of 12</p>
            <p className="mt-1 truncate text-[14px] font-medium">{week.title}</p>
          </div>
          <span className="shrink-0 text-[12px] text-muted">Open plan</span>
        </button>
      )}

      {db.habits.length === 0 && (
        <div className="mt-5">
          <PrimaryButton onClick={onOpenHabits}>Set up a habit</PrimaryButton>
        </div>
      )}
    </div>
  )
}
