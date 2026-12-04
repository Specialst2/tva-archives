import { ArrowDown, ArrowUpRight, AudioLines, Archive, Globe2 } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { hrefFor, recordPath, routes } from '../routes'
import { multiversePath, watchPath } from '../companion/links'
import type { ArchiveData } from '../data/types'
import '../styles/home.css'

const Nexus = lazy(() => import('./Nexus'))

const assets = `${import.meta.env.BASE_URL}assets/`

function Poster({ reducedMotion }: { reducedMotion: boolean }) {
  function trackPointer(event: PointerEvent<HTMLElement>) {
    if (reducedMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--poster-x', `${((event.clientX - rect.left) / rect.width - .5) * 20}px`)
    event.currentTarget.style.setProperty('--poster-y', `${((event.clientY - rect.top) / rect.height - .5) * 15}px`)
  }

  return (
    <section className="cover" aria-labelledby="cover-title" onPointerMove={trackPointer} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty('--poster-x')
      event.currentTarget.style.removeProperty('--poster-y')
    }}>
      <div className="cover-sheet">
        <div className="cover-copy">
          <p className="print-kicker"><AudioLines size={19} aria-hidden="true" /> An unofficial MCU field guide</p>
          <h1 id="cover-title"><span>For all</span> <span>time.</span> <em>Always.</em></h1>
          <p className="cover-description">Find your next Marvel watch, follow the branches, and see how your favorite stories connect.</p>
          <div className="cover-actions">
            <Link className="cover-cta" to={watchPath()}>Plan your next Marvel adventure <ArrowUpRight size={19} aria-hidden="true" /></Link>
            <Link className="cover-cta cover-cta-secondary" to={multiversePath()}>Explore the multiverse <ArrowUpRight size={19} aria-hidden="true" /></Link>
            <a className="cover-jump" href="#branch-point">Try the Nexus experiment <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <figure className="cover-figure">
          <div className="cover-orbit" aria-hidden="true">
            <svg viewBox="0 0 640 640" focusable="false">
              <defs>
                <pattern id="orbit-dot" width="5" height="5" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="0.82" fill="currentColor" />
                </pattern>
              </defs>
              <circle cx="320" cy="320" r="274" fill="url(#orbit-dot)" opacity=".38" />
              <circle cx="320" cy="320" r="272" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="320" cy="320" r="289" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="1.4 10" />
              <path d="M54 320H586M320 54V586M92 158 551 480M120 529 522 109" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M101 90h38m-19-19v38m397 426h38m-19-19v38M559 113h38m-19-19v38M63 489h38m-19-19v38" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </div>
          <picture>
            <source media="(max-width: 720px)" srcSet={`${assets}fractured-hourglass-small.webp`} />
            <img src={`${assets}fractured-hourglass.webp`} alt="A shattered hourglass with a lightning-shaped fracture running through it" fetchPriority="high" width="1000" height="1250" />
          </picture>
          <figcaption>Artist’s impression · Temporal fracture</figcaption>
        </figure>
        <div className="cover-folio" aria-hidden="true"><i /><i /><i /><i /></div>
      </div>
    </section>
  )
}

function DestinationFeature() {
  return (
    <section className="destination-feature" aria-labelledby="home-destination-title">
      <div className="destination-feature-inner">
        <svg className="destination-feature-art" viewBox="0 0 96 96" aria-hidden="true" focusable="false" fill="none" stroke="currentColor">
          <circle cx="48" cy="48" r="44" strokeDasharray="1 4" opacity=".45" />
          <circle cx="48" cy="48" r="36" opacity=".65" />
          <circle cx="48" cy="48" r="40" strokeDasharray="24 13 5 31 45 88 36 58" strokeWidth="1.5" />
          <path d="m48 17 22 16 5 26-12 15-15 5-15-5-12-15 5-26z" fill="#16372a" />
          <path d="m48 27 17 13-2 20-15 10-15-10-2-20z" fill="#0c2018" stroke="#8ea69a" />
          <path d="m34 44 9 3m19-3-9 3m-9 9h8m-10 6h12" strokeWidth="1.5" />
          <path d="M48 3v8m0 74v8M3 48h8m74 0h8" />
        </svg>
        <div><h2 id="home-destination-title">Road to Doomsday</h2><p>Choose a watchlist, track your progress, and plan what to watch before <cite>Avengers: Doomsday</cite>.</p></div>
        <Link className="ink-link" to={routes.doomsday}>Enter Road to Doomsday <ArrowUpRight size={19} aria-hidden="true" /></Link>
      </div>
    </section>
  )
}

interface HomeProps {
  data: ArchiveData
  reducedMotion: boolean
  revealSpoilers: boolean
}

function BranchChapter({ data, reducedMotion, revealSpoilers }: HomeProps) {
  const chapter = useRef<HTMLElement>(null)
  const [nearby, setNearby] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (nearby || !chapter.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNearby(true)
    }, { rootMargin: '520px' })
    observer.observe(chapter.current)
    return () => observer.disconnect()
  }, [nearby])

  return (
    <section ref={chapter} id="branch-point" className="branch-prologue" aria-labelledby="branch-heading" tabIndex={-1}>
      <div className="branch-prologue-inner">
        <div className="branch-prologue-heading">
          <div>
            <p className="print-kicker">The Sacred Timeline</p>
            <h2 id="branch-heading">Time has <em>branches.</em></h2>
          </div>
          <div className="branch-prologue-intro">
            <p>A single moment can lead to a different history. Follow one branch below, or trace the full timeline.</p>
            <Link className="text-arrow" to={hrefFor(routes.timeline)}>Open the living timeline <ArrowUpRight size={19} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="branch-lab">
          {nearby && (
            <Suspense fallback={<p role="status" className="chapter-loading">Opening branch experiment…</p>}>
              <Nexus data={data} reducedMotion={reducedMotion} revealSpoilers={revealSpoilers} />
            </Suspense>
          )}
        </div>
      </div>
    </section>
  )
}

function VariantInk({ branched }: { branched: boolean }) {
  return (
    <svg viewBox="0 0 460 430" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="dossier-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.06" fill="#201812"/>
        </pattern>
        <pattern id="dossier-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0v6" stroke="#201812" strokeWidth="1.2"/>
        </pattern>
      </defs>
      <circle cx="232" cy="215" r="167" fill={branched ? '#a6b572' : '#eb5b2c'} stroke="#201812" strokeWidth="4" />
      <circle cx="232" cy="215" r="151" fill="url(#dossier-dots)" opacity=".42" />
      <circle cx="232" cy="215" r="177" fill="none" stroke="#201812" strokeWidth="7" strokeDasharray="2 10" />
      <path d="M17 229h86m251 0h91M230 26v62m0 267v45m-137-55 38-30m205-205 32-38M419 325l-56-25M87 112l23 25" fill="none" stroke="#201812" strokeWidth="2.2" />
      <path d="M143 127c-39-31-49-72-30-105 5 50 62 65 98 121l19 37 20-36c35-56 92-72 97-122 19 33 10 73-29 104l-27 25 10 45-15 85-31 45-25 12-26-12-30-45-15-85 10-45z" fill="#f7ebcb" stroke="#201812" strokeWidth="7" strokeLinejoin="round"/>
      <path d="m124 62 33 68 32 19-8 50 16 74-6 19 20 33-2-58-16-58 13-49zm211 0-33 68-31 19 8 50-17 74 8 19-21 33 2-58 16-58-12-49z" fill="url(#dossier-hatch)" />
      <path d="m159 196 67 25 4 48-8 46-23-35zm143 0-67 25-5 48 8 46 24-35z" fill="#201812"/>
      <path d="m183 227 41 12m15 0 41-12" stroke={branched ? '#eeb746' : '#eb5b2c'} strokeWidth="5"/>
      {branched && <path d="m259 108-28 71 17-4-20 54 31-30-16 1 31-86z" fill="#eeb746" stroke="#201812" strokeWidth="3" />}
      <path d="M109 378c68-29 170-32 233-9m-230 17c77-26 163-23 237-11" fill="none" stroke="#201812" strokeWidth="2.7" />
      <path d="m397 100 4 10 10 4-10 4-4 10-4-10-10-4 10-4zm-330 178 4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#f7ebcb" stroke="#201812" strokeWidth="2.5" />
    </svg>
  )
}

function VariantChapter({ data, revealSpoilers }: Pick<HomeProps, 'data' | 'revealSpoilers'>) {
  const identities = ['loki', 'loki-variant'].flatMap((id) => {
    const character = data.characters.find((item) => item.id === id)
    return character ? [character] : []
  })
  const [selected, setSelected] = useState(0)
  const character = identities[selected]
  if (!character) return null

  return (
    <section className="variant-feature" aria-labelledby="variant-feature-title">
      <div className="variant-feature-inner">
        <div className="variant-feature-copy">
          <p className="print-kicker">From the variant files</p>
          <h2 id="variant-feature-title">Same name.<br /><em>Different life.</em></h2>
          <p>One character can leave more than one story behind. Compare two versions of Loki.</p>
          <div className="variant-feature-controls" role="group" aria-label="Choose a Loki record">
            {identities.map((entry, position) => (
              <button key={entry.id} type="button" aria-pressed={selected === position} onClick={() => setSelected(position)}>
                {position === 0 ? 'Loki Laufeyson' : '2012 Variant'}
              </button>
            ))}
          </div>
          <Link className="text-arrow" to={hrefFor(routes.variants)}>Browse the variant files <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
        <figure className="variant-feature-card" data-alternate={selected !== 0}>
          <VariantInk branched={selected !== 0} />
          <figcaption>
            <div aria-live="polite">
              <p>{character.name}</p>
              {(!character.spoiler || revealSpoilers) && <small>{character.summary}</small>}
            </div>
            <Link to={recordPath.character(character.id)} aria-label={`Open dossier for ${character.name}`}><ArrowUpRight size={24} aria-hidden="true" /></Link>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

function ArchiveChapter({ data }: Pick<HomeProps, 'data'>) {
  return (
    <section className="archive-spread" aria-labelledby="archive-spread-title">
      <div className="archive-spread-inner">
        <header>
          <h2 id="archive-spread-title">Enter the<br /><em>archives.</em></h2>
          <p>Follow the evidence from an event to the people and realities it changed.</p>
        </header>
        <div className="archive-spread-index">
          <Link to={hrefFor(routes.events)}>
            <Archive size={26} strokeWidth={2.4} aria-hidden="true" />
            <span><strong>Event Archives</strong><small>{data.events.length} source-linked events</small></span>
            <ArrowUpRight size={26} aria-hidden="true" />
          </Link>
          <Link to={hrefFor(routes.universes)}>
            <Globe2 size={26} strokeWidth={2.4} aria-hidden="true" />
            <span><strong>Universe Registry</strong><small>{data.universes.length} realities and locations</small></span>
            <ArrowUpRight size={26} aria-hidden="true" />
          </Link>
          <details className="reading-key">
            <summary>How to read the records</summary>
            <p>Canon entries cite the films, series, or official material. Uncertain dates and archive-assigned reality names carry their own labels. The experiments and artwork are fictional framing. Fan theories stay outside the catalog.</p>
          </details>
        </div>
        <details className="printers-mark">
          <summary aria-label="Inspect the misprint"><span aria-hidden="true">✳</span></summary>
          <p><strong>Printer’s note</strong> This issue was checked in triplicate. The third copy came back with tomorrow’s date.</p>
        </details>
      </div>
    </section>
  )
}

export default function Home({ data, reducedMotion, revealSpoilers }: HomeProps) {
  return (
    <div className="field-guide">
      <Poster reducedMotion={reducedMotion} />
      <DestinationFeature />
      <BranchChapter data={data} reducedMotion={reducedMotion} revealSpoilers={revealSpoilers} />
      <VariantChapter data={data} revealSpoilers={revealSpoilers} />
      <ArchiveChapter data={data} />
    </div>
  )
}
