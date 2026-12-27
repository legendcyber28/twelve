import type { HeatState } from '../lib/metrics'
import { MONTH_SHORT, YEAR, daysInMonth, toISO } from '../lib/dates'

type Props = {
  getState: (iso: string) => HeatState
  onSelect?: (iso: string) => void
}

function cellStyle(state: HeatState): string {
  switch (state) {
    case 'completed':
      return 'bg-accent'
    case 'partial':
      return 'bg-accent/45'
    case 'missed':
      return 'bg-[#2E2E34]'
    case 'skipped':
      return 'bg-white/15'
    case 'future':
      return 'bg-white/[0.04]'
    default:
      return 'bg-white/[0.07]'
  }
}

export default function YearHeat({ getState, onSelect }: Props) {
  return (
    <div className="space-y-1.5">
      {MONTH_SHORT.map((label, month) => {
        const total = daysInMonth(month)
        return (
          <div key={label} className="flex items-center gap-2">
            <span className="w-7 shrink-0 text-[9px] uppercase tracking-wide text-muted">{label}</span>
            <div className="grid flex-1 gap-[2px]" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
              {Array.from({ length: total }, (_, index) => {
                const iso = toISO(new Date(YEAR, month, index + 1))
                const state = getState(iso)
                if (onSelect) {
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => onSelect(iso)}
                      aria-label={iso}
                      className={`h-2.5 w-full rounded-[1px] ${cellStyle(state)}`}
                    />
                  )
                }
                return <div key={iso} className={`h-2.5 w-full rounded-[1px] ${cellStyle(state)}`} />
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function HeatLegend() {
  return (
    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-[10px] text-muted">
      <span className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-[1px] bg-accent" /> Completed
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-[1px] bg-accent/45" /> Partial
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-[1px] bg-[#2E2E34]" /> Missed
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-[1px] bg-white/15" /> Skipped
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-[1px] bg-white/[0.07]" /> Off
      </span>
    </div>
  )
}
