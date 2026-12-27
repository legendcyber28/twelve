export const YEAR = 2027
export const TOTAL_DAYS = 365
export const FIRST_ISO = '2027-01-01'
export const LAST_ISO = '2027-12-31'

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const WEEKDAY_MON_FIRST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const MS_DAY = 86400000

export function toISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function todayISO(): string {
  return toISO(new Date())
}

function utcDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function dayNumber(iso: string): number {
  return Math.round((utcDay(iso) - Date.UTC(YEAR, 0, 1)) / MS_DAY) + 1
}

export function dateOfDay(n: number): Date {
  return new Date(YEAR, 0, n)
}

export function isoOfDay(n: number): string {
  return toISO(dateOfDay(n))
}

export function isInYear(iso: string): boolean {
  return iso >= FIRST_ISO && iso <= LAST_ISO
}

export function addDays(iso: string, days: number): string {
  return toISO(new Date(utcDay(iso) + days * MS_DAY))
}

export function diffDays(fromIso: string, toIso: string): number {
  return Math.round((utcDay(toIso) - utcDay(fromIso)) / MS_DAY)
}

export function weekdayIndex(iso: string): number {
  return fromISO(iso).getDay()
}

export function weekdayMonFirst(iso: string): number {
  return (fromISO(iso).getDay() + 6) % 7
}

export function startOfWeekMonday(iso: string): string {
  return addDays(iso, -weekdayMonFirst(iso))
}

export function formatLong(iso: string): string {
  const d = fromISO(iso)
  return `${WEEKDAY_SHORT[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`
}

export function formatShort(iso: string): string {
  const d = fromISO(iso)
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`
}

export function monthOf(iso: string): number {
  return fromISO(iso).getMonth()
}

export function daysInMonth(monthIndex: number): number {
  return new Date(YEAR, monthIndex + 1, 0).getDate()
}

export function firstOfMonth(monthIndex: number): string {
  return toISO(new Date(YEAR, monthIndex, 1))
}

export function lastOfMonth(monthIndex: number): string {
  return toISO(new Date(YEAR, monthIndex, daysInMonth(monthIndex)))
}

/** Cells for a Monday-first month grid. null marks a leading blank. */
export function monthCells(monthIndex: number): Array<string | null> {
  const lead = weekdayMonFirst(firstOfMonth(monthIndex))
  const cells: Array<string | null> = Array.from({ length: lead }, () => null)
  const total = daysInMonth(monthIndex)
  for (let day = 1; day <= total; day += 1) {
    cells.push(toISO(new Date(YEAR, monthIndex, day)))
  }
  return cells
}

/** All dates in the year, in order. */
export function yearDates(): string[] {
  return Array.from({ length: TOTAL_DAYS }, (_, index) => isoOfDay(index + 1))
}

export function yearHasStarted(today: string): boolean {
  return today >= FIRST_ISO
}

export function yearIsOver(today: string): boolean {
  return today > LAST_ISO
}

/** Today clamped into the year, used for "where are we" calculations. */
export function clampToYear(iso: string): string {
  if (iso < FIRST_ISO) return FIRST_ISO
  if (iso > LAST_ISO) return LAST_ISO
  return iso
}
