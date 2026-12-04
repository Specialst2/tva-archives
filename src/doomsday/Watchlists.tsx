import { ArrowDown, ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, ChevronDown, ImageDown, LockKeyhole, RotateCcw, Search, Star } from 'lucide-react'
import { Fragment, useId, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { formatRuntime } from '../companion/planning'
import { downloadFile } from '../companion/ProgressCard'
import { summarizePath } from './planning'
import { notesLimit, ratingMax } from './preferences'
import { pathNames } from './types'
import type { PathId, Production, ViewingEntry, ViewingStatus } from './types'
import './watchlists.css'

const pathDescriptions: Record<PathId, string> = {
  essentials: 'Start here for the shortest route to Doomsday.',
  mcu: 'Follow the Marvel Cinematic Universe from its beginnings.',
  beyond: 'Explore the X-Men, Fantastic Four, and other Marvel universes.',
}

const sheetTabs = ['mcu', 'beyond', 'essentials'] as const satisfies readonly PathId[]
const viewTabs = ['all', ...sheetTabs] as const
const sheetNames: Record<PathId, string> = {
  mcu: 'MCU Countdown',
  beyond: 'X-Men + Extra Credit',
  essentials: 'Official Essentials',
}

type EntryGetter = (production: Production) => ViewingEntry
type EntryUpdater = (production: Production, update: Partial<ViewingEntry>) => void
type Grouping = 'none' | 'phase' | 'franchise'
type WatchlistView = typeof viewTabs[number]

const statusLabels: Record<ViewingStatus, string> = {
  unwatched: 'Unwatched',
  watched: 'Watched',
  skipped: 'Skipped',
}
const statusOptions = Object.entries(statusLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)
const ratingOptions = Array.from({ length: ratingMax }, (_, index) => {
  const rating = index + 1
  return <option key={rating} value={rating}>{rating} / {ratingMax}</option>
})

interface PathProps {
  path: PathId
  paths: Record<PathId, Production[]>
  entryFor: EntryGetter
}

interface WatchlistsProps extends PathProps {
  onPathChange: (path: PathId) => void
  updateEntry: EntryUpdater
  officialSource?: string
}

interface ProfileControlsProps extends PathProps {
  exportProfile: () => string
  importProfile: (contents: string) => void
  resetProfile: () => void
  storageUnavailable?: boolean
}

function searchable(value: string) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLocaleLowerCase()
}

function listTitles(paths: PathProps['paths']) {
  const productions = new Map<string, { production: Production; sheets: string[] }>()
  const titleCounts = new Map<string, number>()

  for (const path of sheetTabs) {
    for (const production of paths[path]) {
      const title = productions.get(production.id)
      if (title) title.sheets.push(sheetNames[path])
      else {
        productions.set(production.id, { production, sheets: [sheetNames[path]] })
        titleCounts.set(production.title, (titleCounts.get(production.title) ?? 0) + 1)
      }
    }
  }
  return { productions, titleCounts }
}

function WatchlistEntry({
  production, entry, updateEntry, position, titleLabel, sheets,
}: { production: Production; entry: ViewingEntry; updateEntry: EntryUpdater; position: number; titleLabel: string; sheets?: string[] }) {
  const detailsId = useId()
  const [detailsOpen, setDetailsOpen] = useState(false)
  const { status, rating, favorite, notes } = entry
  return (
    <>
      <tr className="dd-watch-entry" role="row" data-status={status}>
        <td className="dd-watch-entry-order">{position}</td>
        <th scope="row" role="rowheader" className="dd-watch-entry-title" aria-label={titleLabel}>
          <div className="dd-watch-title-cell">
            <button type="button" className="dd-watch-detail-toggle" aria-expanded={detailsOpen} aria-controls={detailsId}
              aria-label={`Why it matters & viewing notes for ${titleLabel}`} title="Title details and notes"
              onClick={() => setDetailsOpen(!detailsOpen)}>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            <span>
              <strong className="dd-watch-title">{production.title}</strong>
              {sheets && <small className="dd-watch-memberships">{sheets.join(' · ')}</small>}
            </span>
          </div>
        </th>
        <td className="dd-watch-entry-year">{production.year}</td>
        <td className="dd-watch-entry-category">{production.category}</td>
        <td className="dd-watch-entry-runtime">{production.runtimeMinutes === null
          ? 'Unknown'
          : `${production.runtimeMinutes} min${production.runtimeKind === 'estimate' ? ' est.' : ''}`}</td>
        <td className="dd-watch-entry-status">
          <label>
            <span className="dd-watch-mobile-label" aria-hidden="true">Status</span>
            <span className="dd-watch-select dd-watch-status">
              <select aria-label={`Status for ${titleLabel}`} value={status} onChange={(event) => updateEntry(production, { status: event.currentTarget.value as ViewingStatus })}>
                {statusOptions}
              </select>
              <ChevronDown size={12} aria-hidden="true" />
            </span>
          </label>
        </td>
        <td className="dd-watch-entry-rating">
          <label>
            <span className="dd-watch-mobile-label" aria-hidden="true">Rating</span>
            <span className="dd-watch-select dd-watch-rating">
              <select aria-label={`Your rating for ${titleLabel}`} value={rating ?? 0}
                onChange={(event) => updateEntry(production, { rating: Number(event.currentTarget.value) || undefined })}>
                <option value={0}>Unrated</option>
                {ratingOptions}
              </select>
              <ChevronDown size={12} aria-hidden="true" />
            </span>
          </label>
        </td>
        <td className="dd-watch-entry-favorite">
          <button type="button" className="dd-watch-favorite" aria-label={`Favorite ${titleLabel}`} aria-pressed={Boolean(favorite)}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'} onClick={() => updateEntry(production, { favorite: !favorite })}>
            <Star size={17} aria-hidden="true" />
          </button>
        </td>
      </tr>
      <tr id={detailsId} role="row" className="dd-watch-entry-details" hidden={!detailsOpen}>
        <td colSpan={8}>
          {detailsOpen && (
            <div className="dd-watch-entry-detail-content">
              <div><p>{production.description}</p><p><strong>Why it matters</strong> {production.whyItMatters}</p></div>
              <label className="dd-watch-entry-personal">
                <span><LockKeyhole size={13} aria-hidden="true" /> Private notes<span className="sr-only"> for {titleLabel}</span></span>
                <textarea value={notes ?? ''} maxLength={notesLimit} rows={2} onChange={(event) => updateEntry(production, { notes: event.currentTarget.value })} />
              </label>
            </div>
          )}
        </td>
      </tr>
    </>
  )
}

export default function Watchlists({ path, paths, entryFor, onPathChange, updateEntry, officialSource }: WatchlistsProps) {
  const sectionId = useId()
  const searchInput = useRef<HTMLInputElement>(null)
  const [showAll, setShowAll] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ViewingStatus | 'all' | 'favorites'>('all')
  const [sort, setSort] = useState<'watchlist' | 'release'>('watchlist')
  const [grouping, setGrouping] = useState<Grouping>('none')
  const sheet = useMemo(() => listTitles(paths), [paths])
  const view: WatchlistView = showAll ? 'all' : path
  const productions = showAll ? Array.from(sheet.productions.values(), ({ production }) => production) : paths[path]
  const progress = summarizePath(productions, entryFor)
  const normalizedQuery = searchable(query)
  const rows = productions.map((production, index) => ({
    production, entry: entryFor(production), position: index + 1,
    sheets: sheet.productions.get(production.id)?.sheets ?? [],
    titleLabel: (sheet.titleCounts.get(production.title) ?? 0) > 1 ? `${production.title} (${production.year})` : production.title,
  }))
  const selected = rows.filter(({ production, entry, sheets }) => {
    const searchText = searchable([production.title, production.year, production.franchise, production.category, production.phase, ...sheets].join(' '))
    const matchesFilter = filter === 'all' || (filter === 'favorites' ? entry.favorite : filter === entry.status)
    return matchesFilter && searchText.includes(normalizedQuery)
  })

  if (sort === 'release') {
    selected.sort((a, b) => {
      const first = a.production
      const second = b.production
      return first.year - second.year
        || (first.releaseDate ?? `${first.year}-12-31`).localeCompare(second.releaseDate ?? `${second.year}-12-31`)
        || a.position - b.position
    })
  }
  const grouped = new Map<string, typeof selected>()
  selected.forEach((row) => {
    const value = grouping === 'none' ? '' : row.production[grouping]
    const label = grouping === 'phase' && value && /^\d+$/.test(value) ? `Phase ${value}` : value
    const key = label ?? (grouping === 'phase' ? 'Outside MCU phases' : 'Other franchises')
    const group = grouped.get(key)
    if (group) group.push(row)
    else grouped.set(key, [row])
  })

  function selectView(nextView: WatchlistView) {
    setShowAll(nextView === 'all')
    if (nextView !== 'all') onPathChange(nextView)
  }

  function handlePathKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const previous = (index - 1 + viewTabs.length) % viewTabs.length
    const next = (index + 1) % viewTabs.length
    const destinations = { ArrowLeft: previous, ArrowRight: next, Home: 0, End: viewTabs.length - 1 }
    const destination = destinations[event.key as keyof typeof destinations]
    if (destination === undefined) return
    event.preventDefault()
    const nextView = viewTabs[destination]
    selectView(nextView)
    document.getElementById(`${sectionId}-${nextView}`)?.focus()
  }

  function clearFilters() {
    setQuery('')
    setFilter('all')
  }

  return (
    <section id="watchlists" className="dd-watch" tabIndex={-1} aria-labelledby="dd-watch-title">
      <header className="dd-watch-heading">
        <div>
          <h2 id="dd-watch-title">Choose your viewing path</h2>
          <p>Browse every title from the workbook or follow a tab’s original order.</p>
        </div>
        <div className="dd-watch-heading-links">
          <a className="dd-watch-link" href="#planner">Open screening planner <ArrowDown size={16} aria-hidden="true" /></a>
          <a className="dd-watch-link" href="#viewing-profile">Viewing profile <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </header>
      <div className="dd-watch-paths" role="tablist" aria-label="Viewing paths">
        {viewTabs.map((id, index) => (
          <button
            type="button" role="tab" className="dd-watch-path" id={`${sectionId}-${id}`} key={id}
            aria-selected={view === id} aria-controls={`${sectionId}-panel`} tabIndex={view === id ? 0 : -1}
            onClick={() => selectView(id)} onKeyDown={(event) => handlePathKey(event, index)}
          >
            <span className="dd-watch-path-origin">{id === 'all' ? 'All three sheets' : id === 'essentials' ? officialSource ? 'Disney+ editorial collection' : 'Essentials collection' : 'Fan-curated'}</span>
            <strong>{id === 'all' ? 'All titles' : sheetNames[id]}</strong>
            {id !== 'all' && <span className="dd-watch-path-name">{pathNames[id]}</span>}
            <span className="dd-watch-path-count">{id === 'all' ? sheet.productions.size : paths[id].length} titles</span>
          </button>
        ))}
      </div>
      <div id={`${sectionId}-panel`} className="dd-watch-panel" role="tabpanel" aria-labelledby={`${sectionId}-${view}`}>
        <div className="dd-watch-overview">
          <div className="dd-watch-overview-copy">
            <p>{showAll ? `${sheet.productions.size} unique titles across ${sheetTabs.reduce((total, id) => total + paths[id].length, 0)} sheet rows. Shared titles keep one rating and viewing status.` : pathDescriptions[path]}</p>
            {!showAll && path === 'essentials' && officialSource && (
              <>
                <p className="dd-watch-edition">Disney+ availability can vary by region. The Loki entry covers both seasons.</p>
                <a className="dd-watch-link" href={officialSource}>Disney+ collection source <ArrowUpRight size={14} aria-hidden="true" /></a>
              </>
            )}
          </div>
          <dl className="dd-watch-stats" aria-live="polite">
            <div>
              <dt>Complete</dt>
              <dd>
                {progress.progressPercent}%
                <progress value={progress.watchedCount} max={Math.max(1, productions.length)} aria-label="Titles watched" />
              </dd>
            </div>
            <div><dt>Watched</dt><dd>{progress.watchedCount}<small> / {productions.length}</small></dd></div>
            <div>
              <dt>Remaining time</dt>
              <dd>{formatRuntime(progress.remainingMinutes)}{progress.estimatedRuntimeCount > 0 && <small> est.</small>}{progress.unknownRuntimeCount > 0 && <small> + unknown</small>}</dd>
            </div>
          </dl>
        </div>
        <div className="dd-watch-filters">
          <label className="dd-watch-search">
            <span className="sr-only">Search titles</span>
            <Search size={18} aria-hidden="true" />
            <input ref={searchInput} type="search" placeholder="Search titles" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          </label>
          <label className="dd-watch-filter">
            <span>Status</span>
            <span className="dd-watch-select">
              <select value={filter} onChange={(event) => setFilter(event.currentTarget.value as typeof filter)}>
                <option value="all">All titles</option>
                {statusOptions}
                <option value="favorites">Favorites</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </span>
          </label>
          <label className="dd-watch-filter">
            <span>Sort by</span>
            <span className="dd-watch-select">
              <select value={sort} onChange={(event) => setSort(event.currentTarget.value as typeof sort)}>
                <option value="watchlist">Viewing order</option>
                <option value="release">Release order</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </span>
          </label>
          <label className="dd-watch-filter">
            <span>Group by</span>
            <span className="dd-watch-select">
              <select value={grouping} onChange={(event) => setGrouping(event.currentTarget.value as Grouping)}>
                <option value="none">None</option>
                <option value="franchise">Franchise</option>
                <option value="phase">MCU phase</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </span>
          </label>
        </div>
        <p className="dd-watch-results" aria-live="polite">
          {selected.length} of {productions.length} titles{progress.skippedCount > 0 && ` · ${progress.skippedCount} skipped`}
        </p>
        {selected.length ? [...grouped].map(([label, group]) => (
          <Fragment key={label}>
            {label && <h3 className="dd-watch-group-title">{label}</h3>}
            <table className="dd-watch-table" role="table" aria-label={label || (view === 'all' ? 'All sheet titles' : sheetNames[view])}>
              <thead>
                <tr role="row">
                  <th scope="col" role="columnheader" className="dd-watch-col-order" aria-label="Viewing position">#</th>
                  <th scope="col" role="columnheader">Title</th>
                  <th scope="col" role="columnheader" className="dd-watch-col-year">Year</th>
                  <th scope="col" role="columnheader" className="dd-watch-col-category">{view === 'all' ? 'Phase / universe' : view === 'mcu' ? 'Phase' : 'Universe'}</th>
                  <th scope="col" role="columnheader" className="dd-watch-col-runtime">Duration</th>
                  <th scope="col" role="columnheader" className="dd-watch-col-status">Status</th>
                  <th scope="col" role="columnheader" className="dd-watch-col-rating">Rating / {ratingMax}</th>
                  <th scope="col" role="columnheader" className="dd-watch-col-favorite"><Star size={15} aria-hidden="true" /><span className="sr-only">Favorite</span></th>
                </tr>
              </thead>
              <tbody>
                {group.map((row) => <WatchlistEntry key={row.production.id} {...row} sheets={showAll ? row.sheets : undefined} updateEntry={updateEntry} />)}
              </tbody>
            </table>
          </Fragment>
        )) : (
          <div className="dd-watch-empty">
            <p>No titles match your filters.</p>
            {!showAll && normalizedQuery && <button type="button" className="dd-watch-button" onClick={() => {
              selectView('all')
              searchInput.current?.focus()
            }}>Search all titles</button>}
            <button type="button" className="dd-watch-button" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </div>
    </section>
  )
}

export function ProfileControls({ path, paths, entryFor, exportProfile, importProfile, resetProfile, storageUnavailable }: ProfileControlsProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const resetTrigger = useRef<HTMLButtonElement>(null)
  const resetPanelId = useId()
  const [resetPending, setResetPending] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [message, setMessage] = useState('')

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    try {
      if (file.size > 2_000_000) throw new Error('Choose a viewing profile under 2 MB.')
      importProfile(await file.text())
      setMessage('Viewing profile imported.')
    } catch (error) {
      const message = error instanceof SyntaxError ? 'Choose a valid Road to Doomsday JSON backup.' : error instanceof Error ? error.message : 'The viewing profile could not be imported.'
      setMessage(message)
    }
  }

  async function handleShare() {
    setSharing(true)
    setMessage('')
    try {
      const { renderDoomsdayProgress } = await import('./share')
      const progress = summarizePath(paths[path], entryFor)
      const graphic = await renderDoomsdayProgress({
        path: pathNames[path],
        watched: progress.watchedCount,
        total: paths[path].length,
        percent: progress.progressPercent,
        remainingMinutes: progress.remainingMinutes,
        unknownRuntimes: progress.unknownRuntimeCount,
        estimatedRuntimes: progress.estimatedRuntimeCount,
      })
      downloadFile(graphic, 'road-to-doomsday-progress.png')
      setMessage('Progress graphic downloaded.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The progress graphic could not be created.')
    } finally {
      setSharing(false)
    }
  }

  function handleExport() {
    downloadFile(new Blob([exportProfile()], { type: 'application/json' }), 'road-to-doomsday-profile.json')
    setMessage('Viewing profile exported.')
  }

  function closeReset() {
    setResetPending(false)
    resetTrigger.current?.focus()
  }

  function handleReset() {
    resetProfile()
    closeReset()
    setMessage('Viewing profile reset.')
  }

  return (
    <section id="viewing-profile" className="dd-watch dd-watch-profile" tabIndex={-1} aria-labelledby="dd-profile-title">
      <header className="dd-watch-heading">
        <div>
          <h2 id="dd-profile-title">Your viewing profile</h2>
          <p>Progress stays in this browser. The graphic shows your path and aggregate progress.</p>
        </div>
        <button type="button" className="dd-watch-button dd-watch-button-accent" disabled={sharing} onClick={() => void handleShare()}>
          <ImageDown size={19} aria-hidden="true" /> {sharing ? 'Creating graphic…' : 'Download progress graphic'}
        </button>
      </header>
      {storageUnavailable && <p role="alert" className="dd-watch-profile-warning">This browser could not save your profile. Export a backup before closing the page.</p>}
      <div className="dd-watch-profile-actions">
        <button type="button" className="dd-watch-button" onClick={handleExport}><ArrowDownToLine size={17} aria-hidden="true" /> Export profile</button>
        <button type="button" className="dd-watch-button" onClick={() => fileInput.current?.click()}><ArrowUpFromLine size={17} aria-hidden="true" /> Import profile</button>
        <input type="file" accept=".json,application/json" aria-label="Choose a viewing profile backup" ref={fileInput} hidden onChange={(event) => void handleImport(event)} />
        <button type="button" className="dd-watch-button" ref={resetTrigger} aria-expanded={resetPending} aria-controls={resetPanelId} onClick={() => setResetPending(!resetPending)}><RotateCcw size={17} aria-hidden="true" /> Reset profile</button>
      </div>
      <p className="dd-watch-profile-hint">Backups contain private notes. Import replaces your Doomsday profile and updates synced TVA Watch Companion titles.</p>
      <div className="dd-watch-reset" id={resetPanelId} hidden={!resetPending}>
        <p>Clear Road to Doomsday progress, ratings, favorites, notes, and planner settings? Synced titles will also be cleared in the TVA Watch Companion.</p>
        <div className="dd-watch-profile-actions">
          <button type="button" className="dd-watch-button dd-watch-reset-confirm" onClick={handleReset}>Clear viewing profile</button>
          <button type="button" className="dd-watch-button" onClick={closeReset}>Cancel</button>
        </div>
      </div>
      <p className="dd-watch-message" role="status">{message}</p>
    </section>
  )
}
