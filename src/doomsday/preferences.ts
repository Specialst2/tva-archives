import { pathIds, ratingMax } from './types'
import type { DoomsdayPreferences, PersonalDetails, Screening } from './types'
import screeningPresets from './screenings.json'

export { ratingMax, screeningPresets }

export const defaultDoomsdayPreferences: DoomsdayPreferences = {
  screening: { mode: 'default' }, dailyMinutes: 120, path: 'essentials', ratingScale: ratingMax, entries: {},
}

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
  const { screening, dailyMinutes, path, ratingScale, entries } = value
  const parsedScreening: Screening | null = screening.mode === 'default' || screening.mode === 'us' || screening.mode === 'uk' ? { mode: screening.mode }
    : screening.mode === 'personal' && typeof screening.date === 'string' && typeof screening.time === 'string' && parseScreeningTime(screening.date, screening.time)
      ? { mode: 'personal', date: screening.date, time: screening.time } : null
  const parsedPath = pathIds.find((id) => id === path)
  if (!parsedScreening || !parsedPath || typeof dailyMinutes !== 'number' || !Number.isInteger(dailyMinutes) || dailyMinutes < 0 || dailyMinutes > 1440) {
    throw new Error('The Doomsday path, screening date, or daily availability is invalid.')
  }
  if (ratingScale !== undefined && ratingScale !== ratingMax) {
    throw new Error('The Doomsday profile uses an unsupported rating scale.')
  }
  // Older profiles used a five-point scale with no stored scale marker.
  const storedRatingMax = ratingScale ?? 5
  const parsedEntries = Object.fromEntries(Object.entries(entries).map(([id, entry]) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !isRecord(entry)
      || (entry.skipped !== undefined && entry.skipped !== true)
      || (entry.favorite !== undefined && entry.favorite !== true)
      || (entry.notes !== undefined && (typeof entry.notes !== 'string' || entry.notes.length > notesLimit))
      || (entry.rating !== undefined && (typeof entry.rating !== 'number' || !Number.isInteger(entry.rating) || entry.rating < 1 || entry.rating > storedRatingMax))) {
      throw new Error('The Doomsday profile contains an invalid title entry.')
    }
    const details: PersonalDetails = {
      skipped: entry.skipped,
      favorite: entry.favorite,
      notes: entry.notes,
      rating: entry.rating === undefined ? undefined : entry.rating * ratingMax / storedRatingMax,
    }
    return [id, details]
  }))
  return { screening: parsedScreening, path: parsedPath, dailyMinutes, ratingScale: ratingMax, entries: parsedEntries }
}
