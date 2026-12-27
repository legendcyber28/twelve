import { CalendarIcon, ChartIcon, HabitIcon, TargetIcon, TodayIcon } from './Icons'

export type Tab = 'today' | 'calendar' | 'goals' | 'habits' | 'progress'

const ITEMS: Array<{ tab: Tab; label: string; Icon: (props: { className?: string }) => JSX.Element }> = [
  { tab: 'today', label: 'Today', Icon: TodayIcon },
  { tab: 'calendar', label: 'Calendar', Icon: CalendarIcon },
  { tab: 'goals', label: 'Goals', Icon: TargetIcon },
  { tab: 'habits', label: 'Habits', Icon: HabitIcon },
  { tab: 'progress', label: 'Progress', Icon: ChartIcon },
]

export default function BottomNav({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-stretch px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5">
        {ITEMS.map(({ tab: value, label, Icon }) => {
          const active = tab === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChange(value)}
              aria-label={`${label} tab`}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium ${
                active ? 'text-accent' : 'text-muted'
              }`}
            >
              <Icon className="h-[22px] w-[22px]" />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
