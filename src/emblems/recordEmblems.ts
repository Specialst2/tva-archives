import type { ArchiveEvent } from '../data/types'
import type { EmblemId } from './types'

const characterEmblems = new Map<string, EmblemId>([
  ['tony-stark', 'iron-man'],
  ['steve-rogers', 'captain-america'],
  ['thor', 'thor'],
  ['bruce-banner', 'hulk'],
  ['natasha-romanoff', 'black-widow'],
  ['carol-danvers', 'captain-marvel'],
  ['stephen-strange', 'doctor-strange'],
  ['wanda-maximoff', 'scarlet-witch'],
  ['wanda-838', 'scarlet-witch'],
  ['loki', 'loki'],
  ['loki-variant', 'loki'],
  ['classic-loki', 'loki'],
  ['sylvie', 'loki'],
])

const fieldReportEmblems = new Map<string, EmblemId>([
  ['battle-of-new-york', 'avengers'],
  ['destruction-of-sokovia', 'avengers'],
  ['battle-of-earth', 'avengers'],
  ['defense-of-xandar', 'guardians-of-the-galaxy'],
  ['battle-of-wakanda', 'black-panther'],
])

export function characterEmblem(id: string) {
  return characterEmblems.get(id)
}

export function reportEmblem(id: string) {
  return fieldReportEmblems.get(id)
}

export function eventEmblems(event: ArchiveEvent): EmblemId[] {
  const ids = new Set<EmblemId>()
  const reportEmblem = fieldReportEmblems.get(event.id)
  if (reportEmblem) ids.add(reportEmblem)
  for (const id of event.characterIds) {
    const emblem = characterEmblem(id)
    if (emblem) ids.add(emblem)
  }
  return [...ids]
}
