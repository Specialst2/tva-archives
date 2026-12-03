import type { ComponentType } from 'react'

export const emblemIds = [
  'iron-man', 'captain-america', 'thor', 'hulk', 'black-widow', 'hawkeye',
  'spider-man', 'doctor-strange', 'black-panther', 'scarlet-witch', 'vision', 'loki',
  'captain-marvel', 'ant-man', 'fantastic-four', 'x-men', 'deadpool', 'wolverine',
  'doctor-doom', 'guardians-of-the-galaxy', 'avengers',
] as const

export type EmblemId = typeof emblemIds[number]

export interface EmblemArtProps {
  /** Prefix SVG definition IDs with this instance's unique ID. */
  uid: string
}

export interface EmblemDefinition {
  name: string
  motif: string
  effect: string
  reference: { title: string; url: string }
  Art: ComponentType<EmblemArtProps>
}
