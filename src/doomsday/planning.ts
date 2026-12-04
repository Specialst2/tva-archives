import type { Production, ViewingEntry } from './types'

const minute = 60_000
const calendarDay = 86_400_000

function dateIndex(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / calendarDay
}

export function summarizePath(titles: Production[], entryFor: (production: Production) => ViewingEntry) {
  const remaining: Production[] = []
  let watchedCount = 0
  let skippedCount = 0
  let remainingMinutes = 0
  let unknownRuntimeCount = 0
  let estimatedRuntimeCount = 0

  for (const production of titles) {
    const { status } = entryFor(production)
    if (status === 'watched') watchedCount++
    else if (status === 'skipped') skippedCount++
    else {
      remaining.push(production)
      remainingMinutes += production.runtimeMinutes ?? 0
      if (production.runtimeMinutes === null) unknownRuntimeCount++
      if (production.runtimeKind === 'estimate') estimatedRuntimeCount++
    }
  }

  return {
    remaining, watchedCount, skippedCount, remainingCount: remaining.length, remainingMinutes,
    unknownRuntimeCount, estimatedRuntimeCount,
    remainingMovies: remaining.filter(({ format }) => format !== 'series').length,
    progressPercent: titles.length ? Math.round(watchedCount / titles.length * 100) : 0,
  }
}

export interface ScreeningWindow {
  daysRemaining: number
  viewingDays: number
  daySlots: { date: Date; minutes: number }[]
}

export function screeningWindow(now: Date, target: Date, workMinutes: number): ScreeningWindow {
  if (target <= now) return { daysRemaining: 0, viewingDays: 0, daySlots: [] }
  const daysRemaining = dateIndex(target) - dateIndex(now)
  const targetDay = new Date(target)
  targetDay.setHours(0, 0, 0, 0)
  const nextDay = new Date(now)
  nextDay.setHours(24, 0, 0, 0)
  const firstDayMinutes = Math.floor((Math.min(+target, +nextDay) - +now) / minute)
  const lastDayMinutes = Math.floor((+target - +targetDay) / minute)
  const viewingDays = Number(firstDayMinutes > 0) + Math.max(0, daysRemaining - 1)
    + Number(daysRemaining > 0 && lastDayMinutes > 0)

  const daySlots: ScreeningWindow['daySlots'] = []
  let start = new Date(now)
  // Each slot can hold at least one minute. No plan needs more slots than work minutes.
  while (start < target && daySlots.length < workMinutes) {
    const end = new Date(start)
    end.setHours(24, 0, 0, 0)
    const minutes = Math.min(1440, Math.floor((Math.min(+end, +target) - +start) / minute))
    if (minutes > 0) daySlots.push({ date: start, minutes })
    start = end
  }
  return { daysRemaining, viewingDays, daySlots }
}

export function viewingCapacity(window: ScreeningWindow, dailyMinutes: number) {
  return window.daySlots.reduce((total, slot) => total + Math.min(slot.minutes, dailyMinutes), 0)
}

export function requiredDailyMinutes(window: ScreeningWindow, workMinutes: number): number | null {
  if (!workMinutes) return 0
  if (viewingCapacity(window, 1440) < workMinutes) return null
  let lower = Math.ceil(workMinutes / window.viewingDays)
  let upper = 1440
  while (lower < upper) {
    const candidate = Math.floor((lower + upper) / 2)
    if (viewingCapacity(window, candidate) >= workMinutes) upper = candidate
    else lower = candidate + 1
  }
  return lower
}

interface Session {
  production: Production
  startMinute: number
  endMinute: number
}

interface ScheduleDay {
  date: Date
  minutes: number
  sessions: Session[]
}

export function buildDoomsdaySchedule(remaining: Production[], window: ScreeningWindow, dailyMinutes: number): ScheduleDay[] | null {
  let workLeft = 0
  for (const production of remaining) {
    if (production.runtimeMinutes === null) return null
    workLeft += production.runtimeMinutes
  }
  let capacityAfterDay = viewingCapacity(window, dailyMinutes)
  if (capacityAfterDay < workLeft) return null

  const days: ScheduleDay[] = []
  let index = 0
  let startMinute = 0
  for (const slot of window.daySlots) {
    const day: ScheduleDay = { date: slot.date, minutes: 0, sessions: [] }
    const available = Math.min(slot.minutes, dailyMinutes)
    capacityAfterDay -= available
    while (index < remaining.length && day.minutes < available) {
      const production = remaining[index]
      const runtime = production.runtimeMinutes!
      const minutes = Math.min(available - day.minutes, runtime - startMinute)
      // Leave a short opening fragment for tomorrow when there is enough time to do so.
      if (day.minutes > 0 && startMinute === 0 && minutes < runtime && minutes < 15 && capacityAfterDay >= workLeft) break
      day.sessions.push({ production, startMinute, endMinute: startMinute + minutes })
      day.minutes += minutes
      workLeft -= minutes
      startMinute += minutes
      if (startMinute === runtime) {
        index++
        startMinute = 0
      }
    }
    if (day.minutes) days.push(day)
    if (index === remaining.length) break
  }
  return days
}
