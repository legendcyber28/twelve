import type { Plan } from '../types'

export function countDone(plan: Plan): number {
  return plan.weeks.filter((w) => w.done).length
}

/**
 * Current streak: completed weeks in a row counting from week 1.
 * The first unfinished week ends the streak, which matches how the
 * plan is meant to be worked: in order, one week at a time.
 */
export function weekStreak(plan: Plan): number {
  const weeks = [...plan.weeks].sort((a, b) => a.week - b.week)
  let streak = 0
  for (const week of weeks) {
    if (!week.done) break
    streak += 1
  }
  return streak
}
