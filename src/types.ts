export type ID = string

export type Priority = 'low' | 'medium' | 'high'
export type GoalCategory = 'Career' | 'Health' | 'Money' | 'Learning' | 'Personal' | 'Other'
export type HabitType = 'positive' | 'negative'
export type HabitStatus = 'active' | 'paused' | 'archived'
export type ItemState = 'completed' | 'partial' | 'skipped'
export type DayStatus = 'completed' | 'partial' | 'missed' | 'skipped' | 'open' | 'empty' | 'future'

export const GOAL_CATEGORIES: GoalCategory[] = ['Career', 'Health', 'Money', 'Learning', 'Personal', 'Other']
export const PRIORITIES: Priority[] = ['low', 'medium', 'high']

export type WeekItem = {
  week: number
  title: string
  detail: string
  done: boolean
}

export type GoalStep = {
  id: ID
  title: string
  done: boolean
  dueDate: string | null
  updatedAt: string
}

export type Milestone = {
  id: ID
  title: string
  dueDate: string | null
  done: boolean
  updatedAt: string
}

export type Goal = {
  id: ID
  userId: ID
  createdAt: string
  updatedAt: string
  title: string
  description: string
  targetDate: string | null
  priority: Priority
  category: GoalCategory
  progress: number
  milestones: Milestone[]
  steps: GoalStep[]
}

export type HabitSchedule =
  | { kind: 'daily' }
  | { kind: 'weekly'; weekdays: number[] }
  | { kind: 'custom'; everyNDays: number }

export type Habit = {
  id: ID
  userId: ID
  createdAt: string
  updatedAt: string
  title: string
  type: HabitType
  category: string
  schedule: HabitSchedule
  status: HabitStatus
  startDate: string
}

export type HabitLog = {
  id: ID
  userId: ID
  habitId: ID
  date: string
  state: ItemState
  updatedAt: string
}

export type DayEntry = {
  id: ID
  userId: ID
  date: string
  notes: string
  mood: number | null
  skipped: boolean
  updatedAt: string
}

export type Plan = {
  id: ID
  userId: ID
  createdAt: string
  updatedAt: string
  resolution: string
  weeks: WeekItem[]
  source: 'gemini' | 'template'
}

export type Settings = {
  geminiKey: string | null
  keySavedAt: string | null
}

export type DB = {
  version: 2
  userId: ID
  onboarded: boolean
  settings: Settings
  plan: Plan | null
  goals: Goal[]
  habits: Habit[]
  habitLogs: HabitLog[]
  days: DayEntry[]
}

export type GenerateResult = {
  weeks: WeekItem[]
  source: 'gemini' | 'template'
  error?: string
}
