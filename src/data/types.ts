export interface Source {
  title: string
  url: string
  note: string
}

export interface Production {
  id: string
  title: string
  year: number
  source: Source
}

export type Chronology = 'confirmed' | 'uncertain' | 'outside-time'

export interface ArchiveEvent {
  id: string
  title: string
  summary: string
  description: string
  dateLabel: string
  /** Approximate axis position in years. Null places the record outside the dated axis. */
  year: number | null
  chronology: Chronology
  universeId: string
  characterIds: string[]
  productionIds: string[]
  sources: Source[]
  spoiler: boolean
}

export interface Character {
  id: string
  name: string
  aliases: string[]
  summary: string
  description: string
  originUniverseId: string | null
  variantIds: string[]
  eventIds: string[]
  productionIds: string[]
  status: string
  statusAsOf: string
  sources: Source[]
  spoiler: boolean
}

export interface Universe {
  id: string
  name: string
  designation: string
  designationType: 'official' | 'archive-label'
  kind: 'primary' | 'branch' | 'outside'
  summary: string
  description: string
  /** The registry parent and branch-point label apply only when known. */
  parentId: string | null
  branchYear: number | null
  characterIds: string[]
  eventIds: string[]
  productionIds: string[]
  sources: Source[]
  spoiler: boolean
}

export interface ArchiveData {
  events: ArchiveEvent[]
  characters: Character[]
  universes: Universe[]
  productions: Production[]
}
