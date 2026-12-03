import type { EmblemArtProps, EmblemDefinition, EmblemId } from './types'
import './arcane-art.css'

const ink = '#201812'
const paper = '#faefd8'
const spiderHood = 'M60 9C38 9 23 19 18 36c-5 18 1 43 13 57l17 13c6 5 18 5 24 0l17-13c12-14 18-39 13-57C97 19 82 9 60 9Z'
const spiderLens = 'M28 37c11 6 20 11 28 23-1 14-9 24-19 21-9-3-13-19-9-44Z'
const visionFace = 'M60 17 79 24 88 44 86 69 78 88 68 99 52 99 42 88 34 69 32 44 41 24Z'
const sanctumMullions = 'M23 47c21 4 54-1 77-22M22 85c26-13 53-24 79-19M39 20c7 29 9 52-8 79M71 22c-12 28-9 57 9 82'

function spiderPoint(radius: number, index: number) {
  const angle = Math.PI * index / 6
  return [
    (60 + Math.cos(angle) * radius).toFixed(1),
    (59 + Math.sin(angle) * radius * 1.18).toFixed(1),
  ].join(' ')
}

function spiderRing(radius: number) {
  return Array.from({ length: 12 }, (_, index) => {
    const start = index === 0 ? `M${spiderPoint(radius, index)}` : ''
    return `${start}Q${spiderPoint(radius * .7, index + .5)} ${spiderPoint(radius, index + 1)}`
  }).join(' ') + 'Z'
}

const spiderSpokes = Array.from({ length: 12 }, (_, index) => `M60 59 ${spiderPoint(58, index)}`).join(' ')
const spiderRings = [10, 20, 32, 44, 58].map(spiderRing).join(' ')

function SpiderMan({ uid }: EmblemArtProps) {
  const hood = `${uid}-spider-hood`
  const fabric = `${uid}-spider-fabric`
  return (
    <>
      <defs>
        <clipPath id={hood}><path d={spiderHood} /></clipPath>
        <radialGradient id={fabric} cx=".48" cy=".31" r=".8">
          <stop stopColor="#e7594d" />
          <stop offset=".66" stopColor="#ba292f" />
          <stop offset="1" stopColor="#741f30" />
        </radialGradient>
      </defs>
      <path d={spiderHood} fill={`url(#${fabric})`} stroke={ink} strokeWidth="3.25" />
      <g clipPath={`url(#${hood})`}>
        <path d="M19 25 9 54l16 43 20 13-10-30L20 48Zm82 0 10 29-16 43-20 13 10-30 15-32Z" fill="#72232e" opacity=".62" />
        <g fill="none" stroke="#45232a" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d={spiderSpokes} />
          <path d={spiderRings} />
        </g>
        <g fill="none" stroke="#fbd1a0" strokeWidth="1.7" strokeLinecap="round">
          <path className="arcane-effect arcane-spider-cast" d={spiderSpokes} pathLength={1} />
          <path className="arcane-effect arcane-spider-weave" d={spiderRings} pathLength={1} />
        </g>
      </g>
      <path d="M28 24c10-8 21-11 32-11m35 56c-3 10-8 18-14 23l-8 6" fill="none" stroke="#f4a185" strokeWidth="1.55" strokeLinecap="round" opacity=".7" />
      <g fill={paper} stroke={ink} strokeWidth="4" strokeLinejoin="round">
        <path d={spiderLens} />
        <path d={spiderLens} transform="translate(120 0) scale(-1 1)" />
      </g>
      <path d="M31 48c2 16 7 24 11 26m47-26c-2 16-7 24-11 26" fill="none" stroke="#dfc7a1" strokeWidth="1.8" strokeLinecap="round" />
    </>
  )
}

function DoctorStrange({ uid }: EmblemArtProps) {
  const glass = `${uid}-strange-glass`
  const seal = `${uid}-strange-seal`
  return (
    <>
      <defs>
        <radialGradient id={glass} cx=".34" cy=".33" r=".8">
          <stop stopColor="#3a5258" />
          <stop offset="1" stopColor="#192632" />
        </radialGradient>
        <clipPath id={seal}><circle cx="60" cy="60" r="36.5" /></clipPath>
      </defs>
      <circle cx="60" cy="60" r="50" fill="#eab663" stroke={ink} strokeWidth="3" />
      <circle cx="60" cy="60" r="44" fill="#6b3f32" stroke={ink} strokeWidth="2.4" />
      <circle cx="60" cy="60" r="37.5" fill={`url(#${glass})`} stroke="#f2cf8c" strokeWidth="2.3" />
      <g clipPath={`url(#${seal})`} fill="none" strokeLinecap="round">
        <path d={sanctumMullions} stroke="#a57148" strokeWidth="7.2" />
        <path d={sanctumMullions} stroke="#f1cb84" strokeWidth="3.3" />
      </g>
      <g fill="none" stroke="#f8df9e" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="60" cy="60" r="41" strokeDasharray="1 8.2" />
        <path d="M43 15h2m7-2h2m10 0h2m10 2h2M43 105h2m7 2h2m10 0h2m10-2h2" />
      </g>
      <g fill={paper} stroke={ink} strokeWidth="1.7">
        <path d="m60 7 6 8-6 8-6-8Zm0 90 6 8-6 8-6-8ZM7 60l8-6 8 6-8 6Zm90 0 8-6 8 6-8 6Z" />
      </g>
      <g className="arcane-effect arcane-strange-orbit" fill="none" stroke="#fff0ae" strokeWidth="2">
        <path d="M60 22 94 78 26 78Z M60 98 26 42 94 42Z" />
        <circle cx="60" cy="60" r="45" strokeDasharray="8 14" />
      </g>
      <g className="arcane-effect arcane-strange-counter" fill="#ffefaa">
        <path d="M60 21l3 8-3 8-3-8Zm0 62 3 8-3 8-3-8ZM21 60l8-3 8 3-8 3Zm62 0 8-3 8 3-8 3Z" />
        <circle cx="60" cy="60" r="6" fill="none" stroke="#fff0ae" strokeWidth="2" />
      </g>
    </>
  )
}

function BlackPanther({ uid }: EmblemArtProps) {
  const alloy = `${uid}-panther-alloy`
  const shell = 'm17 17 20 7 23-9 23 9 20-7-3 34 6 21-17 13-8 16-21 10-21-10-8-16-17-13 6-21Z'
  const trim = 'm23 26 6 24-4 17 26-12-5-6-19-9m70-14-6 24 4 17-26-12 5-6 19-9M33 73l11 6 8-3 3-11h10l3 11 8 3 11-6M38 91l11 7 11 3 11-3 11-7'
  const lens = 'm29 65 16-8 8 7-8 6-14-3Z'
  return (
    <>
      <defs>
        <linearGradient id={alloy} x2=".78" y2="1">
          <stop stopColor="#514562" />
          <stop offset=".5" stopColor="#2b2636" />
          <stop offset="1" stopColor="#1c1922" />
        </linearGradient>
      </defs>
      <path d={shell} fill={`url(#${alloy})`} stroke={paper} strokeWidth="4.1" strokeLinejoin="round" />
      <path d={shell} fill="none" stroke={ink} strokeWidth="2.7" strokeLinejoin="round" />
      <path d="m24 24 11 3-4 17-5-7Zm72 0-11 3 4 17 5-7Z" fill="#716682" stroke={ink} strokeWidth="1.75" strokeLinejoin="round" />
      <path d="m39 27 21-8 21 8-6 17-15 11-15-11Z" fill="#211e2b" stroke="#a8a1ad" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m55 27 5-4 5 4-5 6Zm-8 1 5 5-3 4-7-7Zm26 0-5 5 3 4 7-7Z" fill="#9e81c2" opacity=".82" />
      <path d={trim} fill="none" stroke="#b6a9be" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <g fill={paper} stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
        <path d={lens} />
        <path d={lens} transform="translate(120 0) scale(-1 1)" />
      </g>
      <path d="m54 72 6 3 6-3-6 10Zm-14 8 11 5-4 8Zm40 0-11 5 4 8Z" fill="#d8c6d9" stroke={ink} strokeWidth="1.35" />
      <path d={trim} className="arcane-effect arcane-panther-charge" pathLength={1} fill="none" stroke="#e2b5ff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
}

function ScarletWitch({ uid }: EmblemArtProps) {
  const enamel = `${uid}-wanda-enamel`
  const crown = 'M21 15C23 31 43 40 60 51c17-11 37-20 39-36 8 20 9 38 3 53-5 13-14 27-24 38l4-24c2-13 7-25 11-33L60 68 27 49c4 8 9 20 11 33l4 24C32 95 23 81 18 68c-6-15-5-33 3-53Z'
  return (
    <>
      <defs>
        <linearGradient id={enamel} x2=".78" y2="1">
          <stop stopColor="#f06b68" />
          <stop offset=".45" stopColor="#ba354c" />
          <stop offset="1" stopColor="#751e40" />
        </linearGradient>
      </defs>
      <path d={crown} fill={`url(#${enamel})`} stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 22c3 13 24 22 38 34 14-12 35-21 38-34M21 54c4 17 10 33 17 44m61-44c-4 17-10 33-17 44" fill="none" stroke="#f6a087" strokeWidth="2" strokeLinecap="round" />
      <path d="m28 39 32 20 32-20-6 10-26 15-26-15Z" fill="#781c37" />
      <path d="M60 80c2 8 5 11 12 13-7 2-10 5-12 13-2-8-5-11-12-13 7-2 10-5 12-13Z" fill="#e66a69" stroke="#782134" strokeWidth="1.5" />
      <g className="arcane-effect arcane-wanda-chaos" fill="none" stroke="#f46c86" strokeWidth="3" strokeLinecap="round">
        <path d="M14 24c-8 15 4 20 3 32C16 67 9 69 12 85" pathLength={1} />
        <path d="M106 24c8 15-4 20-3 32 1 11 8 13 5 29" pathLength={1} />
        <path d="M45 108c8-2 8-6 15-7 7 1 7 5 15 7" pathLength={1} />
      </g>
      <path className="arcane-effect arcane-wanda-spark" d="m60 79 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#ffe1bb" />
    </>
  )
}

function Vision({ uid }: EmblemArtProps) {
  const metal = `${uid}-vision-metal`
  const phasing = `${uid}-vision-phase`
  return (
    <>
      <defs>
        <linearGradient id={metal} x2="1" y2=".78">
          <stop stopColor="#cf5974" />
          <stop offset=".56" stopColor="#ac3c5e" />
          <stop offset="1" stopColor="#742749" />
        </linearGradient>
        <clipPath id={phasing}><path d={visionFace} /></clipPath>
      </defs>
      <path d="m60 10 24 11 13 28-1 24-15 23 21 9-42 7-42-7 21-9-15-23-1-24 13-28Z" fill="#637a52" stroke={ink} strokeWidth="3.1" strokeLinejoin="round" />
      <path d="m25 57 11 13 10 29-17 4-9 2 20-9-12-19Zm70 0L84 70l-10 29 17 4 9 2-20-9 12-19Z" fill="#b79049" stroke={ink} strokeWidth="1.7" strokeLinejoin="round" />
      <path d={visionFace} fill={`url(#${metal})`} stroke={ink} strokeWidth="2.7" strokeLinejoin="round" />
      <path d="m37 40 10 6 5-7m31 1-10 6-5-7M38 70l11 7 1 14m32-21-11 7-1 14m-13-6 3-3 3 3m-12 6 9 2 9-2" fill="none" stroke="#f3a2a0" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m60 27 10 11-10 14-10-14Z" fill="#f1c657" stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="m60 31 5 7-5 7-4-7Z" fill="#fff0ae" />
      <g fill={paper} stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
        <path d="m37 55 15 4 1 5-9-1Zm46 0-15 4-1 5 9-1Z" />
      </g>
      <path d="m54 63-2 12 8 3 8-3-2-12" fill="none" stroke="#512437" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <g clipPath={`url(#${phasing})`}>
        <g className="arcane-effect arcane-vision-scan">
          <path d="M30 41h60v13H30Z" fill="#abf2d7" opacity=".8" />
          <path d="M30 38h60m-60 18h60m-59 5h46" fill="none" stroke="#ffedaa" strokeWidth="2" />
        </g>
      </g>
    </>
  )
}

function Loki({ uid }: EmblemArtProps) {
  const gold = `${uid}-loki-gold`
  const horn = 'M48 65C34 60 18 43 16 25 14 11 22 5 32 9c5 2 9 8 10 14-5-6-11-8-14-5-5 5 0 16 5 22 6 7 13 11 20 14Z'
  const helm = 'M60 44 77 53l10 14-5 17-6 6-5 15-11 6-11-6-5-15-6-6-5-17 10-14Z'
  return (
    <>
      <defs>
        <linearGradient id={gold} x2=".58" y2="1">
          <stop stopColor="#f6dc8a" />
          <stop offset=".5" stopColor="#d8a241" />
          <stop offset="1" stopColor="#966032" />
        </linearGradient>
      </defs>
      <g fill={`url(#${gold})`} stroke={ink} strokeWidth="2.9" strokeLinejoin="round">
        <path d={horn} />
        <path d={horn} transform="translate(120 0) scale(-1 1)" />
      </g>
      <path d="M22 16c-5 14 8 34 21 42m55-42c5 14-8 34-21 42" fill="none" stroke="#f5db94" strokeWidth="1.8" strokeLinecap="round" />
      <path d={helm} fill="#253f34" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="m60 46 18 10 8 13-8 8-11-5-7-9-7 9-11 5-8-8 8-13Z" fill={`url(#${gold})`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="m60 51 9 8-9 7-9-7Z" fill="#416c47" stroke={ink} strokeWidth="1.6" />
      <path d="m45 82 10 3-5 4-7-3Zm30 0-10 3 5 4 7-3Z" fill="#dee09d" />
      <path d="m49 94 11 7 11-7m-17 11 6 3 6-3" fill="none" stroke="#b6a560" strokeWidth="1.85" strokeLinecap="round" />
      <g fill="none" strokeWidth="2.4" strokeLinejoin="round">
        <path className="arcane-effect arcane-loki-echo-left" d={horn} stroke="#b1e4a0" />
        <path className="arcane-effect arcane-loki-echo-right" d={horn} transform="translate(120 0) scale(-1 1)" stroke="#70c3a5" />
        <path className="arcane-effect arcane-loki-shear" d="M12 47H32m56 0h20M12 57H51m18 0h39M20 72h18m44 0h18" stroke="#d6f4af" strokeLinecap="round" />
      </g>
    </>
  )
}

const photonStar = '60,18 67,45 83,37 75,53 100,60 75,67 83,83 67,75 60,102 53,75 37,83 45,67 20,60 45,53 37,37 53,45'

function CaptainMarvel({ uid }: EmblemArtProps) {
  const foil = `${uid}-captain-foil`
  const crest = 'm60 13 47 19-8 44-39 28-39-28-8-44Z'
  return (
    <>
      <defs>
        <linearGradient id={foil} x2=".85" y2="1">
          <stop stopColor="#fff0aa" />
          <stop offset=".53" stopColor="#efbc56" />
          <stop offset="1" stopColor="#be7130" />
        </linearGradient>
      </defs>
      <path d={crest} fill="#25445b" stroke={ink} strokeWidth="3.1" strokeLinejoin="round" />
      <path d="m15 34 45 17 45-17-3 16-42 17-42-17Z" fill="#a72f38" stroke={ink} strokeWidth="1.85" strokeLinejoin="round" />
      <path d="m19 54 41 16 41-16-3 13-38 18-38-18Z" fill="#d94f44" stroke={ink} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m20 37 23 9m34 0 23-9M25 74l13 9m44 0 13-9" fill="none" stroke="#f0c372" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points={photonStar} fill={`url(#${foil})`} stroke={ink} strokeWidth="2.7" strokeLinejoin="round" />
      <path d="m60 29 4 25 16 6-16 4-4 24-4-24-16-4 16-6Z" fill="#fff4bf" />
      <g className="arcane-effect arcane-captain-wake" stroke="#eac677" strokeWidth="2.3" strokeLinecap="round">
        <path d="M11 48 7 61m7 12-5 19m20-11-7 18m87-51 4 13m-7 12 5 19M91 81l7 18" />
      </g>
      <polygon className="arcane-effect arcane-captain-flare" points={photonStar} fill="none" stroke="#fff3b9" strokeWidth="2" strokeLinejoin="round" />
    </>
  )
}

type ArcaneId = Extract<EmblemId,
  'spider-man' | 'doctor-strange' | 'black-panther' | 'scarlet-witch' | 'vision' | 'loki' | 'captain-marvel'>

export const arcaneEmblems = {
  'spider-man': {
    name: 'Spider-Man',
    motif: 'Scarlet webbed mask with sweeping white lenses',
    effect: 'Web formation',
    reference: { title: 'Marvel’s Spider-Man character profile', url: 'https://www.marvel.com/characters/spider-man-peter-parker/' },
    Art: SpiderMan,
  },
  'doctor-strange': {
    name: 'Doctor Strange',
    motif: 'Brass Sanctum window with bowed mullions',
    effect: 'Counter-rotating ward',
    reference: {
      title: 'Sanctum window set references from the production design presentation',
      url: 'https://assets.adg.org/media/submissions/2022-10-24_11-03-26/TIDE_MARVEL_ADG_DESIGN_PRESENTATION_1.pdf#page=2',
    },
    Art: DoctorStrange,
  },
  'black-panther': {
    name: 'Black Panther',
    motif: 'Faceted black cowl with silver fangs and violet seams',
    effect: 'Vibranium charge',
    reference: {
      title: 'Marvel’s Black Panther costume design feature',
      url: 'https://www.marvel.com/articles/movies/how-the-costumes-of-black-panther-brought-the-world-of-wakanda-to-life',
    },
    Art: BlackPanther,
  },
  'scarlet-witch': {
    name: 'Scarlet Witch',
    motif: 'Forked crimson crown with an open center',
    effect: 'Chaos filaments',
    reference: { title: 'Marvel’s Scarlet Witch character profile', url: 'https://www.marvel.com/characters/scarlet-witch-wanda-maximoff/' },
    Art: ScarletWitch,
  },
  vision: {
    name: 'Vision',
    motif: 'Magenta synthezoid face with green armor and a gold forehead gem',
    effect: 'Density phase',
    reference: { title: 'Disney+ press stills from WandaVision', url: 'https://press.disneyplus.com/disney-plus/wandavision/images' },
    Art: Vision,
  },
  loki: {
    name: 'Loki',
    motif: 'Curved gold horns over a dark green helm',
    effect: 'Temporal echoes',
    reference: { title: 'Marvel’s official Loki horned headwear reference', url: 'https://www.marvel.com/articles/gear/shop-marvel-must-haves-loki-ears' },
    Art: Loki,
  },
  'captain-marvel': {
    name: 'Captain Marvel',
    motif: 'Eight-point gold star over red chevrons and navy enamel',
    effect: 'Photon launch',
    reference: {
      title: 'Disney’s Captain Marvel emblem and costume guide',
      url: 'https://impact.disney.com/app/uploads/2022/01/Captain-Marvel-Activity-Packet-Final.pdf#page=4',
    },
    Art: CaptainMarvel,
  },
} satisfies Record<ArcaneId, EmblemDefinition>
