import { useViewingProfile } from '../companion/profile'
import { doomsdayProfileIds, doomsdayWatchedIds, profileId, watchedIds } from './catalog'
import { defaultDoomsdayPreferences, isRecord, notesLimit, readDoomsdayPreferences } from './preferences'
import type { DoomsdayPreferences, PersonalDetails, Production, ViewingEntry } from './types'

const format = 'tva-archives.doomsday-profile'

export function useDoomsdayProfile() {
  const { profile, updateProfile, storageUnavailable } = useViewingProfile()
  const preferences = profile.doomsday ?? defaultDoomsdayPreferences

  function entryFor(production: Production): ViewingEntry {
    const id = profileId(production)
    const { skipped, ...details } = preferences.entries[id] ?? {}
    const ids = watchedIds(production)
    const watchedCount = ids.filter((watchedId) => Object.hasOwn(profile.watched, watchedId)).length
    const status = watchedCount === ids.length ? 'watched' : skipped && !watchedCount ? 'skipped' : 'unwatched'
    return { ...details, status }
  }

  function updateEntry(production: Production, updates: Partial<ViewingEntry>) {
    const id = profileId(production)
    const changedAt = new Date().toISOString()
    updateProfile((current) => {
      const road = current.doomsday ?? defaultDoomsdayPreferences
      const watched = { ...current.watched }
      for (const watchedId of watchedIds(production)) {
        if (updates.status === 'watched' && !Object.hasOwn(watched, watchedId)) watched[watchedId] = changedAt
        if (updates.status === 'unwatched' || updates.status === 'skipped') delete watched[watchedId]
      }

      const entries = { ...road.entries }
      const details: PersonalDetails = { ...entries[id] }
      if ('status' in updates) details.skipped = updates.status === 'skipped' ? true : undefined
      if ('rating' in updates) details.rating = updates.rating || undefined
      if ('favorite' in updates) details.favorite = updates.favorite ? true : undefined
      if ('notes' in updates) details.notes = updates.notes?.slice(0, notesLimit) || undefined
      if (Object.values(details).some((value) => value !== undefined)) entries[id] = details
      else delete entries[id]
      return { ...current, watched, doomsday: { ...road, entries } }
    })
  }

  function updatePreferences(updates: Partial<Pick<DoomsdayPreferences, 'screening' | 'dailyMinutes' | 'path'>>) {
    updateProfile((current) => ({
      ...current,
      doomsday: { ...(current.doomsday ?? defaultDoomsdayPreferences), ...updates },
    }))
  }

  function exportProfile() {
    const watched = Object.fromEntries(Object.entries(profile.watched).filter(([id]) => doomsdayWatchedIds.has(id)))
    const entries = Object.fromEntries(Object.entries(preferences.entries).filter(([id]) => doomsdayProfileIds.has(id)))
    return JSON.stringify({ format, version: 1, watched, preferences: { ...preferences, entries } }, null, 2)
  }

  function replaceRoadProfile(doomsday: DoomsdayPreferences, watched: Record<string, string>) {
    updateProfile((current) => ({
      ...current,
      watched: {
        ...Object.fromEntries(Object.entries(current.watched).filter(([id]) => !doomsdayWatchedIds.has(id))),
        ...watched,
      },
      doomsday,
    }))
  }

  function importProfile(contents: string) {
    const value: unknown = JSON.parse(contents)
    if (!isRecord(value) || value.format !== format || value.version !== 1 || !isRecord(value.watched)) {
      throw new Error('Choose a profile exported from Road to Doomsday.')
    }
    const imported = readDoomsdayPreferences(value.preferences)
    const watched = Object.fromEntries(Object.entries(value.watched).flatMap(([id, timestamp]) => {
      if (!doomsdayWatchedIds.has(id)) return []
      if (typeof timestamp !== 'string' || !Number.isFinite(Date.parse(timestamp))) {
        throw new Error('The Doomsday profile contains an invalid watched date.')
      }
      return [[id, new Date(timestamp).toISOString()]]
    }))
    const entries = Object.fromEntries(Object.entries(imported.entries)
      .filter(([id]) => doomsdayProfileIds.has(id))
      .map(([id, details]) => [id, Object.hasOwn(watched, id) ? { ...details, skipped: undefined } : details]))
    replaceRoadProfile({ ...imported, entries }, watched)
  }

  function resetProfile() {
    replaceRoadProfile(defaultDoomsdayPreferences, {})
  }

  return { preferences, entryFor, updateEntry, updatePreferences, exportProfile, importProfile, resetProfile, storageUnavailable }
}
