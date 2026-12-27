import { useState } from 'react'
import type { DB, Habit, HabitSchedule, HabitType } from '../types'
import { WEEKDAY_MON_FIRST } from '../lib/dates'
import { habitHeat, habitRate, habitStreaks } from '../lib/metrics'
import { Card, GhostButton, Label, PrimaryButton, ScreenHeader, SectionTitle, Segmented, StatTile, inputClass } from './ui'
import { ArchiveIcon, PauseIcon, PlayIcon, TrashIcon } from './Icons'
import YearHeat, { HeatLegend } from './YearHeat'
import { scheduleLabel } from './HabitsScreen'

type Props = {
  db: DB
  habit: Habit
  today: string
  onBack: () => void
  onUpdate: (patch: Partial<Habit>) => void
  onDelete: () => void
}

const WEEKDAY_VALUES = [1, 2, 3, 4, 5, 6, 0]

export default function HabitDetail({ db, habit, today, onBack, onUpdate, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const streaks = habitStreaks(db, habit, today)
  const rate = habitRate(db, habit, today, 30)

  function setSchedule(schedule: HabitSchedule) {
    onUpdate({ schedule })
  }

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader title="Habit" subtitle={scheduleLabel(habit.schedule)} onBack={onBack} />

      <div className="mt-4">
        <Label>Title</Label>
        <input
          value={habit.title}
          onChange={(event) => onUpdate({ title: event.target.value })}
          className={`${inputClass} text-[16px] font-medium`}
          aria-label="Habit title"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <Label>Type</Label>
          <Segmented
            ariaLabel="Habit type"
            value={habit.type}
            onChange={(value: HabitType) => onUpdate({ type: value })}
            options={[
              { value: 'positive', label: 'Build' },
              { value: 'negative', label: 'Avoid' },
            ]}
          />
        </div>
        <div>
          <Label>Category</Label>
          <input
            value={habit.category}
            onChange={(event) => onUpdate({ category: event.target.value })}
            className={inputClass}
            aria-label="Habit category"
          />
        </div>
      </div>

      <div className="mt-4">
        <Label>Schedule</Label>
        <Segmented
          ariaLabel="Schedule"
          value={habit.schedule.kind}
          onChange={(value) => {
            if (value === 'daily') setSchedule({ kind: 'daily' })
            else if (value === 'weekly') setSchedule({ kind: 'weekly', weekdays: [1, 2, 3, 4, 5] })
            else setSchedule({ kind: 'custom', everyNDays: 2 })
          }}
          options={[
            { value: 'daily', label: 'Daily' },
            { value: 'weekly', label: 'Weekly' },
            { value: 'custom', label: 'Custom' },
          ]}
        />
        {habit.schedule.kind === 'weekly' && (
          <div className="mt-2 grid grid-cols-7 gap-1">
            {WEEKDAY_MON_FIRST.map((label, index) => {
              const value = WEEKDAY_VALUES[index]
              const active = habit.schedule.kind === 'weekly' && habit.schedule.weekdays.includes(value)
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (habit.schedule.kind !== 'weekly') return
                    const next = active
                      ? habit.schedule.weekdays.filter((day) => day !== value)
                      : [...habit.schedule.weekdays, value]
                    setSchedule({ kind: 'weekly', weekdays: next.length ? next : [value] })
                  }}
                  className={`min-h-[40px] rounded-lg border text-[11px] ${
                    active ? 'border-accent bg-accent/20 text-accent' : 'border-line text-white/60'
                  }`}
                >
                  {label.slice(0, 1)}
                </button>
              )
            })}
          </div>
        )}
        {habit.schedule.kind === 'custom' && (
          <div className="mt-2 flex items-center gap-3">
            <span className="text-[13px] text-muted">Every</span>
            <input
              type="number"
              min={1}
              max={60}
              value={habit.schedule.everyNDays}
              onChange={(event) =>
                setSchedule({ kind: 'custom', everyNDays: Math.max(1, Number(event.target.value) || 1) })
              }
              className={`${inputClass} w-20`}
              aria-label="Every N days"
            />
            <span className="text-[13px] text-muted">days</span>
          </div>
        )}
      </div>

      <SectionTitle>Streaks</SectionTitle>
      <div className="grid grid-cols-3 gap-2">
        <StatTile label="Current" value={String(streaks.current)} hint="in a row" />
        <StatTile label="Longest" value={String(streaks.longest)} hint="this year" />
        <StatTile label="30 days" value={rate === null ? '—' : `${rate}%`} hint="completed" />
      </div>

      <SectionTitle>2027</SectionTitle>
      <Card className="p-4">
        <YearHeat getState={(iso) => habitHeat(db, habit, iso, today)} />
        <HeatLegend />
      </Card>

      <SectionTitle>Manage</SectionTitle>
      <div className="space-y-2">
        {habit.status === 'active' ? (
          <GhostButton onClick={() => onUpdate({ status: 'paused' })}>
            <span className="flex items-center justify-center gap-2">
              <PauseIcon className="h-4 w-4" /> Pause habit
            </span>
          </GhostButton>
        ) : (
          <GhostButton onClick={() => onUpdate({ status: 'active' })}>
            <span className="flex items-center justify-center gap-2">
              <PlayIcon className="h-4 w-4" /> Resume habit
            </span>
          </GhostButton>
        )}
        {habit.status !== 'archived' ? (
          <GhostButton onClick={() => onUpdate({ status: 'archived' })}>
            <span className="flex items-center justify-center gap-2">
              <ArchiveIcon className="h-4 w-4" /> Archive habit
            </span>
          </GhostButton>
        ) : (
          <GhostButton onClick={() => onUpdate({ status: 'active' })}>Restore from archive</GhostButton>
        )}
        {confirmDelete ? (
          <div className="space-y-2">
            <p className="text-center text-[13px] text-muted">Delete this habit and its history?</p>
            <PrimaryButton onClick={onDelete} className="bg-[#F0907F] text-[#2A0B06]">
              Delete habit
            </PrimaryButton>
            <GhostButton onClick={() => setConfirmDelete(false)}>Keep habit</GhostButton>
          </div>
        ) : (
          <GhostButton danger onClick={() => setConfirmDelete(true)}>
            <span className="flex items-center justify-center gap-2">
              <TrashIcon className="h-4 w-4" /> Delete habit
            </span>
          </GhostButton>
        )}
      </div>
    </div>
  )
}
