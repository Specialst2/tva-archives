import { ArrowLeft, ArrowUpRight, Play, Square } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Emblem } from '../emblems/Emblem'
import { emblems, isEmblemId } from '../emblems/registry'
import { emblemIds } from '../emblems/types'
import type { EmblemId } from '../emblems/types'
import { hrefFor, routes } from '../routes'
import './emblem-gallery.css'

const backgrounds = [
  { id: 'paper', name: 'Paper' },
  { id: 'ink', name: 'Dark' },
  { id: 'clear', name: 'Transparency grid' },
] as const

type Background = typeof backgrounds[number]['id']

export default function EmblemGallery({ reducedMotion }: { reducedMotion: boolean }) {
  const [params, setParams] = useSearchParams()
  const [background, setBackground] = useState<Background>('paper')
  const [previewSize, setPreviewSize] = useState(220)
  const [play, setPlay] = useState<{ id: EmblemId; take: number }>()
  const inspector = useRef<HTMLElement>(null)
  const requested = params.get('emblem')
  const selected = isEmblemId(requested) ? requested : emblemIds[0]
  const emblem = emblems[selected]
  const animated = play?.id === selected && !reducedMotion

  function selectEmblem(id: EmblemId) {
    setPlay(undefined)
    setParams({ emblem: id }, { replace: true })
    if (window.matchMedia('(max-width: 58rem)').matches) {
      inspector.current?.focus({ preventScroll: true })
      inspector.current?.scrollIntoView({ block: 'start' })
    }
  }

  return (
    <section className="emblem-gallery" aria-labelledby="emblem-gallery-title">
      <header className="folio-heading emblem-gallery-heading">
        <Link className="emblem-gallery-back" to={hrefFor(routes.settings)}><ArrowLeft size={16} aria-hidden="true" /> System Settings</Link>
        <h1 id="emblem-gallery-title">Emblem Gallery<span>.</span></h1>
        <p>Inspect {emblemIds.length} handcrafted SVG illustrations, compare backgrounds, and replay each effect.</p>
      </header>
      <div className="emblem-gallery-layout">
        <section className="emblem-inspection" aria-label="Emblem inspection" ref={inspector} tabIndex={-1}>
          <div className="emblem-inspection-title" aria-live="polite">
            <h2>{emblem.name}</h2>
            <p>{emblem.motif}</p>
          </div>
          <div className="emblem-stage" data-background={background}>
            <Emblem
              key={animated ? `${selected}-${play.take}` : selected}
              id={selected}
              size={previewSize}
              animated={animated}
            />
          </div>
          <div className="emblem-inspection-controls">
            <div role="group" aria-label="Preview background">
              {backgrounds.map(({ id, name }) => (
                <button type="button" key={id} aria-pressed={background === id} onClick={() => setBackground(id)}>{name}</button>
              ))}
            </div>
            <label className="emblem-inspection-size">
              Size <select value={previewSize} onChange={(event) => setPreviewSize(Number(event.currentTarget.value))}>
                <option value={28}>28 px</option>
                <option value={88}>88 px</option>
                <option value={220}>220 px</option>
              </select>
            </label>
          </div>
          <div className="emblem-inspection-effect">
            <div className="emblem-effect-copy">
              <p>{emblem.effect}</p>
              {reducedMotion && <small>Reduced motion is on.</small>}
            </div>
            <div className="emblem-effect-actions">
              <button className="terminal-button" type="button" disabled={reducedMotion} onClick={() => {
                setPlay((current) => ({ id: selected, take: (current?.take ?? 0) + 1 }))
              }}>
                <Play size={15} aria-hidden="true" /> {animated ? 'Replay effect' : 'Play effect'}
              </button>
              {animated && (
                <button className="terminal-button" type="button" onClick={() => setPlay(undefined)}>
                  <Square size={14} aria-hidden="true" /> Show static
                </button>
              )}
            </div>
          </div>
          <a className="emblem-reference" href={emblem.reference.url}>
            {emblem.reference.title} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </section>
        <ul className="emblem-plates" aria-label="Emblem collection">
          {emblemIds.map((id) => (
            <li key={id}>
              <button className="emblem-plate" type="button" aria-pressed={selected === id} onClick={() => selectEmblem(id)}>
                <Emblem id={id} size={88} decorative />
                <span>{emblems[id].name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
