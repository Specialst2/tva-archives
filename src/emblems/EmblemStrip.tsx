import { Emblem } from './Emblem'
import { emblems } from './registry'
import type { EmblemId } from './types'

export function EmblemStrip({ ids }: { ids: readonly EmblemId[] }) {
  if (ids.length === 0) return null

  return (
    <ul className="emblem-strip" aria-label="Field report emblems">
      {ids.map((id) => (
        <li key={id}>
          <Emblem id={id} size={30} decorative />
          <span>{emblems[id].name}</span>
        </li>
      ))}
    </ul>
  )
}
