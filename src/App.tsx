import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Menu, Settings2, X } from 'lucide-react'
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { hrefFor, routes } from './routes'
import { playTerminalTone, preferencesKey, readPreferences } from './preferences'
import { archiveData } from './data'
import { version } from '../package.json'
import Home from './modules/Home'

const Timeline = lazy(() => import('./modules/Timeline'))
const Records = lazy(() => import('./modules/Records'))
const Settings = lazy(() => import('./modules/Settings'))
const EmblemGallery = lazy(() => import('./modules/EmblemGallery'))
const WatchCompanion = lazy(() => import('./companion/WatchCompanion'))
const MultiverseGuide = lazy(() => import('./companion/MultiverseGuide'))
const ProfilePanel = lazy(() => import('./companion/ProfilePanel'))
const Doomsday = lazy(() => import('./doomsday/Doomsday'))

const navigation = [
  { path: routes.watch, label: 'Watch Companion' },
  { path: routes.multiverse, label: 'Multiverse Guide' },
  { path: routes.timeline, label: 'Sacred Timeline' },
  { path: routes.variants, label: 'Variant Database' },
  { path: routes.events, label: 'Event Archives' },
  { path: routes.universes, label: 'Universe Registry' },
]

const releaseLabel = version.replace(/^(\d+\.\d+\.\d+)-alpha$/, 'Alpha $1')
const introSeenKey = 'tva-archives.cover-seen.v1'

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

function ArchiveMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 42 42" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="40" height="40" fill="currentColor" />
      <path d="M10 10h22L24 21l8 11H10l8-11z" fill="none" stroke="var(--paper-light)" strokeWidth="2.4" />
      <path d="m23 9-6 13h5l-3 11 8-15h-5z" fill="var(--rust)" />
    </svg>
  )
}

function OpeningSequence({ onClose, reducedMotion }: { onClose: () => void; reducedMotion: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose }, [onClose])
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    const timer = reducedMotion ? undefined : window.setTimeout(() => close.current(), 1220)
    return () => {
      window.clearTimeout(timer)
      element?.close()
    }
  }, [reducedMotion])

  return (
    <dialog className="opening-dialog" ref={dialog} aria-labelledby="opening-title" onCancel={onClose}>
      <div className="opening-cover">
        <div className="opening-slice" aria-hidden="true" />
        <ArchiveMark className="opening-mark" />
        <h2 id="opening-title">TVA Archives</h2>
        <button type="button" className="opening-skip" onClick={onClose}>{reducedMotion ? 'Close opening' : 'Skip opening'}</button>
      </div>
    </dialog>
  )
}

function TimelineMasthead() {
  return (
    <header className="folio-heading timeline-masthead">
      <p className="print-kicker">The multiverse in order</p>
      <h1>The Sacred Timeline<span>.</span></h1>
      <p>Follow the MCU through confirmed events, approximate dates, and the realities that split away.</p>
      <a className="folio-jump" href="#timeline-controls">Jump to the timeline <ArrowDown size={16} aria-hidden="true" /></a>
    </header>
  )
}

function MissingPage() {
  return (
    <section className="folio-heading missing-page">
      <p className="print-kicker">Archive lookup</p>
      <h1>Record not found<span>.</span></h1>
      <p>This address has no matching entry in the archive.</p>
      <Link className="ink-link" to={routes.home}>Return to the field guide <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </section>
  )
}

function ScrollToAnchor() {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    target?.scrollIntoView()
    target?.focus({ preventScroll: true })
  }, [hash, key])
  return null
}

function ArchiveRoute() {
  return <><Outlet /><ScrollToAnchor /></>
}

export default function App() {
  const [preferences, setPreferences] = useState(readPreferences)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const reducedMotion = useSystemMotion() || preferences.motion === 'reduced'
  const { pathname, hash } = useLocation()
  const main = useRef<HTMLElement>(null)
  const routeWipe = useRef<HTMLDivElement>(null)
  const lastPath = useRef(pathname)
  const onHome = pathname === routes.home
  const onDoomsday = /^\/doomsday\/?$/i.test(pathname)
  const [opening, setOpening] = useState(() => {
    if (reducedMotion || onDoomsday) return false
    try {
      return preferences.boot || (onHome && !localStorage.getItem(introSeenKey))
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.dataset.text = preferences.textSize
    try { localStorage.setItem(preferencesKey, JSON.stringify(preferences)) } catch {
      // Keep the current session usable when storage is unavailable.
    }
  }, [preferences])

  useEffect(() => {
    const segments = pathname.split('/').filter(Boolean)
    const [section, id] = segments
    const nav = navigation.find(({ path }) => path === `/${section}`)
    const record = id && {
      variants: archiveData.characters,
      events: archiveData.events,
      universes: archiveData.universes,
    }[section as 'variants' | 'events' | 'universes']?.find((entry) => entry.id === id)
    let title = 'Record not found'
    if (segments.length === 0) title = 'For All Time. Always.'
    if (onDoomsday) title = 'Road to Doomsday'
    if (segments.length === 1 && nav) title = nav.label
    if (segments.length === 1 && section === 'settings') title = 'System Settings'
    if (segments.length === 1 && section === 'emblems') title = 'Emblem Gallery'
    if (segments.length === 2 && record) title = 'title' in record ? record.title : record.name
    if (segments.length > 2 || (section !== 'watch' && section !== 'multiverse')) document.title = `${title} | TVA Archives`

    if (lastPath.current === pathname) return
    const crossesPortal = onDoomsday || /^\/doomsday\/?$/i.test(lastPath.current)
    lastPath.current = pathname
    if (!hash) {
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }

    if (!reducedMotion) {
      if (routeWipe.current) routeWipe.current.dataset.portal = crossesPortal ? (onDoomsday ? 'enter' : 'exit') : ''
      const wipe = routeWipe.current?.animate?.([
        { visibility: 'visible', transform: 'translateX(-128%) skewX(-13deg)', offset: 0 },
        { visibility: 'visible', transform: 'translateX(-8%) skewX(-13deg)', offset: .46 },
        { visibility: 'hidden', transform: 'translateX(125%) skewX(-13deg)', offset: 1 },
      ], { duration: crossesPortal ? 660 : 440, easing: 'cubic-bezier(.55,.04,.25,1)' })
      return () => wipe?.cancel()
    }
  }, [pathname, hash, reducedMotion, onDoomsday])

  useEffect(() => {
    if (!menuOpen) return
    function dismissMenu(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuToggle.current?.focus()
    }
    document.addEventListener('keydown', dismissMenu)
    return () => document.removeEventListener('keydown', dismissMenu)
  }, [menuOpen])

  function closeOpening() {
    setOpening(false)
    try { localStorage.setItem(introSeenKey, '1') } catch {
      // Storage restrictions should never prevent skipping the opening.
    }
  }

  function navigate() {
    setMenuOpen(false)
    if (preferences.sound) playTerminalTone()
  }

  const recordProps = {
    data: archiveData,
    revealSpoilers: preferences.spoilers,
    onRevealSpoilers: () => setPreferences((current) => ({ ...current, spoilers: true })),
  }
  const changeSpoilers = (spoilers: boolean) => setPreferences((current) => ({ ...current, spoilers }))

  return (
    <div className="app" data-texture={preferences.crt} data-motion={reducedMotion ? 'reduced' : 'standard'} data-doomsday={onDoomsday}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {!onDoomsday && <header className="masthead">
        <div className="masthead-inner">
          <Link className="wordmark" to={routes.home} onClick={navigate}>
            <ArchiveMark className="wordmark-icon" />
            <span>TVA <span>Archives</span></span>
          </Link>
          <button ref={menuToggle} type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="archive-nav" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />} Menu
          </button>
          <nav id="archive-nav" aria-label="Archive" data-open={menuOpen}>
            {navigation.map(({ path, label }) => (
              <NavLink key={path} to={hrefFor(path)} onClick={navigate}>{label}</NavLink>
            ))}
            <NavLink className="masthead-settings" to={hrefFor(routes.settings)} aria-label="System Settings" title="System Settings" onClick={navigate}>
              <Settings2 size={20} aria-hidden="true" /><span>Settings</span>
            </NavLink>
          </nav>
        </div>
      </header>}
      <main id="main-content" ref={main} tabIndex={-1} className={onDoomsday ? 'doomsday-main' : onHome ? 'field-workspace' : 'archive-workspace'}>
        <Suspense fallback={<p role="status" className="module-loading">{onDoomsday ? 'Opening Road to Doomsday…' : 'Opening archive…'}</p>}>
          <Routes>
            <Route element={<ArchiveRoute />}>
              <Route path={routes.home} element={<Home {...recordProps} reducedMotion={reducedMotion} />} />
              <Route path={routes.doomsday} element={<Doomsday reducedMotion={reducedMotion} />} />
              <Route path={`${routes.watch}/:destinationId?`} element={<>
                <WatchCompanion revealSpoilers={preferences.spoilers} onRevealSpoilers={recordProps.onRevealSpoilers} />
                <ProfilePanel revealSpoilers={preferences.spoilers} onSpoilersChange={changeSpoilers} />
              </>} />
              <Route path={`${routes.multiverse}/:franchiseId?`} element={<MultiverseGuide reducedMotion={reducedMotion} revealSpoilers={preferences.spoilers} onRevealSpoilers={recordProps.onRevealSpoilers} />} />
              <Route path={routes.timeline} element={<>
                <TimelineMasthead />
                <div id="timeline-controls" tabIndex={-1}><Timeline {...recordProps} reducedMotion={reducedMotion} /></div>
              </>} />
              <Route path={`${routes.variants}/:id?`} element={<Records key="character" kind="character" {...recordProps} />} />
              <Route path={`${routes.events}/:id?`} element={<Records key="event" kind="event" {...recordProps} />} />
              <Route path={`${routes.universes}/:id?`} element={<Records key="universe" kind="universe" {...recordProps} />} />
              <Route path={routes.settings} element={<Settings preferences={preferences} onChange={setPreferences} onBoot={() => setOpening(true)} />} />
              <Route path={routes.emblems} element={<EmblemGallery reducedMotion={reducedMotion} />} />
              <Route path="*" element={<MissingPage />} />
            </Route>
          </Routes>
        </Suspense>
      </main>
      <div ref={routeWipe} className="route-wipe" aria-hidden="true" />
      {!onDoomsday && <footer className="footer">
        <div className="footer-inner">
          <Link className="footer-brand" to={routes.home} onClick={navigate}><ArchiveMark /> TVA Archives</Link>
          <p>Unofficial MCU fan project. Independent of Marvel and Disney.</p>
          <span>{releaseLabel}</span>
          <a href="https://github.com/Specialst2/tva-archives">Source on GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </footer>}
      {opening && !onDoomsday && <OpeningSequence reducedMotion={reducedMotion} onClose={closeOpening} />}
    </div>
  )
}
