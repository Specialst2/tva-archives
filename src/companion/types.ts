import type { Source } from '../data/types'
import type { EmblemId } from '../emblems/types'

export const viewingPaths = ['essential', 'recommended', 'completionist'] as const
export type ViewingPath = typeof viewingPaths[number]

export interface CompanionProduction {
  id: string
  title: string
  /** US theatrical release or streaming debut, unless the source note says otherwise. */
  releaseDate: string
  runtimeMinutes: number
  runtimeKind: 'listed' | 'estimate'
  format: 'film' | 'series'
  /** Exact viewing scope for a series or an extended cut. */
  scope?: string
  source: Source
}

export interface GuideQuestion {
  question: string
  answer: string
  spoilerDetail?: string
}

export interface FranchiseGuide {
  id: string
  name: string
  /** Describes the node in the map without assigning an Earth number. */
  kind: 'franchise' | 'timeline' | 'reality'
  pageTitle: string
  summary: string
  watchOrderNote: string
  faq?: GuideQuestion[]
  productionIds: string[]
  characterIds: string[]
  /** Appearances that are themselves plot reveals for this guide. */
  spoilerCharacterIds?: string[]
  emblemId?: EmblemId
  source: Source
}

export interface CompanionConnection {
  id: string
  from: string
  to: string
  kind: 'branch' | 'crossover' | 'adaptation'
  title: string
  summary: string
  spoilerDetail?: string
  productionIds: string[]
  source: Source
}

export interface CompanionCharacter {
  id: string
  name: string
  summary: string
  spoilerDetail?: string
  /** Existing main archive dossier, when one covers this interpretation. */
  archiveCharacterId?: string
  emblemId?: EmblemId
  productionIds: string[]
  source: Source
}

export interface ViewingRecommendation {
  productionId: string
  /** The shortest path that includes this title. */
  tier: ViewingPath
  reason: string
  spoilerDetail?: string
  /** Only present if a primary source explicitly calls this a prerequisite. */
  officialPrerequisite?: Source
}

export interface ReturningCharacter {
  characterId: string
  actor: string
  /** Announced role name when an earlier version supplies the viewing context. */
  roleLabel?: string
  source: Source
}

export interface ViewingDestination {
  id: string
  name: string
  pageTitle: string
  releaseDate: string
  summary: string
  franchiseIds: string[]
  recommendations: ViewingRecommendation[]
  returning: ReturningCharacter[]
  source: Source
}

export interface CompanionCatalog {
  productions: CompanionProduction[]
  franchises: FranchiseGuide[]
  characters: CompanionCharacter[]
  connections: CompanionConnection[]
  destinations: ViewingDestination[]
}

export interface ViewingPlan {
  destinationId: string
  path: ViewingPath
  /** Null means no total time limit. */
  budgetMinutes: number | null
  dailyMinutes: number
}

export interface ViewingProfile {
  /** Production ID to most recent watched date in ISO format. */
  watched: Record<string, string>
  favorites: string[]
  plan: ViewingPlan
  doomsday?: import('../doomsday/types').DoomsdayPreferences
}
