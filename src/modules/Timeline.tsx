import { scaleLinear } from 'd3-scale'
import {
  ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, ChevronDown,
  CircleDot, Crosshair, GitBranch, LockKeyhole, Minus, Plus, Radio, ScanLine,
} from 'lucide-react'
import { LazyMotion, domAnimation, m } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, Dispatch, KeyboardEvent, PointerEvent, RefObject, SetStateAction } from 'react'
import { Link } from 'react-router-dom'
import type { ArchiveData, ArchiveEvent, Chronology, Universe } from '../data/types'
import { recordPath } from '../routes'
import './timeline.css'

interface TimelineProps {
  data: ArchiveData
  reducedMotion: boolean
  revealSpoilers: boolean
  onRevealSpoilers: () => void
}

type Range = [number, number]
type Filter = Chronology | 'all'
type DatedEvent = ArchiveEvent & { year: number }
type Track = { universe: Universe; y: number; events: DatedEvent[] }
type EventGroup = { universe: Universe; events: DatedEvent[] }
type Selection = { eventId: string } | { group: EventGroup } | null

const placement: Record<Chronology, string> = {
  confirmed: 'Confirmed placement',
  uncertain: 'Approximate placement',
  'outside-time': 'Outside linear time',
}

const zoomStep = 1.6
const minimumSpan = 1.5
const plotTop = 48
const trackSpacing = 56

function span(range: Range) {
  return range[1] - range[0]
}

function getBounds(events: ArchiveEvent[]): Range {
  const years = events.flatMap((event) => event.year === null ? [] : [event.year])
  if (!years.length) return [2000, 2030]
  return [Math.floor(Math.min(...years)) - 1, Math.ceil(Math.max(...years)) + 1]
}

function constrain(range: Range, bounds: Range): Range {
  const width = Math.min(span(range), span(bounds))
  const start = Math.min(Math.max(range[0], bounds[0]), bounds[1] - width)
  return [start, start + width]
}

function getZoom(range: Range, bounds: Range, factor: number, anchor = 0.5): Range {
  const newWidth = Math.max(minimumSpan, Math.min(span(range) / factor, span(bounds)))
  const start = range[0] + (span(range) - newWidth) * anchor
  return constrain([start, start + newWidth], bounds)
}

function chronological(a: ArchiveEvent, b: ArchiveEvent) {
  return (a.year ?? Number.MAX_SAFE_INTEGER) - (b.year ?? Number.MAX_SAFE_INTEGER)
}

function visibleTitle(event: ArchiveEvent, revealSpoilers: boolean) {
  return event.spoiler && !revealSpoilers ? 'Restricted event' : event.title
}

function usePlotWidth(ref: RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(640)

  useEffect(() => {
    const plot = ref.current
    if (!plot) return

    const update = () => setWidth(Math.max(1, plot.clientWidth))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(plot)
    return () => observer.disconnect()
  }, [ref])

  return width
}

function createGroups(events: DatedEvent[], position: (year: number) => number) {
  const groups: DatedEvent[][] = []
  for (const event of events) {
    const last = groups.at(-1)
    if (last && position(event.year) - position(last[0].year) < 30) {
      last.push(event)
    } else {
      groups.push([event])
    }
  }
  return groups
}

interface PlotProps {
  bounds: Range
  range: Range
  tracks: Track[]
  selected: ArchiveEvent | undefined
  selectedGroup: EventGroup | undefined
  showGroup: (group: EventGroup) => void
  showEvent: (event: ArchiveEvent) => void
  setRange: Dispatch<SetStateAction<Range>>
  revealSpoilers: boolean
  emptyMessage: string
}

function TimelinePlot({
  bounds, range, tracks, selected, selectedGroup, showGroup, showEvent, setRange, revealSpoilers, emptyMessage,
}: PlotProps) {
  const plot = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, number>())
  const width = usePlotWidth(plot)
  const inset = width < 440 ? 19 : 30
  const available = Math.max(1, width - 2 * inset)
  const axis = scaleLinear().domain(range).range([inset, inset + available])
  const tickCount = Math.max(2, Math.floor(available / 96))
  const ticks = axis.ticks(tickCount).filter(Number.isInteger)
  const tickLabel = axis.tickFormat(tickCount, '~f')
  const height = Math.max(255, plotTop * 2 + trackSpacing * tracks.length)
  const axisY = height - 37

  function zoom(factor: number) {
    setRange((current) => getZoom(current, bounds, factor))
  }

  function move(fraction: number) {
    setRange((current) => {
      const shift = span(current) * fraction
      return constrain([current[0] + shift, current[1] + shift], bounds)
    })
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return

    switch (event.key) {
      case '+':
      case '=':
        zoom(zoomStep)
        break
      case '-':
        zoom(1 / zoomStep)
        break
      case 'ArrowLeft':
        move(-0.22)
        break
      case 'ArrowRight':
        move(0.22)
        break
      case 'Home':
        setRange(bounds)
        break
      default:
        return
    }
    event.preventDefault()
  }

  function startPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as Element).closest('button')) return

    pointers.current.set(event.pointerId, event.clientX)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    const pointer = pointers.current.get(event.pointerId)
    if (pointer === undefined) return

    const otherPointer = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1]
    const plotLeft = event.currentTarget.getBoundingClientRect().left + inset
    pointers.current.set(event.pointerId, event.clientX)
    if (otherPointer === undefined) {
      move((pointer - event.clientX) / available)
      return
    }

    const distanceBefore = Math.max(12, Math.abs(otherPointer - pointer))
    const distanceAfter = Math.max(12, Math.abs(otherPointer - event.clientX))
    const previousCenter = (otherPointer + pointer) / 2
    const anchor = Math.max(0, Math.min(1, (previousCenter - plotLeft) / available))
    setRange((current) => getZoom(current, bounds, distanceAfter / distanceBefore, anchor))
  }

  useEffect(() => {
    const node = plot.current
    if (!node) return

    function wheel(event: WheelEvent) {
      if (!event.ctrlKey || !node) return
      event.preventDefault()
      const left = node.getBoundingClientRect().left
      const anchor = Math.max(0, Math.min(1, (event.clientX - left - inset) / available))
      const factor = 2 ** (-Math.max(-160, Math.min(160, event.deltaY)) / 180)
      setRange((current) => getZoom(current, bounds, factor, anchor))
    }

    node.addEventListener('wheel', wheel, { passive: false })
    return () => node.removeEventListener('wheel', wheel)
  }, [available, bounds, inset, setRange])

  const hasMarkers = tracks.some((track) =>
    track.events.some((event) => event.year >= range[0] && event.year <= range[1]),
  )

  /* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex -- The labelled plot has keyboard pan/zoom and contains native marker buttons. */
  return (
    <div
      aria-describedby="timeline-input-help"
      aria-label="Timeline plot"
      className="tva-timeline-plot"
      ref={plot}
      role="region"
      style={{ '--plot-height': `${height}px` } as CSSProperties}
      tabIndex={0}
      onKeyDown={keyboard}
      onLostPointerCapture={(event) => pointers.current.delete(event.pointerId)}
      onPointerCancel={(event) => pointers.current.delete(event.pointerId)}
      onPointerDown={startPointer}
      onPointerMove={movePointer}
      onPointerUp={(event) => pointers.current.delete(event.pointerId)}
    >
      <svg aria-hidden="true" className="tva-timeline-diagram" height={height} width={width}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line className="tva-timeline-gridline" x1={axis(tick)} x2={axis(tick)} y1={24} y2={axisY} />
            <line className="tva-timeline-axis" x1={axis(tick)} x2={axis(tick)} y1={axisY} y2={axisY + 6} />
            <text className="tva-timeline-tick" textAnchor="middle" x={axis(tick)} y={axisY + 22}>{tickLabel(tick)}</text>
          </g>
        ))}
        <line className="tva-timeline-axis" x1={inset} x2={width - inset} y1={axisY} y2={axisY} />
        {tracks.map((track) => {
          const { universe, y } = track
          const parent = tracks.find((candidate) => candidate.universe.id === universe.parentId)
          const branchX = universe.branchYear === null ? null : axis(universe.branchYear)
          const edge = width - inset
          const lineClass = universe.kind === 'primary' ? 'is-primary' : 'is-branch'
          const firstEvent = track.events[0]?.year
          const trackStart = branchX ?? (universe.kind === 'primary' || firstEvent === undefined ? inset : axis(firstEvent))
          if (trackStart > edge) return null
          const left = Math.max(inset, trackStart)
          const parentCurve = branchX !== null && branchX >= inset && parent
            ? `M ${left} ${parent.y} V ${y} H ${edge}`
            : `M ${left} ${y} H ${edge}`
          const lineStyle = universe.kind === 'branch' && universe.branchYear === null ? ' is-undated' : ''

          return (
            <g className={`tva-timeline-track ${lineClass}${lineStyle}`} key={universe.id}>
              <path className="tva-timeline-track-glow" d={parentCurve} pathLength={1} />
              <path className="tva-timeline-track-line" d={parentCurve} pathLength={lineStyle ? undefined : 1} />
            </g>
          )
        })}
      </svg>

      {tracks.map(({ universe, y, events }) => {
        const visibleEvents = events.filter((event) => event.year >= range[0] && event.year <= range[1])
        const groups = createGroups(visibleEvents, axis)
        const trackLabel = universe.spoiler && !revealSpoilers ? 'Restricted reality' : universe.name
        const primary = universe.kind === 'primary'
        return (
          <div className={`tva-timeline-markers ${primary ? 'is-primary' : 'is-branch'}`} key={universe.id}>
            <span className="tva-timeline-track-label" style={{ left: inset, top: y - 23 }}>{trackLabel}</span>
            {groups.map((group) => {
              const first = group[0]
              const selectedFirstId = selectedGroup?.events[0]?.id
              const active = group.some((event) => event.id === selected?.id || event.id === selectedFirstId)
              const left = group.reduce((total, event) => total + axis(event.year), 0) / group.length
              const isGroup = group.length > 1
              const title = isGroup
                ? `${group.length} events in ${trackLabel}`
                : `${visibleTitle(first, revealSpoilers)} · ${first.dateLabel}`
              const uncertainty = group.every((event) => event.chronology === 'uncertain')
              return (
                <button
                  aria-label={title}
                  aria-pressed={active}
                  className={`tva-timeline-node${isGroup ? ' is-group' : ''}${uncertainty ? ' is-uncertain' : ''}`}
                  key={first.id}
                  onClick={() => isGroup ? showGroup({ universe, events: group }) : showEvent(first)}
                  style={{ left, top: y }}
                  title={title}
                  type="button"
                >
                  <span className="tva-timeline-node-core">{isGroup ? group.length : null}</span>
                </button>
              )
            })}
          </div>
        )
      })}

      {!hasMarkers && <div className="tva-timeline-plot-empty">{emptyMessage}</div>}
    </div>
  )
  /* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */
}

interface InspectorProps {
  data: ArchiveData
  selection: Selection
  selectedEvent: ArchiveEvent | undefined
  revealSpoilers: boolean
  onRevealSpoilers: () => void
  showEvent: (event: ArchiveEvent) => void
  reducedMotion: boolean
  panel: RefObject<HTMLElement | null>
}

function TimelineInspector({
  data, selection, selectedEvent, revealSpoilers, onRevealSpoilers, showEvent, reducedMotion, panel,
}: InspectorProps) {
  const currentGroup = selection && 'group' in selection ? selection.group : undefined
  const universe = data.universes.find((item) => item.id === selectedEvent?.universeId)
  const restricted = Boolean(selectedEvent?.spoiler && !revealSpoilers)

  return (
    <aside aria-label="Timeline event details" className="tva-timeline-inspector" ref={panel} tabIndex={-1}>
      <div className="tva-timeline-inspector-label"><Crosshair size={15} aria-hidden="true" /> Event details</div>
      <span className="sr-only" role="status">
        {selectedEvent ? `Selected ${visibleTitle(selectedEvent, revealSpoilers)}` : ''}
        {currentGroup ? `Selected group of ${currentGroup.events.length} events` : ''}
      </span>
      <LazyMotion features={domAnimation}>
        <m.div
          className="tva-timeline-inspector-body"
          key={selectedEvent?.id ?? currentGroup?.events[0]?.id ?? 'empty'}
          initial={reducedMotion ? false : { y: 4 }}
          animate={{ y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
        >
          {currentGroup && (
            <>
              <h3>{currentGroup.events.length} events</h3>
              <p>Choose a record to inspect this cluster.</p>
              <ul className="tva-timeline-group-list">
                {currentGroup.events.map((event) => (
                  <li key={event.id}>
                    <button onClick={() => showEvent(event)} type="button">
                      <span>{visibleTitle(event, revealSpoilers)}</span>
                      <span>{event.dateLabel}<ArrowUpRight size={13} aria-hidden="true" /></span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {selectedEvent && (
            <>
              <div className={`tva-timeline-status is-${selectedEvent.chronology}`}>
                <CircleDot size={13} aria-hidden="true" /> {placement[selectedEvent.chronology]}
              </div>
              <h3>{visibleTitle(selectedEvent, revealSpoilers)}</h3>
              <div className="tva-timeline-event-meta">
                <CalendarDays size={14} aria-hidden="true" />
                <span>{selectedEvent.dateLabel}</span>
                {universe && (!universe.spoiler || revealSpoilers) && (
                  <Link to={recordPath.universe(universe.id)}>{universe.name}</Link>
                )}
              </div>
              {restricted ? (
                <div className="tva-timeline-restricted">
                  <p>This record contains MCU plot spoilers. Revealing it enables spoilers across the archive.</p>
                  <button onClick={onRevealSpoilers} type="button">
                    <LockKeyhole size={14} aria-hidden="true" /> Reveal spoilers
                  </button>
                </div>
              ) : (
                <>
                  <p>{selectedEvent.summary}</p>
                  {selectedEvent.productionIds.length > 0 && (
                    <div className="tva-timeline-related">
                      <h4>Productions</h4>
                      {data.productions.filter((item) => selectedEvent.productionIds.includes(item.id)).map((item) => (
                        <a href={item.source.url} key={item.id}>{item.title}<ArrowUpRight size={13} aria-hidden="true" /></a>
                      ))}
                    </div>
                  )}
                  {selectedEvent.characterIds.length > 0 && (
                    <div className="tva-timeline-related">
                      <h4>Personnel</h4>
                      <div className="tva-timeline-related-characters">
                        {data.characters.filter((item) => selectedEvent.characterIds.includes(item.id)).map((item) => (
                          <Link key={item.id} to={recordPath.character(item.id)}>{item.name}</Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <Link className="tva-timeline-file-link" to={recordPath.event(selectedEvent.id)}>
                    Open event record <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </>
              )}
            </>
          )}
          {!selectedEvent && !currentGroup && (
            <p className="tva-timeline-inspector-empty">Select a marker or an entry in the event index to inspect a record.</p>
          )}
        </m.div>
      </LazyMotion>
    </aside>
  )
}

function chooseDefaultRange(bounds: Range, events: ArchiveEvent[]): Range {
  const start = bounds[1] - 30
  const dated = events.filter((event) => event.year !== null)
  const recent = dated.filter((event) => (event.year ?? -Infinity) >= start)
  if (bounds[0] < start && recent.length / dated.length >= 0.7) return [start, bounds[1]]
  return bounds
}

export default function Timeline({ data, reducedMotion, revealSpoilers, onRevealSpoilers }: TimelineProps) {
  const panel = useRef<HTMLElement>(null)
  const [bounds] = useState(() => getBounds(data.events))
  const [range, setRange] = useState(() => chooseDefaultRange(bounds, data.events))
  const [chronology, setChronology] = useState<Filter>('all')
  const [universeId, setUniverseId] = useState('all')
  const [selection, setSelection] = useState<Selection>(() => {
    const initialEvent = data.events.find((event) => event.id === 'battle-of-new-york' && !event.spoiler)
      ?? data.events.find((event) => !event.spoiler && event.chronology === 'confirmed')
    return initialEvent ? { eventId: initialEvent.id } : null
  })

  const events = data.events
    .filter((event) => chronology === 'all' || event.chronology === chronology)
    .filter((event) => universeId === 'all' || event.universeId === universeId)
    .sort(chronological)
  const datedEvents = events.filter((event): event is DatedEvent => event.year !== null)
  const undatedEvents = events.filter((event) => event.year === null)
  const plottedUniverses = data.universes
    .filter((universe) => datedEvents.some((event) => {
      if (event.universeId !== universe.id) return false
      const visibleYear = event.year >= range[0] && event.year <= range[1]
      return universe.kind === 'primary' || visibleYear
    }))
    .sort((a, b) => Number(b.kind === 'primary') - Number(a.kind === 'primary'))
  const primaryRow = plottedUniverses.length > 2 ? 1 : 0
  const tracks = plottedUniverses.map((universe, index) => ({
    universe,
    y: plotTop + 19 + trackSpacing * (index === 0 ? primaryRow : index <= primaryRow ? index - 1 : index),
    events: datedEvents.filter((event) => event.universeId === universe.id),
  }))
  const selectedId = selection && 'eventId' in selection ? selection.eventId : undefined
  const selectedEvent = events.find((event) => event.id === selectedId)
  const canPanLeft = range[0] > bounds[0] + 0.001
  const canPanRight = range[1] < bounds[1] - 0.001
  const canZoomIn = span(range) > minimumSpan + 0.001
  const canZoomOut = span(range) < span(bounds) - 0.001
  const displayYear = (year: number) => Number(year.toFixed(1)).toString()

  function bringDetailsIntoView() {
    panel.current?.focus({ preventScroll: true })
    panel.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  function showEvent(event: ArchiveEvent, fromIndex = false) {
    setSelection({ eventId: event.id })
    if (fromIndex || window.matchMedia('(max-width: 740px)').matches) {
      requestAnimationFrame(bringDetailsIntoView)
    }
    if (event.year === null) return

    const year = event.year
    setRange((current) => {
      if (year >= current[0] && year <= current[1]) return current
      const halfSpan = span(current) / 2
      return constrain([year - halfSpan, year + halfSpan], bounds)
    })
  }

  function scrollTimeline(fraction: number) {
    setRange((current) => {
      const shift = span(current) * fraction
      return constrain([current[0] + shift, current[1] + shift], bounds)
    })
  }

  function clearFilters() {
    setChronology('all')
    setUniverseId('all')
    setSelection(null)
  }

  return (
    <section aria-label="Interactive Sacred Timeline" className="tva-timeline" data-reduced-motion={reducedMotion}>
      <div className="tva-timeline-toolbar">
        <div className="tva-timeline-monitor"><Radio size={16} aria-hidden="true" /><h2>Timeline monitor</h2></div>
        <div className="tva-timeline-filters">
          <label>
            <span className="sr-only">Filter by reality</span>
            <GitBranch size={14} aria-hidden="true" />
            <select value={universeId} onChange={(event) => {
              setUniverseId(event.target.value)
              setSelection(null)
              setRange(bounds)
            }}>
              <option value="all">All realities</option>
              {data.universes.filter((universe) => data.events.some((event) => event.universeId === universe.id)).map((universe) => (
                <option key={universe.id} value={universe.id}>
                  {universe.spoiler && !revealSpoilers ? 'Restricted reality' : universe.name}
                </option>
              ))}
            </select>
            <ChevronDown className="tva-timeline-select-caret" size={13} aria-hidden="true" />
          </label>
          <label>
            <span className="sr-only">Filter by chronology</span>
            <select value={chronology} onChange={(event) => {
              setChronology(event.target.value as Filter)
              setSelection(null)
              setRange(bounds)
            }}>
              <option value="all">All placements</option>
              <option value="confirmed">Confirmed</option>
              <option value="uncertain">Approximate</option>
              <option value="outside-time">Outside linear time</option>
            </select>
            <ChevronDown className="tva-timeline-select-caret" size={13} aria-hidden="true" />
          </label>
          <div aria-label="Timeline zoom" className="tva-timeline-zoom" role="group">
            <button aria-label="Zoom out" disabled={!canZoomOut} onClick={() => setRange((current) => getZoom(current, bounds, 1 / zoomStep))} title="Zoom out" type="button"><Minus size={16} aria-hidden="true" /></button>
            <button aria-label="Zoom in" disabled={!canZoomIn} onClick={() => setRange((current) => getZoom(current, bounds, zoomStep))} title="Zoom in" type="button"><Plus size={16} aria-hidden="true" /></button>
            <button aria-label="Fit all years" onClick={() => setRange(bounds)} title="Fit all years" type="button"><ScanLine size={16} aria-hidden="true" /></button>
          </div>
        </div>
      </div>

      <div className="tva-timeline-workspace">
        <div className="tva-timeline-chart">
          <div className="tva-timeline-chart-header">
            <span>Year range <strong aria-live="polite">{displayYear(range[0])}–{displayYear(range[1])}</strong></span>
            <div aria-label="Pan timeline" className="tva-timeline-pan" role="group">
              <button aria-label="Pan earlier" disabled={!canPanLeft} onClick={() => scrollTimeline(-0.22)} title="Pan earlier" type="button"><ArrowLeft size={15} aria-hidden="true" /></button>
              <button aria-label="Pan later" disabled={!canPanRight} onClick={() => scrollTimeline(0.22)} title="Pan later" type="button"><ArrowRight size={15} aria-hidden="true" /></button>
            </div>
          </div>
          <TimelinePlot
            bounds={bounds}
            emptyMessage={datedEvents.length > 0 ? 'No records in this year range' : 'No records on the dated axis'}
            range={range}
            revealSpoilers={revealSpoilers}
            selected={selectedEvent}
            selectedGroup={selection && 'group' in selection ? selection.group : undefined}
            setRange={setRange}
            showEvent={showEvent}
            showGroup={(group) => {
              setSelection({ group })
              if (window.matchMedia('(max-width: 740px)').matches) requestAnimationFrame(bringDetailsIntoView)
            }}
            tracks={tracks}
          />
          <div className="tva-timeline-chart-footer">
            <div aria-label="Timeline legend" className="tva-timeline-legend">
              <span><i className="is-main" /> Main timeline</span>
              <span><i className="is-branch" /> Alternate reality</span>
              <span><i className="is-approximate" /> Approximate date</span>
            </div>
            <p id="timeline-input-help">Drag to pan. Use the arrow keys to pan and + or − to zoom when the plot has focus.</p>
          </div>
        </div>
        <TimelineInspector
          data={data}
          onRevealSpoilers={onRevealSpoilers}
          panel={panel}
          reducedMotion={reducedMotion}
          revealSpoilers={revealSpoilers}
          selectedEvent={selectedEvent}
          selection={selection}
          showEvent={showEvent}
        />
        {undatedEvents.length > 0 && (
          <div className="tva-timeline-outside">
            <p><ArrowDownLeft size={13} aria-hidden="true" /> Undated records</p>
            <div>
              {undatedEvents.map((event) => {
                const production = data.productions.find((item) => item.id === event.productionIds[0])
                return (
                  <button aria-pressed={selectedEvent?.id === event.id} key={event.id} onClick={() => showEvent(event)} type="button">
                    {visibleTitle(event, revealSpoilers)}
                    <span>{event.chronology === 'outside-time' ? 'Outside time' : 'Date uncertain'}</span>
                    {event.spoiler && !revealSpoilers && production && <span>· {production.title}</span>}
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {events.length === 0 ? (
        <div className="tva-timeline-no-results">
          <p>No events match these filters.</p>
          <button onClick={clearFilters} type="button">Clear filters</button>
        </div>
      ) : (
        <details className="tva-timeline-index">
          <summary><span>Event index</span><span className="tva-timeline-index-count">{events.length} records <ChevronDown size={15} aria-hidden="true" /></span></summary>
          <ul>
            {events.map((event) => (
              <li key={event.id}>
                <button aria-pressed={selectedEvent?.id === event.id} onClick={() => showEvent(event, true)} type="button">
                  <span>{visibleTitle(event, revealSpoilers)}</span>
                  <span>{event.dateLabel}</span>
                  <span>{placement[event.chronology]}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
