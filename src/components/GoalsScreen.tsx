import { useState } from 'react'
import type { DB, Goal, GoalCategory, Priority } from '../types'
import { GOAL_CATEGORIES, PRIORITIES } from '../types'
import { FIRST_ISO, LAST_ISO, formatShort } from '../lib/dates'
import { goalDaysLeft, goalProgress } from '../lib/metrics'
import { Card, EmptyState, Label, Pill, PrimaryButton, ProgressBar, ScreenHeader, Segmented, Sheet, inputClass, selectClass } from './ui'
import { ChevronIcon, PlusIcon } from './Icons'

type Props = {
  db: DB
  today: string
  onOpenGoal: (id: string) => void
  onCreate: (input: { title: string; description: string; targetDate: string | null; priority: Priority; category: GoalCategory }) => void
  onSettings: () => void
}

export default function GoalsScreen({ db, today, onOpenGoal, onCreate, onSettings }: Props) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [category, setCategory] = useState<GoalCategory>('Personal')

  const goals = [...db.goals].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 }
    return order[a.priority] - order[b.priority] || a.title.localeCompare(b.title)
  })
  const average = goals.length
    ? Math.round(goals.reduce((sum, goal) => sum + goalProgress(goal), 0) / goals.length)
    : null

  function submit() {
    if (!title.trim()) return
    onCreate({
      title: title.trim(),
      description: description.trim(),
      targetDate: targetDate || null,
      priority,
      category,
    })
    setOpen(false)
    setTitle('')
    setDescription('')
    setTargetDate('')
    setPriority('medium')
    setCategory('Personal')
  }

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader
        title="Goals"
        subtitle={goals.length ? `${goals.length} goals · ${average}% average` : 'Set what the year is for'}
        onSettings={onSettings}
        right={
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="New goal"
            className="grid h-11 w-11 place-items-center rounded-xl border border-accent/40 bg-accent/15 text-accent"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        }
      />

      <div className="mt-4 space-y-3">
        {goals.length === 0 && (
          <EmptyState
            title="No goals yet"
            body="A goal holds the outcome, its milestones and the steps you can tick off on a given day."
            action={<PrimaryButton onClick={() => setOpen(true)}>Create your first goal</PrimaryButton>}
          />
        )}

        {goals.map((goal) => {
          const progress = goalProgress(goal)
          const left = goalDaysLeft(goal, today)
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => onOpenGoal(goal.id)}
              aria-label={`Open goal ${goal.title}`}
              className="block w-full rounded-2xl border border-line bg-panel p-4 text-left active:bg-raised"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-medium leading-snug">{goal.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                    <Pill>{goal.category}</Pill>
                    <Pill tone={goal.priority === 'high' ? 'accent' : 'line'}>{goal.priority}</Pill>
                    {goal.targetDate && <span>by {formatShort(goal.targetDate)}</span>}
                  </p>
                </div>
                <ChevronIcon className="mt-1 h-4 w-4 shrink-0 text-muted" />
              </div>
              <div className="mt-3 flex items-center gap-3">
                <ProgressBar value={progress} />
                <span className="w-9 shrink-0 text-right text-[12px] text-muted">{progress}%</span>
              </div>
              <p className="mt-2 text-[11px] text-muted">
                {goal.steps.length > 0 && `${goal.steps.filter((step) => step.done).length}/${goal.steps.length} steps`}
                {goal.steps.length > 0 && goal.milestones.length > 0 && ' · '}
                {goal.milestones.length > 0 &&
                  `${goal.milestones.filter((item) => item.done).length}/${goal.milestones.length} milestones`}
                {left !== null && ` · ${left >= 0 ? `${left} days left` : `${Math.abs(left)} days ago`}`}
              </p>
            </button>
          )
        })}
      </div>

      {open && (
        <Sheet title="New goal" onClose={() => setOpen(false)} footer={<PrimaryButton onClick={submit} disabled={!title.trim()}>Create goal</PrimaryButton>}>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ship my first paid product"
                className={inputClass}
                aria-label="Goal title"
              />
            </div>
            <div>
              <Label>Description</Label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="What done looks like"
                className={`${inputClass} resize-none`}
                aria-label="Goal description"
              />
            </div>
            <div>
              <Label>Target date</Label>
              <input
                type="date"
                value={targetDate}
                min={FIRST_ISO}
                max={LAST_ISO}
                onChange={(event) => setTargetDate(event.target.value)}
                className={inputClass}
                aria-label="Target date"
              />
            </div>
            <div>
              <Label>Priority</Label>
              <Segmented
                ariaLabel="Priority"
                value={priority}
                onChange={setPriority}
                options={PRIORITIES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))}
              />
            </div>
            <div>
              <Label>Category</Label>
              <select value={category} onChange={(event) => setCategory(event.target.value as GoalCategory)} className={selectClass} aria-label="Category">
                {GOAL_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
