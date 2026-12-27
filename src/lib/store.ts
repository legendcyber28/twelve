import type {
  DB,
  DayEntry,
  Goal,
  Habit,
  HabitLog,
  ID,
  ItemState,
  Plan,
  Settings,
  WeekItem,
} from '../types'
import { todayISO } from './dates'

const DB_KEY = 'twelve.db.v2'
const LEGACY_PLAN_KEY = 'twelve.plan.v1'
const LEGACY_KEYS = [LEGACY_PLAN_KEY, 'twelve.plan.v1.backup']
export const LOCAL_USER_ID = 'local-user'

export function createId(): ID {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
}

export function nowISO(): string {
  return new Date().toISOString()
}

function emptyDB(): DB {
  return {
    version: 2,
    userId: LOCAL_USER_ID,
    onboarded: false,
    settings: { geminiKey: null, keySavedAt: null },
    plan: null,
    goals: [],
    habits: [],
    habitLogs: [],
    days: [],
  }
}

function migrateLegacyPlan(): Plan | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_PLAN_KEY)
    if (!raw) return null
    const old = JSON.parse(raw) as { resolution?: string; weeks?: WeekItem[]; createdAt?: string; source?: string }
    if (!old?.resolution || !Array.isArray(old.weeks) || old.weeks.length !== 12) return null
    const stamp = nowISO()
    return {
      id: createId(),
      userId: LOCAL_USER_ID,
      createdAt: old.createdAt ?? stamp,
      updatedAt: stamp,
      resolution: old.resolution,
      weeks: old.weeks.map((w, index) => ({
        week: index + 1,
        title: String(w.title ?? ''),
        detail: String(w.detail ?? ''),
        done: Boolean(w.done),
      })),
      source: old.source === 'gemini' ? 'gemini' : 'template',
    }
  } catch {
    return null
  }
}

function isDB(value: unknown): value is DB {
  if (!value || typeof value !== 'object') return false
  const db = value as Record<string, unknown>
  return (
    db.version === 2 &&
    typeof db.userId === 'string' &&
    Array.isArray(db.goals) &&
    Array.isArray(db.habits) &&
    Array.isArray(db.habitLogs) &&
    Array.isArray(db.days)
  )
}

export function loadDB(): DB {
  try {
    const raw = window.localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (isDB(parsed)) {
        return {
          ...parsed,
          onboarded: parsed.onboarded === true,
          settings: {
            geminiKey: typeof parsed.settings?.geminiKey === 'string' ? parsed.settings.geminiKey : null,
            keySavedAt: typeof parsed.settings?.keySavedAt === 'string' ? parsed.settings.keySavedAt : null,
          },
        }
      }
    }
  } catch {
    /* fall through to a fresh database */
  }

  const fresh = emptyDB()
  const legacy = migrateLegacyPlan()
  if (legacy) {
    fresh.plan = legacy
    saveDB(fresh)
  }
  return fresh
}

export function saveDB(db: DB): void {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // Private mode or a full quota: the session keeps working, the data is not saved.
  }
}

export function clearAllData(): void {
  try {
    window.localStorage.removeItem(DB_KEY)
    LEGACY_KEYS.forEach((key) => window.localStorage.removeItem(key))
  } catch {
    /* ignore */
  }
}

export function downloadFile(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

export type ExportBundle = {
  app: 'twelve'
  version: 2
  exportedAt: string
  userId: ID
  plan: Plan | null
  goals: Goal[]
  habits: Habit[]
  habitLogs: HabitLog[]
  days: DayEntry[]
}

/** The API key is deliberately left out of every export. */
export function buildExport(db: DB): ExportBundle {
  return {
    app: 'twelve',
    version: 2,
    exportedAt: nowISO(),
    userId: db.userId,
    plan: db.plan,
    goals: db.goals,
    habits: db.habits,
    habitLogs: db.habitLogs,
    days: db.days,
  }
}

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

export function setSettings(db: DB, patch: Partial<Settings>): DB {
  return { ...db, settings: { ...db.settings, ...patch } }
}

export function upsertGoal(db: DB, goal: Goal): DB {
  const exists = db.goals.some((item) => item.id === goal.id)
  return {
    ...db,
    goals: exists ? db.goals.map((item) => (item.id === goal.id ? goal : item)) : [...db.goals, goal],
  }
}

export function removeGoal(db: DB, goalId: ID): DB {
  return { ...db, goals: db.goals.filter((goal) => goal.id !== goalId) }
}

export function upsertHabit(db: DB, habit: Habit): DB {
  const exists = db.habits.some((item) => item.id === habit.id)
  return {
    ...db,
    habits: exists ? db.habits.map((item) => (item.id === habit.id ? habit : item)) : [...db.habits, habit],
  }
}

export function removeHabit(db: DB, habitId: ID): DB {
  return {
    ...db,
    habits: db.habits.filter((habit) => habit.id !== habitId),
    habitLogs: db.habitLogs.filter((log) => log.habitId !== habitId),
  }
}

export function setHabitLog(db: DB, habitId: ID, date: string, state: ItemState | null): DB {
  const others = db.habitLogs.filter((log) => !(log.habitId === habitId && log.date === date))
  if (!state) return { ...db, habitLogs: others }
  const log: HabitLog = {
    id: createId(),
    userId: db.userId,
    habitId,
    date,
    state,
    updatedAt: nowISO(),
  }
  return { ...db, habitLogs: [...others, log] }
}

export function setDayEntry(db: DB, date: string, patch: Partial<Pick<DayEntry, 'notes' | 'mood' | 'skipped'>>): DB {
  const existing = db.days.find((entry) => entry.date === date)
  if (!existing) {
    const entry: DayEntry = {
      id: createId(),
      userId: db.userId,
      date,
      notes: patch.notes ?? '',
      mood: patch.mood ?? null,
      skipped: patch.skipped ?? false,
      updatedAt: nowISO(),
    }
    return { ...db, days: [...db.days, entry] }
  }
  const next: DayEntry = { ...existing, ...patch, updatedAt: nowISO() }
  return { ...db, days: db.days.map((entry) => (entry.date === date ? next : entry)) }
}

export function setPlan(db: DB, plan: Plan | null): DB {
  return { ...db, plan }
}

export function setWeekDone(db: DB, week: number, done: boolean): DB {
  if (!db.plan) return db
  const plan: Plan = {
    ...db.plan,
    updatedAt: nowISO(),
    weeks: db.plan.weeks.map((item) => (item.week === week ? { ...item, done } : item)),
  }
  return { ...db, plan }
}

export function renameWeek(db: DB, week: number, title: string): DB {
  if (!db.plan) return db
  const plan: Plan = {
    ...db.plan,
    updatedAt: nowISO(),
    weeks: db.plan.weeks.map((item) => (item.week === week ? { ...item, title } : item)),
  }
  return { ...db, plan: plan }
}

/* ------------------------------------------------------------------ */
/* Factories                                                           */
/* ------------------------------------------------------------------ */

export function newGoal(userId: ID, patch: Partial<Goal> = {}): Goal {
  const stamp = nowISO()
  return {
    id: createId(),
    userId,
    createdAt: stamp,
    updatedAt: stamp,
    title: '',
    description: '',
    targetDate: null,
    priority: 'medium',
    category: 'Personal',
    progress: 0,
    milestones: [],
    steps: [],
    ...patch,
  }
}

export function newHabit(userId: ID, patch: Partial<Habit> = {}): Habit {
  const stamp = nowISO()
  return {
    id: createId(),
    userId,
    createdAt: stamp,
    updatedAt: stamp,
    title: '',
    type: 'positive',
    category: 'Personal',
    schedule: { kind: 'daily' },
    status: 'active',
    startDate: todayISO(),
    ...patch,
  }
}

export function hasAnyData(db: DB): boolean {
  return Boolean(db.plan) || db.goals.length > 0 || db.habits.length > 0 || db.days.length > 0
}
