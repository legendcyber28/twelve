import { useState } from 'react'
import type { DB } from '../types'
import { MONTH_NAMES, WEEKDAY_MON_FIRST, dayNumber, firstOfMonth, isInYear, monthCells, monthOf } from '../lib/dates'
import { dayStatus, monthStats } from '../lib/metrics'
import { Card, ScreenHeader } from './ui'
import { ChevronIcon } from './Icons'

type Props = {
  db: DB
  today: string
  onOpenDay: (date: string) => void
  onSettings: () => void
}

function cellClass(status: string, isToday: boolean): string {
  const base = 'relative grid h-9 w-full place-items-center rounded-lg text-[12px] font-medium transition-colors'
  const ring = isToday ? ' ring-1 ring-accent ring-offset-2 ring-offset-ink' : ''
  switch (status) {
    case 'completed':
      return `${base} bg-accent text-ink${ring}`
    case 'partial':
      return `${base} border border-accent/50 bg-accent/20 text-accent${ring}`
    case 'missed':
      return `${base} bg-raised text-white/45${ring}`
    case 'skipped':
      return `${base} border border-dashed border-line bg-transparent text-muted${ring}`
    case 'future':
      return `${base} text-white/25${ring}`
    default:
      return `${base} text-white/70${ring}`
  }
}

export default function CalendarScreen({ db, today, onOpenDay, onSettings }: Props) {
  const initial = isInYear(today) ? monthOf(today) : 0
  const [month, setMonth] = useState(initial)
  const cells = monthCells(month)
  const stats = monthStats(db, month, today)

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader title="Calendar" subtitle="2027 · 365 days" onSettings={onSettings} />

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-panel p-2">
        <button
          type="button"
          onClick={() => setMonth((value) => Math.max(0, value - 1))}
          disabled={month === 0}
          aria-label="Previous month"
          className="grid h-10 w-10 place-items-center rounded-lg text-white/80 disabled:opacity-25"
        >
          <ChevronIcon className="h-5 w-5 rotate-180" />
        </button>
        <p className="text-[15px] font-medium">
          {MONTH_NAMES[month]} <span className="text-muted">2027</span>
        </p>
        <button
          type="button"
          onClick={() => setMonth((value) => Math.min(11, value + 1))}
          disabled={month === 11}
          aria-label="Next month"
          className="grid h-10 w-10 place-items-center rounded-lg text-white/80 disabled:opacity-25"
        >
          <ChevronIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between text-[12px] text-muted">
        <span>
          {stats.completed} completed · {stats.partial} partial · {stats.missed} missed
        </span>
        <span>{stats.rate === null ? '—' : `${stats.rate}%`}</span>
      </div>

      <Card className="mt-3 p-3">
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAY_MON_FIRST.map((label) => (
            <div key={label} className="pb-1 text-center text-[10px] uppercase tracking-wide text-muted">
              {label.slice(0, 1)}
            </div>
          ))}
          {cells.map((iso, index) => {
            if (!iso) return <div key={`blank-${index}`} />
            const status = dayStatus(db, iso, today)
            return (
              <button
                key={iso}
                type="button"
                onClick={() => onOpenDay(iso)}
                aria-label={`Day ${dayNumber(iso)} ${iso} ${status}`}
                className={cellClass(status, iso === today)}
              >
                {dayNumber(iso)}
              </button>
            )
          })}
        </div>
      </Card>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-accent" /> Completed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-accent/50 bg-accent/20" /> Partial
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-raised" /> Missed
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-dashed border-line" /> Skipped
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded ring-1 ring-accent" /> Today
        </span>
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        Tap any day to open its check-in. Past days can be filled in late. Days ahead of today stay closed.
      </p>

      <button
        type="button"
        onClick={() => onOpenDay(today >= firstOfMonth(month) ? today : firstOfMonth(month))}
        className="mt-4 min-h-[48px] w-full rounded-2xl border border-line text-[14px] text-white/80"
      >
        Open today
      </button>
    </div>
  )
}
