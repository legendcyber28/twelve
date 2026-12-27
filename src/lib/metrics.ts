import type { DB, DayStatus, Goal, GoalStep, Habit, HabitLog, ItemState } from '../types'
import {
  FIRST_ISO,
  LAST_ISO,
  TOTAL_DAYS,
  addDays,
  dayNumber,
  diffDays,
  firstOfMonth,
  isInYear,
  lastOfMonth,
  startOfWeekMonday,
  weekdayIndex,
} from './dates'

export type DayItem = {
  kind: 'habit' | 'task'
  id: string
  title: string
  meta: string
  state: ItemState | null
}

export type DaySummary = {
  date: string
  status: DayStatus
  items: DayItem[]
  total: number
  completed: number
  partial: number
  skipped: number
  score: number | null
  notes: string
  mood: number | null
}

/* ------------------------------------------------------------------ */
/* Habits                                                              */
/* ------------------------------------------------------------------ */

/** Whether the habit's own schedule puts it on this date. Status is ignored. */
export function isScheduledOn(habit: Habit, date: string): boolean {
  if (date < habit.startDate) return false
  if (!isInYear(date)) return false
  switch (habit.schedule.kind) {
    case 'daily':
      return true
    case 'weekly':
      return habit.schedule.weekdays.includes(weekdayIndex(date))
    case 'custom': {
      const every = Math.max(1, Math.round(habit.schedule.everyNDays))
      const gap = diffDays(habit.startDate, date)
      return gap >= 0 && gap % every === 0
    }
    default:
      return false
  }
}

/** Habits that belong on the checklist for this date. */
export function scheduledHabits(db: DB, date: string): Habit[] {
  return db.habits.filter((habit) => {
    if (habit.status !== 'active') return false
    return isScheduledOn(habit, date)
  })
}

export function habitLogFor(db: DB, habitId: string, date: string): HabitLog | undefined {
  return db.habitLogs.find((log) => log.habitId === habitId && log.date === date)
}

export function habitStateOn(db: DB, habitId: string, date: string): ItemState | null {
  return habitLogFor(db, habitId, date)?.state ?? null
}

/* ------------------------------------------------------------------ */
/* Tasks (goal steps with a due date)                                  */
/* ------------------------------------------------------------------ */

export type TaskRef = { goal: Goal; step: GoalStep }

export function tasksForDate(db: DB, date: string): TaskRef[] {
  const tasks: TaskRef[] = []
  for (const goal of db.goals) {
    for (const step of goal.steps) {
      if (step.dueDate === date) tasks.push({ goal, step })
    }
  }
  return tasks
}

export function overdueTasks(db: DB, today: string): TaskRef[] {
  const tasks: TaskRef[] = []
  for (const goal of db.goals) {
    for (const step of goal.steps) {
      if (!step.done && step.dueDate && step.dueDate < today && step.dueDate >= FIRST_ISO) {
        tasks.push({ goal, step })
      }
    }
  }
  return tasks
}

/* ------------------------------------------------------------------ */
/* Day summary                                                         */
/* ------------------------------------------------------------------ */

export function dayItems(db: DB, date: string): DayItem[] {
  const habits = scheduledHabits(db, date).map<DayItem>((habit) => ({
    kind: 'habit',
    id: habit.id,
    title: habit.title,
    meta: habit.type === 'negative' ? 'Avoid' : 'Habit',
    state: habitStateOn(db, habit.id, date),
  }))
  const tasks = tasksForDate(db, date).map<DayItem>(({ goal, step }) => ({
    kind: 'task',
    id: step.id,
    title: step.title,
    meta: goal.title,
    state: step.done ? 'completed' : null,
  }))
  return [...habits, ...tasks]
}

export function dayStatus(db: DB, date: string, today: string): DayStatus {
  if (date > today) return 'future'
  const entry = db.days.find((item) => item.date === date)
  if (entry?.skipped) return 'skipped'
  const items = dayItems(db, date)
  if (items.length === 0) return 'empty'
  const completed = items.filter((item) => item.state === 'completed').length
  const partial = items.filter((item) => item.state === 'partial').length
  if (completed === items.length) return 'completed'
  if (completed === 0 && partial === 0) return date === today ? 'open' : 'missed'
  return 'partial'
}

export function daySummary(db: DB, date: string, today: string): DaySummary {
  const items = dayItems(db, date)
  const entry = db.days.find((item) => item.date === date)
  const completed = items.filter((item) => item.state === 'completed').length
  const partial = items.filter((item) => item.state === 'partial').length
  const skipped = items.filter((item) => item.state === 'skipped').length
  const total = items.length
  const score = total === 0 ? null : Math.round(((completed + partial * 0.5) / total) * 100)

  return {
    date,
    status: dayStatus(db, date, today),
    items,
    total,
    completed,
    partial,
    skipped,
    score,
    notes: entry?.notes ?? '',
    mood: entry?.mood ?? null,
  }
}

/* ------------------------------------------------------------------ */
/* Streaks                                                             */
/* ------------------------------------------------------------------ */

type DayPoint = { date: string; status: DayStatus }

function datesBetween(from: string, to: string): string[] {
  const out: string[] = []
  let cursor = from
  let guard = 0
  while (cursor <= to && guard < 400) {
    out.push(cursor)
    cursor = addDays(cursor, 1)
    guard += 1
  }
  return out
}

/**
 * A completed day is one where every scheduled item was completed.
 * Skipped days, partial days and days with nothing done break a run.
 * Days with nothing scheduled are neutral: they neither break nor extend it.
 */
export function dayStreaks(db: DB, today: string): { current: number; longest: number } {
  const end = today > LAST_ISO ? LAST_ISO : today
  if (end < FIRST_ISO) return { current: 0, longest: 0 }
  const points: DayPoint[] = datesBetween(FIRST_ISO, end).map((date) => ({
    date,
    status: dayStatus(db, date, today),
  }))

  let longest = 0
  let run = 0
  for (const point of points) {
    if (point.status === 'completed') {
      run += 1
      longest = Math.max(longest, run)
    } else if (point.status === 'empty') {
      // neutral
    } else {
      run = 0
    }
  }

  const todayStatus = dayStatus(db, today, today)
  let current = 0
  if (todayStatus === 'skipped') {
    current = 0
  } else {
    const startBackwards = todayStatus === 'completed' ? points.length - 1 : points.length - 2
    for (let i = startBackwards; i >= 0; i -= 1) {
      const point = points[i]
      if (point.status === 'completed') current += 1
      else if (point.status === 'empty') continue
      else break
    }
  }

  return { current, longest: Math.max(longest, current) }
}

export function habitStreaks(db: DB, habit: Habit, today: string): { current: number; longest: number } {
  const end = today > LAST_ISO ? LAST_ISO : today
  if (end < FIRST_ISO) return { current: 0, longest: 0 }
  const from = habit.startDate > FIRST_ISO ? habit.startDate : FIRST_ISO
  const occurrences = datesBetween(from, end).filter((date) => isScheduledOn(habit, date))

  let longest = 0
  let run = 0
  for (const date of occurrences) {
    if (habitStateOn(db, habit.id, date) === 'completed') {
      run += 1
      longest = Math.max(longest, run)
    } else {
      run = 0
    }
  }

  let current = 0
  for (let i = occurrences.length - 1; i >= 0; i -= 1) {
    const date = occurrences[i]
    const state = habitStateOn(db, habit.id, date)
    if (state === 'completed') {
      current += 1
      continue
    }
    break
  }

  return { current, longest: Math.max(longest, current) }
}

export function habitRate(db: DB, habit: Habit, today: string, days = 30): number | null {
  const end = today > LAST_ISO ? LAST_ISO : today
  if (end < FIRST_ISO) return null
  const windowStart = addDays(end, -(days - 1))
  const from = windowStart > FIRST_ISO ? windowStart : FIRST_ISO
  const occurrences = datesBetween(from, end).filter((date) => isScheduledOn(habit, date))
  if (occurrences.length === 0) return null
  const done = occurrences.filter((date) => habitStateOn(db, habit.id, date) === 'completed').length
  return Math.round((done / occurrences.length) * 100)
}

/* ------------------------------------------------------------------ */
/* Aggregate metrics                                                   */
/* ------------------------------------------------------------------ */

export type Metrics = {
  today: string
  dayNumber: number | null
  remainingDays: number
  todayScore: number | null
  todayStatus: DayStatus
  weekConsistency: number | null
  monthRate: number | null
  yearRate: number | null
  currentStreak: number
  longestStreak: number
  completedDays: number
  trackedDays: number
  totalDays: number
  goalAverage: number | null
  activeHabits: number
}

function rate(days: DayPoint[]): number | null {
  const tracked = days.filter((day) => day.status !== 'empty' && day.status !== 'future')
  if (tracked.length === 0) return null
  const completed = tracked.filter((day) => day.status === 'completed').length
  return Math.round((completed / tracked.length) * 100)
}

export function computeMetrics(db: DB, today: string): Metrics {
  const inYear = isInYear(today)
  const elapsedEnd = today > LAST_ISO ? LAST_ISO : today < FIRST_ISO ? '' : today
  const todaySummary = inYear ? daySummary(db, today, today) : null
  const streaks = dayStreaks(db, today)

  const elapsed: DayPoint[] = elapsedEnd
    ? datesBetween(FIRST_ISO, elapsedEnd).map((date) => ({ date, status: dayStatus(db, date, today) }))
    : []

  const weekStart = elapsedEnd ? startOfWeekMonday(elapsedEnd) : ''
  const weekDays = elapsed.filter((day) => day.date >= weekStart)
  const month = elapsedEnd ? elapsedEnd.slice(0, 7) : ''
  const monthDays = elapsed.filter((day) => day.date.slice(0, 7) === month)

  const goals = db.goals
  const goalAverage =
    goals.length === 0
      ? null
      : Math.round(goals.reduce((sum, goal) => sum + goalProgress(goal), 0) / goals.length)

  return {
    today,
    dayNumber: inYear ? dayNumber(today) : null,
    remainingDays: inYear ? TOTAL_DAYS - dayNumber(today) : today < FIRST_ISO ? TOTAL_DAYS : 0,
    todayScore: todaySummary?.score ?? null,
    todayStatus: todaySummary?.status ?? 'future',
    weekConsistency: rate(weekDays),
    monthRate: rate(monthDays),
    yearRate: rate(elapsed),
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    completedDays: elapsed.filter((day) => day.status === 'completed').length,
    trackedDays: elapsed.filter((day) => day.status !== 'empty').length,
    totalDays: TOTAL_DAYS,
    goalAverage,
    activeHabits: db.habits.filter((habit) => habit.status === 'active').length,
  }
}

export type MonthStats = {
  completed: number
  partial: number
  missed: number
  skipped: number
  elapsed: number
  rate: number | null
}

export function monthStats(db: DB, monthIndex: number, today: string): MonthStats {
  const from = firstOfMonth(monthIndex)
  const to = lastOfMonth(monthIndex)
  const days = datesBetween(from, to).map((date) => dayStatus(db, date, today))
  const completed = days.filter((status) => status === 'completed').length
  const partial = days.filter((status) => status === 'partial').length
  const missed = days.filter((status) => status === 'missed').length
  const skipped = days.filter((status) => status === 'skipped').length
  const elapsed = days.filter((status) => status !== 'future').length
  return {
    completed,
    partial,
    missed,
    skipped,
    elapsed,
    rate: elapsed === 0 ? null : Math.round((completed / elapsed) * 100),
  }
}

/* ------------------------------------------------------------------ */
/* Goals                                                               */
/* ------------------------------------------------------------------ */

export function goalProgress(goal: Goal): number {
  if (goal.steps.length > 0) {
    return Math.round((goal.steps.filter((step) => step.done).length / goal.steps.length) * 100)
  }
  if (goal.milestones.length > 0) {
    return Math.round((goal.milestones.filter((item) => item.done).length / goal.milestones.length) * 100)
  }
  return Math.max(0, Math.min(100, Math.round(goal.progress)))
}

export function goalDaysLeft(goal: Goal, today: string): number | null {
  if (!goal.targetDate) return null
  return diffDays(today, goal.targetDate)
}

/* ------------------------------------------------------------------ */
/* Heatmap                                                             */
/* ------------------------------------------------------------------ */

export type HeatState = 'completed' | 'partial' | 'missed' | 'skipped' | 'off' | 'future'

export function dayHeat(db: DB, date: string, today: string): HeatState {
  if (date > today) return 'future'
  const status = dayStatus(db, date, today)
  if (status === 'completed') return 'completed'
  if (status === 'partial') return 'partial'
  if (status === 'skipped') return 'skipped'
  if (status === 'missed') return 'missed'
  return 'off'
}

export function habitHeat(db: DB, habit: Habit, date: string, today: string): HeatState {
  if (date > today) return 'future'
  if (!isScheduledOn(habit, date)) return 'off'
  const state = habitStateOn(db, habit.id, date)
  if (state === 'completed') return 'completed'
  if (state === 'partial') return 'partial'
  if (state === 'skipped') return 'skipped'
  return date === today ? 'off' : 'missed'
}
