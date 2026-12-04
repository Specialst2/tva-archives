import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { viewingPaths } from './types'
import type { ViewingPlan, ViewingProfile } from './types'
import { readDoomsdayPreferences } from '../doomsday/preferences'

export const profileStorageKey = 'tva-archives.viewing-profile.v1'
export const defaultViewingPlan: ViewingPlan = {
  destinationId: 'avengers-doomsday', path: 'essential', budgetMinutes: null, dailyMinutes: 120,
}
const emptyProfile: ViewingProfile = { watched: {}, favorites: [], plan: defaultViewingPlan }
const profileFormat = 'tva-archives.viewing-profile'
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function isMinutes(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

function parseProfile(value: unknown): ViewingProfile {
  if (!record(value) || !record(value.watched) || !Array.isArray(value.favorites) || !record(value.plan)) {
    throw new Error('The file does not contain a valid viewing profile.')
  }
  const { watched, favorites, plan } = value
  const history = Object.fromEntries(Object.entries(watched).map(([id, timestamp]) => {
    if (!slug.test(id) || typeof timestamp !== 'string' || !Number.isFinite(Date.parse(timestamp))) {
      throw new Error('The profile contains an invalid viewing history entry.')
    }
    return [id, new Date(timestamp).toISOString()]
  }))
  if (!favorites.every((id) => typeof id === 'string' && slug.test(id))) {
    throw new Error('The profile contains an invalid favorite franchise.')
  }
  if (typeof plan.destinationId !== 'string' || !slug.test(plan.destinationId)
    || !viewingPaths.some((path) => path === plan.path)
    || (plan.budgetMinutes !== null && !isMinutes(plan.budgetMinutes, 0, 60 * 24 * 365))
    || !isMinutes(plan.dailyMinutes, 1, 60 * 24)) {
    throw new Error('The file contains an invalid viewing plan.')
  }
  return {
    watched: history,
    favorites: [...new Set(favorites)],
    plan: {
      destinationId: plan.destinationId,
      path: plan.path as ViewingPlan['path'],
      budgetMinutes: plan.budgetMinutes,
      dailyMinutes: plan.dailyMinutes,
    },
    ...(value.doomsday === undefined ? {} : { doomsday: readDoomsdayPreferences(value.doomsday) }),
  }
}

function readProfile(): ViewingProfile {
  try { return parseProfile(JSON.parse(localStorage.getItem(profileStorageKey) ?? 'null')) }
  catch { return emptyProfile }
}

export function exportViewingProfile(profile: ViewingProfile, spoilers: boolean) {
  return JSON.stringify({ format: profileFormat, version: 1, profile, preferences: { spoilers } }, null, 2)
}

export function importViewingProfile(contents: string) {
  const value: unknown = JSON.parse(contents)
  if (!record(value) || value.format !== profileFormat || value.version !== 1
    || !record(value.preferences) || typeof value.preferences.spoilers !== 'boolean') {
    throw new Error('Choose a viewing profile exported from TVA Archives.')
  }
  return { profile: parseProfile(value.profile), spoilers: value.preferences.spoilers }
}

interface ProfileContext {
  profile: ViewingProfile
  setWatched: (id: string, watched: boolean) => void
  toggleFavorite: (id: string) => void
  updatePlan: (updates: Partial<ViewingPlan>) => void
  replaceProfile: (profile: ViewingProfile) => void
  updateProfile: (update: (current: ViewingProfile) => ViewingProfile) => void
  resetProfile: () => void
  storageUnavailable: boolean
}

const ViewingProfileContext = createContext<ProfileContext | null>(null)

export function ViewingProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(readProfile)
  const [storageUnavailable, setStorageUnavailable] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(profileStorageKey, JSON.stringify(profile)) }
    catch { setStorageUnavailable(true) }
  }, [profile])

  const context = useMemo<ProfileContext>(() => ({
    profile,
    setWatched(id, watched) {
      const timestamp = new Date().toISOString()
      setProfile((current) => {
        if (Object.hasOwn(current.watched, id) === watched) return current
        const history = { ...current.watched }
        if (watched) history[id] = timestamp
        else delete history[id]
        const details = current.doomsday?.entries[id]
        if (!watched || !current.doomsday || !details?.skipped) return { ...current, watched: history }
        return {
          ...current,
          watched: history,
          doomsday: {
            ...current.doomsday,
            entries: { ...current.doomsday.entries, [id]: { ...details, skipped: undefined } },
          },
        }
      })
    },
    toggleFavorite(id) {
      setProfile((current) => ({
        ...current,
        favorites: current.favorites.includes(id) ? current.favorites.filter((favorite) => favorite !== id) : [...current.favorites, id],
      }))
    },
    updatePlan(updates) { setProfile((current) => ({ ...current, plan: { ...current.plan, ...updates } })) },
    replaceProfile: setProfile,
    updateProfile: setProfile,
    resetProfile() { setProfile(emptyProfile) },
    storageUnavailable,
  }), [profile, storageUnavailable])

  return <ViewingProfileContext.Provider value={context}>{children}</ViewingProfileContext.Provider>
}

export function useViewingProfile() {
  const context = useContext(ViewingProfileContext)
  if (!context) throw new Error('ViewingProfileProvider is missing.')
  return context
}
