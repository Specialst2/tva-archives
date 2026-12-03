import type { EmblemArtProps, EmblemDefinition } from './types'
import { starPoints } from './geometry'
import './core-art.css'

const ink = '#201812'
const paper = '#faefd8'

function IronMan({ uid }: EmblemArtProps) {
  const energy = `${uid}-reactor-energy`

  return (
    <>
      <defs>
        <radialGradient id={energy}>
          <stop stopColor="#f3ffff" />
          <stop offset=".68" stopColor="#a4e6ed" />
          <stop offset="1" stopColor="#59abbf" />
        </radialGradient>
      </defs>
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M31 14h58l22 25v43L87 107H33L9 82V39Z" fill="#ab3432" />
        <path d="M10 43l18 9v26l-13 9-6-5V43Zm100 0-18 9v26l13 9 6-5V43Z" fill="#782529" />
        <path d="M31 14h58l11 13-17 9H37l-17-9Zm5 72h48l12 10-9 11H33l-9-11Z" fill="#dda542" />
        <path d="M29 39l13-12h36l13 12v39L78 91H42L29 78Z" fill="#333437" />
        <path d="M36 44h48l-24 38Z" fill={`url(#${energy})`} />
        <path d="M44 48h32L60 74Z" fill="#e9fcfc" stroke="#4d94a2" strokeWidth="1.7" />
      </g>
      <path d="M13 39l19-21h56l19 21M37 100h46" fill="none" stroke="#ffd17a" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M37 39l6-6h9m16 0h9l6 6M37 79l6 6h9m16 0h9l6-6" fill="none" stroke="#92c9d1" strokeWidth="2.2" strokeLinecap="round" />
      <path className="core-reactor-charge" d="M30 41h60L60 91Z" fill="none" stroke="#c4fbff" strokeWidth="2.5" strokeLinejoin="round" pathLength="1" />
      <g className="core-reactor-pulse" fill="#e8ffff">
        <path d="M44 48h32L60 74Z" />
        <circle cx="59" cy="54" r="4.5" />
      </g>
    </>
  )
}

function CaptainAmerica({ uid }: EmblemArtProps) {
  const mask = `${uid}-shield-disc`
  const metal = `${uid}-shield-metal`

  return (
    <>
      <defs>
        <clipPath id={mask}><circle cx="60" cy="60" r="48" /></clipPath>
        <linearGradient id={metal} x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#fcf4df" />
          <stop offset=".58" stopColor="#f2e5c5" />
          <stop offset="1" stopColor="#c4ae89" />
        </linearGradient>
      </defs>
      <g className="core-shield-disc" stroke={ink} strokeWidth="2.6">
        <circle cx="60" cy="60" r="49" fill="#ad302e" />
        <circle cx="60" cy="60" r="39" fill={`url(#${metal})`} />
        <circle cx="60" cy="60" r="29.5" fill="#ad302e" />
        <circle cx="60" cy="60" r="20.75" fill="#264a69" strokeWidth="2.3" />
        <polygon points={starPoints(60, 60, 5, 16.5, 7.05)} fill={paper} stroke="none" />
        <path d="M27 34a42 42 0 0 1 35-17m32 53a36 36 0 0 1-18 22" stroke="#fff2d7" strokeWidth="2.2" opacity=".6" fill="none" strokeLinecap="round" />
        <g clipPath={`url(#${mask})`} stroke="none">
          <path className="core-shield-sheen" d="M-23 129 78-11h13L-10 129Zm14 0L92-11h5L-4 129Z" fill="#fff5dc" />
        </g>
      </g>
    </>
  )
}

function boltPoints(start: [number, number], end: [number, number], offsets: number[]) {
  const horizontal = end[0] - start[0]
  const vertical = end[1] - start[1]
  const length = Math.hypot(horizontal, vertical)
  return offsets.map((offset, index) => {
    const progress = index / (offsets.length - 1)
    const x = start[0] + horizontal * progress - vertical * offset / length
    const y = start[1] + vertical * progress + horizontal * offset / length
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
}

function Thor() {
  return (
    <>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 77l11-16-2 13h7L11 96l5-19Z" fill="#dfad52" stroke={ink} strokeWidth="2.4" />
        <path d="m96 62 4 3m2 10 6 5" stroke="#c59145" strokeWidth="2.4" />
        <polyline className="core-thor-lightning" points={boltPoints([108, 12], [76, 45], [0, -5, 6, -3, 8, 0])} pathLength="1" stroke="#40809c" strokeWidth="3.5" />
        <polyline className="core-thor-lightning core-thor-lightning-echo" points={boltPoints([15, 99], [61, 66], [0, 4, -5, 8, 0])} pathLength="1" stroke="#40809c" strokeWidth="3.3" />
      </g>
      <g transform="rotate(-28 60 60)" stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M52 48h16v49q0 6-6 6h-4q-6 0-6-6Z" fill="#885839" />
        <path d="m54 63 12 5m-12 4 12 5m-12 4 12 5m-12 4 12 5" stroke="#e3b776" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M56 101v6q0 5 5 5t5-5v-6" fill="none" stroke="#8c6147" strokeWidth="2.3" />
        <path d="M24 23h72l7 9v21l-7 8H24l-7-8V32Z" fill="#acb3ad" />
        <path d="M23 23h74l6 9H17Zm-6 30h86l-7 8H24Z" fill="#e1d3b7" strokeWidth="2.2" />
        <path d="M20 33h80v19H20Z" fill="#848c87" stroke="none" />
        <path d="M27 36v13m66-13v13m-61-8h14m28 4h13" stroke="#dad9c4" strokeWidth="2.1" strokeLinecap="round" />
        <path d="m60 34 6 7-6 8-6-8Z" fill="#e2d5b7" strokeWidth="1.8" />
      </g>
    </>
  )
}

function Hulk() {
  return (
    <>
      <g className="core-hulk-impact" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="m7 80 11-5-8-8m103 13-11-5 8-8M12 100l12-6m84 6-12-6" stroke="#85a950" strokeWidth="3.8" />
        <path d="M13 86H6m108 0h-7M22 58l-7-8m83 8 7-8" stroke="#c99e52" strokeWidth="2.5" />
      </g>
      <g className="core-hulk-fist" stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="m37 106-2-17-12-12-8-22q-3-7 2-13l9-9 1-10q1-9 10-10 8-1 12 7 3-10 12-10 8-1 12 8 4-7 12-5 7 1 9 9 7-4 12 2 3 4 2 12l-4 25q-2 11-14 25l-5 20Z" fill="#77a04c" />
        <path d="M66 61q16-3 28-19l10-2-3 21q-2 10-14 22-5 7-6 20H68l4-20-6-11Z" fill="#54813c" stroke="none" />
        <path d="M30 28q1-9 8-9 6-1 8 7l-3 10-13 1Zm22-3q2-10 9-10 7-1 9 8l-4 13H51Zm22 1q3-8 9-8 7 1 8 8l-4 11H72Zm20 6q4-7 8-4 3 2 2 9l-1 3H92Z" fill="#a1bd63" stroke="none" />
        <path d="m49 22-5 17m29-19-5 17m26-13-4 15M27 38l8 13c5 7 11 7 15 2q4-5 2-11l-3-10 15 8q7 4 4 11-3 8-13 9l-14 4m21-5c7 0 12-3 14-10l3-11m-2 20c6 0 10-3 12-10l2-5m-1 13c6-1 9-5 10-11M27 60q3 13 15 20l8 6m19-19-9 13-1 11" fill="none" strokeWidth="2.55" />
        <path d="m35 93 14 4 10-3 11 3 19-5-3 17H37Z" fill="#73577e" />
        <path d="m40 100 10 3 10-3 11 3 11-4" fill="none" stroke="#b39ab6" strokeWidth="1.8" />
      </g>
    </>
  )
}

function BlackWidow({ uid }: EmblemArtProps) {
  const lens = `${uid}-widow-lens`
  const hourglass = 'M33 33h54L65 60l22 27H33l22-27Z'

  return (
    <>
      <defs>
        <clipPath id={lens}><circle cx="60" cy="60" r="40" /></clipPath>
      </defs>
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M36 14h48l22 22v48l-22 22H36L14 84V36Z" fill="#24202a" />
        <path d="m36 22-14 14v9m62-23 14 14v9M22 76v8l14 14m62-22v8L84 98" fill="none" stroke="#cfbca2" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="60" cy="60" r="39.5" fill="#35272c" stroke="#746157" strokeWidth="1.6" />
        <path d={hourglass} fill="#c43838" stroke={paper} strokeWidth="2.4" />
        <path d="M39 36h42L63 59l-3-3-6-12Zm0 48 17-20 3 4-9 12h30l3 4Z" fill="#ef7261" stroke="none" />
        <g className="core-widow-shutter" clipPath={`url(#${lens})`} stroke="none">
          <path className="core-widow-slat" d="M16 57 38 18h61L70 47H47L34 64Z" fill="#edb1a1" />
          <path className="core-widow-slat" d="m104 63-22 39H21l29-29h23l13-17Z" fill="#edb1a1" />
        </g>
      </g>
    </>
  )
}

function Hawkeye() {
  return (
    <>
      <path d="M14 49 25 32 60 49l35-17 11 17-46 25Z" fill="#a785b5" stroke={ink} strokeWidth="3.1" strokeLinejoin="round" />
      <path d="m24 48 36 20 36-20-36 13Z" fill="#d5b9d9" />
      <path d="m24 61 36 19 36-19v15L60 96 24 76Z" fill="#65466f" stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
      <g className="core-hawkeye-sight" fill="none" stroke="#8b669d" strokeWidth="2.8" strokeLinecap="round">
        <path d="M62 19h12l6 4m21 16 4 7v10m-2 23-4 7-8 5m-33 11H46l-6-4m-21-16-4-7V63m2-22 4-7 8-5" />
      </g>
      <g transform="rotate(-43 60 61)">
        <g className="core-hawkeye-arrow" stroke={ink} strokeWidth="2.8" strokeLinejoin="round">
          <path d="M17 58h66V47l24 14-24 14V64H17Z" fill={paper} />
          <path d="m17 58-7-9h16l8 12-8 12H10l7-9Z" fill="#6e4e7a" />
          <path d="m85 51 17 10H88v-7Z" fill="#d8b8da" stroke="none" />
          <path d="M38 61h43" fill="none" stroke="#ac8faf" strokeWidth="1.35" />
        </g>
      </g>
    </>
  )
}

function Avengers() {
  const varsity = 'M12 106 54 13h19l3 50h9v-9l23 17-23 17v-9h-8l2 20H62l-1-20H42l-13 27ZM48 63h12l-1-25Z'

  return (
    <>
      <g className="core-avengers-ring">
        <path d="M72 18a43 43 0 0 1 31 39m-2 20a43 43 0 0 1-67 19M21 82A43 43 0 0 1 48 18" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" />
        <path d="M72 18a43 43 0 0 1 31 39m-2 20a43 43 0 0 1-67 19M21 82A43 43 0 0 1 48 18" fill="none" stroke="#8d9aaa" strokeWidth="5.5" strokeLinecap="round" />
      </g>
      <g className="core-avengers-letter" strokeLinejoin="round">
        <path d={varsity} fillRule="evenodd" fill="none" stroke={paper} strokeWidth="6" />
        <path d={varsity} fillRule="evenodd" fill="#345870" stroke={ink} strokeWidth="2.9" />
        <path d="m18 101 39-84h12M44 74h17m18 1h10v5" fill="none" stroke="#a8c1c6" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <path className="core-avengers-signal" d="M108 35v10m-5-5h10M90 94v10m-5-5h10" fill="none" stroke="#d6a349" strokeWidth="2.6" strokeLinecap="round" />
    </>
  )
}

export const coreEmblems = {
  'iron-man': {
    name: 'Iron Man',
    motif: 'A triangular arc reactor set into a red and gold armor plate.',
    effect: 'The reactor traces its circuitry and pulses with blue light.',
    reference: {
      title: 'Hot Toys · Iron Man Mark VI illustrated manual',
      url: 'https://sideshow-prod-media.s3.amazonaws.com/admin-media/assets/documents/7a16e0ed-b624-4dcb-b3c8-4de8e517e7ff_Product%20Instructions%20911852%20Iron%20Man%20Mark%20VI%20Quarter%20Scale%20Figure%20%28Hot%20Toys%29.pdf',
    },
    Art: IronMan,
  },
  'captain-america': {
    name: 'Captain America',
    motif: 'Concentric red and cream shield bands flank a navy field and a five-point star.',
    effect: 'The shield spins once as a reflection passes across the face.',
    reference: {
      title: 'Smithsonian · Captain America’s screen-used shield',
      url: 'https://www.americanhistory.si.edu/collections/object/nmah_1882228',
    },
    Art: CaptainAmerica,
  },
  thor: {
    name: 'Thor',
    motif: 'A beveled silver Mjölnir with a leather-wrapped grip and wrist strap.',
    effect: 'Angular lightning branches draw themselves around the hammer.',
    reference: {
      title: 'Disney Store · Mjölnir prop replica',
      url: 'https://www.disneystore.eu/thor-mjolnir-hammer-relic-with-lights-and-sound-effects-418149942264.html',
    },
    Art: Thor,
  },
  hulk: {
    name: 'Hulk',
    motif: 'A massive green clenched fist above a strip of purple fabric.',
    effect: 'The fist lands with a quick recoil and an expanding impact burst.',
    reference: {
      title: 'Marvel · Bruce Banner and Hulk character art',
      url: 'https://cdn.marvel.com/u/prod/marvel/i/pdf/MMRPG_MarvelRivals_20241220.pdf#page=3',
    },
    Art: Hulk,
  },
  'black-widow': {
    name: 'Black Widow',
    motif: 'A red hourglass with an ink-dark, faceted aperture.',
    effect: 'A pair of spy-camera shutters closes and releases over the hourglass.',
    reference: {
      title: 'Marvel Studios · Black Widow press kit cover',
      url: 'https://lumiere-a.akamaihd.net/v1/documents/black_widow_press_kit_with_full_credits_07-09-21_880f9bbd.pdf#page=1',
    },
    Art: BlackWidow,
  },
  hawkeye: {
    name: 'Hawkeye',
    motif: 'Purple aiming chevrons and a cream fletched arrow.',
    effect: 'The aim brackets tighten as the arrow flies into the mark.',
    reference: {
      title: 'Disney+ Press · Hawkeye key art',
      url: 'https://press.disneyplus.com/disney-plus/hawkeye/logos',
    },
    Art: Hawkeye,
  },
  avengers: {
    name: 'Avengers',
    motif: 'An angular arrow-crossed A set against a broken steel ring.',
    effect: 'The two pieces slide into formation with a short assembly signal.',
    reference: {
      title: 'Disney Newsroom · The Avengers theatrical poster',
      url: 'https://newsroom.disney.fr/dossiers/avengers-affiche-a817-dc71f.html',
    },
    Art: Avengers,
  },
} satisfies Record<
  'iron-man' | 'captain-america' | 'thor' | 'hulk' | 'black-widow' | 'hawkeye' | 'avengers',
  EmblemDefinition
>
