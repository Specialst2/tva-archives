import catalog from './catalog.json'
import { pathIds } from './types'
import type { PathId, Production } from './types'

interface RoadCatalog {
  productions: Production[]
  watchlists: Record<PathId, string[]>
  officialSource?: string
}

const data: RoadCatalog = catalog as RoadCatalog
const byId = new Map(data.productions.map((production) => [production.id, production]))

export const doomsdayPaths = Object.fromEntries(pathIds.map((path) => [
  path, data.watchlists[path].map((id) => byId.get(id)!),
])) as Record<PathId, Production[]>

export const officialSource = data.officialSource

export function profileId(production: Production) {
  return production.archiveId ?? production.id
}

export function watchedIds(production: Production) {
  return production.archiveIds ?? [profileId(production)]
}

export const doomsdayProfileIds = new Set(data.productions.map(profileId))
export const doomsdayWatchedIds = new Set(data.productions.flatMap(watchedIds))
