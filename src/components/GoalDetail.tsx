import { useState } from 'react'
import type { Goal, GoalCategory, Milestone, Priority, GoalStep } from '../types'
import { GOAL_CATEGORIES, PRIORITIES } from '../types'
import { FIRST_ISO, LAST_ISO, formatShort } from '../lib/dates'
import { goalDaysLeft, goalProgress } from '../lib/metrics'
import { createId, nowISO } from '../lib/store'
import { Card, GhostButton, Label, PrimaryButton, ProgressBar, ScreenHeader, SectionTitle, Segmented, inputClass, selectClass } from './ui'
import { CheckIcon, TrashIcon } from './Icons'

type Props = {
  goal: Goal
  today: string
  onBack: () => void
  onUpdate: (patch: Partial<Goal>) => void
  onDelete: () => void
}

export default function GoalDetail({ goal, today, onBack, onUpdate, onDelete }: Props) {
  const [stepTitle, setStepTitle] = useState('')
  const [stepDate, setStepDate] = useState('')
  const [milestoneTitle, setMilestoneTitle] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const progress = goalProgress(goal)
  const manual = goal.steps.length === 0 && goal.milestones.length === 0
  const left = goalDaysLeft(goal, today)

  function addStep() {
    const title = stepTitle.trim()
    if (!title) return
    const step: GoalStep = {
      id: createId(),
      title,
      done: false,
      dueDate: stepDate || null,
      updatedAt: nowISO(),
    }
    onUpdate({ steps: [...goal.steps, step] })
    setStepTitle('')
    setStepDate('')
  }

  function toggleStep(id: string) {
    const steps = goal.steps.map((step) =>
      step.id === id ? { ...step, done: !step.done, updatedAt: nowISO() } : step,
    )
    const next = { ...goal, steps }
    onUpdate({ steps, progress: goalProgress(next) })
  }

  function deleteStep(id: string) {
    const steps = goal.steps.filter((step) => step.id !== id)
    onUpdate({ steps, progress: goalProgress({ ...goal, steps }) })
  }

  function addMilestone() {
    const title = milestoneTitle.trim()
    if (!title) return
    const milestone: Milestone = {
      id: createId(),
      title,
      dueDate: null,
      done: false,
      updatedAt: nowISO(),
    }
    onUpdate({ milestones: [...goal.milestones, milestone] })
    setMilestoneTitle('')
  }

  function toggleMilestone(id: string) {
    const milestones = goal.milestones.map((item) =>
      item.id === id ? { ...item, done: !item.done, updatedAt: nowISO() } : item,
    )
    const next = { ...goal, milestones }
    onUpdate({ milestones, progress: goalProgress(next) })
  }

  function deleteMilestone(id: string) {
    const milestones = goal.milestones.filter((item) => item.id !== id)
    onUpdate({ milestones, progress: goalProgress({ ...goal, milestones }) })
  }

  return (
    <div className="min-h-screen px-5 pb-28">
      <ScreenHeader title="Goal" subtitle={goal.category} onBack={onBack} />

      <div className="mt-4">
        <Label>Title</Label>
        <input
          value={goal.title}
          onChange={(event) => onUpdate({ title: event.target.value })}
          className={`${inputClass} text-[16px] font-medium`}
          aria-label="Goal title"
        />
      </div>

      <div className="mt-4">
        <Label>Description</Label>
        <textarea
          value={goal.description}
          onChange={(event) => onUpdate({ description: event.target.value })}
          rows={3}
          placeholder="What done looks like"
          className={`${inputClass} resize-none`}
          aria-label="Goal description"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <Label>Target date</Label>
          <input
            type="date"
            value={goal.targetDate ?? ''}
            min={FIRST_ISO}
            max={LAST_ISO}
            onChange={(event) => onUpdate({ targetDate: event.target.value || null })}
            className={inputClass}
            aria-label="Target date"
          />
        </div>
        <div>
          <Label>Category</Label>
          <select
            value={goal.category}
            onChange={(event) => onUpdate({ category: event.target.value as GoalCategory })}
            className={selectClass}
            aria-label="Category"
          >
            {GOAL_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <Label>Priority</Label>
        <Segmented
          ariaLabel="Priority"
          value={goal.priority}
          onChange={(value: Priority) => onUpdate({ priority: value })}
          options={PRIORITIES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))}
        />
      </div>

      <SectionTitle>Progress</SectionTitle>
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <span className="text-[28px] font-semibold leading-none">{progress}%</span>
          <div className="flex-1">
            <ProgressBar value={progress} />
            <p className="mt-2 text-[11px] text-muted">
              {manual
                ? 'Set this yourself until you add steps or milestones.'
                : goal.steps.length > 0
                  ? 'Follows your action steps.'
                  : 'Follows your milestones.'}
              {left !== null && ` · ${left >= 0 ? `${left} days left` : `${Math.abs(left)} days past target`}`}
            </p>
          </div>
        </div>
        {manual && (
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={goal.progress}
            onChange={(event) => onUpdate({ progress: Number(event.target.value) })}
            aria-label="Manual progress"
            className="mt-4 w-full accent-[#C6F24E]"
          />
        )}
      </Card>

      <SectionTitle>Milestones</SectionTitle>
      <Card className="p-4">
        {goal.milestones.length === 0 && <p className="text-[13px] text-muted">No milestones yet.</p>}
        <div className="space-y-2">
          {goal.milestones.map((milestone) => (
            <div key={milestone.id} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleMilestone(milestone.id)}
                aria-pressed={milestone.done}
                aria-label={`Toggle milestone ${milestone.title}`}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                  milestone.done ? 'border-accent bg-accent text-ink' : 'border-white/15 text-transparent'
                }`}
              >
                <CheckIcon className="h-4 w-4" />
              </button>
              <p className={`flex-1 text-[14px] ${milestone.done ? 'text-white/50 line-through' : ''}`}>
                {milestone.title}
                {milestone.dueDate && <span className="ml-2 text-[11px] text-muted">{formatShort(milestone.dueDate)}</span>}
              </p>
              <button
                type="button"
                onClick={() => deleteMilestone(milestone.id)}
                aria-label={`Delete milestone ${milestone.title}`}
                className="grid h-8 w-8 place-items-center rounded-lg text-muted"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={milestoneTitle}
            onChange={(event) => setMilestoneTitle(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && addMilestone()}
            placeholder="Add a milestone"
            className={inputClass}
            aria-label="New milestone"
          />
          <button
            type="button"
            onClick={addMilestone}
            disabled={!milestoneTitle.trim()}
            className="min-h-[48px] shrink-0 rounded-xl bg-raised px-4 text-[13px] font-medium text-white/80 disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </Card>

      <SectionTitle>Action steps</SectionTitle>
      <Card className="p-4">
        {goal.steps.length === 0 && <p className="text-[13px] text-muted">No steps yet. Steps with a due date show up on that day in Today.</p>}
        <div className="space-y-2">
          {goal.steps.map((step) => (
            <div key={step.id} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                aria-pressed={step.done}
                aria-label={`Toggle step ${step.title}`}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                  step.done ? 'border-accent bg-accent text-ink' : 'border-white/15 text-transparent'
                }`}
              >
                <CheckIcon className="h-4 w-4" />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-[14px] leading-snug ${step.done ? 'text-white/50 line-through' : ''}`}>{step.title}</p>
                {step.dueDate && <p className="text-[11px] text-muted">Due {formatShort(step.dueDate)}</p>}
              </div>
              <button
                type="button"
                onClick={() => deleteStep(step.id)}
                aria-label={`Delete step ${step.title}`}
                className="grid h-8 w-8 place-items-center rounded-lg text-muted"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          <input
            value={stepTitle}
            onChange={(event) => setStepTitle(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && addStep()}
            placeholder="Add an action step"
            className={inputClass}
            aria-label="New action step"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={stepDate}
              min={FIRST_ISO}
              max={LAST_ISO}
              onChange={(event) => setStepDate(event.target.value)}
              className={inputClass}
              aria-label="Step due date"
            />
            <button
              type="button"
              onClick={addStep}
              disabled={!stepTitle.trim()}
              className="min-h-[48px] shrink-0 rounded-xl bg-raised px-4 text-[13px] font-medium text-white/80 disabled:opacity-40"
            >
              Add
            </button>
          </div>
        </div>
      </Card>

      <div className="mt-6">
        {confirmDelete ? (
          <div className="space-y-2">
            <p className="text-center text-[13px] text-muted">Delete this goal and its steps?</p>
            <PrimaryButton onClick={onDelete} className="bg-[#F0907F] text-[#2A0B06]">
              Delete goal
            </PrimaryButton>
            <GhostButton onClick={() => setConfirmDelete(false)}>Keep goal</GhostButton>
          </div>
        ) : (
          <GhostButton danger onClick={() => setConfirmDelete(true)}>
            Delete goal
          </GhostButton>
        )}
      </div>
    </div>
  )
}
