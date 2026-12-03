import { readFileSync } from 'node:fs'
import { emblemIds } from '../src/emblems/types.ts'
import { viewingPaths } from '../src/companion/types.ts'

const errors = []
const slugs = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const catalogDir = new URL('../src/companion/catalog/', import.meta.url)

function check(valid, path, message) {
  if (!valid) errors.push(`${path}: ${message}`)
}

function array(value, path, nonEmpty = false) {
  check(Array.isArray(value) && (!nonEmpty || value.length > 0), path, nonEmpty ? 'Expected a non-empty array.' : 'Expected an array.')
  return Array.isArray(value) ? value : []
}

function index(value, path) {
  const indexed = new Map()
  for (const entry of array(value, path, true)) {
    if (!entry || typeof entry.id !== 'string' || !slugs.test(entry.id)) {
      check(false, path, 'Every record needs a lowercase slug as its ID.')
      continue
    }
    check(!indexed.has(entry.id), `${path}.${entry.id}`, 'Duplicate ID.')
    indexed.set(entry.id, entry)
  }
  return indexed
}

function fields(entry, path, keys, optional = false) {
  for (const key of keys) {
    const value = entry[key]
    if (optional && value === undefined) continue
    check(typeof value === 'string' && value.trim().length > 0, `${path}.${key}`, 'Expected non-empty text.')
  }
}

function source(value, path) {
  fields(value ?? {}, path, ['title', 'url', 'note'])
  try {
    const url = new URL(value?.url)
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error()
  } catch {
    check(false, `${path}.url`, 'Expected an HTTPS source URL without credentials.')
  }
}

function date(value, path) {
  const parsed = new Date(value)
  check(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value, path, 'Expected a valid YYYY-MM-DD release date.')
}

function references(value, target, path, nonEmpty) {
  const list = array(value, path, nonEmpty)
  check(new Set(list).size === list.length, path, 'Duplicate references.')
  for (const id of list) check(target.has(id), path, `Unknown ID ${id}.`)
}

function objects(value, path, nonEmpty) {
  return array(value, path, nonEmpty).filter((entry) => {
    const valid = !!entry && typeof entry === 'object' && !Array.isArray(entry)
    check(valid, path, 'Expected a record object.')
    return valid
  })
}

const readJson = (url) => JSON.parse(readFileSync(url, 'utf8'))
const catalog = Object.fromEntries(['productions', 'franchises', 'characters', 'connections', 'destinations'].map((name) => [
  name, index(readJson(new URL(`${name}.json`, catalogDir)), name),
]))
const { productions, franchises, characters, connections, destinations } = catalog
const existingCharacters = new Set(readJson(new URL('../src/data/characters.json', import.meta.url)).map(({ id }) => id))

for (const [name, entries] of Object.entries(catalog)) {
  for (const [id, entry] of entries) {
    const path = `${name}.${id}`
    source(entry.source, `${path}.source`)
    if (entry.emblemId !== undefined) check(emblemIds.includes(entry.emblemId), `${path}.emblemId`, 'Unknown emblem ID.')
    fields(entry, path, ['spoilerDetail'], true)
  }
}

for (const [id, entry] of productions) {
  const path = `productions.${id}`
  fields(entry, path, ['title'])
  date(entry.releaseDate, `${path}.releaseDate`)
  check(['film', 'series'].includes(entry.format), `${path}.format`, 'Expected film or series.')
  check(['listed', 'estimate'].includes(entry.runtimeKind), `${path}.runtimeKind`, 'Expected listed or estimate.')
  check(Number.isInteger(entry.runtimeMinutes) && entry.runtimeMinutes > 0, `${path}.runtimeMinutes`, 'Expected a positive number of whole minutes.')
  if (entry.format === 'series') fields(entry, path, ['scope'])
  else fields(entry, path, ['scope'], true)
}

for (const [id, entry] of franchises) {
  const path = `franchises.${id}`
  fields(entry, path, ['name', 'pageTitle', 'summary', 'watchOrderNote'])
  check(['franchise', 'timeline', 'reality'].includes(entry.kind), `${path}.kind`, 'Expected franchise, timeline, or reality.')
  references(entry.productionIds, productions, `${path}.productionIds`, true)
  references(entry.characterIds, characters, `${path}.characterIds`)
  if (entry.spoilerCharacterIds !== undefined) {
    references(entry.spoilerCharacterIds, new Set(Array.isArray(entry.characterIds) ? entry.characterIds : []), `${path}.spoilerCharacterIds`)
  }
  if (entry.faq !== undefined) {
    for (const question of objects(entry.faq, `${path}.faq`)) {
      fields(question, `${path}.faq`, ['question', 'answer'])
      fields(question, `${path}.faq`, ['spoilerDetail'], true)
    }
  }
}

for (const [id, entry] of characters) {
  const path = `characters.${id}`
  fields(entry, path, ['name', 'summary'])
  references(entry.productionIds, productions, `${path}.productionIds`)
  if (entry.archiveCharacterId !== undefined) {
    check(existingCharacters.has(entry.archiveCharacterId), `${path}.archiveCharacterId`, 'Unknown archive dossier ID.')
  }
}

for (const [id, entry] of connections) {
  const path = `connections.${id}`
  fields(entry, path, ['title', 'summary'])
  check(['branch', 'crossover', 'adaptation'].includes(entry.kind), `${path}.kind`, 'Expected branch, crossover, or adaptation.')
  references([entry.from, entry.to], franchises, `${path}.endpoints`)
  references(entry.productionIds, productions, `${path}.productionIds`, true)
}

check(destinations.has('avengers-doomsday'), 'destinations', 'The flagship Doomsday guide must exist.')
for (const [id, entry] of destinations) {
  const path = `destinations.${id}`
  fields(entry, path, ['name', 'pageTitle', 'summary'])
  date(entry.releaseDate, `${path}.releaseDate`)
  references(entry.franchiseIds, franchises, `${path}.franchiseIds`, true)
  const recommendations = objects(entry.recommendations, `${path}.recommendations`, true)
  references(recommendations.map(({ productionId }) => productionId), productions, `${path}.recommendations.productionId`)
  check(recommendations.some(({ tier }) => tier === 'essential'), `${path}.recommendations`, 'An essential path needs at least one title.')
  for (const item of recommendations) {
    const itemPath = `${path}.recommendations.${item.productionId}`
    fields(item, itemPath, ['reason'])
    fields(item, itemPath, ['spoilerDetail'], true)
    check(viewingPaths.includes(item.tier), `${itemPath}.tier`, 'Expected essential, recommended, or completionist.')
    if (item.officialPrerequisite !== undefined) source(item.officialPrerequisite, `${itemPath}.officialPrerequisite`)
  }
  const returning = objects(entry.returning, `${path}.returning`)
  references(returning.map(({ characterId }) => characterId), characters, `${path}.returning.characterId`)
  for (const actor of returning) {
    fields(actor, `${path}.returning.${actor.characterId}`, ['actor'])
    fields(actor, `${path}.returning.${actor.characterId}`, ['roleLabel'], true)
    source(actor.source, `${path}.returning.${actor.characterId}.source`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Validated ${productions.size} productions, ${franchises.size} guides, ${characters.size} characters, ${connections.size} connections, and ${destinations.size} destinations.`)
}
