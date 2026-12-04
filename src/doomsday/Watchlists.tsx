import { ArrowDown, ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, Check, ChevronDown, Clock3, ImageDown, LockKeyhole, RotateCcw, Search, Star } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { formatRuntime } from '../companion/planning'
import { downloadFile } from '../companion/ProgressCard'
import { summarizePath } from './planning'
import { notesLimit } from './preferences'
import { pathIds, pathNames } from './types'
import type { PathId, Production, ViewingEntry, ViewingStatus } from './types'
import './watchlists.css'

const pathDescriptions: Record<PathId, string> = {
  essentials: 'Start here for the shortest route to Doomsday.',
  mcu: 'Follow the Marvel Cinematic Universe from its beginnings.',
  beyond: 'Explore the X-Men, Fantastic Four, and other Marvel universes.',
}

type EntryGetter = (production: Production) => ViewingEntry
type EntryUpdater = (production: Production, update: Partial<ViewingEntry>) => void
type Grouping = 'none' | 'phase' | 'franchise'

const statusLabels: Record<ViewingStatus, string> = {
  unwatched: 'Unwatched',
  watched: 'Watched',
  skipped: 'Skipped',
}
const statuses = Object.keys(statusLabels) as ViewingStatus[]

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

function WatchlistEntry({
  production, entry, updateEntry, position, grouped,
}: { production: Production; entry: ViewingEntry; updateEntry: EntryUpdater; position: number; grouped: boolean }) {
  const { status, rating, favorite, notes } = entry
  const Title = grouped ? 'h4' : 'h3'
  const phaseLabel = production.phase && (/^\d+$/.test(production.phase) ? `Phase ${production.phase}` : production.phase)
  const metadata = new Set([production.category, phaseLabel, production.franchise].filter(Boolean))
  return (
    <li className="dd-watch-entry" value={position} data-status={status}>
      <div className="dd-watch-entry-index" aria-hidden="true">
        {status === 'watched' ? <Check size={19} strokeWidth={2.2} /> : String(position).padStart(2, '0')}
      </div>
      <div className="dd-watch-entry-content">
        <div className="dd-watch-entry-topline">
          <div>
            <Title>{production.title}</Title>
            <p className="dd-watch-entry-meta">
              <span>{production.year}</span>
              <span><Clock3 size={13} aria-hidden="true" />{production.runtimeMinutes === null
                ? 'Runtime unavailable'
                : `${formatRuntime(production.runtimeMinutes)}${production.runtimeKind === 'estimate' ? ' est.' : ''}`}</span>
              {[...metadata].map((label) => <span key={label}>{label}</span>)}
            </p>
          </div>
          <div className="dd-watch-entry-actions">
            <button
              type="button"
              className="dd-watch-favorite"
              aria-label={`Favorite ${production.title}`}
              aria-pressed={Boolean(favorite)}
              title={favorite ? 'Remove from favorites' : 'Add to favorites'}
              onClick={() => updateEntry(production, { favorite: !favorite })}
            >
              <Star size={19} aria-hidden="true" />
            </button>
            <label className="dd-watch-select dd-watch-status">
              <span className="sr-only">Status for {production.title}</span>
              <select value={status} onChange={(event) => updateEntry(production, { status: event.currentTarget.value as ViewingStatus })}>
                {statuses.map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
          </div>
        </div>
        <p className="dd-watch-entry-description">{production.description}</p>
        <details className="dd-watch-entry-details">
          <summary><ChevronDown size={15} aria-hidden="true" /> Why it matters &amp; viewing notes<span className="sr-only"> for {production.title}</span></summary>
          <div className="dd-watch-entry-detail-content">
            <p>{production.whyItMatters}</p>
            <div className="dd-watch-entry-personal">
              <label>
                <span>Your rating<span className="sr-only"> for {production.title}</span></span>
                <span className="dd-watch-select">
                  <select value={rating ?? 0} onChange={(event) => updateEntry(production, { rating: Number(event.currentTarget.value) || undefined })}>
                    <option value={0}>Unrated</option>
                    {[1, 2, 3, 4, 5].map((stars) => <option key={stars} value={stars}>{stars} / 5</option>)}
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </span>
              </label>
              <label>
                <span><LockKeyhole size={13} aria-hidden="true" /> Private notes<span className="sr-only"> for {production.title}</span></span>
                <textarea value={notes ?? ''} maxLength={notesLimit} rows={2} onChange={(event) => updateEntry(production, { notes: event.currentTarget.value })} />
              </label>
            </div>
          </div>
        </details>
      </div>
    </li>
  )
}

export default function Watchlists({ path, paths, entryFor, onPathChange, updateEntry, officialSource }: WatchlistsProps) {
  const sectionId = useId()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ViewingStatus | 'all' | 'favorites'>('all')
  const [sort, setSort] = useState<'watchlist' | 'release'>('watchlist')
  const [grouping, setGrouping] = useState<Grouping>('none')
  const productions = paths[path]
  const progress = summarizePath(productions, entryFor)
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const rows = productions.map((production, index) => ({ production, entry: entryFor(production), position: index + 1 }))
  const selected = rows.filter(({ production, entry }) => {
    const searchText = [production.title, production.year, production.franchise, production.category, production.phase].join(' ').toLocaleLowerCase()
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

  function handlePathKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const previous = (index - 1 + pathIds.length) % pathIds.length
    const next = (index + 1) % pathIds.length
    const destinations = { ArrowLeft: previous, ArrowRight: next, Home: 0, End: pathIds.length - 1 }
    const destination = destinations[event.key as keyof typeof destinations]
    if (destination === undefined) return
    event.preventDefault()
    const nextPath = pathIds[destination]
    onPathChange(nextPath)
    document.getElementById(`${sectionId}-${nextPath}`)?.focus()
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
          <p>Track what you watch across all three paths.</p>
        </div>
        <a className="dd-watch-link" href="#planner">Open screening planner <ArrowDown size={16} aria-hidden="true" /></a>
      </header>
      <div className="dd-watch-paths" role="tablist" aria-label="Viewing paths">
        {pathIds.map((id, index) => (
          <button
            type="button" role="tab" className="dd-watch-path" id={`${sectionId}-${id}`} key={id}
            aria-selected={path === id} aria-controls={`${sectionId}-panel`} tabIndex={path === id ? 0 : -1}
            onClick={() => onPathChange(id)} onKeyDown={(event) => handlePathKey(event, index)}
          >
            <span className="dd-watch-path-origin">{id === 'essentials' ? officialSource ? 'Disney+ editorial collection' : 'Essentials collection' : 'Fan-curated'}</span>
            <strong>{pathNames[id]}</strong>
            <span className="dd-watch-path-count">{paths[id].length} titles</span>
          </button>
        ))}
      </div>
      <div id={`${sectionId}-panel`} className="dd-watch-panel" role="tabpanel" aria-labelledby={`${sectionId}-${path}`}>
        <div className="dd-watch-overview">
          <div className="dd-watch-overview-copy">
            <p>{pathDescriptions[path]}</p>
            {path === 'essentials' && officialSource && (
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
            <input type="search" placeholder="Search titles" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          </label>
          <label className="dd-watch-filter">
            <span>Status</span>
            <span className="dd-watch-select">
              <select value={filter} onChange={(event) => setFilter(event.currentTarget.value as typeof filter)}>
                <option value="all">All titles</option>
                {statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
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
          <div className="dd-watch-group" key={label}>
            {label && <h3>{label}</h3>}
            <ol className="dd-watch-entries" aria-label={label || `${pathNames[path]} titles`}>
              {group.map((row) => <WatchlistEntry key={row.production.id} {...row} updateEntry={updateEntry} grouped={Boolean(label)} />)}
            </ol>
          </div>
        )) : (
          <div className="dd-watch-empty">
            <p>No titles match your filters.</p>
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
