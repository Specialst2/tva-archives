import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Archive, AudioLines, Fingerprint, GitBranch, Globe2, Orbit, Settings2 } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { hrefFor, routes } from './routes'
import { playTerminalTone, preferencesKey, readPreferences } from './preferences'
import { archiveData } from './data'
import { version } from '../package.json'

const Timeline = lazy(() => import('./modules/Timeline'))
const Records = lazy(() => import('./modules/Records'))
const Settings = lazy(() => import('./modules/Settings'))

const navigation = [
  { path: routes.timeline, label: 'Sacred Timeline', icon: GitBranch },
  { path: routes.variants, label: 'Variant Database', icon: Fingerprint },
  { path: routes.events, label: 'Event Archives', icon: Archive },
  { path: routes.universes, label: 'Universe Registry', icon: Globe2 },
  { path: routes.settings, label: 'System Settings', icon: Settings2 },
]

const alphaLabel = `Alpha ${version.replace(/\.0-alpha$/, '')}`

function useSystemMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

const bootSteps = ['Local archive mounted', 'Timeline records indexed', 'Terminal access available']

function BootSequence({ onClose, reducedMotion }: { onClose: () => void; reducedMotion: boolean }) {
  const [shown, setShown] = useState(reducedMotion ? bootSteps.length : 1)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useEffect(() => {
    if (shown >= bootSteps.length || reducedMotion) return
    const timer = window.setTimeout(() => setShown(shown + 1), 450)
    return () => window.clearTimeout(timer)
  }, [shown, reducedMotion])

  const visible = reducedMotion ? bootSteps.length : shown

  return (
    <dialog className="boot-dialog" ref={dialog} aria-labelledby="boot-title" onCancel={onClose}>
      <div className="boot-inner">
        <p className="section-kicker"><Orbit size={19} /> TVA Archives</p>
        <h2 id="boot-title">Initializing terminal</h2>
        <ol>{bootSteps.slice(0, visible).map((step) => <li key={step}>{step}</li>)}</ol>
        <button type="button" className="terminal-button" onClick={onClose}>Skip boot sequence</button>
        <button type="button" className="terminal-button button-primary" onClick={onClose} disabled={visible < bootSteps.length}>Enter archive</button>
      </div>
    </dialog>
  )
}

function TimelineIntro() {
  return (
    <header className="timeline-hero">
      <div className="hero-copy">
        <p className="section-kicker"><AudioLines size={17} /> Chronology archive</p>
        <h1>The Sacred<br />Timeline<span>.</span></h1>
        <p>Trace the events that shaped the MCU, from the main chronology to its branching realities.</p>
        <a className="hero-jump" href="#timeline-controls">Explore the timeline <ArrowDown size={15} /></a>
      </div>
    </header>
  )
}

function MissingPage() {
  return (
    <section className="module-heading missing-page">
      <p className="section-kicker">Archive lookup</p>
      <h1>Record not found</h1>
      <p>This archive address has no matching entry.</p>
      <Link className="terminal-button" to={routes.timeline}>Return to the timeline</Link>
    </section>
  )
}

export default function App() {
  const [preferences, setPreferences] = useState(readPreferences)
  const [bootVisible, setBootVisible] = useState(preferences.boot)
  const reducedMotion = useSystemMotion() || preferences.motion === 'reduced'
  const { pathname, hash } = useLocation()
  const lastPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    document.documentElement.dataset.text = preferences.textSize
    try { localStorage.setItem(preferencesKey, JSON.stringify(preferences)) } catch {
      // Keep the current session usable when storage is unavailable.
    }
  }, [preferences])

  useEffect(() => {
    const segments = pathname.split('/').filter(Boolean)
    const [section, id] = segments
    const nav = navigation.find(({ path }) => path === (section ? `/${section}` : '/'))
    const record = id && {
      variants: archiveData.characters,
      events: archiveData.events,
      universes: archiveData.universes,
    }[section as 'variants' | 'events' | 'universes']?.find((entry) => entry.id === id)
    let title = 'Record not found'
    if (segments.length < 2 && nav) title = section ? nav.label : 'The Sacred Timeline'
    if (segments.length === 2 && record) title = 'title' in record ? record.title : record.name
    document.title = `${title} | TVA Archives`
    if (lastPath.current !== pathname) {
      lastPath.current = pathname
      main.current?.focus({ preventScroll: true })
      if (!hash) window.scrollTo(0, 0)
    }
  }, [pathname, hash])

  function soundOnNavigation() {
    if (preferences.sound) playTerminalTone()
  }

  const recordProps = {
    data: archiveData,
    revealSpoilers: preferences.spoilers,
    onRevealSpoilers: () => setPreferences((current) => ({ ...current, spoilers: true })),
  }

  return (
    <div className="app" data-crt={preferences.crt} data-motion={reducedMotion ? 'reduced' : 'standard'} data-text={preferences.textSize}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="topbar">
        <Link className="wordmark" to={routes.timeline} onClick={soundOnNavigation}>
          <span className="wordmark-icon"><Orbit size={27} strokeWidth={1.7} /></span>
          <span>TVA<span className="wordmark-secondary"> Archives</span><small>Time Variance Authority</small></span>
        </Link>
        <div className="topbar-status">
          <span className="status-live"><i /> Local archive</span>
          <span className="version">{alphaLabel}</span>
        </div>
      </header>
      <div className="shell">
        <aside className="sidebar">
          <div className="sidebar-main">
            <p className="sidebar-label">Archive index</p>
            <nav aria-label="Archive">
              {navigation.map(({ path, label, icon: Icon }) => (
                <NavLink key={path} to={hrefFor(path)} end={path === '/'} onClick={soundOnNavigation}>
                  <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="sidebar-end">
            <a href="https://github.com/Specialst2/tva-archives">Project source <ArrowUpRight size={13} /></a>
          </div>
        </aside>
        <div className="workspace">
          <main id="main-content" ref={main} tabIndex={-1}>
            {pathname === routes.timeline && <TimelineIntro />}
            <Suspense fallback={<p role="status" className="module-loading">Loading archive…</p>}>
              <Routes>
                <Route path={routes.timeline} element={<div id="timeline-controls" tabIndex={-1}>
                    <Timeline {...recordProps} reducedMotion={reducedMotion} />
                  </div>} />
                <Route path={`${routes.variants}/:id?`} element={<Records key="character" kind="character" {...recordProps} />} />
                <Route path={`${routes.events}/:id?`} element={<Records key="event" kind="event" {...recordProps} />} />
                <Route path={`${routes.universes}/:id?`} element={<Records key="universe" kind="universe" {...recordProps} />} />
                <Route path={routes.settings} element={<Settings preferences={preferences} onChange={setPreferences} onBoot={() => setBootVisible(true)} />} />
                <Route path="*" element={<MissingPage />} />
              </Routes>
            </Suspense>
          </main>
          <footer className="footer">
            <p>Unofficial MCU fan project. No affiliation with Marvel or Disney.</p>
            <a href="https://github.com/Specialst2/tva-archives">GitHub <ArrowUpRight size={13} /></a>
          </footer>
        </div>
      </div>
      {bootVisible && <BootSequence reducedMotion={reducedMotion} onClose={() => setBootVisible(false)} />}
    </div>
  )
}
