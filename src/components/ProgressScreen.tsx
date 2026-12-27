import type { DB } from '../types'
import { TOTAL_DAYS } from '../lib/dates'
import { computeMetrics, dayHeat, goalProgress } from '../lib/metrics'
import { Card, PrimaryButton, ProgressBar, ScreenHeader, SectionTitle, StatTile } from './ui'
import { ShareIcon } from './Icons'
import YearHeat, { HeatLegend } from './YearHeat'

type Props = {
  db: DB
  today: string
  onShare: () => void
  onSettings: () => void
  onOpenDay: (date: string) => void
}

function pct(value: number | null): string {
  return value === null ? '—' : `${value}%`
}

export default function ProgressScreen({ db, today, onShare, onSettings, onOpenDay }: Props) {
  const metrics = computeMetrics(db, today)
  const goals = [...db.goals].sort((a, b) => goalProgress(b) - goalProgress(a)).slice(0, 4)

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader
        title="Progress"
        subtitle={metrics.dayNumber ? `Day ${metrics.dayNumber} of ${TOTAL_DAYS}` : '2027 · 365 days'}
        onSettings={onSettings}
      />

      <div className="mt-4 grid grid-cols-2 gap-2">
        <StatTile label="Today" value={pct(metrics.todayScore)} hint="items done" />
        <StatTile label="This week" value={pct(metrics.weekConsistency)} hint="days completed" />
        <StatTile label="This month" value={pct(metrics.monthRate)} hint="days completed" />
        <StatTile label="Year to date" value={pct(metrics.yearRate)} hint={`${metrics.completedDays}/${metrics.trackedDays} days`} />
      </div>

      <Card className="mt-3 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Current streak</p>
            <p className="mt-1 text-[30px] font-semibold leading-none">
              {metrics.currentStreak}
              <span className="ml-1 text-[13px] font-normal text-muted">days</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Longest</p>
            <p className="mt-1 text-[30px] font-semibold leading-none">
              {metrics.longestStreak}
              <span className="ml-1 text-[13px] font-normal text-muted">days</span>
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[12px] text-muted">
          <span>{metrics.remainingDays} days left in 2027</span>
          <span>{metrics.activeHabits} active habits</span>
        </div>
      </Card>

      <SectionTitle>Your year</SectionTitle>
      <Card className="p-4">
        <YearHeat getState={(iso) => dayHeat(db, iso, today)} onSelect={onOpenDay} />
        <HeatLegend />
      </Card>

      <SectionTitle>Goals</SectionTitle>
      {goals.length === 0 ? (
        <Card className="px-4 py-4">
          <p className="text-[13px] text-muted">No goals yet. Add one on the Goals tab.</p>
        </Card>
      ) : (
        <Card className="divide-y divide-line">
          {goals.map((goal) => (
            <div key={goal.id} className="px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-[14px]">{goal.title}</p>
                <span className="text-[12px] text-muted">{goalProgress(goal)}%</span>
              </div>
              <ProgressBar value={goalProgress(goal)} className="mt-2" />
            </div>
          ))}
        </Card>
      )}

      <div className="mt-6">
        <PrimaryButton onClick={onShare}>
          <span className="flex items-center justify-center gap-2">
            <ShareIcon className="h-5 w-5" /> Share progress
          </span>
        </PrimaryButton>
        <p className="mt-2 text-center text-[11px] text-muted">Creates a 1080 x 1350 image you can download.</p>
      </div>
    </div>
  )
}
