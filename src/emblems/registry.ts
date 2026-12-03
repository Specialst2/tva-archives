import { coreEmblems } from './CoreArt'
import { arcaneEmblems } from './ArcaneArt'
import { teamEmblems } from './TeamArt'
import { emblemIds } from './types'
import type { EmblemDefinition, EmblemId } from './types'

export const emblems = {
  ...coreEmblems,
  ...arcaneEmblems,
  ...teamEmblems,
} satisfies Record<EmblemId, EmblemDefinition>

export function isEmblemId(value: string | null): value is EmblemId {
  return value !== null && emblemIds.some((id) => id === value)
}
