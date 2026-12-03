import { readFileSync } from 'node:fs'

const errors = []
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const dataDir = new URL('../src/data/', import.meta.url)
const datasets = ['events', 'characters', 'universes', 'productions']
const records = {}
const indexes = {}

function error(path, message) {
  errors.push(`${path}: ${message}`)
}

function object(value, path) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value
  error(path, 'Expected an object.')
  return {}
}

function array(value, path) {
  if (Array.isArray(value)) return value
  error(path, 'Expected an array.')
  return []
}

function text(value, path) {
  if (typeof value !== 'string' || !value.trim()) error(path, 'Expected non-empty text.')
}

function year(value, path, nullable = false) {
  if (nullable && value === null) return
  if (!Number.isInteger(value)) error(path, 'Expected a whole year.')
}

function oneOf(value, options, path) {
  if (!options.includes(value)) error(path, `Expected one of ${options.join(', ')}.`)
}

function recordText(entry, path, fields) {
  for (const key of fields) text(entry[key], `${path}.${key}`)
}

function source(value, path) {
  const entry = object(value, path)
  recordText(entry, path, ['title', 'url', 'note'])
  try {
    const url = new URL(entry.url)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error()
  } catch {
    error(`${path}.url`, 'Expected an HTTPS source URL without credentials.')
  }
}

function reference(value, index, path, nullable = false) {
  if (nullable && value === null) return
  if (!indexes[index].has(value)) error(path, `Unknown ${index} ID "${value}".`)
}

function references(value, index, path) {
  const ids = array(value, path)
  if (new Set(ids).size !== ids.length) error(path, 'Duplicate record references.')
  ids.forEach((id, n) => reference(id, index, `${path}[${n}]`))
}

function isLinked(list, id) {
  return Array.isArray(list) && list.includes(id)
}

function withSources(entry, path) {
  const sources = array(entry.sources, `${path}.sources`)
  if (!sources.length) error(`${path}.sources`, 'At least one source is required.')
  sources.forEach((entry, n) => source(entry, `${path}.sources[${n}]`))
  if (typeof entry.spoiler !== 'boolean') error(`${path}.spoiler`, 'Expected a boolean.')
}

for (const dataset of datasets) {
  let values
  try {
    values = JSON.parse(readFileSync(new URL(`${dataset}.json`, dataDir), 'utf8'))
  } catch (cause) {
    error(dataset, cause.message)
  }
  records[dataset] = array(values, dataset).map((value, n) => object(value, `${dataset}[${n}]`))
  const index = new Map()
  indexes[dataset] = index
  records[dataset].forEach((entry, n) => {
    if (typeof entry.id !== 'string' || !slug.test(entry.id)) {
      error(`${dataset}[${n}].id`, 'Use a lowercase URL slug.')
    } else {
      if (index.has(entry.id)) error(dataset, `Duplicate ID "${entry.id}".`)
      index.set(entry.id, entry)
    }
  })
}

if (records.events.length < 20) error('events', 'The alpha requires at least 20 events.')
if (records.characters.length < 10) error('characters', 'The alpha requires at least 10 characters.')
if (records.universes.filter((entry) => entry.kind === 'primary').length !== 1) {
  error('universes', 'Exactly one universe must be the primary timeline.')
}

for (const entry of records.events) {
  const path = `events.${entry.id}`
  recordText(entry, path, ['title', 'summary', 'description', 'dateLabel'])
  oneOf(entry.chronology, ['confirmed', 'uncertain', 'outside-time'], `${path}.chronology`)
  year(entry.year, `${path}.year`, entry.chronology !== 'confirmed')
  if (entry.chronology === 'outside-time' && entry.year !== null) {
    error(`${path}.year`, 'Outside-time records must use null.')
  }
  reference(entry.universeId, 'universes', `${path}.universeId`)
  references(entry.characterIds, 'characters', `${path}.characterIds`)
  references(entry.productionIds, 'productions', `${path}.productionIds`)
  withSources(entry, path)

  const universe = indexes.universes.get(entry.universeId)
  if (universe && !isLinked(universe.eventIds, entry.id)) {
    error(`${path}.universeId`, 'The linked universe must list this event.')
  }
  for (const character of records.characters) {
    if (isLinked(entry.characterIds, character.id) !== isLinked(character.eventIds, entry.id)) {
      error(`${path}.characterIds`, `The link to ${character.id} must be reciprocal.`)
    }
  }
}

for (const entry of records.characters) {
  const path = `characters.${entry.id}`
  recordText(entry, path, ['name', 'summary', 'description', 'status', 'statusAsOf'])
  array(entry.aliases, `${path}.aliases`).forEach((alias, n) => text(alias, `${path}.aliases[${n}]`))
  reference(entry.originUniverseId, 'universes', `${path}.originUniverseId`, true)
  references(entry.variantIds, 'characters', `${path}.variantIds`)
  references(entry.eventIds, 'events', `${path}.eventIds`)
  references(entry.productionIds, 'productions', `${path}.productionIds`)
  withSources(entry, path)
  for (const variant of records.characters) {
    if (!isLinked(entry.variantIds, variant.id)) continue
    if (variant.id === entry.id || !isLinked(variant.variantIds, entry.id)) {
      error(`${path}.variantIds`, `Variant ${variant.id} must be another record that links back.`)
    }
  }
}

for (const entry of records.universes) {
  const path = `universes.${entry.id}`
  recordText(entry, path, ['name', 'designation', 'summary', 'description'])
  oneOf(entry.designationType, ['official', 'archive-label'], `${path}.designationType`)
  oneOf(entry.kind, ['primary', 'branch', 'outside'], `${path}.kind`)
  reference(entry.parentId, 'universes', `${path}.parentId`, true)
  year(entry.branchYear, `${path}.branchYear`, true)
  references(entry.characterIds, 'characters', `${path}.characterIds`)
  references(entry.eventIds, 'events', `${path}.eventIds`)
  references(entry.productionIds, 'productions', `${path}.productionIds`)
  withSources(entry, path)
  if (entry.kind !== 'branch' && (entry.branchYear !== null || entry.parentId !== null)) {
    error(path, 'Set the parent and branch year only on alternate realities.')
  }
  if (entry.branchYear !== null && entry.parentId === null) {
    error(`${path}.branchYear`, 'A dated branch point requires a parent reality.')
  }
  const ancestors = new Set([entry.id])
  let parent = indexes.universes.get(entry.parentId)
  while (parent) {
    if (ancestors.has(parent.id)) {
      error(`${path}.parentId`, 'Reality ancestry must be acyclic.')
      break
    }
    ancestors.add(parent.id)
    parent = indexes.universes.get(parent.parentId)
  }
  for (const event of records.events) {
    if (isLinked(entry.eventIds, event.id) && event.universeId !== entry.id) {
      error(`${path}.eventIds`, `${event.id} belongs to ${event.universeId}.`)
    }
  }
}

for (const entry of records.productions) {
  const path = `productions.${entry.id}`
  text(entry.title, `${path}.title`)
  year(entry.year, `${path}.year`)
  source(entry.source, `${path}.source`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Validated ${datasets.map((name) => `${records[name].length} ${name}`).join(', ')}.`)
}
