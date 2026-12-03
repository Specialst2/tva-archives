/** SVG points for a centered star, beginning at twelve o'clock. */
export function starPoints(
  x: number, y: number, pointCount: number, outerRadius: number, innerRadius: number,
) {
  return Array.from({ length: pointCount * 2 }, (_, index) => {
    const angle = Math.PI * index / pointCount - Math.PI / 2
    const radius = index % 2 === 0 ? outerRadius : innerRadius
    return [
      (x + radius * Math.cos(angle)).toFixed(2),
      (y + radius * Math.sin(angle)).toFixed(2),
    ].join(',')
  }).join(' ')
}
