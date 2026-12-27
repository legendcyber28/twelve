import { useEffect, useState } from 'react'
import type { DB, ItemState, WeekItem } from '../types'
import { dayNumber, formatLong, isInYear, TOTAL_DAYS } from '../lib/dates'
import { daySummary, habitStreaks, scheduledHabits, tasksForDate } from '../lib/metrics'
import { Card, GhostButton, ScreenHeader, SectionTitle } from './ui'
import { CheckIcon } from './Icons'
import ProgressRing from './ProgressRing'

type Props = {
  db: DB
  date: string
  today: string
  week: WeekItem | null
  onBack?: () => void
  onSettings: () => void
  onSetHabit: (habitId: string, state: ItemState | null) => void
  onToggleStep: (goalId: string, stepId: string) => void
  onSaveNotes: (text: string) => void
  onSetMood: (mood: number | null) => void
  onSkip: (skipped: boolean) => void
  onOpenPlan: () => void
}

const STATE_LABELS: Array<{ value: ItemState; label: string }> = [
  { value: 'completed', label: 'Done' },
  { value: 'partial', label: 'Partial' },
  { value: 'skipped', label: 'Skip' },
]

const STATUS_LABEL: Record<string, string> = {
  completed: 'Completed',
  partial: 'Partial',
  missed: 'Missed',
  skipped: 'Skipped',
  open: 'Not started',
  empty: 'Nothing scheduled',
  future: 'Upcoming',
}

const MOODS = [1, 2, 3, 4, 5]

export default function DayView({
  db,
  date,
  today,
  week,
  onBack,
  onSettings,
  onSetHabit,
  onToggleStep,
  onSaveNotes,
  onSetMood,
  onSkip,
  onOpenPlan,
}: Props) {
  const summary = daySummary(db, date, today)
  const readOnly = date > today
  const isToday = date === today
  const habits = scheduledHabits(db, date)
  const tasks = tasksForDate(db, date)
  const [notes, setNotes] = useState(summary.notes)

  useEffect(() => {
    setNotes(summary.notes)
  }, [date, summary.notes])

  function commitNotes() {
    if (notes !== summary.notes) onSaveNotes(notes)
  }

  const scoreLabel = summary.score === null ? '—' : `${summary.score}%`

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader
        title={isToday ? 'Today' : formatLong(date)}
        subtitle={`Day ${dayNumber(date)} of ${TOTAL_DAYS} · 2027`}
        onBack={onBack}
        onSettings={onSettings}
      />

      {readOnly && (
        <Card className="mt-4 p-4">
          <p className="text-[13px] leading-relaxed text-muted">
            This day has not happened yet. You can open it on the day itself.
          </p>
        </Card>
      )}

      <Card className="mt-4 flex items-center gap-4 p-4">
        <ProgressRing value={summary.completed} total={Math.max(1, summary.total)} size={62} stroke={6}>
          <span className="text-[13px] font-semibold">{scoreLabel}</span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium">{STATUS_LABEL[summary.status] ?? summary.status}</p>
          <p className="mt-0.5 text-[12px] text-muted">
            {summary.total === 0
              ? 'No habits or tasks scheduled'
              : `${summary.completed} of ${summary.total} done${summary.partial ? ` · ${summary.partial} partial` : ''}`}
          </p>
        </div>
        <span className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted">
          {formatLong(date).split(',')[0]}
        </span>
      </Card>

      <SectionTitle>Habits</SectionTitle>
      {habits.length === 0 ? (
        <Card className="px-4 py-4">
          <p className="text-[13px] text-muted">
            No habits scheduled today. Add one on the Habits tab and it will show up here.
          </p>
        </Card>
      ) : (
        <Card className="divide-y divide-line">
          {habits.map((habit) => {
            const state = summary.items.find((item) => item.kind === 'habit' && item.id === habit.id)?.state ?? null
            const streaks = habitStreaks(db, habit, today)
            return (
              <div key={habit.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] leading-snug">{habit.title}</p>
                  <span className="shrink-0 text-[11px] text-muted">
                    {streaks.current > 0
                      ? `${streaks.current} day streak`
                      : habit.type === 'negative'
                        ? 'Avoid'
                        : 'Daily'}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label={`${habit.title} status`}>
                  {STATE_LABELS.map((option) => {
                    const active = state === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={readOnly}
                        onClick={() => onSetHabit(habit.id, active ? null : option.value)}
                        aria-pressed={active}
                        className={`min-h-[40px] rounded-lg border text-[12px] font-medium transition-colors disabled:opacity-40 ${
                          active
                            ? option.value === 'completed'
                              ? 'border-accent bg-accent text-ink'
                              : 'border-accent/60 bg-accent/15 text-accent'
                            : 'border-line bg-ink text-white/65'
                        }`}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </Card>
      )}

      <SectionTitle>Tasks</SectionTitle>
      {tasks.length === 0 ? (
        <Card className="px-4 py-4">
          <p className="text-[13px] text-muted">No goal steps due today.</p>
        </Card>
      ) : (
        <Card className="divide-y divide-line">
          {tasks.map(({ goal, step }) => (
            <div key={step.id} className="flex items-center gap-3 px-4 py-3">
              <button
                type="button"
                disabled={readOnly}
                onClick={() => onToggleStep(goal.id, step.id)}
                aria-pressed={step.done}
                aria-label={`Mark ${step.title} ${step.done ? 'not done' : 'done'}`}
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-colors disabled:opacity-40 ${
                  step.done ? 'border-accent bg-accent text-ink' : 'border-white/15 text-transparent'
                }`}
              >
                <CheckIcon className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-[15px] leading-snug ${step.done ? 'text-white/50 line-through' : 'text-white'}`}>
                  {step.title}
                </p>
                <p className="truncate text-[12px] text-muted">{goal.title}</p>
              </div>
            </div>
          ))}
        </Card>
      )}

      <SectionTitle>Notes</SectionTitle>
      <Card className="p-4">
        <textarea
          value={notes}
          disabled={readOnly}
          onChange={(event) => setNotes(event.target.value)}
          onBlur={commitNotes}
          rows={3}
          maxLength={600}
          placeholder="What happened today?"
          aria-label="Notes for this day"
          className="w-full resize-none bg-transparent text-[14px] leading-relaxed text-white placeholder:text-muted/60 focus:outline-none disabled:opacity-50"
        />
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <span className="text-[12px] text-muted">Mood</span>
          <div className="flex gap-1.5" role="group" aria-label="Mood">
            {MOODS.map((value) => {
              const active = summary.mood === value
              return (
                <button
                  key={value}
                  type="button"
                  disabled={readOnly}
                  onClick={() => onSetMood(active ? null : value)}
                  aria-pressed={active}
                  aria-label={`Mood ${value} of 5`}
                  className={`h-9 w-9 rounded-lg border text-[12px] font-medium disabled:opacity-40 ${
                    active ? 'border-accent bg-accent text-ink' : 'border-line text-white/65'
                  }`}
                >
                  {value}
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      {!readOnly && (
        <div className="mt-4">
          {db.days.find((entry) => entry.date === date)?.skipped ? (
            <GhostButton onClick={() => onSkip(false)}>Undo skip for this day</GhostButton>
          ) : (
            <GhostButton onClick={() => onSkip(true)}>Mark this day as skipped</GhostButton>
          )}
        </div>
      )}

      {week && (
        <button
          type="button"
          onClick={onOpenPlan}
          className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-panel p-4 text-left active:bg-raised"
        >
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Week {week.week} of 12</p>
            <p className="mt-1 truncate text-[14px] font-medium">{week.title}</p>
          </div>
          <span className="shrink-0 text-[12px] text-muted">Open plan</span>
        </button>
      )}

      {isInYear(date) && (
        <p className="mt-4 text-center text-[11px] text-muted">Changes save on this device as you go.</p>
      )}
    </div>
  )
}
