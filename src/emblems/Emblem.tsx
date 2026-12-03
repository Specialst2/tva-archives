import { useId } from 'react'
import { emblems } from './registry'
import type { EmblemId } from './types'
import './emblem.css'

type Dimension = number | string

export interface EmblemProps {
  id: EmblemId
  size?: Dimension
  width?: Dimension
  height?: Dimension
  animated?: boolean
  label?: string
  decorative?: boolean
  className?: string
}

export function Emblem({
  id,
  size = 96,
  width = size,
  height = size,
  animated = false,
  label,
  decorative = false,
  className,
}: EmblemProps) {
  const uid = `emblem-${useId().replaceAll(':', '')}`
  const titleId = `${uid}-title`
  const { name, Art } = emblems[id]

  return (
    <svg
      className={className ? `marvel-emblem ${className}` : 'marvel-emblem'}
      data-emblem={id}
      data-animated={animated}
      width={width}
      height={height}
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-labelledby={decorative ? undefined : titleId}
      focusable="false"
    >
      {!decorative && <title id={titleId}>{label ?? `${name} emblem`}</title>}
      <Art uid={uid} />
    </svg>
  )
}
