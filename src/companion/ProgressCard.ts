import { formatRuntime } from './planning'

interface CardData {
  destination: string
  path: string
  watched: number
  total: number
  remainingMinutes: number
}

export function downloadFile(data: Blob, filename: string) {
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function renderProgressCard(data: CardData): Promise<Blob> {
  await Promise.all([
    document.fonts.load('900 86px "Barlow Condensed"'),
    document.fonts.load('600 23px "IBM Plex Mono"'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The progress card could not be drawn in this browser.')

  const ink = '#201812'
  const paper = '#f7ebcb'
  context.fillStyle = paper
  context.fillRect(0, 0, 1200, 630)
  context.fillStyle = '#e75d30'
  context.beginPath()
  context.moveTo(870, 0)
  context.lineTo(1200, 0)
  context.lineTo(1200, 630)
  context.lineTo(660, 630)
  context.closePath()
  context.fill()

  context.save()
  context.translate(968, 284)
  context.fillStyle = ink
  for (let y = -126; y <= 126; y += 7) {
    for (let x = -126; x <= 126; x += 7) {
      if (x * x + y * y > 126 * 126) continue
      context.beginPath()
      context.arc(x, y, 1.25, 0, Math.PI * 2)
      context.fill()
    }
  }
  context.lineWidth = 4
  context.strokeStyle = ink
  context.beginPath()
  context.arc(0, 0, 137, 0, Math.PI * 2)
  context.stroke()
  context.fillStyle = paper
  context.lineWidth = 8
  context.beginPath()
  context.moveTo(-54, -65)
  context.lineTo(54, -65)
  context.lineTo(4, 0)
  context.lineTo(54, 65)
  context.lineTo(-54, 65)
  context.lineTo(-4, 0)
  context.closePath()
  context.fill()
  context.stroke()
  context.restore()

  context.lineWidth = 6
  context.strokeStyle = ink
  context.strokeRect(24, 24, 1152, 582)
  context.fillStyle = ink
  context.font = '600 23px "IBM Plex Mono", monospace'
  context.fillText('TVA ARCHIVES  /  VIEWING PROGRESS', 67, 91)
  context.font = '900 86px "Barlow Condensed", sans-serif'
  context.fillText(data.destination.toUpperCase(), 64, 197, 739)
  context.font = '600 23px "IBM Plex Mono", monospace'
  context.fillText(`${data.path.toUpperCase()} PATH`, 67, 250)
  context.font = '900 109px "Barlow Condensed", sans-serif'
  context.fillText(`${data.watched} / ${data.total}`, 64, 381, 620)
  context.strokeRect(67, 407, 562, 23)
  if (data.total) context.fillRect(67, 407, 562 * data.watched / data.total, 23)
  context.font = '600 23px "IBM Plex Mono", monospace'
  context.fillText(`${formatRuntime(data.remainingMinutes)} LEFT TO WATCH`, 67, 483)
  context.font = '600 17px "IBM Plex Mono", monospace'
  context.fillText('UNOFFICIAL MARVEL FAN PROJECT', 67, 552)

  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob)
    else reject(new Error('The progress card could not be saved.'))
  }, 'image/png'))
}
