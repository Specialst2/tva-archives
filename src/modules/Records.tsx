import { useRef, useState } from 'react'
import {
  Archive,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Fingerprint,
  Globe2,
  LockKeyhole,
  Search,
  X,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import type { ArchiveData, ArchiveEvent, Character, Chronology, Source, Universe } from '../data/types'
import { hrefFor, recordPath, routes } from '../routes'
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
    description: 'Look up personnel dossiers, identities and recorded variants across realities.',
    empty: 'No dossiers match your search.',
    search: 'Search variants',
    hint: 'Name, alias or universe',
    filter: 'Universe of origin',
    all: 'All origins',
    icon: Fingerprint,
    path: routes.variants,
  },
  event: {
    title: 'Event Archives',
    description: 'Read reports on major events and follow their connections across the timeline.',
    empty: 'No events match your search.',
    search: 'Search events',
    hint: 'Event, production or date',
    filter: 'Timeline certainty',
    all: 'All placements',
    icon: Archive,
    path: routes.events,
  },
  universe: {
    title: 'Universe Registry',
    description: 'Browse recorded realities, alternate branches and locations outside the dated timeline.',
    empty: 'No realities match your search.',
    search: 'Search universes',
    hint: 'Reality or designation',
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

function getFilterOptions(kind: RecordKind, data: ArchiveData) {
  if (kind === 'event') {
    return Object.entries(chronologyLabels)
  }

  if (kind === 'universe') {
    return Object.entries(designationLabels)
  }

  const origins = new Set(data.characters.map(character => character.originUniverseId))
  const options = data.universes
    .filter(universe => origins.has(universe.id))
    .map(universe => [universe.id, universe.name])

  if (origins.has(null)) options.push(['__unknown__', 'Unconfirmed origin'])
  return options
}

function getFilterValue(record: RegistryRecord) {
  switch (record.kind) {
    case 'character':
      return record.item.originUniverseId ?? '__unknown__'
    case 'event':
      return record.item.chronology
    case 'universe':
      return record.item.designationType
  }
}

function getSearchText(record: RegistryRecord, data: ArchiveData, showDetails: boolean) {
  const name = getName(record)
  const productions = data.productions
    .filter(production => record.item.productionIds.includes(production.id))
    .map(production => production.title)

  switch (record.kind) {
    case 'character': {
      const origin = data.universes.find(universe => universe.id === record.item.originUniverseId)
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

function RecordCatalog({ kind, data, revealSpoilers }: Omit<RecordsProps, 'onRevealSpoilers'>) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const records = getRecords(kind, data)
  const collection = collections[kind]
  const Icon = collection.icon
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const visibleRecords = records.filter(record => {
    if (filter && getFilterValue(record) !== filter) return false
    const searchableText = getSearchText(record, data, revealSpoilers || !record.item.spoiler)
      .join(' ').toLowerCase()
    return terms.every(term => searchableText.includes(term))
  })

  function clearSearch() {
    setQuery('')
    searchRef.current?.focus()
  }

  function resetSearch() {
    clearSearch()
    setFilter('')
  }

  return (
    <div className="registry">
      <header className="registry-heading">
        <div>
          <h1>{collection.title}</h1>
          <p>{collection.description}</p>
        </div>
        <span className="registry-heading-icon"><Icon aria-hidden="true" /></span>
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
              onChange={event => setQuery(event.target.value)}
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
          <select id="registry-filter" value={filter} onChange={event => setFilter(event.target.value)}>
            <option value="">{collection.all}</option>
            {getFilterOptions(kind, data).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </section>

      <p className="registry-results" role="status">
        {visibleRecords.length} of {records.length} {records.length === 1 ? 'record' : 'records'}
      </p>

      {visibleRecords.length > 0 ? (
        <ul className="registry-grid">
          {visibleRecords.map(record => {
            const restricted = record.item.spoiler && !revealSpoilers
            const origin = record.kind === 'character'
              ? data.universes.find(universe => universe.id === record.item.originUniverseId)
              : undefined
            return (
              <li className="registry-card" key={record.item.id}>
                <div className="registry-card-header">
                  <span className="registry-card-icon"><Icon aria-hidden="true" size={20} /></span>
                  <MetadataTag record={record} />
                </div>
                <div>
                  <h2>
                    <Link
                      className="registry-card-link"
                      to={recordPath[record.kind](record.item.id)}
                      aria-describedby={`registry-summary-${record.item.id}`}
                    >
                      {getName(record)}
                    </Link>
                  </h2>
                  {record.kind === 'character' && <p className="registry-card-meta">{origin?.name ?? 'Unconfirmed origin'}</p>}
                  {record.kind === 'event' && <p className="registry-card-meta">{record.item.dateLabel}</p>}
                  {record.kind === 'universe' && <p className="registry-card-meta">{record.item.designation}</p>}
                  <p className="registry-card-summary" id={`registry-summary-${record.item.id}`}>
                    {restricted ? 'Spoiler warning on file' : record.item.summary}
                  </p>
                </div>
                <span className="registry-card-action" aria-hidden="true">
                  {restricted ? <LockKeyhole size={15} /> : <ArrowUpRight size={17} />}
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="registry-empty">
          <Search aria-hidden="true" size={25} />
          <p>{collection.empty}</p>
          <button type="button" className="registry-button" onClick={resetSearch}>Reset filters</button>
        </div>
      )}
    </div>
  )
}

function RelatedRecords({ title, records }: { title: string; records: RegistryRecord[] }) {
  if (!records.length) return null

  return (
    <section className="registry-links">
      <h2>{title}</h2>
      <ul>
        {records.map(record => (
          <li key={record.item.id}>
            <Link to={recordPath[record.kind](record.item.id)}>
              {getName(record)}
              <ChevronRight aria-hidden="true" size={16} />
            </Link>
          </li>
        ))}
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

  return (
    <aside className="registry-connections" aria-label="Connected records">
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
    <article className="registry">
      <Link to={hrefFor(collection.path)} className="registry-back">
        <ArrowLeft aria-hidden="true" size={16} /> {collection.title}
      </Link>
      <header className="registry-heading registry-detail-heading">
        <div>
          <MetadataTag record={record} />
          <h1 ref={headingRef} tabIndex={-1}>{getName(record)}</h1>
          {!restricted && <p>{record.item.summary}</p>}
        </div>
        <span className="registry-heading-icon"><Icon aria-hidden="true" /></span>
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
      <div className="registry">
        <header className="registry-heading">
          <div>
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
