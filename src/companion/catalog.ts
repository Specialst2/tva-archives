import productions from './catalog/productions.json' with { type: 'json' }
import franchises from './catalog/franchises.json' with { type: 'json' }
import characters from './catalog/characters.json' with { type: 'json' }
import connections from './catalog/connections.json' with { type: 'json' }
import destinations from './catalog/destinations.json' with { type: 'json' }
import type { CompanionCatalog } from './types'

/** Domain values and references are checked by npm run validate:companion. */
export const catalog = { productions, franchises, characters, connections, destinations } as CompanionCatalog
export const productionById = new Map(catalog.productions.map((production) => [production.id, production]))
export const franchiseById = new Map(catalog.franchises.map((franchise) => [franchise.id, franchise]))
export const characterById = new Map(catalog.characters.map((character) => [character.id, character]))
export const destinationById = new Map(catalog.destinations.map((destination) => [destination.id, destination]))
