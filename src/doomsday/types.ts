export const pathIds = ['essentials', 'mcu', 'beyond'] as const
export type PathId = typeof pathIds[number]
export const ratingMax = 20

export const pathNames: Record<PathId, string> = {
  essentials: 'Doomsday Essentials',
  mcu: 'The MCU Journey',
  beyond: 'Beyond the MCU',
}

export interface Production {
  id: string
  archiveId?: string
  archiveIds?: string[]
  title: string
  year: number
  releaseDate?: string
  category: string
  franchise: string
  phase?: string
  format?: 'film' | 'series'
  runtimeMinutes: number | null
  runtimeKind?: 'estimate'
  description: string
  whyItMatters: string
}

export type ViewingStatus = 'unwatched' | 'watched' | 'skipped'

export interface ViewingEntry {
  status: ViewingStatus
  rating?: number
  favorite?: boolean
  notes?: string
}

export type Screening =
  | { mode: 'default' | 'us' | 'uk' }
  | { mode: 'personal'; date: string; time: string }

export interface PersonalDetails {
  skipped?: true
  rating?: number
  favorite?: true
  notes?: string
}

export interface DoomsdayPreferences {
  screening: Screening
  dailyMinutes: number
  path: PathId
  ratingScale: typeof ratingMax
  entries: Record<string, PersonalDetails>
}
