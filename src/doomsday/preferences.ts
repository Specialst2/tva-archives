import { pathIds } from './types'
import type { DoomsdayPreferences, PersonalDetails, Screening } from './types'

export const defaultDoomsdayPreferences: DoomsdayPreferences = {
  screening: { mode: 'us' }, dailyMinutes: 120, path: 'essentials', entries: {},
}

export const screeningPresets = {
  us: { date: '2026-12-18', name: 'December 18, 2026 (U.S.)', label: 'U.S. theatrical release', source: 'https://www.disneyplus.com/explore/articles/avengers-doomsday' },
  uk: { date: '2026-12-16', name: 'December 16, 2026 (U.K.)', label: 'U.K. theatrical release', source: 'https://press.disney.co.uk/news/final-trailer-and-poster-for-avengers-doomsday-are-here' },
} as const

export const notesLimit = 2000

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

export function screeningDetails(screening: Screening) {
  if (screening.mode === 'personal') return { date: screening.date, time: screening.time, label: 'Personal screening' }
  return { ...screeningPresets[screening.mode], time: '00:00' }
}

export function parseScreeningTime(date: string, time: string): Date | null {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null
  const calendarDay = new Date(`${date}T00:00:00Z`)
  if (!Number.isFinite(calendarDay.getTime()) || calendarDay.toISOString().slice(0, 10) !== date) return null
  const localTime = new Date(`${date}T${time}`)
  return Number.isFinite(localTime.getTime()) ? localTime : null
}

export function readDoomsdayPreferences(value: unknown): DoomsdayPreferences {
  if (!isRecord(value) || !isRecord(value.screening) || !isRecord(value.entries)) {
    throw new Error('The file does not contain a valid Doomsday profile.')
  }
  const { screening, dailyMinutes, path, entries } = value
  const parsedScreening: Screening | null = screening.mode === 'us' || screening.mode === 'uk' ? { mode: screening.mode }
    : screening.mode === 'personal' && typeof screening.date === 'string' && typeof screening.time === 'string' && parseScreeningTime(screening.date, screening.time)
      ? { mode: 'personal', date: screening.date, time: screening.time } : null
  const parsedPath = pathIds.find((id) => id === path)
  if (!parsedScreening || !parsedPath || typeof dailyMinutes !== 'number' || !Number.isInteger(dailyMinutes) || dailyMinutes < 0 || dailyMinutes > 1440) {
    throw new Error('The Doomsday path, screening date, or daily availability is invalid.')
  }
  const parsedEntries = Object.fromEntries(Object.entries(entries).map(([id, entry]) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !isRecord(entry)
      || (entry.skipped !== undefined && entry.skipped !== true)
      || (entry.favorite !== undefined && entry.favorite !== true)
      || (entry.notes !== undefined && (typeof entry.notes !== 'string' || entry.notes.length > notesLimit))
      || (entry.rating !== undefined && (typeof entry.rating !== 'number' || !Number.isInteger(entry.rating) || entry.rating < 1 || entry.rating > 5))) {
      throw new Error('The Doomsday profile contains an invalid title entry.')
    }
    const details: PersonalDetails = {
      skipped: entry.skipped,
      favorite: entry.favorite,
      notes: entry.notes,
      rating: entry.rating,
    }
    return [id, details]
  }))
  return { screening: parsedScreening, path: parsedPath, dailyMinutes, entries: parsedEntries }
}
