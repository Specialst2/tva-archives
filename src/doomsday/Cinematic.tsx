import { useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { routes } from '../routes'
import './cinematic.css'

const center = 310
const trailerUrl = 'https://www.youtube.com/watch?v=hGaXQ8L_Z28'
const screeningDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})
const orbitTicks = Array.from({ length: 96 }, (_, index) => {
  const angle = index * Math.PI / 48
  const marked = index % 8 === 0
  const radius = marked ? 238 : 244
  return {
    x1: center + Math.cos(angle) * radius,
    y1: center + Math.sin(angle) * radius,
    x2: center + Math.cos(angle) * 250,
    y2: center + Math.sin(angle) * 250,
    opacity: marked ? .72 : .31,
  }
})
const sparks = Array.from({ length: 57 }, (_, index) => {
  const angle = index * 2.39996
  const radius = 115 + (index * 113 % 201)
  return {
    cx: center + Math.cos(angle) * radius,
    cy: center + Math.sin(angle) * radius,
    r: .55 + (index * 5 % 9) / 7,
    opacity: .23 + (index * 7 % 11) / 20,
  }
})

function DoomGeometry() {
  return (
    <svg className="dd-cinematic__geometry" viewBox="0 0 620 620" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="dd-orbit-aura">
          <stop stopColor="#5affaa" stopOpacity=".34" />
          <stop offset=".47" stopColor="#169760" stopOpacity=".18" />
          <stop offset="1" stopColor="#071d14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dd-orbit-metal" x2="1" y2="1">
          <stop stopColor="#c5e4d5" />
          <stop offset=".24" stopColor="#385e51" />
          <stop offset=".47" stopColor="#a3bcb0" />
          <stop offset=".68" stopColor="#3a544a" />
          <stop offset="1" stopColor="#0f2820" />
        </linearGradient>
        <linearGradient id="dd-orbit-reflection" x2="0" y2="1">
          <stop stopColor="#a2f1c3" />
          <stop offset=".55" stopColor="#387b5f" />
          <stop offset="1" stopColor="#10271e" />
        </linearGradient>
        <linearGradient id="dd-orbit-hood" x2=".78" y2="1">
          <stop stopColor="#397b5f" />
          <stop offset=".41" stopColor="#183b2e" />
          <stop offset=".82" stopColor="#091b15" />
          <stop offset="1" stopColor="#17432f" />
        </linearGradient>
        <linearGradient id="dd-orbit-deep" x2=".2" y2="1">
          <stop stopColor="#2b5143" />
          <stop offset=".36" stopColor="#152920" />
          <stop offset="1" stopColor="#06100c" />
        </linearGradient>
        <linearGradient id="dd-orbit-eye" x2="1" y2="0">
          <stop stopColor="#356649" />
          <stop offset=".51" stopColor="#acffd1" />
          <stop offset="1" stopColor="#398465" />
        </linearGradient>
        <radialGradient id="dd-orbit-floor">
          <stop stopColor="#7ae0a9" stopOpacity=".22" />
          <stop offset="1" stopColor="#204e38" stopOpacity="0" />
        </radialGradient>
        <pattern id="dd-orbit-grain" width="5" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 1h2m1 2h2" stroke="#abd6c1" strokeWidth=".35" strokeOpacity=".31" />
        </pattern>
        <clipPath id="dd-orbit-mask-clip">
          <path d="m310 163 48 19 53 54 1 112-44 67-58 27-58-27-44-67 1-112 53-54z" />
        </clipPath>
      </defs>
      <circle cx="310" cy="310" r="300" fill="url(#dd-orbit-aura)" />
      <g fill="none" stroke="#7ad5a8">
        <circle cx="310" cy="310" r="288" opacity=".11" strokeDasharray="1 8" />
        <circle cx="310" cy="310" r="273" opacity=".18" />
        <circle cx="310" cy="310" r="255" opacity=".3" />
        {orbitTicks.map(({ x1, y1, x2, y2, opacity }) => (
          <line key={`${x1},${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} opacity={opacity} />
        ))}
        <circle cx="310" cy="310" r="235" opacity=".22" />
        <circle cx="310" cy="310" r="220" opacity=".38" />
        <circle cx="310" cy="310" r="207" opacity=".2" />
        <circle cx="310" cy="310" r="179" opacity=".17" strokeDasharray="3 6" />
        <circle cx="310" cy="310" r="155" opacity=".12" />
        <path d="M310 18v52m0 480v52M18 310h52m480 0h52M102 102l36 36m344 344 36 36m0-416-36 36M138 482l-36 36" opacity=".35" />
        <path d="M301 56h18m-18 508h18M56 301v18m508-18v18" strokeWidth="2" opacity=".65" />
      </g>
      <g className="dd-cinematic__orbit dd-cinematic__orbit--outer" fill="none" stroke="#9afdc4">
        <circle cx="310" cy="310" r="255" strokeDasharray="112 189 5 209 69 274 112 632" strokeWidth="1.6" opacity=".61" transform="rotate(-112 310 310)" />
        <circle cx="310" cy="310" r="255" strokeDasharray="24 777" strokeWidth="3.25" opacity=".91" transform="rotate(-95 310 310)" />
        <path d="m310 48 4 7-4 7-4-7zM568 310l-7 4-7-4 7-4zM52 310l7-4 7 4-7 4z" fill="#9afdc4" stroke="none" />
      </g>
      <g className="dd-cinematic__orbit dd-cinematic__orbit--inner" fill="none" stroke="#a6efc6">
        <circle cx="310" cy="310" r="220" strokeDasharray="14 32 66 297 39 185 101 649" strokeWidth="1.75" opacity=".67" transform="rotate(37 310 310)" />
        <circle cx="310" cy="310" r="207" strokeDasharray="4 66 41 362 14 81 17 716" opacity=".65" transform="rotate(-30 310 310)" />
        <circle cx="310" cy="310" r="179" strokeDasharray="89 473" opacity=".4" transform="rotate(45 310 310)" />
      </g>
      <g className="dd-cinematic__shards" fill="#74e5ac" stroke="#74e5ac" strokeLinejoin="round">
        <path d="m111 187 75-72-41 91z" fillOpacity=".06" strokeOpacity=".22" />
        <path d="m120 213 48-16-30 87z" fillOpacity=".11" strokeOpacity=".18" />
        <path d="m493 170 36 47-65-28z" fillOpacity=".09" strokeOpacity=".14" />
        <path d="m510 409-74 80 23-70z" fillOpacity=".11" strokeOpacity=".23" />
        <path d="m95 376 79 89-59-33z" fillOpacity=".07" strokeOpacity=".12" />
        <path d="m119 240 20 75-51 61 59-26m369-154-45 59 53 37-54 37 33 63m-117 73 61 16 21 36m-296-21 37-59 71 49m53-362 31-43 1 48" fill="none" strokeOpacity=".25" />
      </g>
      <g className="dd-cinematic__sparks" fill="#ccffe2">
        {sparks.map(({ cx, cy, r, opacity }) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} opacity={opacity} />)}
      </g>
      <ellipse cx="310" cy="474" rx="229" ry="80" fill="url(#dd-orbit-floor)" />
      <g className="dd-cinematic__mask" strokeLinejoin="round">
        <path d="m310 102 100 48 55 94 24 134-50 71-129 44-129-44-50-71 24-134 55-94z" fill="#081711" stroke="#355e4d" />
        <path d="m310 102-100 48-55 94-24 134 50 71 129 44-75-62-63-73 17-116 46-71z" fill="url(#dd-orbit-hood)" stroke="#4a8268" strokeOpacity=".8" />
        <path d="m310 102 100 48 55 94 24 134-50 71-129 44 75-62 63-73-17-116-46-71z" fill="url(#dd-orbit-hood)" stroke="#4a8268" strokeOpacity=".8" />
        <path d="m210 150 25 21-46 71-17 116 63 73-54 18-50-71 24-134zm200 0-25 21 46 71 17 116-63 73 54 18 50-71-24-134z" fill="#050f0d" fillOpacity=".43" stroke="#a5d1bb" strokeOpacity=".26" />
        <path d="m310 102-75 69-46 71 59-48 62-40 62 40 59 48-46-71zm0 391 75-62 54 18z" fill="#538e73" fillOpacity=".46" stroke="#b4e7c9" strokeOpacity=".32" />
        <path d="m310 113 93 45m-93-45-93 45m-51 92-23 126 43 63m268-189 23 126-43 63" fill="none" stroke="#93cfad" strokeOpacity=".44" />
        <path d="m310 163 48 19 53 54 1 112-44 67-58 27-58-27-44-67 1-112 53-54z" fill="url(#dd-orbit-deep)" stroke="#93b8a7" strokeWidth="2" />
        <path d="m310 163 48 19 53 54-18 37-49-14-34 21-34-21-49 14-18-37 53-54z" fill="url(#dd-orbit-metal)" stroke="#b9dace" strokeOpacity=".63" />
        <path d="m310 163 48 19 53 54-42-9-59 29-59-29-42 9 53-54z" fill="url(#dd-orbit-reflection)" fillOpacity=".76" />
        <path d="m310 177 59 50 42 9-18 37-49-14-34 21-34-21-49 14-18-37 42-9z" fill="url(#dd-orbit-metal)" fillOpacity=".58" stroke="#bddecf" strokeOpacity=".34" />
        <path d="m209 236 18 37 21 32-20 39-20 4zm202 0-18 37-21 32 20 39 20 4z" fill="#344b42" stroke="#adcbbd" strokeOpacity=".56" />
        <path d="m227 273 49-14 24 21-27 23-25 2zm166 0-49-14-24 21 27 23 25 2z" fill="#050d0a" stroke="#779e8e" />
        <path d="m238 279 37-9 14 11-19 12-20 1zm144 0-37-9-14 11 19 12 20 1z" fill="#174533" opacity=".85" />
        <path className="dd-cinematic__eyes" d="m245 284 31-9 8 6-15 8-15 1zm130 0-31-9-8 6 15 8 15 1z" fill="url(#dd-orbit-eye)" />
        <path d="m310 256-27 61 27 36 27-36z" fill="url(#dd-orbit-metal)" stroke="#abc8b9" strokeOpacity=".66" />
        <path d="m310 256 1 75 26-14zm-27 61 28 14-1 22z" fill="#111f19" fillOpacity=".56" />
        <path d="m248 305 25-2 10 14 27 36-38-9-44 0zm124 0-25-2-10 14-27 36 38-9 44 0z" fill="url(#dd-orbit-reflection)" stroke="#9ac2ae" strokeOpacity=".45" />
        <path d="m208 348 20-4 44 0-9 25-11 46zm204 0-20-4-44 0 9 25 11 46z" fill="url(#dd-orbit-metal)" stroke="#a9ccbb" strokeOpacity=".4" />
        <path d="m272 344 38 9 38-9 9 25 11 46-58 27-58-27 11-46z" fill="url(#dd-orbit-deep)" stroke="#81a895" strokeOpacity=".73" />
        <path d="m273 365 37 6 37-6-6 19-31 12-31-12z" fill="#050c09" stroke="#76968a" strokeOpacity=".65" />
        <path d="m288 372 4 13m8-11 2 15m8-14v17m10-18-2 15m14-17-4 13m-62 18 44 20 44-20" fill="none" stroke="#719385" strokeWidth="2" strokeOpacity=".65" />
        <path d="M205 160h210v284H205z" fill="url(#dd-orbit-grain)" clipPath="url(#dd-orbit-mask-clip)" opacity=".34" />
        <path d="m170 382 25 33m255-33-25 33m-215-72 41 70m159-70-41 70" fill="none" stroke="#c2eed8" strokeOpacity=".36" />
      </g>
      <g className="dd-cinematic__distortion" fill="none" stroke="#81fbb6" strokeOpacity=".4">
        <path d="m50 300 101-17 80 13 141-27 192 18m-477 52 88-15 79 17 177-38 100 14m-443 34 123-16 40 18 115-20 129 9" />
        <path d="m80 350 102-18 46 16 151-27 145 8" strokeDasharray="7 4 49 18 5 39" />
      </g>
    </svg>
  )
}

function Countdown({ target, screeningLabel }: { target: Date; screeningLabel: string }) {
  const [nowSeconds, setNowSeconds] = useState(() => Math.floor(Date.now() / 1000))
  useEffect(() => {
    let timeout: number
    const tick = () => {
      const currentTime = Date.now()
      setNowSeconds(Math.floor(currentTime / 1000))
      timeout = window.setTimeout(tick, 1000 - currentTime % 1000)
    }
    timeout = window.setTimeout(tick, 1000 - Date.now() % 1000)
    return () => window.clearTimeout(timeout)
  }, [])

  const seconds = Math.max(0, Math.ceil(target.getTime() / 1000) - nowSeconds)
  const units = [
    { label: 'Days', value: Math.floor(seconds / 86400), remaining: Math.min(seconds / 86400 / 30, 1) },
    { label: 'Hours', value: Math.floor(seconds / 3600) % 24, remaining: seconds % 86400 / 86400 },
    { label: 'Minutes', value: Math.floor(seconds / 60) % 60, remaining: seconds % 3600 / 3600 },
    { label: 'Seconds', value: seconds % 60, remaining: seconds % 60 / 60 },
  ]

  return (
    <div className="dd-cinematic__clock">
      <p className="dd-cinematic__deadline">
        <span>{seconds > 0 ? 'Countdown to screening' : 'Screening date reached'}</span>
        <span className="dd-cinematic__date">
          <time dateTime={target.toISOString()}>{screeningDateFormat.format(target)}</time>
          <span>{screeningLabel}</span>
        </span>
      </p>
      <div role="timer" aria-label="Time remaining until screening">
        <dl className="dd-cinematic__units">
          {units.map(({ label, value, remaining }) => (
            <div className="dd-cinematic__unit" key={label}>
              <dt>{label}</dt>
              <dd data-long={value > 9999}>{String(value).padStart(2, '0')}</dd>
              <svg viewBox="0 0 44 44" aria-hidden="true" focusable="false">
                <circle cx="22" cy="22" r="20" pathLength="1" />
                <circle className="dd-cinematic__unit-progress" cx="22" cy="22" r="20" pathLength="1" strokeDasharray={`${remaining} 1`} />
              </svg>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

type CinematicProps = {
  target: Date
  screeningLabel: string
  reducedMotion: boolean
}

export default function Cinematic({ target, screeningLabel, reducedMotion }: CinematicProps) {
  return (
    <section className="dd-cinematic" data-motion={reducedMotion ? 'reduced' : 'full'} aria-labelledby="doomsday-title">
      <nav className="dd-cinematic__nav" aria-label="Road to Doomsday navigation">
        <div className="dd-cinematic__nav-inner">
          <Link className="dd-cinematic__return" to={routes.home}>
            <ArrowLeft size={16} aria-hidden="true" /> TVA Archives
          </Link>
          <div className="dd-cinematic__nav-links">
            <Link to="#watchlists">Watchlists</Link>
            <Link to="#planner">Planner</Link>
          </div>
        </div>
      </nav>
      <div className="dd-cinematic__stage">
        <div className="dd-cinematic__art" aria-hidden="true"><DoomGeometry /></div>
        <div className="dd-cinematic__inner">
          <div className="dd-cinematic__intro">
            <p className="dd-cinematic__kicker"><span aria-hidden="true" /> Avengers viewing companion</p>
            <h1 className="dd-cinematic__title" id="doomsday-title">
              <span className="dd-cinematic__title-prelude">Road to</span>{' '}
              <span className="dd-cinematic__title-metal">Doomsday</span>
            </h1>
            <p className="dd-cinematic__lede">Pick a watchlist and build your viewing plan for <cite>Avengers: Doomsday</cite>.</p>
          </div>
          <Countdown target={target} screeningLabel={screeningLabel} />
          <div className="dd-cinematic__actions">
            <Link className="dd-cinematic__cta" to="#watchlists">Explore watchlists <ArrowDown size={16} aria-hidden="true" /></Link>
            <a className="dd-cinematic__trailer" href={trailerUrl}>Watch final trailer <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  )
}
