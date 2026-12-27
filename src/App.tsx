import { useCallback, useMemo, useState } from 'react'
import type { DB, Goal, GoalCategory, Habit, HabitSchedule, HabitType, ItemState, Plan, Priority, WeekItem } from './types'
import { FIRST_ISO, dayNumber, isInYear, todayISO } from './lib/dates'
import {
  buildExport,
  clearAllData,
  createId,
  downloadFile,
  loadDB,
  newGoal,
  newHabit,
  nowISO,
  removeGoal,
  removeHabit,
  saveDB,
  setDayEntry,
  setHabitLog,
  setPlan,
  setSettings,
  setWeekDone,
  renameWeek,
  upsertGoal,
  upsertHabit,
} from './lib/store'
import { generatePlan } from './lib/gemini'
import { goalProgress } from './lib/metrics'
import Onboarding from './components/Onboarding'
import Generating from './components/Generating'
import DayView from './components/DayView'
import CalendarScreen from './components/CalendarScreen'
import GoalsScreen from './components/GoalsScreen'
import GoalDetail from './components/GoalDetail'
import HabitsScreen from './components/HabitsScreen'
import HabitDetail from './components/HabitDetail'
import ProgressScreen from './components/ProgressScreen'
import SettingsScreen from './components/SettingsScreen'
import PlanView from './components/PlanView'
import ShareSheet from './components/ShareSheet'
import PreSeason from './components/PreSeason'
import BottomNav, { type Tab } from './components/BottomNav'

type Screen =
  | { name: 'onboarding' }
  | { name: 'generating'; resolution: string }
  | { name: 'tabs'; tab: Tab }
  | { name: 'day'; date: string; from: Tab }
  | { name: 'plan' }
  | { name: 'goal'; id: string }
  | { name: 'habit'; id: string }
  | { name: 'settings' }

export default function App() {
  const [db, setDb] = useState<DB>(() => loadDB())
  const [screen, setScreen] = useState<Screen>(() =>
    loadDB().onboarded ? { name: 'tabs', tab: 'today' } : { name: 'onboarding' },
  )
  const [notice, setNotice] = useState<string | null>(null)
  const [retrying, setRetrying] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  const today = todayISO()
  const inYear = isInYear(today)

  const commit = useCallback((updater: (current: DB) => DB) => {
    setDb((current) => {
      const next = updater(current)
      saveDB(next)
      return next
    })
  }, [])

  const week: WeekItem | null = useMemo(() => {
    if (!db.plan) return null
    const index = inYear ? Math.min(12, Math.max(1, Math.ceil(dayNumber(today) / 7))) : 1
    return db.plan.weeks.find((item) => item.week === index) ?? null
  }, [db.plan, inYear, today])

  /* ---------------- plan ---------------- */

  async function buildPlan(resolution: string) {
    setScreen({ name: 'generating', resolution })
    const result = await generatePlan(resolution, db.settings.geminiKey)
    const stamp = nowISO()
    const plan: Plan = {
      id: createId(),
      userId: db.userId,
      createdAt: stamp,
      updatedAt: stamp,
      resolution,
      weeks: result.weeks,
      source: result.source,
    }
    commit((current) => ({ ...setPlan(current, plan), onboarded: true }))
    setNotice(result.error ?? null)
    setScreen({ name: 'plan' })
  }

  async function retryPlan() {
    if (!db.plan) return
    setRetrying(true)
    const result = await generatePlan(db.plan.resolution, db.settings.geminiKey)
    commit((current) => {
      if (!current.plan) return current
      const next: Plan = {
        ...current.plan,
        updatedAt: nowISO(),
        source: result.source,
        weeks: current.plan.weeks.map((item, index) => ({
          ...item,
          title: result.weeks[index]?.title ?? item.title,
          detail: result.weeks[index]?.detail ?? item.detail,
        })),
      }
      return setPlan(current, next)
    })
    setNotice(result.error ?? null)
    setRetrying(false)
  }

  /* ---------------- day ---------------- */

  function setHabitState(habitId: string, date: string, state: ItemState | null) {
    commit((current) => setHabitLog(current, habitId, date, state))
  }

  function toggleStep(goalId: string, stepId: string) {
    commit((current) => {
      const goal = current.goals.find((item) => item.id === goalId)
      if (!goal) return current
      const steps = goal.steps.map((step) =>
        step.id === stepId ? { ...step, done: !step.done, updatedAt: nowISO() } : step,
      )
      const next: Goal = { ...goal, steps, updatedAt: nowISO() }
      next.progress = goalProgress(next)
      return upsertGoal(current, next)
    })
  }

  function saveNotes(date: string, notes: string) {
    commit((current) => setDayEntry(current, date, { notes }))
  }

  function setMood(date: string, mood: number | null) {
    commit((current) => setDayEntry(current, date, { mood }))
  }

  function skipDay(date: string, skipped: boolean) {
    commit((current) => setDayEntry(current, date, { skipped }))
  }

  /* ---------------- goals ---------------- */

  function createGoal(input: {
    title: string
    description: string
    targetDate: string | null
    priority: Priority
    category: GoalCategory
  }) {
    const goal = newGoal(db.userId, input)
    commit((current) => upsertGoal(current, goal))
    setScreen({ name: 'goal', id: goal.id })
  }

  function updateGoal(id: string, patch: Partial<Goal>) {
    commit((current) => {
      const goal = current.goals.find((item) => item.id === id)
      if (!goal) return current
      return upsertGoal(current, { ...goal, ...patch, updatedAt: nowISO() })
    })
  }

  function deleteGoal(id: string) {
    commit((current) => removeGoal(current, id))
    setScreen({ name: 'tabs', tab: 'goals' })
  }

  /* ---------------- habits ---------------- */

  function createHabit(input: { title: string; type: HabitType; category: string; schedule: HabitSchedule }) {
    const habit = newHabit(db.userId, { ...input, startDate: inYear ? today : FIRST_ISO })
    commit((current) => upsertHabit(current, habit))
    setScreen({ name: 'habit', id: habit.id })
  }

  function updateHabit(id: string, patch: Partial<Habit>) {
    commit((current) => {
      const habit = current.habits.find((item) => item.id === id)
      if (!habit) return current
      return upsertHabit(current, { ...habit, ...patch, updatedAt: nowISO() })
    })
  }

  function deleteHabit(id: string) {
    commit((current) => removeHabit(current, id))
    setScreen({ name: 'tabs', tab: 'habits' })
  }

  /* ---------------- settings ---------------- */

  function saveKey(key: string | null) {
    commit((current) => setSettings(current, { geminiKey: key, keySavedAt: key ? nowISO() : null }))
  }

  function exportData() {
    downloadFile('twelve-2027.json', JSON.stringify(buildExport(db), null, 2), 'application/json')
  }

  function deletePlan() {
    commit((current) => setPlan(current, null))
    setScreen({ name: 'tabs', tab: 'today' })
  }

  function resetAll() {
    clearAllData()
    const fresh = loadDB()
    setDb(fresh)
    setScreen({ name: 'onboarding' })
  }

  function skipOnboarding() {
    commit((current) => ({ ...current, onboarded: true }))
    setScreen({ name: 'tabs', tab: 'today' })
  }

  const openTab = (tab: Tab) => setScreen({ name: 'tabs', tab })
  const openSettings = () => setScreen({ name: 'settings' })
  const openDay = (date: string, from: Tab) => setScreen({ name: 'day', date, from })

  /* ---------------- render ---------------- */

  if (screen.name === 'onboarding') {
    return <Onboarding onBuild={buildPlan} onSkip={skipOnboarding} busy={false} />
  }

  if (screen.name === 'generating') {
    return <Generating resolution={screen.resolution} />
  }

  if (screen.name === 'plan') {
    if (!db.plan) {
      return (
        <div className="min-h-screen px-5 pb-28">
          <PlanView
            plan={{
              id: 'none',
              userId: db.userId,
              createdAt: nowISO(),
              updatedAt: nowISO(),
              resolution: 'No plan yet',
              weeks: [],
              source: 'template',
            }}
            notice={null}
            retrying={false}
            onDismissNotice={() => undefined}
            onRetry={() => undefined}
            onToggle={() => undefined}
            onRename={() => undefined}
            onBack={() => openTab('today')}
          />
        </div>
      )
    }
    return (
      <PlanView
        plan={db.plan}
        notice={notice}
        retrying={retrying}
        onDismissNotice={() => setNotice(null)}
        onRetry={retryPlan}
        onToggle={(weekNumber) =>
          commit((current) => {
            const item = current.plan?.weeks.find((entry) => entry.week === weekNumber)
            return setWeekDone(current, weekNumber, !item?.done)
          })
        }
        onRename={(weekNumber, title) => commit((current) => renameWeek(current, weekNumber, title))}
        onBack={() => openTab('today')}
      />
    )
  }

  if (screen.name === 'goal') {
    const goal = db.goals.find((item) => item.id === screen.id)
    if (!goal) {
      return (
        <div className="min-h-screen px-5 pb-28">
          <SettingsScreen
            db={db}
            onBack={() => openTab('goals')}
            onSaveKey={saveKey}
            onExport={exportData}
            onOpenPlan={() => setScreen({ name: 'plan' })}
            onDeletePlan={deletePlan}
            onResetAll={resetAll}
          />
        </div>
      )
    }
    return (
      <GoalDetail
        goal={goal}
        today={today}
        onBack={() => openTab('goals')}
        onUpdate={(patch) => updateGoal(goal.id, patch)}
        onDelete={() => deleteGoal(goal.id)}
      />
    )
  }

  if (screen.name === 'habit') {
    const habit = db.habits.find((item) => item.id === screen.id)
    if (!habit) {
      return <div className="min-h-screen px-5 pb-28" />
    }
    return (
      <HabitDetail
        db={db}
        habit={habit}
        today={today}
        onBack={() => openTab('habits')}
        onUpdate={(patch) => updateHabit(habit.id, patch)}
        onDelete={() => deleteHabit(habit.id)}
      />
    )
  }

  if (screen.name === 'settings') {
    return (
      <SettingsScreen
        db={db}
        onBack={() => openTab('today')}
        onSaveKey={saveKey}
        onExport={exportData}
        onOpenPlan={() => setScreen({ name: 'plan' })}
        onDeletePlan={deletePlan}
        onResetAll={resetAll}
      />
    )
  }

  if (screen.name === 'day') {
    return (
      <>
        <DayView
          db={db}
          date={screen.date}
          today={today}
          week={week}
          onBack={() => setScreen({ name: 'tabs', tab: screen.from })}
          onSettings={openSettings}
          onSetHabit={(habitId, state) => setHabitState(habitId, screen.date, state)}
          onToggleStep={toggleStep}
          onSaveNotes={(text) => saveNotes(screen.date, text)}
          onSetMood={(mood) => setMood(screen.date, mood)}
          onSkip={(skipped) => skipDay(screen.date, skipped)}
          onOpenPlan={() => setScreen({ name: 'plan' })}
        />
      </>
    )
  }

  const tab = screen.tab

  return (
    <>
      {tab === 'today' &&
        (inYear ? (
          <DayView
            db={db}
            date={today}
            today={today}
            week={week}
            onSettings={openSettings}
            onSetHabit={(habitId, state) => setHabitState(habitId, today, state)}
            onToggleStep={toggleStep}
            onSaveNotes={(text) => saveNotes(today, text)}
            onSetMood={(mood) => setMood(today, mood)}
            onSkip={(skipped) => skipDay(today, skipped)}
            onOpenPlan={() => setScreen({ name: 'plan' })}
          />
        ) : (
          <PreSeason
            db={db}
            today={today}
            week={week}
            onSettings={openSettings}
            onOpenGoals={() => openTab('goals')}
            onOpenHabits={() => openTab('habits')}
            onOpenPlan={() => setScreen({ name: 'plan' })}
          />
        ))}

      {tab === 'calendar' && (
        <CalendarScreen
          db={db}
          today={today}
          onOpenDay={(date) => openDay(date, 'calendar')}
          onSettings={openSettings}
        />
      )}

      {tab === 'goals' && (
        <GoalsScreen db={db} today={today} onOpenGoal={(id) => setScreen({ name: 'goal', id })} onCreate={createGoal} onSettings={openSettings} />
      )}

      {tab === 'habits' && (
        <HabitsScreen
          db={db}
          today={today}
          onOpenHabit={(id) => setScreen({ name: 'habit', id })}
          onCreate={createHabit}
          onSettings={openSettings}
        />
      )}

      {tab === 'progress' && (
        <ProgressScreen
          db={db}
          today={today}
          onShare={() => setShareOpen(true)}
          onSettings={openSettings}
          onOpenDay={(date) => openDay(date, 'progress')}
        />
      )}

      <BottomNav tab={tab} onChange={openTab} />

      {shareOpen && <ShareSheet db={db} today={today} onClose={() => setShareOpen(false)} />}
    </>
  )
}
