import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, Compass, Film, GitBranch, Heart, LocateFixed } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { Source } from '../data/types'
import { Emblem } from '../emblems/Emblem'
import { hrefFor, recordPath, routes } from '../routes'
import { catalog, characterById, destinationById, franchiseById, productionById } from './catalog'
import { multiversePath, watchPath } from './links'
import { useViewingProfile } from './profile'
import type { CompanionCharacter, CompanionConnection, CompanionProduction, FranchiseGuide, ViewingDestination } from './types'
import './multiverse.css'

interface MultiverseGuideProps {
  reducedMotion: boolean
  revealSpoilers: boolean
  onRevealSpoilers: () => void
}

const guideLabels = { franchise: 'Franchise', timeline: 'Timeline', reality: 'Reality' } as const
const connectionLabels = { branch: 'Timeline branch', crossover: 'Crossover', adaptation: 'Separate adaptation' } as const
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const narrowMapQuery = '(max-width: 24rem)'
const compactMapQuery = '(max-width: 38rem)'

function releaseLabel(value: string) {
  const date = new Date(value)
  return value.length === 10 && Number.isFinite(date.valueOf()) ? dateFormat.format(date) : value
}

function runtimeLabel(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return hours > 0 ? `${hours}h${remainder > 0 ? ` ${remainder}m` : ''}` : `${remainder}m`
}

function guideHref(franchiseId: string, destination?: ViewingDestination) {
  const path = multiversePath(franchiseId)
  return destination ? `${path}?${new URLSearchParams({ destination: destination.id })}` : path
}

function getProductions(ids: string[]) {
  return ids.flatMap((id) => {
    const production = productionById.get(id)
    return production ? [production] : []
  })
}

function SourceLink({ source }: { source: Source }) {
  return (
    <a className="multiverse-source" href={source.url}>
      {source.title} <ArrowUpRight size={13} aria-hidden="true" />
    </a>
  )
}

function SpoilerDetail({ detail, revealSpoilers }: { detail?: string; revealSpoilers: boolean }) {
  if (!detail) return null
  return revealSpoilers ? (
    <details className="multiverse-spoiler-detail">
      <summary>Read plot details</summary>
      <p>{detail}</p>
    </details>
  ) : <p className="multiverse-spoiler-notice">Plot details are hidden. Use the spoiler control to reveal them.</p>
}

interface MapPoint {
  x: number
  y: number
}

function curveBetween(start: MapPoint, end: MapPoint) {
  if (start.y === end.y) {
    const bend = start.y + Math.min(64, 0.29 * Math.abs(end.x - start.x))
    return `M ${start.x} ${start.y} C ${start.x} ${bend}, ${end.x} ${bend}, ${end.x} ${end.y}`
  }
  const midway = (start.y + end.y) / 2
  return `M ${start.x} ${start.y} C ${start.x} ${midway}, ${end.x} ${midway}, ${end.x} ${end.y}`
}

function mapColumns() {
  if (window.matchMedia(narrowMapQuery).matches) return 2
  return window.matchMedia(compactMapQuery).matches ? 3 : 4
}

function BranchMap({
  guides, selection, destination, reducedMotion,
}: {
  guides: FranchiseGuide[]
  selection: FranchiseGuide
  destination?: ViewingDestination
  reducedMotion: boolean
}) {
  const [columns, setColumns] = useState(mapColumns)
  const drawing = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const queries = [window.matchMedia(narrowMapQuery), window.matchMedia(compactMapQuery)]
    const update = () => setColumns(mapColumns())
    queries.forEach((query) => query.addEventListener('change', update))
    return () => queries.forEach((query) => query.removeEventListener('change', update))
  }, [])

  const compact = columns < 4
  const width = compact ? 590 : 1000
  const rowCount = Math.ceil(guides.length / columns)
  const rowHeight = compact ? 94 : 106
  const height = Math.max(150, 44 + rowCount * rowHeight)
  const nodes = guides.map((guide, index) => {
    const row = Math.floor(index / columns)
    const inRow = Math.min(columns, guides.length - row * columns)
    const column = index % columns
    return { guide, x: width * (column + 0.5) / inRow, y: 22 + (row + 0.5) * rowHeight }
  })
  const points = new Map(nodes.map((node) => [node.guide.id, node]))
  const edges = catalog.connections.flatMap((edge) => {
    const start = points.get(edge.from)
    const end = points.get(edge.to)
    if (!start || !end) return []
    const active = edge.from === selection.id || edge.to === selection.id
    const highlighted = destination?.franchiseIds.includes(edge.from) && destination.franchiseIds.includes(edge.to)
    return [{ edge, path: curveBetween(start, end), active, highlighted }]
  })
  const traceKey = `${selection.id}:${destination?.id ?? ''}:${guides.map((guide) => guide.id).join(',')}`

  useEffect(() => {
    const scene = drawing.current
    if (!scene || reducedMotion) return
    const paths = scene.querySelectorAll('.multiverse-route-trace')
    if (paths.length === 0) return
    let disposed = false
    let cleanup: (() => void) | undefined

    void import('gsap').then(({ gsap }) => {
      if (disposed) return
      const context = gsap.context(() => {
        gsap.timeline()
          .fromTo(paths, { autoAlpha: 0, attr: { 'stroke-dashoffset': 1 } }, {
            autoAlpha: 1, attr: { 'stroke-dashoffset': 0 }, duration: 0.55, stagger: 0.035, ease: 'power2.out',
          })
          .to(paths, { autoAlpha: 0, duration: 0.32 })
      }, scene)
      cleanup = () => context.revert()
    }).catch(() => {
      // The baseline routes stay usable if the animation module is unavailable.
    })

    return () => {
      disposed = true
      cleanup?.()
    }
  }, [columns, reducedMotion, traceKey])

  if (nodes.length === 0) return <p className="multiverse-map-empty">No guides match these filters. Clear the search or choose another type.</p>

  return (
    <nav className="multiverse-map" aria-label="Franchise map" style={{ minHeight: height }}>
      <svg ref={drawing} className="multiverse-drawing" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {edges.map(({ edge, path, active, highlighted }) => (
          <g key={edge.id}>
            <path d={path} className="multiverse-map-edge" data-kind={edge.kind} data-active={active || undefined} data-highlight={highlighted || undefined} vectorEffect="non-scaling-stroke" />
            {(active || highlighted) && <path d={path} className="multiverse-route-trace" pathLength="1" strokeDasharray="1" strokeDashoffset="1" vectorEffect="non-scaling-stroke" />}
          </g>
        ))}
      </svg>
      {nodes.map(({ guide, x, y }) => {
        const highlighted = destination?.franchiseIds.includes(guide.id)
        return (
          <Link
            key={guide.id}
            className="multiverse-node"
            style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%`, width: `${100 / columns - (compact ? 2.2 : 3.8)}%` }}
            to={`${guideHref(guide.id, destination)}#selected-guide`}
            data-kind={guide.kind}
            data-highlight={highlighted || undefined}
            aria-current={guide.id === selection.id ? 'location' : undefined}
            aria-describedby={`map-node-kind-${guide.id}`}
          >
            <small id={`map-node-kind-${guide.id}`} aria-hidden="true">
              {guideLabels[guide.kind]}
              {destination && highlighted && <><LocateFixed size={12} focusable="false" /><span className="multiverse-sr-only"> In the {destination.name} viewing guide</span></>}
            </small>
            <strong>{guide.name}</strong>
          </Link>
        )
      })}
    </nav>
  )
}

function WatchCheckbox({ production }: { production: CompanionProduction }) {
  const { profile, setWatched } = useViewingProfile()
  return (
    <label className="multiverse-watched">
      <input type="checkbox" checked={Boolean(profile.watched[production.id])} onChange={(event) => setWatched(production.id, event.currentTarget.checked)} aria-label={`Watched ${production.title}`} />
      <span>Watched</span>
    </label>
  )
}

function WatchOrder({ guide, destination }: { guide: FranchiseGuide; destination?: ViewingDestination }) {
  const { profile } = useViewingProfile()
  const productions = getProductions(guide.productionIds)
  const destinationProductions = new Set(destination?.recommendations.map(({ productionId }) => productionId))
  const unwatched = productions.filter(({ id }) => !profile.watched[id])
  const completed = productions.length - unwatched.length
  const remaining = unwatched.reduce((minutes, item) => minutes + item.runtimeMinutes, 0)
  const estimated = unwatched.some(({ runtimeKind }) => runtimeKind === 'estimate')

  return (
    <section className="multiverse-watch-order" aria-labelledby="multiverse-watch-heading">
      <div className="multiverse-section-heading">
        <p className="section-kicker"><Film size={15} aria-hidden="true" /> Viewing order</p>
        <h3 id="multiverse-watch-heading" tabIndex={-1}>Where to start</h3>
        <p>{guide.watchOrderNote}</p>
      </div>
      {productions.length > 0 ? (
        <>
          <div className="multiverse-progress" aria-live="polite">
            <p><strong>{completed} of {productions.length} watched</strong><span>{estimated && 'About '}{runtimeLabel(remaining)} left</span></p>
            <progress aria-label={`${guide.name} viewing progress`} max={productions.length} value={completed} />
          </div>
          <ol className="multiverse-production-list">
            {productions.map((production) => (
              <li key={production.id}>
                <div>
                  <strong>{production.title}</strong>
                  <p>
                    {production.scope && <span>{production.scope}</span>}
                    <time dateTime={production.releaseDate}>{releaseLabel(production.releaseDate)}</time>
                    <span>{production.runtimeKind === 'estimate' && 'About '}{runtimeLabel(production.runtimeMinutes)}</span>
                  </p>
                  {destinationProductions.has(production.id) && <small className="multiverse-in-plan">In this destination’s viewing guide</small>}
                  <SourceLink source={production.source} />
                </div>
                <WatchCheckbox production={production} />
              </li>
            ))}
          </ol>
        </>
      ) : <p>No viewing order is needed for this map entry.</p>}
    </section>
  )
}

function Roster({ characters, selectedCharacter, revealSpoilers }: {
  characters: CompanionCharacter[]
  selectedCharacter: string | null
  revealSpoilers: boolean
}) {
  if (characters.length === 0) return null
  return (
    <section className="multiverse-roster" aria-labelledby="multiverse-roster-heading">
      <div className="multiverse-section-heading">
        <p className="section-kicker">Character guides</p>
        <h3 id="multiverse-roster-heading" tabIndex={-1}>Who’s who</h3>
      </div>
      {characters.map((character) => (
        <details key={character.id} id={`who-${character.id}`} tabIndex={selectedCharacter === character.id ? -1 : undefined} open={selectedCharacter === character.id || undefined} className="multiverse-dossier">
          <summary>
            {character.emblemId && <Emblem id={character.emblemId} size={35} decorative />}
            <strong>{character.name}</strong>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className="multiverse-dossier-body">
            <p>{character.summary}</p>
            <SpoilerDetail detail={character.spoilerDetail} revealSpoilers={revealSpoilers} />
            {character.productionIds.length > 0 && (
              <ul className="multiverse-character-productions" aria-label="Relevant appearances">
                {getProductions(character.productionIds).map((item) => <li key={item.id}><span>{item.title}</span><WatchCheckbox production={item} /></li>)}
              </ul>
            )}
            <SourceLink source={character.source} />
            {character.archiveCharacterId && <Link className="multiverse-source" to={recordPath.character(character.archiveCharacterId)}>Open archive dossier <ArrowRight size={13} aria-hidden="true" /></Link>}
          </div>
        </details>
      ))}
    </section>
  )
}

function Crossovers({ guide, connections, destination, revealSpoilers }: {
  guide: FranchiseGuide
  connections: CompanionConnection[]
  destination?: ViewingDestination
  revealSpoilers: boolean
}) {
  if (connections.length === 0) return null

  return (
    <section className="multiverse-connections" aria-labelledby="multiverse-connections-heading">
      <div className="multiverse-section-heading">
        <p className="section-kicker"><GitBranch size={15} aria-hidden="true" /> Connections</p>
        <h3 id="multiverse-connections-heading" tabIndex={-1}>Where the paths cross</h3>
      </div>
      <ul className="multiverse-connection-list">
        {connections.map((connection) => {
          const neighbor = franchiseById.get(connection.from === guide.id ? connection.to : connection.from)
          return (
            <li key={connection.id}>
              <p className="multiverse-connection-kind">{connectionLabels[connection.kind]}</p>
              <h4>{connection.title}</h4>
              <p>{connection.summary}</p>
              <SpoilerDetail detail={connection.spoilerDetail} revealSpoilers={revealSpoilers} />
              {connection.productionIds.length > 0 && <p className="multiverse-connection-films"><strong>Viewing context</strong> {getProductions(connection.productionIds).map((item) => item.title).join(' · ')}</p>}
              <SourceLink source={connection.source} />
              {neighbor && <Link className="multiverse-source" to={`${guideHref(neighbor.id, destination)}#selected-guide`}>Explore {neighbor.name} <ArrowRight size={13} aria-hidden="true" /></Link>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function MultiverseGuide({ reducedMotion, revealSpoilers, onRevealSpoilers }: MultiverseGuideProps) {
  const { franchiseId } = useParams<{ franchiseId?: string }>()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<FranchiseGuide['kind'] | 'all' | 'favorites'>('all')
  const { profile, toggleFavorite } = useViewingProfile()
  const selection = franchiseId ? franchiseById.get(franchiseId) : catalog.franchises[0]
  const destination = destinationById.get(params.get('destination') ?? '')

  useEffect(() => {
    const title = franchiseId ? selection?.pageTitle ?? 'Guide unavailable' : 'Marvel Multiverse Explained'
    document.title = `${title} | TVA Archives`
  }, [franchiseId, selection])

  if (!selection) {
    return (
      <section className="folio-heading">
        <h1>Guide unavailable<span>.</span></h1>
        <p>We could not find a guide at this address.</p>
        <Link className="text-arrow" to={multiversePath()}>Open the multiverse guide <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </section>
    )
  }

  const filter = query.trim().toLowerCase()
  const guides = catalog.franchises.filter((guide) => {
    const eligible = kind === 'all' || (kind === 'favorites' ? profile.favorites.includes(guide.id) : guide.kind === kind)
    return eligible && `${guide.name} ${guide.pageTitle}`.toLowerCase().includes(filter)
  })
  const hiddenCharacterIds = new Set(revealSpoilers ? [] : selection.spoilerCharacterIds)
  const characters = selection.characterIds.flatMap((id) => {
    if (hiddenCharacterIds.has(id)) return []
    const character = characterById.get(id)
    return character ? [character] : []
  })
  const relevantDestinations = catalog.destinations.filter((item) => item.franchiseIds.includes(selection.id))
  const connections = catalog.connections.filter(({ from, to }) => from === selection.id || to === selection.id)
  const hasSpoilers = Boolean(selection.spoilerCharacterIds?.length) || characters.some((character) => Boolean(character.spoilerDetail))
    || selection.faq?.some((question) => Boolean(question.spoilerDetail))
    || connections.some((connection) => Boolean(connection.spoilerDetail))

  return (
    <div className="multiverse-guide">
      <header className="multiverse-heading folio-heading">
        <p className="print-kicker"><Compass size={17} aria-hidden="true" /> TVA field guide</p>
        <h1>{franchiseId ? selection.pageTitle.replace(/[.]$/, '') : 'Marvel Multiverse Explained'}<span>.</span></h1>
        {!franchiseId && <p>Trace the timelines, compare separate adaptations, and find the next film or series to watch.</p>}
      </header>

      <section id="branch-map" className="multiverse-map-section" aria-labelledby="multiverse-map-heading">
        <header className="multiverse-map-heading">
          <h2 id="multiverse-map-heading">Branch map</h2>
          <ul className="multiverse-map-legend" aria-label="Map key">
            <li data-kind="branch">Timeline branch</li>
            <li data-kind="crossover">Crossover</li>
            <li data-kind="adaptation">Separate adaptation</li>
          </ul>
        </header>
        <div className="multiverse-map-controls">
          <label>
            <span>Search guides</span>
            <input type="search" placeholder="Franchise, reality or timeline" value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          </label>
          <label>
            <span>Filter guide type</span>
            <select value={kind} onChange={(event) => setKind(event.currentTarget.value as typeof kind)}>
              <option value="all">All guide types</option>
              <option value="franchise">Franchises</option>
              <option value="timeline">Timelines</option>
              <option value="reality">Realities</option>
              <option value="favorites">My favorites</option>
            </select>
          </label>
          <label>
            <span>Highlight a destination</span>
            <select value={destination?.id ?? ''} onChange={(event) => {
              const next = new URLSearchParams(params)
              const id = event.currentTarget.value
              if (id) next.set('destination', id)
              else next.delete('destination')
              setParams(next, { replace: true })
            }}>
              <option value="">All branches</option>
              {catalog.destinations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <BranchMap guides={guides} selection={selection} destination={destination} reducedMotion={reducedMotion} />
        <footer className="multiverse-map-foot">
          <output aria-live="polite">{guides.length} {guides.length === 1 ? 'guide' : 'guides'} shown{destination ? <> · <LocateFixed size={14} aria-hidden="true" /> In the {destination.name} viewing guide</> : ''}.</output>
          <Link to={{ search: params.toString(), hash: '#selected-guide' }}>Jump to selected guide <ArrowDown size={15} aria-hidden="true" /></Link>
        </footer>
      </section>

      <section id="selected-guide" tabIndex={-1} className="multiverse-selection" aria-labelledby="multiverse-selection-heading">
        <header className="multiverse-selection-heading">
          <div>
            <p className="section-kicker">{guideLabels[selection.kind]} guide</p>
            <h2 id="multiverse-selection-heading">{selection.name}</h2>
            <p>{selection.summary}</p>
            <SourceLink source={selection.source} />
          </div>
          <div className="multiverse-selection-actions">
            {selection.emblemId && <Emblem id={selection.emblemId} size={94} decorative />}
            <button type="button" aria-pressed={profile.favorites.includes(selection.id)} aria-label={`Favorite ${selection.name}`} onClick={() => toggleFavorite(selection.id)}>
              <Heart size={16} aria-hidden="true" /> Favorite
            </button>
          </div>
        </header>

        {(relevantDestinations.length > 0 || hasSpoilers) && (
          <div className="multiverse-guide-controls">
            {relevantDestinations.map((item) => <Link className="multiverse-destination-link" key={item.id} to={watchPath(item.id)}>Plan for {item.name} <ArrowUpRight size={15} aria-hidden="true" /></Link>)}
            {hasSpoilers && (revealSpoilers ? (
              <Link to={hrefFor(routes.settings)}>Spoilers visible · Settings</Link>
            ) : <button type="button" onClick={onRevealSpoilers}>Reveal spoilers</button>)}
          </div>
        )}

        <nav className="multiverse-section-nav" aria-label={`${selection.name} sections`}>
          <Link to={{ search: params.toString(), hash: '#multiverse-watch-heading' }}>Viewing order</Link>
          {characters.length > 0 && <Link to={{ search: params.toString(), hash: '#multiverse-roster-heading' }}>Characters</Link>}
          {connections.length > 0 && <Link to={{ search: params.toString(), hash: '#multiverse-connections-heading' }}>Connections</Link>}
        </nav>

        <div className="multiverse-guide-layout">
          <WatchOrder guide={selection} destination={destination} />
          <div className="multiverse-guide-aside">
            <Roster characters={characters} selectedCharacter={params.get('character')} revealSpoilers={revealSpoilers} />
            {hiddenCharacterIds.size > 0 && <p className="multiverse-spoiler-notice">Some character appearances are hidden by your spoiler preference.</p>}
            <Crossovers guide={selection} connections={connections} destination={destination} revealSpoilers={revealSpoilers} />
            {Boolean(selection.faq?.length) && (
              <section className="multiverse-faq" aria-labelledby="multiverse-faq-heading">
                <div className="multiverse-section-heading"><h3 id="multiverse-faq-heading">More about this guide</h3></div>
                {selection.faq?.map((item) => (
                  <details className="multiverse-dossier" key={item.question}>
                    <summary><strong>{item.question}</strong><ChevronDown size={17} aria-hidden="true" /></summary>
                    <div className="multiverse-dossier-body">
                      <p>{item.answer}</p>
                      <SpoilerDetail detail={item.spoilerDetail} revealSpoilers={revealSpoilers} />
                    </div>
                  </details>
                ))}
              </section>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
