import { useId, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import {
  Archive,
  ArrowDownRight,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Fingerprint,
  Globe2,
  LockKeyhole,
  RotateCw,
  Search,
  X,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { ArchiveData, ArchiveEvent, Character, Chronology, Source, Universe } from '../data/types'
import { catalog, franchiseById } from '../companion/catalog'
import { multiversePath } from '../companion/links'
import { hrefFor, recordPath, routes } from '../routes'
import { Emblem } from '../emblems/Emblem'
import { EmblemStrip } from '../emblems/EmblemStrip'
import { characterEmblem, eventEmblems } from '../emblems/recordEmblems'
import './records.css'

type RecordKind = 'event' | 'character' | 'universe'

type RegistryRecord =
  | { kind: 'event'; item: ArchiveEvent }
  | { kind: 'character'; item: Character }
  | { kind: 'universe'; item: Universe }

interface RecordsProps {
  kind: RecordKind
  data: ArchiveData
  revealSpoilers: boolean
  onRevealSpoilers: () => void
}

const collections = {
  character: {
    title: 'Variant Database',
    description: 'Search the personnel index and turn over an illustrated folio to compare identities across realities.',
    empty: 'No dossiers match your search.',
    search: 'Search variants',
    hint: 'Name or alias',
    filter: 'Universe of origin',
    all: 'All origins',
    icon: Fingerprint,
    path: routes.variants,
  },
  event: {
    title: 'Event Archives',
    description: 'Search the reports that shaped the MCU, then follow their evidence, timelines, and connections.',
    empty: 'No events match your search.',
    search: 'Search events',
    hint: 'Title or date',
    filter: 'Timeline certainty',
    all: 'All placements',
    icon: Archive,
    path: routes.events,
  },
  universe: {
    title: 'Universe Registry',
    description: 'Compare parallel realities, their points of divergence, and places outside the dated timeline.',
    empty: 'No realities match your search.',
    search: 'Search universes',
    hint: 'Name or code',
    filter: 'Designation type',
    all: 'All designations',
    icon: Globe2,
    path: routes.universes,
  },
} as const

const chronologyLabels: Record<Chronology, string> = {
  confirmed: 'Confirmed placement',
  uncertain: 'Uncertain placement',
  'outside-time': 'Outside dated chronology',
}

const designationLabels: Record<Universe['designationType'], string> = {
  official: 'Official designation',
  'archive-label': 'Archive label',
}

const universeTypeLabels: Record<Universe['kind'], string> = {
  primary: 'Primary reality',
  branch: 'Alternate reality',
  outside: 'Outside dated chronology',
}

function getRecords(kind: RecordKind, data: ArchiveData): RegistryRecord[] {
  switch (kind) {
    case 'character':
      return data.characters.map(item => ({ kind, item }))
    case 'event':
      return data.events.map(item => ({ kind, item }))
    case 'universe':
      return data.universes.map(item => ({ kind, item }))
  }
}

function getName(record: RegistryRecord) {
  return record.kind === 'event' ? record.item.title : record.item.name
}

function getFilterOptions(kind: RecordKind, data: ArchiveData, revealSpoilers: boolean) {
  if (kind === 'event') {
    return Object.entries(chronologyLabels)
  }

  if (kind === 'universe') {
    return Object.entries(designationLabels)
  }

  const origins = new Set(data.characters.map(character => character.originUniverseId))
  const usedOrigins = data.universes.filter(universe => origins.has(universe.id))
  const options = usedOrigins
    .filter(universe => revealSpoilers || !universe.spoiler)
    .map(universe => [universe.id, universe.name])

  if (origins.has(null)) options.push(['__unknown__', 'Unconfirmed origin'])
  if (!revealSpoilers && usedOrigins.some(universe => universe.spoiler)) {
    options.push(['__protected__', 'Spoiler-protected origin'])
  }
  return options
}

function getFilterValue(record: RegistryRecord, data: ArchiveData, revealSpoilers: boolean) {
  switch (record.kind) {
    case 'character': {
      const origin = data.universes.find(universe => universe.id === record.item.originUniverseId)
      return origin?.spoiler && !revealSpoilers ? '__protected__' : origin?.id ?? '__unknown__'
    }
    case 'event':
      return record.item.chronology
    case 'universe':
      return record.item.designationType
  }
}

function getSearchText(record: RegistryRecord, data: ArchiveData, revealSpoilers: boolean) {
  const name = getName(record)
  const showDetails = revealSpoilers || !record.item.spoiler
  const productions = data.productions
    .filter(production => record.item.productionIds.includes(production.id))
    .map(production => production.title)

  switch (record.kind) {
    case 'character': {
      const foundOrigin = data.universes.find(universe => universe.id === record.item.originUniverseId)
      const origin = foundOrigin?.spoiler && !revealSpoilers ? undefined : foundOrigin
      return [
        name, ...record.item.aliases, ...productions, origin?.name, origin?.designation,
        ...(showDetails ? [record.item.summary] : []),
      ]
    }
    case 'event':
      return [
        name, ...productions, record.item.dateLabel,
        ...(showDetails ? [record.item.summary] : []),
      ]
    case 'universe':
      return [
        name, ...productions, record.item.designation,
        ...(showDetails ? [record.item.summary] : []),
      ]
  }
}

function MetadataTag({ record }: { record: RegistryRecord }) {
  if (record.kind === 'event') {
    return (
      <span className="registry-tag" data-tone={record.item.chronology}>
        {chronologyLabels[record.item.chronology]}
      </span>
    )
  }

  if (record.kind === 'universe') {
    return (
      <span className="registry-tag" data-tone={record.item.designationType}>
        {designationLabels[record.item.designationType]}
      </span>
    )
  }

  return null
}

type CharacterRecord = Extract<RegistryRecord, { kind: 'character' }>
type EventRecord = Extract<RegistryRecord, { kind: 'event' }>
type UniverseRecord = Extract<RegistryRecord, { kind: 'universe' }>

function PlateArt({ character }: { character: Character }) {
  const pattern = useId()
  const emblem = characterEmblem(character.id)
  if (emblem) return <Emblem className="plate-art" id={emblem} size={240} decorative />

  const isRefraction = ['gamora', 'gamora-variant'].includes(character.id)
  const isInstrument = ['he-who-remains', 'victor-timely', 'mobius'].includes(character.id)
  return (
    <svg className="plate-art" viewBox="0 0 300 300" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={pattern} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.15" fill="var(--ink)" />
        </pattern>
      </defs>
      <circle cx="150" cy="150" r="118" fill="var(--paper-light)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="150" cy="150" r="106" fill={`url(#${pattern})`} opacity=".28" />
      <path d="M150 14v272M14 150h272M53 53l194 194M53 247 247 53" stroke="var(--ink)" strokeWidth="1" opacity=".45" />
      <circle cx="150" cy="150" r="128" stroke="var(--ink)" strokeWidth="3" strokeDasharray="2 8" />
      {isRefraction ? (
        <g stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round">
          <path d="m150 44 82 50 20 74-62 83-94-8-54-73 21-80z" fill="var(--rust)" />
          <path d="m150 44 21 92 81 32-81 10-75 65 16-84-49-69 83 34z" fill="var(--paper-light)" />
          <path d="m171 136-25-12-34 35 59 19z" fill="var(--ink)" />
          <path d="m232 94-61 42 81 32m-62 83-19-73-75 65" strokeWidth="3" />
        </g>
      ) : isInstrument ? (
        <g stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round">
          <path d="m150 45 31 27 41-1 6 41 30 30-24 34 1 42-43 7-32 29-31-29-43 1-7-43-32-31 28-32 1-41 41-6z" fill="var(--rust)" />
          <circle cx="151" cy="150" r="66" fill="var(--ochre)" />
          <circle cx="151" cy="150" r="38" fill="var(--ink)" />
          <path d="m98 173 90-79-26 48 33 6-76 68 24-49z" fill="var(--paper-light)" />
        </g>
      ) : (
        <g stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round">
          <path d="m150 49 91 82-34 100-57 22-57-22-34-100z" fill="var(--ink)" />
          <path d="m150 57 82 76-81 43-83-43z" fill="var(--ochre)" />
          <path d="m151 176 81-43-30 87-51 25z" fill="var(--rust)" />
          <path d="m151 176-83-43 30 87 53 25z" fill="var(--temporal)" />
          <path d="m150 86 14 37 42 13-43 13-13 37-14-37-42-13 42-13z" fill="var(--paper-light)" />
        </g>
      )}
      <path d="M33 72h22m-11-11v22m201 154h22m-11-11v22m-13-185h15m-7-7v14M46 236h13m-7-6v13" stroke="var(--ink)" strokeWidth="3" />
    </svg>
  )
}

function VariantFolio({
  record, data, revealSpoilers, previous, next, onSelect,
}: {
  record: CharacterRecord
  data: ArchiveData
  revealSpoilers: boolean
  previous?: () => void
  next?: () => void
  onSelect: (id: string) => void
}) {
  const [reverseId, setReverseId] = useState<string | null>(null)
  const folioId = useId()
  const character = record.item
  const flipped = reverseId === character.id
  const origin = data.universes.find(universe => universe.id === character.originUniverseId)
  const originRestricted = origin?.spoiler && !revealSpoilers
  const knownVariants = data.characters.filter(related => character.variantIds.includes(related.id))
  const restricted = character.spoiler && !revealSpoilers

  function tiltFolio(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--folio-x', `${((event.clientY - top) / height - .5) * -5}deg`)
    event.currentTarget.style.setProperty('--folio-y', `${((event.clientX - left) / width - .5) * 7}deg`)
  }

  return (
    <section className="variant-folio" aria-label="Collectible dossier">
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {character.name} · {flipped ? 'Personnel notes' : 'Personnel dossier'}
      </p>
      <div className="folio-deck" onPointerMove={tiltFolio} onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--folio-x')
        event.currentTarget.style.removeProperty('--folio-y')
      }}>
        <article className="collectible" id={folioId}>
          <header className="collectible-top">
            <span>{flipped ? 'Personnel notes' : 'Personnel dossier'}</span>
            <span>{originRestricted ? 'Origin protected' : origin?.designation ?? 'Unknown origin'}</span>
          </header>
          {flipped ? (
            <div className="collectible-reverse" key={character.id + "-reverse"}>
              <h2>{character.name}</h2>
              <dl>
                <div><dt>Known aliases</dt><dd>{character.aliases.join(', ') || 'No aliases recorded'}</dd></div>
                <div><dt>Universe of origin</dt><dd>{originRestricted ? 'Spoiler-protected origin' : origin?.name ?? 'Unconfirmed'}</dd></div>
              </dl>
              <p>{restricted ? 'The full dossier contains plot details. Open it to review the spoiler warning.' : character.summary}</p>
            </div>
          ) : (
            <div className="collectible-front" key={character.id + "-front"}>
              <PlateArt character={character} />
              <div className="collectible-name">
                <h2>{character.name}</h2>
                <p>Original symbolic illustration</p>
              </div>
            </div>
          )}
        </article>
      </div>
      <div className="folio-controls" aria-label="Dossier controls">
        <button type="button" aria-label="Previous character" disabled={!previous} onClick={() => { setReverseId(null); previous?.() }}><ChevronLeft aria-hidden="true" size={18} /></button>
        <button type="button" aria-controls={folioId} aria-pressed={flipped} onClick={() => setReverseId(flipped ? null : character.id)}>
          <RotateCw aria-hidden="true" size={15} /> Flip dossier
        </button>
        <button type="button" aria-label="Next character" disabled={!next} onClick={() => { setReverseId(null); next?.() }}><ChevronRight aria-hidden="true" size={18} /></button>
      </div>
      {!restricted && knownVariants.length > 0 && (
        <div className="folio-variants">
          <span>Preview a related variant</span>
          <div>{knownVariants.map(variant => (
            <button key={variant.id} type="button" onClick={() => onSelect(variant.id)}>{variant.name}</button>
          ))}</div>
        </div>
      )}
      <Link className="registry-button folio-open" to={recordPath.character(character.id)}>Open full dossier <ArrowUpRight aria-hidden="true" size={17} /></Link>
    </section>
  )
}

function EventSpotlight({ event }: { event: ArchiveEvent }) {
  return (
    <section className="event-spotlight" aria-label="Featured report">
      <div className="event-spotlight-art" aria-hidden="true">
        <svg viewBox="0 0 600 445" preserveAspectRatio="xMidYMid slice" focusable="false">
          <defs>
            <pattern id="report-halftone" width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="var(--ink)" />
            </pattern>
          </defs>
          <path d="M0 0h600v445H0z" fill="url(#report-halftone)" opacity=".42" />
          <ellipse cx="339" cy="195" rx="210" ry="144" fill="var(--ochre)" stroke="var(--ink)" strokeWidth="4" transform="rotate(-18 339 195)" />
          <path d="m-10 260 181-61-54-18 151-33-30-18 171-19-41 37 88 3-155 51-41-10-144 54 40-32z" fill="var(--paper-light)" stroke="var(--ink)" strokeWidth="4" />
          <path d="M0 384h33v-79h27v58h48V247h39v41h21v77h44v-70h36v76h38V235h19v-29h31v41h30v101h56v-90h45v99h39V210h26v-38h14v38h20v138h34v96H0z" fill="var(--ink)" />
          <path d="M139 287v71m158-81v68m24-65v73m213-113v112m-14-48v59" stroke="var(--paper-light)" strokeWidth="3" strokeDasharray="9 8" opacity=".8" />
          <path d="M523 37h35m-17-17v35M412 86h24m-12-12v24M189 96h25m-13-12v24" fill="none" stroke="var(--ink)" strokeWidth="3" />
        </svg>
        <span>{event.dateLabel}</span>
      </div>
      <div className="event-spotlight-copy">
        <p className="registry-kicker">Featured report</p>
        <h2>{event.title}</h2>
        <p>{event.summary}</p>
        <Link className="registry-button" to={recordPath.event(event.id)}>Open report <ArrowUpRight aria-hidden="true" size={17} /></Link>
      </div>
    </section>
  )
}

function RealityArtwork() {
  return (
    <svg className="reality-artwork" viewBox="0 0 320 220" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="atlas-dot" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="var(--ink)" />
        </pattern>
      </defs>
      <path d="M0 0h320v220H0z" fill="url(#atlas-dot)" opacity=".32" />
      <g transform="rotate(-18 156 110)" stroke="var(--ink)" strokeWidth="3">
        <ellipse cx="156" cy="110" rx="146" ry="42" />
        <ellipse cx="156" cy="110" rx="129" ry="69" strokeDasharray="4 7" />
        <circle cx="156" cy="110" r="65" fill="var(--paper-light)" />
        <ellipse cx="156" cy="110" rx="27" ry="65" />
        <ellipse cx="156" cy="110" rx="52" ry="65" />
        <path d="M94 92h124M92 123h128m-110 27h93m-89-83h84" />
        <circle cx="28" cy="89" r="12" fill="var(--rust)" />
        <circle cx="281" cy="125" r="18" fill="var(--ochre)" />
      </g>
      <path d="M51 45h24m-12-12v24m200 145h25m-12-12v24m-28-177h21m-10-11v22" stroke="var(--ink)" strokeWidth="3" />
    </svg>
  )
}

function EventIndex({ records, revealSpoilers }: { records: EventRecord[]; revealSpoilers: boolean }) {
  return (
    <ol className="event-index">
      {records.map(({ item: event }) => (
        <li key={event.id}>
          <p className="event-index-date">{event.dateLabel}</p>
          <div>
            <MetadataTag record={{ kind: 'event', item: event }} />
            <h2><Link to={recordPath.event(event.id)}>{event.title}</Link></h2>
            <p>{event.spoiler && !revealSpoilers ? 'Spoiler warning on file' : event.summary}</p>
          </div>
          <ArrowUpRight aria-hidden="true" size={23} />
        </li>
      ))}
    </ol>
  )
}

function RealityIndex({ records, revealSpoilers }: { records: UniverseRecord[]; revealSpoilers: boolean }) {
  const groups = [
    { name: 'Recorded realities', entries: records.filter(({ item }) => item.kind !== 'outside') },
    { name: 'Outside dated chronology', entries: records.filter(({ item }) => item.kind === 'outside') },
  ]

  return (
    <div className="reality-index">
      {groups.filter(group => group.entries.length).map(group => (
        <section className="reality-sheet" aria-label={group.name} key={group.name}>
          <h2>{group.name}</h2>
          <ul>
            {group.entries.map(({ item: reality }) => (
              <li key={reality.id}>
                <div className="reality-metadata">
                  <MetadataTag record={{ kind: 'universe', item: reality }} />
                  <span>{reality.designation}</span>
                </div>
                <h3><Link to={recordPath.universe(reality.id)}>{reality.name}</Link></h3>
                <p>{reality.spoiler && !revealSpoilers ? 'Spoiler warning on file' : reality.summary}</p>
                <ArrowUpRight aria-hidden="true" size={22} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function RecordCatalog({ kind, data, revealSpoilers }: Omit<RecordsProps, 'onRevealSpoilers'>) {
  const [params, setParams] = useSearchParams()
  const searchRef = useRef<HTMLInputElement>(null)
  const records = getRecords(kind, data)
  const collection = collections[kind]
  const Icon = collection.icon
  const filterOptions = getFilterOptions(kind, data, revealSpoilers)
  const query = params.get('q') ?? ''
  const activeFilter = params.get('filter')
  const filter = filterOptions.some(([value]) => value === activeFilter) ? activeFilter ?? '' : ''
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const visibleRecords = records.filter(record => {
    if (filter && getFilterValue(record, data, revealSpoilers) !== filter) return false
    const searchableText = getSearchText(record, data, revealSpoilers)
      .join(' ').toLowerCase()
    return terms.every(term => searchableText.includes(term))
  })
  const visibleCharacters = visibleRecords.filter((record): record is CharacterRecord => record.kind === 'character')
  const featuredId = params.get('folio') ?? 'loki-variant'
  const featuredIndex = Math.max(0, visibleCharacters.findIndex(({ item }) => item.id === featuredId))
  const featured = visibleCharacters[featuredIndex]
  const previous = visibleCharacters[featuredIndex - 1]
  const next = visibleCharacters[featuredIndex + 1]
  const spotlight = !query && !filter && kind === 'event'
    ? data.events.find(event => event.id === 'battle-of-new-york' && (!event.spoiler || revealSpoilers))
    : undefined

  function updateSearch(updates: Record<string, string | null>) {
    setParams(current => {
      const nextParams = new URLSearchParams(current)
      for (const [key, value] of Object.entries(updates)) {
        if (value) nextParams.set(key, value)
        else nextParams.delete(key)
      }
      return nextParams
    }, { replace: true, preventScrollReset: true })
  }

  function clearSearch() {
    updateSearch({ q: null })
    searchRef.current?.focus()
  }

  function resetSearch() {
    updateSearch({ q: null, filter: null, folio: null })
    searchRef.current?.focus()
  }

  return (
    <div className="registry" data-collection={kind}>
      <header className="registry-heading">
        <div className="registry-heading-copy">
          <p className="registry-kicker"><Icon aria-hidden="true" size={17} /> {kind === 'character' ? 'Personnel index' : kind === 'event' ? 'Field reports' : 'Multiverse atlas'}</p>
          <h1>{collection.title}</h1>
          {kind !== 'character' && <p>{collection.description}</p>}
        </div>
        {kind === 'character' && <p className="variant-standfirst">{collection.description}</p>}
        {kind === 'universe' && <RealityArtwork />}
      </header>

      <section className="registry-controls" aria-label="Search and filters">
        <div className="registry-field">
          <label htmlFor="registry-search">{collection.search}</label>
          <div className="registry-search">
            <Search aria-hidden="true" size={18} />
            <input
              ref={searchRef}
              type="search"
              id="registry-search"
              placeholder={collection.hint}
              value={query}
              onChange={event => updateSearch({ q: event.target.value })}
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={clearSearch}>
                <X aria-hidden="true" size={17} />
              </button>
            )}
          </div>
        </div>
        <div className="registry-field">
          <label htmlFor="registry-filter">{collection.filter}</label>
          <select id="registry-filter" value={filter} onChange={event => updateSearch({ filter: event.target.value })}>
            <option value="">{collection.all}</option>
            {filterOptions.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </section>

      <p className="registry-results" role="status">
        {visibleRecords.length} of {records.length} {records.length === 1 ? 'record' : 'records'}
      </p>

      {spotlight && <EventSpotlight event={spotlight} />}

      {visibleRecords.length === 0 && (
        <div className="registry-empty">
          <Search aria-hidden="true" size={25} />
          <p>{collection.empty}</p>
          <button type="button" className="registry-button" onClick={resetSearch}>Reset filters</button>
        </div>
      )}

      {featured && (
        <div className="variant-spread">
          <VariantFolio
            record={featured}
            data={data}
            revealSpoilers={revealSpoilers}
            previous={previous ? () => updateSearch({ folio: previous.item.id }) : undefined}
            next={next ? () => updateSearch({ folio: next.item.id }) : undefined}
            onSelect={id => updateSearch({ q: null, filter: null, folio: id })}
          />
          <section className="variant-index" aria-label="Matching dossiers">
            <h2>Read the dossiers</h2>
            <ul>
              {visibleCharacters.map(({ item: character }) => (
                <li key={character.id} data-featured={character.id === featured.item.id}>
                  <Link to={recordPath.character(character.id)}>
                    {character.name}
                    <ArrowUpRight aria-hidden="true" size={17} />
                  </Link>
                  <button type="button" aria-pressed={character.id === featured.item.id}
                    aria-label={`Preview ${character.name} in the folio`}
                    onClick={() => updateSearch({ folio: character.id })}>
                    <ArrowRight aria-hidden="true" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
      {kind === 'event' && visibleRecords.length > 0 && <EventIndex records={visibleRecords.filter((record): record is EventRecord => record.kind === 'event')} revealSpoilers={revealSpoilers} />}
      {kind === 'universe' && visibleRecords.length > 0 && <RealityIndex records={visibleRecords.filter((record): record is UniverseRecord => record.kind === 'universe')} revealSpoilers={revealSpoilers} />}
    </div>
  )
}

function RelatedRecords({ title, records }: { title: string; records: RegistryRecord[] }) {
  if (!records.length) return null

  return (
    <section className="registry-links">
      <h2>{title}</h2>
      <ul>
        {records.map(record => {
          const emblem = record.kind === 'character' ? characterEmblem(record.item.id) : undefined
          return (
            <li key={record.item.id}>
              <Link to={recordPath[record.kind](record.item.id)}>
                <span className="emblem-record-name">
                  {emblem && <Emblem id={emblem} size={25} decorative />}
                  {getName(record)}
                </span>
                <ChevronRight aria-hidden="true" size={16} />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Sources({ sources }: { sources: Source[] }) {
  return (
    <section className="registry-sources" aria-labelledby="registry-sources-heading">
      <h2 id="registry-sources-heading">Sources</h2>
      <ul>
        {sources.map((source, index) => (
          <li key={`${source.url}-${index}`}>
            <a href={source.url}>
              {source.title}
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
            <p>{source.note}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function RecordConnections({ record, data }: { record: RegistryRecord; data: ArchiveData }) {
  const events = getRecords('event', data)
  const characters = getRecords('character', data)
  const universes = getRecords('universe', data)
  const productions = data.productions.filter(production => record.item.productionIds.includes(production.id))
  const character = record.kind === 'character' ? catalog.characters.find((item) => item.archiveCharacterId === record.item.id) : undefined
  const guide = character ? catalog.franchises.find((item) => item.characterIds.includes(character.id)) : undefined
  const universeGuide = record.kind === 'universe'
    ? (record.item.id === 'earth-616' ? franchiseById.get('main-mcu') : record.item.id === 'tva' ? franchiseById.get('loki-tva') : undefined)
    : undefined

  return (
    <aside className="registry-connections" aria-label="Connected records">
      {(guide || universeGuide) && <section className="registry-links">
        <h2>Viewing guide</h2>
        <ul>
          {guide && character && <li><Link to={`${multiversePath(guide.id)}?character=${encodeURIComponent(character.id)}#who-${character.id}`}>
            <span>Where to watch {character.name}</span><ArrowUpRight aria-hidden="true" size={16} />
          </Link></li>}
          {universeGuide && <li><Link to={multiversePath(universeGuide.id)}>
            <span>{universeGuide.name} viewing order</span><ArrowUpRight aria-hidden="true" size={16} />
          </Link></li>}
        </ul>
      </section>}
      {record.kind === 'character' && (
        <>
          <RelatedRecords title="Known variants" records={characters.filter(related => record.item.variantIds.includes(related.item.id))} />
          <RelatedRecords title="Universe of origin" records={universes.filter(related => record.item.originUniverseId === related.item.id)} />
          <RelatedRecords title="Related events" records={events.filter(related => record.item.eventIds.includes(related.item.id))} />
        </>
      )}
      {record.kind === 'event' && (
        <>
          <RelatedRecords title="Related characters" records={characters.filter(related => record.item.characterIds.includes(related.item.id))} />
          <RelatedRecords title="Recorded reality" records={universes.filter(related => record.item.universeId === related.item.id)} />
        </>
      )}
      {record.kind === 'universe' && (
        <>
          <RelatedRecords title="Parent reality" records={universes.filter(related => record.item.parentId === related.item.id)} />
          <RelatedRecords
            title="Registered branches"
            records={universes.filter(related => related.kind === 'universe' && related.item.parentId === record.item.id)}
          />
          <RelatedRecords title="Associated characters" records={characters.filter(related => record.item.characterIds.includes(related.item.id))} />
          <RelatedRecords title="Related events" records={events.filter(related => record.item.eventIds.includes(related.item.id))} />
        </>
      )}
      <section className="registry-links">
        <h2>Productions</h2>
        <ul>
          {productions.map(production => (
            <li key={production.id}>
              <a href={production.source.url}>
                <span>{production.title} <small>({production.year})</small></span>
                <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}

function RecordFacts({ record }: { record: RegistryRecord }) {
  switch (record.kind) {
    case 'character':
      return (
        <dl className="registry-facts">
          <div>
            <dt>Known aliases</dt>
            <dd>{record.item.aliases.length ? record.item.aliases.join(', ') : 'No aliases recorded'}</dd>
          </div>
          {record.item.originUniverseId === null && (
            <div><dt>Universe of origin</dt><dd>Unconfirmed</dd></div>
          )}
          {record.item.variantIds.length === 0 && (
            <div><dt>Known variants</dt><dd>No variants in this archive</dd></div>
          )}
          <div>
            <dt>Last documented status</dt>
            <dd>{record.item.status}</dd>
            <dd className="registry-fact-scope">As of {record.item.statusAsOf}</dd>
          </div>
        </dl>
      )
    case 'event':
      return (
        <dl className="registry-facts">
          <div><dt>Timeline placement</dt><dd>{record.item.dateLabel}</dd></div>
          <div><dt>Chronology</dt><dd>{chronologyLabels[record.item.chronology]}</dd></div>
        </dl>
      )
    case 'universe':
      return (
        <dl className="registry-facts">
          <div>
            <dt>{designationLabels[record.item.designationType]}</dt>
            <dd>{record.item.designation}</dd>
          </div>
          <div><dt>Classification</dt><dd>{universeTypeLabels[record.item.kind]}</dd></div>
          {record.item.branchYear !== null && (
            <div><dt>Branch point</dt><dd>{record.item.branchYear}</dd></div>
          )}
        </dl>
      )
  }
}

function RecordDetail({
  record,
  data,
  revealSpoilers,
  onRevealSpoilers,
}: Omit<RecordsProps, 'kind'> & { record: RegistryRecord }) {
  const collection = collections[record.kind]
  const Icon = collection.icon
  const restricted = record.item.spoiler && !revealSpoilers
  const headingRef = useRef<HTMLHeadingElement>(null)

  function revealRecord() {
    onRevealSpoilers()
    headingRef.current?.focus()
  }

  return (
    <article className="registry registry-detail" data-collection={record.kind}>
      <Link to={hrefFor(collection.path)} className="registry-back">
        <ArrowLeft aria-hidden="true" size={16} /> {collection.title}
      </Link>
      <header className="registry-heading registry-detail-heading">
        <div className="registry-heading-copy">
          <p className="registry-kicker"><Icon aria-hidden="true" size={17} /> {record.kind === 'character' ? 'Personnel dossier' : record.kind === 'event' ? 'Field report' : 'Reality dossier'}</p>
          <h1 ref={headingRef} tabIndex={-1}>{getName(record)}</h1>
          <MetadataTag record={record} />
          {!restricted && <p>{record.item.summary}</p>}
          {record.kind === 'event' && (
            <Link className="registry-timeline-link" to={`${hrefFor(routes.timeline)}?event=${encodeURIComponent(record.item.id)}`}>
              Locate on timeline <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          )}
        </div>
        {record.kind === 'character' && <div className="registry-detail-plate"><PlateArt character={record.item} /></div>}
        {record.kind === 'event' && <p className="registry-detail-date">{record.item.dateLabel}</p>}
        {record.kind === 'universe' && <RealityArtwork />}
      </header>
      {restricted ? (
        <section className="registry-restricted" aria-labelledby="registry-spoiler-title">
          <LockKeyhole aria-hidden="true" size={24} />
          <div>
            <h2 id="registry-spoiler-title">Spoiler warning</h2>
            <p>This file contains plot details. Revealing it also shows spoilers across the archive. You can change this in System Settings.</p>
            <button type="button" className="registry-button" onClick={revealRecord}>Reveal spoilers</button>
          </div>
        </section>
      ) : (
        <div className="registry-detail-layout">
          <div className="registry-article">
            <section className="registry-report">
              <h2>
                <ArrowDownRight aria-hidden="true" size={17} />
                {record.kind === 'character' ? 'Dossier' : 'Archive report'}
              </h2>
              <RecordFacts record={record} />
              {record.kind === 'event' && <EmblemStrip ids={eventEmblems(record.item)} />}
              <p>{record.item.description}</p>
            </section>
            <Sources sources={record.item.sources} />
          </div>
          <RecordConnections record={record} data={data} />
        </div>
      )}
    </article>
  )
}

export default function Records({ kind, data, revealSpoilers, onRevealSpoilers }: RecordsProps) {
  const { id } = useParams<{ id: string }>()
  if (!id) {
    return <RecordCatalog key={kind} kind={kind} data={data} revealSpoilers={revealSpoilers} />
  }

  const record = getRecords(kind, data).find(entry => entry.item.id === id)
  if (!record) {
    const collection = collections[kind]
    return (
      <div className="registry" data-collection={kind}>
        <header className="registry-heading">
          <div className="registry-heading-copy">
            <h1>Record unavailable</h1>
            <p>This identifier does not resolve to a record in the {collection.title}.</p>
          </div>
        </header>
        <Link to={hrefFor(collection.path)} className="registry-back">
          <ArrowLeft aria-hidden="true" size={16} /> Return to {collection.title}
        </Link>
      </div>
    )
  }

  return (
    <RecordDetail
      record={record}
      data={data}
      revealSpoilers={revealSpoilers}
      onRevealSpoilers={onRevealSpoilers}
    />
  )
}
