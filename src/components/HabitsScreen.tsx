import { useState } from 'react'
import type { DB, Habit, HabitSchedule, HabitType } from '../types'
import { WEEKDAY_MON_FIRST, addDays, weekdayIndex } from '../lib/dates'
import { habitHeat, habitStreaks, isScheduledOn } from '../lib/metrics'
import { Card, EmptyState, Label, Pill, PrimaryButton, ScreenHeader, Segmented, Sheet, inputClass } from './ui'
import { ChevronIcon, PlusIcon } from './Icons'

type Props = {
  db: DB
  today: string
  onOpenHabit: (id: string) => void
  onCreate: (input: { title: string; type: HabitType; category: string; schedule: HabitSchedule }) => void
  onSettings: () => void
}

const WEEKDAY_VALUES = [1, 2, 3, 4, 5, 6, 0]

export function scheduleLabel(schedule: HabitSchedule): string {
  if (schedule.kind === 'daily') return 'Every day'
  if (schedule.kind === 'weekly') {
    if (schedule.weekdays.length === 7) return 'Every day'
    return schedule.weekdays
      .slice()
      .sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
      .map((day) => WEEKDAY_MON_FIRST[(day + 6) % 7])
      .join(', ')
  }
  return `Every ${schedule.everyNDays} days`
}

export function WeekStrip({ db, habit, today }: { db: DB; habit: Habit; today: string }) {
  const days = Array.from({ length: 14 }, (_, index) => addDays(today, -(13 - index)))
  return (
    <div className="flex gap-1" aria-hidden="true">
      {days.map((iso) => {
        const state = habitHeat(db, habit, iso, today)
        const style =
          state === 'completed'
            ? 'bg-accent'
            : state === 'partial'
              ? 'bg-accent/45'
              : state === 'missed'
                ? 'bg-[#2E2E34]'
                : state === 'skipped'
                  ? 'bg-white/15'
                  : isScheduledOn(habit, iso)
                    ? 'bg-white/[0.07]'
                    : 'bg-transparent border border-line/60'
        return <span key={iso} className={`h-3 w-3 rounded-[2px] ${style}`} />
      })}
    </div>
  )
}

export default function HabitsScreen({ db, today, onOpenHabit, onCreate, onSettings }: Props) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState<HabitType>('positive')
  const [category, setCategory] = useState('Personal')
  const [kind, setKind] = useState<HabitSchedule['kind']>('daily')
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5])
  const [everyNDays, setEveryNDays] = useState('2')

  const active = db.habits.filter((habit) => habit.status === 'active')
  const paused = db.habits.filter((habit) => habit.status === 'paused')
  const archived = db.habits.filter((habit) => habit.status === 'archived')

  function submit() {
    if (!title.trim()) return
    const schedule: HabitSchedule =
      kind === 'daily'
        ? { kind: 'daily' }
        : kind === 'weekly'
          ? { kind: 'weekly', weekdays: weekdays.length ? weekdays : [weekdayIndex(today)] }
          : { kind: 'custom', everyNDays: Math.max(1, Number(everyNDays) || 2) }
    onCreate({ title: title.trim(), type, category: category.trim() || 'Personal', schedule })
    setOpen(false)
    setTitle('')
    setType('positive')
    setCategory('Personal')
    setKind('daily')
    setWeekdays([1, 2, 3, 4, 5])
    setEveryNDays('2')
  }

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader
        title="Habits"
        subtitle={`${active.length} active${paused.length ? ` · ${paused.length} paused` : ''}`}
        onSettings={onSettings}
        right={
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="New habit"
            className="grid h-11 w-11 place-items-center rounded-xl border border-accent/40 bg-accent/15 text-accent"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        }
      />

      {db.habits.length === 0 && (
        <div className="mt-4">
          <EmptyState
            title="No habits yet"
            body="Habits are what you do daily or weekly. They appear on Today so you can tick them off."
            action={<PrimaryButton onClick={() => setOpen(true)}>Create your first habit</PrimaryButton>}
          />
        </div>
      )}

      <div className="mt-4 space-y-3">
        {[...active, ...paused].map((habit) => {
          const streaks = habitStreaks(db, habit, today)
          return (
            <button
              key={habit.id}
              type="button"
              onClick={() => onOpenHabit(habit.id)}
              aria-label={`Open habit ${habit.title}`}
              className="block w-full rounded-2xl border border-line bg-panel p-4 text-left active:bg-raised"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-medium leading-snug">{habit.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                    <Pill tone={habit.type === 'negative' ? 'accent' : 'line'}>
                      {habit.type === 'negative' ? 'Avoid' : 'Build'}
                    </Pill>
                    <span>{scheduleLabel(habit.schedule)}</span>
                    {habit.status === 'paused' && <span className="text-accent">· paused</span>}
                  </p>
                </div>
                <ChevronIcon className="mt-1 h-4 w-4 shrink-0 text-muted" />
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <WeekStrip db={db} habit={habit} today={today} />
                <span className="text-[11px] text-muted">
                  {streaks.current > 0 ? `${streaks.current} streak` : 'no streak'}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {archived.length > 0 && (
        <>
          <p className="mb-2 mt-6 text-[12px] font-semibold uppercase tracking-[0.16em] text-muted">Archived</p>
          <Card className="divide-y divide-line">
            {archived.map((habit) => (
              <button
                key={habit.id}
                type="button"
                onClick={() => onOpenHabit(habit.id)}
                aria-label={`Open habit ${habit.title}`}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span className="text-[14px] text-white/60">{habit.title}</span>
                <ChevronIcon className="h-4 w-4 text-muted" />
              </button>
            ))}
          </Card>
        </>
      )}

      {open && (
        <Sheet
          title="New habit"
          onClose={() => setOpen(false)}
          footer={
            <PrimaryButton onClick={submit} disabled={!title.trim()}>
              Create habit
            </PrimaryButton>
          }
        >
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Read 20 pages"
                className={inputClass}
                aria-label="Habit title"
              />
            </div>
            <div>
              <Label>Type</Label>
              <Segmented
                ariaLabel="Habit type"
                value={type}
                onChange={setType}
                options={[
                  { value: 'positive', label: 'Build' },
                  { value: 'negative', label: 'Avoid' },
                ]}
              />
            </div>
            <div>
              <Label>Category</Label>
              <input
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Health"
                className={inputClass}
                aria-label="Habit category"
              />
            </div>
            <div>
              <Label>Schedule</Label>
              <Segmented
                ariaLabel="Schedule"
                value={kind}
                onChange={setKind}
                options={[
                  { value: 'daily', label: 'Daily' },
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'custom', label: 'Custom' },
                ]}
              />
              {kind === 'weekly' && (
                <div className="mt-3 grid grid-cols-7 gap-1">
                  {WEEKDAY_MON_FIRST.map((label, index) => {
                    const value = WEEKDAY_VALUES[index]
                    const activeDay = weekdays.includes(value)
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={activeDay}
                        onClick={() =>
                          setWeekdays((current) =>
                            current.includes(value) ? current.filter((day) => day !== value) : [...current, value],
                          )
                        }
                        className={`min-h-[40px] rounded-lg border text-[11px] ${
                          activeDay ? 'border-accent bg-accent/20 text-accent' : 'border-line text-white/60'
                        }`}
                      >
                        {label.slice(0, 1)}
                      </button>
                    )
                  })}
                </div>
              )}
              {kind === 'custom' && (
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-[13px] text-muted">Every</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={everyNDays}
                    onChange={(event) => setEveryNDays(event.target.value)}
                    className={`${inputClass} w-20`}
                    aria-label="Every N days"
                  />
                  <span className="text-[13px] text-muted">days</span>
                </div>
              )}
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
