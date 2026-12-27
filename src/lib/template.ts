import type { WeekItem } from '../types'

/**
 * Built-in twelve week plan. Used when the Gemini call fails, returns
 * unusable JSON, or no API key is configured. The actions escalate from a
 * two minute version in week 1 to a settled habit in week 12.
 */
export function templateWeeks(): WeekItem[] {
  const rows: Array<[string, string]> = [
    ['Write it in one line', 'Put the resolution on paper as one action, not a wish.'],
    ['Do a two-minute version', 'Do the smallest possible version today. Two minutes counts as done.'],
    ['Attach it to a routine', 'Hang it on something you already do daily, like coffee or your commute.'],
    ['Do it four days', 'Mark each day you do it. Four days this week is a win.'],
    ['Find what stopped you', 'Write down the one thing that got in the way, then remove it.'],
    ['Do it five days', 'Push to five days. Same time, same place, no new rules.'],
    ['Tell one person', 'Tell someone what you are doing and ask them to check in next week.'],
    ['Cut the setup time', 'Make starting take under a minute so it needs no decision.'],
    ['Hold a full week', 'Seven days with no gap. Shorten a session instead of skipping it.'],
    ['Plan for the bad week', 'Decide now what still counts when you travel, are ill or busy.'],
    ['Raise the bar a little', 'Add ten minutes or one extra round. Change one thing only.'],
    ['Keep the habit', 'Same cue, same place. Twelve weeks in, this is your routine now.'],
  ]
  return rows.map(([title, detail], index) => ({
    week: index + 1,
    title,
    detail,
    done: false,
  }))
}
