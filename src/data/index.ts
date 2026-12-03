import characters from './characters.json'
import events from './events.json'
import productions from './productions.json'
import universes from './universes.json'
import type { ArchiveData } from './types'

// The build validates the JSON against the archive schema before bundling it.
export const archiveData = { characters, events, productions, universes } as ArchiveData
