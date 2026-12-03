import './team-art.css'
import type { EmblemArtProps, EmblemDefinition } from './types'

const ink = '#201812'
const parchment = '#faefd8'

function AntManArt({ uid }: EmblemArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-alloy`} x1="0" y1="0" x2="0.85" y2="1">
          <stop stopColor="#f3ece0" />
          <stop offset=".56" stopColor="#c4cacc" />
          <stop offset="1" stopColor="#738185" />
        </linearGradient>
      </defs>
      <g className="team-pym-pulse" fill="none" stroke="#d84833" strokeWidth="2" opacity="0">
        <path d="M25 17h-9v13m79-13h9v13M16 84v13h9m79-13v13h-9" />
        <path d="M60 7v6m0 94v6M7 60h6m94 0h6" strokeLinecap="round" />
      </g>
      <g className="team-ant-helmet" stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M60 10 42 13 27 22 21 38 17 44v27l8 6 5 13 15 7 5 9h20l5-9 15-7 5-13 8-6V44l-4-6-6-16-15-9Z" fill={`url(#${uid}-alloy)`} />
        <path d="M38 17 35 31l4 15 13 7 8-6 8 6 13-7 4-15-3-14-10-4H48Z" fill="#e1e2d8" />
        <path d="M51 14 49 34l5 11h12l5-11-2-20Z" fill={parchment} strokeWidth="2.5" />
        <path d="m30 24-7 17 1 23 7 9 12 5 2-11-8-22-2-14ZM90 24l7 17-1 23-7 9-12 5-2-11 8-22 2-14Z" fill="#56585a" strokeWidth="2.5" />
        <path d="m28 31-3 10m67-10 3 10" fill="none" stroke="#e55341" strokeWidth="3" strokeLinecap="round" />
        <path d="m31 49 19 4 6 8-8 9-15-3-5-8Zm58 0-19 4-6 8 8 9 15-3 5-8Z" fill="#d83d34" className="team-ant-lenses" />
        <path d="m34 54 12 3m40-3-12 3" fill="none" stroke="#ff9a85" strokeWidth="2" strokeLinecap="round" />
        <path d="M32 78 46 70l14 7 14-7 14 8-5 12-13 3H50l-13-3Z" fill="#39484d" />
        <path d="m44 81 6 3m26-3-6 3" fill="none" stroke="#e1e2d8" strokeWidth="2" strokeLinecap="round" />
        <circle cx="60" cy="91" r="13" fill="#a6adb0" />
        <circle cx="60" cy="91" r="7" fill="#414a4e" strokeWidth="2.5" />
        <path d="M58 88v6m4-6v6" stroke={parchment} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </>
  )
}

function FantasticFourArt() {
  return (
    <>
      <g className="team-four-orbit" fill="none" stroke="#63b5cc" strokeWidth="2.5" opacity="0">
        <circle cx="60" cy="60" r="53" pathLength="1" />
        <path d="M60 6v7m0 94v7M6 60h7m94 0h7" strokeLinecap="round" />
      </g>
      <circle cx="60" cy="60" r="47" fill="#edf1dd" stroke={ink} strokeWidth="3" />
      <circle cx="60" cy="60" r="40" fill="#256188" stroke={ink} strokeWidth="2.5" />
      <path d="M27 49a35 35 0 0 1 32-24m34 45a34 34 0 0 1-31 24" fill="none" stroke="#73b5cf" strokeLinecap="round" strokeWidth="2.5" />
      <path className="team-four-numeral" d="M64 30h15v37h10v13H79v13H64V80H31V68Zm0 20L49 67h15Z" fill={parchment} fillRule="evenodd" stroke={ink} strokeWidth="2.8" strokeLinejoin="round" />
    </>
  )
}

function XMenArt() {
  return (
    <>
      <circle cx="60" cy="60" r="47" fill="#e7ab42" stroke={ink} strokeWidth="3" />
      <circle cx="60" cy="60" r="39" fill="#34261d" stroke={ink} strokeWidth="2.5" />
      <circle cx="60" cy="60" r="34" fill="#534535" stroke="#6c5639" strokeWidth="1.5" />
      <g fill="#e75137" stroke={ink} strokeWidth="2.5" strokeLinejoin="round">
        <path className="team-x-axis-a" d="m28 35 8-10 56 56-9 10Z" />
        <path className="team-x-axis-b" d="m82 25 10 9-56 57-9-9Z" />
      </g>
      <path d="m38 28 17 17m28-16L55 58" fill="none" stroke="#ff9670" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M24 33a45 45 0 0 1 28-16m17 86a45 45 0 0 0 27-16" fill="none" stroke={parchment} strokeWidth="2.3" strokeLinecap="round" />
      <g className="team-cerebro" fill="none" stroke="#6bbece" strokeWidth="2" opacity="0">
        <circle cx="60" cy="60" r="53" strokeDasharray="34 13 4 20" />
        <circle cx="60" cy="60" r="44" strokeDasharray="2 6" />
      </g>
    </>
  )
}

function DeadpoolArt() {
  return (
    <g className="team-deadpool-head">
      <circle cx="60" cy="60" r="47" fill="#b9302d" stroke={ink} strokeWidth="3" />
      <path d="M55 20C33 23 20 38 20 60s13 37 35 40Zm10 0c22 3 35 18 35 40s-13 37-35 40Z" fill={ink} />
      <path d="M26 29a44 44 0 0 1 23-12m23 87a44 44 0 0 0 22-12" fill="none" stroke="#f2765b" strokeWidth="2.5" strokeLinecap="round" />
      <g className="team-deadpool-eyes" fill={parchment} stroke={ink} strokeWidth="2" strokeLinejoin="round">
        <path d="M28 53q9 6 22 11-4 8-11 7-9-2-11-18ZM92 53q-9 6-22 11 4 8 11 7 9-2 11-18Z" />
      </g>
    </g>
  )
}

function WolverineArt() {
  return (
    <>
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M60 28c-14 0-26 10-30 26l1 21 15 23 14 7 14-7 15-23 1-21c-4-16-16-26-30-26Z" fill="#edb842" />
        <path d="m19 10 6 18 9 15 15 18 4 10-5 15 2 17-15-12-10-15-9-25c-3-10-2-27 3-41Zm82 0-6 18-9 15-15 18-4 10 5 15-2 17 15-12 10-15 9-25c3-10 2-27-3-41Z" fill={ink} />
        <path d="M20 25q-2 22 10 43m70-43q2 22-10 43" fill="none" stroke="#827454" strokeWidth="2.4" strokeLinecap="round" />
        <path d="m38 44 9-9a27 27 0 0 1 27 1l8 8-15 19-3 16h-8l-3-16Z" fill="#edb842" stroke="none" />
        <path d="M44 44q6-8 16-8" fill="none" stroke="#fbd770" strokeWidth="2" strokeLinecap="round" />
        <path d="m53 79 7 9 7-9 7 13-5 10-9 6-9-6-5-10Z" fill="#ecc19b" />
        <path d="m52 94 8 1 8-1" fill="none" strokeWidth="2" strokeLinecap="round" />
        <path d="m30 56 19 10-5 6q-10-2-14-16Zm60 0L71 66l5 6q10-2 14-16Z" fill={parchment} stroke="none" />
      </g>
      <g className="team-adamantium" fill="none" strokeLinecap="round" opacity="0">
        <path d="m76 111 24-34m-16 35 23-31m-15 31 21-26" stroke={ink} strokeWidth="4.5" pathLength="1" />
        <path d="m76 111 24-34m-16 35 23-31m-15 31 21-26" stroke="#f1f9fc" strokeWidth="2" pathLength="1" />
      </g>
    </>
  )
}

const doomFace = 'M60 29 80 36 90 48l-4 29-12 19-14 5-14-5-12-19-4-29 10-12Z'

function DoctorDoomArt({ uid }: EmblemArtProps) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-doom-steel`} x1="0" y1="0" x2="1" y2="0.9">
          <stop stopColor="#f3efe0" />
          <stop offset=".5" stopColor="#c0d0cb" />
          <stop offset="1" stopColor="#778083" />
        </linearGradient>
        <clipPath id={`${uid}-doom-face`}>
          <path d={doomFace} />
        </clipPath>
      </defs>
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <path d="M60 9c-18 4-32 14-40 32-6 14-7 29-10 51 10 11 27 16 50 19 23-3 40-8 50-19-3-22-4-37-10-51C92 23 78 13 60 9Z" fill="#446348" />
        <path d="M60 19C42 24 25 46 25 64l5 26 13 13 17 5 17-5 13-13 5-26C95 46 78 24 60 19Z" fill="#252d25" />
        <path d="M60 14C37 21 23 43 21 66m58-43c13 10 20 24 23 42M18 85l10 11m74-11-10 11" fill="none" stroke="#88a768" strokeWidth="2" strokeLinecap="round" />
        <path d={doomFace} fill={`url(#${uid}-doom-steel)`} />
        <g clipPath={`url(#${uid}-doom-face)`} stroke="none">
          <path className="team-doom-glint" d="M18 100 50 28h11l-32 72Z" fill="#fff8d6" opacity="0" />
        </g>
        <path d="m31 50 22 5 7 7 7-7 22-5-7 16-14 3-8-4-8 4-14-3Z" fill={ink} strokeLinejoin="round" />
        <path d="m40 58 12 3m28-3-12 3" fill="none" stroke={parchment} strokeWidth="2" strokeLinecap="round" />
        <path d="m55 38 5-2 5 2m-5 32 6 8H54Zm-13 13 6 4h14l6-4m-20 6v4m7-6v6m7-4v4" fill="none" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M38 74 44 86m38-12-6 12" fill="none" stroke="#5d6c68" strokeWidth="2" strokeLinecap="round" />
        <circle cx="42" cy="45" r="1.3" fill={parchment} strokeWidth="1.1" />
        <circle cx="78" cy="45" r="1.3" fill={parchment} strokeWidth="1.1" />
      </g>
    </>
  )
}

function GuardiansArt() {
  return (
    <>
      <ellipse cx="60" cy="65" rx="51" ry="22" transform="rotate(-17 60 65)" fill="none" stroke="#6b5264" strokeWidth="2.4" />
      <g className="team-guardians-flare" fill="none" stroke="#f0aa40" strokeWidth="2.5" strokeLinecap="round" opacity="0">
        <path d="M60 7v9m0 91v6M7 53l9 4m87 21 10 4M19 27l9 7m70 54 6 8" pathLength="1" />
      </g>
      <g className="team-guardians-crest" stroke={ink} strokeWidth="2.8" strokeLinejoin="round">
        <path d="m60 10 10 26 13-14-4 25 24-15-11 23 18-2-20 19-7 15-23 21-23-21-7-15-20-19 18 2-11-23 24 15-4-25 13 14Z" fill="#eda53f" />
        <path d="m60 23 10 24 8-8-4 19 14-8-8 17 9-3-15 18-14 17-14-17-15-18 9 3-8-17 14 8-4-19 8 8Z" fill="#644756" strokeWidth="2" />
        <path d="m60 29 8 33 36-6-30 16-14 28-14-28-30-16 36 6Z" fill={parchment} strokeWidth="2.3" />
        <path d="m60 45 4 22 19-5-16 10-7 16-7-16-16-10 19 5Z" fill="#f5bc56" stroke="none" />
      </g>
      <circle cx="15" cy="77" r="3.4" fill="#ebad4c" stroke={ink} strokeWidth="1.7" />
      <circle cx="105" cy="49" r="2.8" fill="#ebad4c" stroke={ink} strokeWidth="1.5" />
    </>
  )
}

type TeamEmblemId = 'ant-man' | 'fantastic-four' | 'x-men' | 'deadpool' | 'wolverine' | 'doctor-doom' | 'guardians-of-the-galaxy'

export const teamEmblems = {
  'ant-man': {
    name: 'Ant-Man', motif: 'Steel helmet, red lenses, and a circular respirator.',
    effect: 'Pym-particle compression and rebound.',
    reference: { title: 'D23 Ant-Man film archive', url: 'https://d23.com/a-to-z/ant-man-film/' },
    Art: AntManArt,
  },
  'fantastic-four': {
    name: 'Fantastic Four', motif: 'A bold 4 set in a blue-and-cream expedition badge.',
    effect: 'A cosmic orbit sweeps around the number.',
    reference: { title: 'D23 Fantastic Four costume and insignia', url: 'https://d23.com/meet-the-characters-of-marvel-studios-the-fantastic-four-first-steps/' },
    Art: FantasticFourArt,
  },
  'x-men': {
    name: 'X-Men', motif: 'Crossed scarlet bars in a gold-rimmed X badge.',
    effect: 'The X assembles as a Cerebro scan sweeps its rim.',
    reference: { title: 'D23 X-Men insignia at the Hellfire Gala', url: 'https://d23.com/d23-event-recaps/an-uncanny-night-on-krakoa-inside-d23s-x-men-hellfire-gala/' },
    Art: XMenArt,
  },
  deadpool: {
    name: 'Deadpool', motif: 'Split red mask with black eye patches and angled cream lenses.',
    effect: 'The mask tilts and gives a quick expressive blink.',
    reference: { title: 'D23 Deadpool & Wolverine costume stills', url: 'https://d23.com/5-things-to-know-about-marvel-studios-deadpool-wolverine/' },
    Art: DeadpoolArt,
  },
  wolverine: {
    name: 'Wolverine', motif: 'Yellow forehead, tall black cowl fins, and narrow eyes.',
    effect: 'Three adamantium claws extend and retract.',
    reference: { title: 'D23 Wolverine costume in X-Men ’97', url: 'https://d23.com/marvel-drops-official-trailer-for-x-men-97-debuting-march-20-on-disney/' },
    Art: WolverineArt,
  },
  'doctor-doom': {
    name: 'Doctor Doom', motif: 'Hooded steel mask with a narrow visor and vented jaw.',
    effect: 'A metallic highlight travels across the faceplate.',
    reference: { title: 'D23 Marvel Studios Doctor Doom mask reveal', url: 'https://d23.com/marvel-studios-announces-the-return-of-robert-downey-jr-in-avengers-doomsday-among-other-san-diego-comic-con-highlights/' },
    Art: DoctorDoomArt,
  },
  'guardians-of-the-galaxy': {
    name: 'Guardians of the Galaxy', motif: 'A navigation star nested in a pointed cosmic crest.',
    effect: 'An orbital flare sweeps past the crest.',
    reference: { title: 'D23 Guardians of the Galaxy team art and uniforms', url: 'https://d23.com/meet-the-characters-of-guardians-of-the-galaxy-vol-3/' },
    Art: GuardiansArt,
  },
} satisfies Record<TeamEmblemId, EmblemDefinition>
