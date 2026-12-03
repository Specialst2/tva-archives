import { ArrowRight, ArrowUpRight, LockKeyhole, Zap } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ArchiveData, ArchiveEvent, Universe } from '../data/types'
import { hrefFor, recordPath, routes } from '../routes'
import './nexus.css'

interface NexusProps {
  data: ArchiveData
  reducedMotion: boolean
  revealSpoilers: boolean
}

interface Branch {
  reality: Universe
  year: number
  event: ArchiveEvent
}

function collectBranches(data: ArchiveData) {
  return data.universes.flatMap<Branch>((reality) => {
    const year = reality.branchYear
    if (reality.kind !== 'branch' || !reality.parentId || year === null) return []

    const event = data.events.find((entry) =>
      entry.universeId === reality.id && reality.eventIds.includes(entry.id))
    return event ? [{ reality, year, event }] : []
  }).sort((a, b) => a.year - b.year)
}

function getTrace(index: number, count: number) {
  const endY = 250 + ((index + 1) / (count + 1) * 2 - 1) * 235
  return `M552 255C632 255 650 ${endY} 779 ${endY}H1173`
}

function NexusPlate({ count, activeIndex, take }: { count: number; activeIndex: number; take: number }) {
  const ink = useId()
  const paper = useId()

  return (
    <svg className="nexus-plate" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={ink} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="var(--ink)" />
          <circle cx="3.5" cy="3.5" r="1.25" fill="var(--paper)" opacity=".32" />
        </pattern>
        <pattern id={paper} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="var(--paper)" />
          <path d="m-2 2 4-4M0 7 7 0m-2 9 4-4" stroke="var(--ink)" strokeWidth="1" opacity=".35" />
        </pattern>
      </defs>

      <path d="M36 58 1010 27l140 127 1 254L229 463 55 361Z" fill={`url(#${ink})`} stroke="var(--paper-deep)" strokeWidth="1.5" opacity=".56" />
      <path d="m326 104 610-45m-770 365 625-48M84 109h56m-28-28v56m967 235h42m-21-21v42M333 381h32m-16-16v32" fill="none" stroke="var(--paper-deep)" strokeWidth="2" opacity=".68" />
      <path d="M340 382C357 254 547 107 749 87c193-20 267 56 222 137-54 98-258 172-410 174-94 1-169-15-214-51" fill="none" stroke="var(--ochre)" strokeWidth="3" opacity=".6" strokeDasharray="2 11" strokeLinecap="round" />
      <circle cx="550" cy="255" r="106" fill={`url(#${ink})`} stroke="var(--paper-deep)" strokeWidth="1.5" />
      <circle cx="550" cy="255" r="123" fill="none" stroke="var(--paper-deep)" strokeDasharray="2 10" strokeWidth="8" opacity=".78" />

      <g className="nexus-traces">
        <path className="nexus-trunk" d="M25 255H552" fill="none" stroke="var(--paper-light)" strokeWidth="11" />
        <path d="M25 255H552" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="1 15" strokeLinecap="round" />
        {Array.from({ length: count }, (_, index) => (
          <path className="nexus-trace" key={index} d={getTrace(index, count)} fill="none" stroke="var(--paper-deep)" strokeWidth="3" strokeDasharray="4 14" strokeLinecap="round" />
        ))}
      </g>

      {activeIndex >= 0 ? (
        <g key={take}>
          <path className="nexus-trace-live" d={getTrace(activeIndex, count)} pathLength="1" fill="none" stroke="var(--temporal)" strokeWidth="11" strokeLinecap="round" />
          <path d={getTrace(activeIndex, count)} fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="1 15" strokeLinecap="round" />
          <g className="nexus-burst">
            <path d="m482 126 25 74-79-10 72 51-88 50 104-5-25 81 68-56 43 89 19-101 85 42-43-77 104-12-96-34 40-78-81 47-21-95-48 83Z" fill="var(--rust)" stroke="var(--ink)" strokeWidth="12" strokeLinejoin="bevel" transform="translate(12 10)" />
            <path d="m482 126 25 74-79-10 72 51-88 50 104-5-25 81 68-56 43 89 19-101 85 42-43-77 104-12-96-34 40-78-81 47-21-95-48 83Z" fill="var(--ochre)" stroke="var(--ink)" strokeWidth="6" strokeLinejoin="bevel" />
            <path d="m453 129-57-33 33 57Zm210-11 56-50-16 68Zm35 208 81 25-47 12Zm-225 15-53 40-13-27Z" fill={`url(#${paper})`} stroke="var(--ink)" strokeWidth="3" />
            <text x="586" y="280" className="nexus-burst-word" textAnchor="middle" fill="var(--ink)" transform="rotate(-10 586 251)">NEXUS!</text>
          </g>
        </g>
      ) : (
        <g className="nexus-point">
          <circle cx="552" cy="255" r="52" fill="var(--ink)" stroke="var(--paper-light)" strokeWidth="4" />
          <path d="M552 203v104m-52-52h104" fill="none" stroke="var(--paper-light)" strokeWidth="2" />
          <circle cx="552" cy="255" r="23" fill="var(--ochre)" stroke="var(--ink)" strokeWidth="4" />
          <path d="m554 231-18 26h14l-4 18 21-28h-13Z" fill="var(--ink)" />
        </g>
      )}
    </svg>
  )
}

export default function Nexus({ data, reducedMotion, revealSpoilers }: NexusProps) {
  const branchGroup = useId()
  const proofNote = useId()
  const branches = collectBranches(data)
  const [selection, setSelection] = useState(() => branches.find(({ year }) => year === 2012)?.reality.id ?? branches[0]?.reality.id)
  const [printed, setPrinted] = useState(false)
  const [take, setTake] = useState(0)
  const [proofOpen, setProofOpen] = useState(false)
  const active = branches.find(({ reality }) => reality.id === selection) ?? branches[0]
  if (!active) return null

  const activeIndex = printed ? branches.indexOf(active) : -1
  const restricted = active.event.spoiler && !revealSpoilers

  function triggerNexus() {
    setPrinted(true)
    setTake((count) => count + 1)
  }

  return (
    <div className="nexus" data-reduced-motion={reducedMotion}>
      <figure className="nexus-scene">
        <div className="nexus-scene-head">
          <p>Illustrated branch experiment</p>
          <p className="nexus-scene-state" data-printed={printed}><span aria-hidden="true" />{printed ? 'Branch detected' : 'Timeline intact'}</p>
        </div>
        <div className="nexus-illustration">
          <NexusPlate count={branches.length} activeIndex={activeIndex} take={take} />
          <button
            type="button"
            className="nexus-proof"
            aria-label="Inspect the printer’s mark"
            aria-expanded={proofOpen}
            aria-controls={proofNote}
            onClick={() => setProofOpen((open) => !open)}
          >
            <svg viewBox="0 0 25 25" aria-hidden="true" focusable="false">
              <path d="M12.5 1v23M1 12.5h23" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12.5" cy="12.5" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="12.5" cy="12.5" r="3" fill="currentColor" />
            </svg>
          </button>
        </div>
        <figcaption className="nexus-caption">Fictional illustration with links to source-backed MCU records.</figcaption>
      </figure>

      <p id={proofNote} className="nexus-proof-note" hidden={!proofOpen}>
        <strong>Printer’s proof</strong> An extra second got caught in the margin.
      </p>

      <div className="nexus-controls">
        <fieldset className="nexus-choices">
          <legend>Choose a branch</legend>
          <div className="nexus-tabs">
            {branches.map((branch) => (
              <label className="nexus-tab" key={branch.reality.id} data-selected={branch.reality.id === active.reality.id}>
                <input
                  type="radio"
                  name={branchGroup}
                  value={branch.reality.id}
                  checked={branch.reality.id === active.reality.id}
                  onChange={() => {
                    setSelection(branch.reality.id)
                    setPrinted(false)
                  }}
                />
                <strong>{branch.year}</strong>
                <span>{branch.reality.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" className="nexus-trigger" onClick={triggerNexus}>
          <Zap size={19} aria-hidden="true" /> Trigger Nexus event
        </button>
      </div>

      <p className="nexus-live" role="status">
        {printed ? `Branch detected. ${active.reality.name}.` : ''}
      </p>
      {printed && (
        <div className="nexus-result">
          <div>
            <p className="nexus-result-context">{active.year} / {active.reality.name}</p>
            <h3>{active.event.title}</h3>
            {restricted
              ? <p className="nexus-warning"><LockKeyhole size={16} aria-hidden="true" /> Spoiler warning on file</p>
              : <p className="nexus-summary">{active.event.summary}</p>}
          </div>
          <div className="nexus-actions">
            <Link to={recordPath.event(active.event.id)}>Read the event record <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <Link to={{ pathname: hrefFor(routes.timeline), search: new URLSearchParams({ event: active.event.id }).toString() }}>
              Locate on the timeline <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
