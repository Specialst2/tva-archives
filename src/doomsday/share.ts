import { formatRuntime } from '../companion/planning'

interface ProgressGraphicData {
  path: string
  watched: number
  total: number
  percent: number
  remainingMinutes: number
  unknownRuntimes: number
  estimatedRuntimes: number
}

export async function renderDoomsdayProgress(data: ProgressGraphicData): Promise<Blob> {
  const display = '"Barlow Condensed", "Arial Narrow", sans-serif'
  const mono = '"IBM Plex Mono", monospace'
  await Promise.allSettled([
    document.fonts.load('900 105px "Barlow Condensed"'),
    document.fonts.load('600 23px "IBM Plex Mono"'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The progress graphic could not be drawn in this browser.')

  const background = context.createRadialGradient(920, 305, 0, 890, 305, 680)
  background.addColorStop(0, '#143e2c')
  background.addColorStop(.68, '#0b1813')
  background.addColorStop(1, '#050b08')
  context.fillStyle = background
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = '#73988552'
  context.lineWidth = 1
  context.strokeRect(27.5, 27.5, 1145, 575)

  context.save()
  context.translate(938, 312)
  context.strokeStyle = '#8ff5b345'
  for (const radius of [146, 168, 203, 222]) {
    context.beginPath()
    context.arc(0, 0, radius, 0, Math.PI * 2)
    context.stroke()
  }
  for (let index = 0; index < 60; index++) {
    const angle = index / 60 * Math.PI * 2
    const radius = index % 5 ? 190 : 182
    const x = Math.cos(angle)
    const y = Math.sin(angle)
    context.beginPath()
    context.moveTo(x * radius, y * radius)
    context.lineTo(x * 198, y * 198)
    context.stroke()
  }
  context.strokeStyle = '#a4f6c1'
  context.shadowColor = '#71ffab'
  context.shadowBlur = 20
  context.lineWidth = 7
  if (data.percent > 0) {
    context.beginPath()
    context.arc(0, 0, 168, -Math.PI / 2, data.percent / 100 * Math.PI * 2 - Math.PI / 2)
    context.stroke()
  }
  context.shadowBlur = 0
  context.lineWidth = 2
  context.strokeStyle = '#a4f6c185'
  context.beginPath()
  context.moveTo(0, -118)
  context.lineTo(124, 0)
  context.lineTo(0, 118)
  context.lineTo(-124, 0)
  context.closePath()
  context.stroke()
  context.fillStyle = '#def8e8'
  context.textAlign = 'center'
  context.font = `900 80px ${display}`
  context.fillText(`${data.percent}%`, 0, 18, 175)
  context.font = `600 17px ${mono}`
  context.fillText('COMPLETE', 0, 49)
  context.restore()

  const silver = context.createLinearGradient(0, 92, 0, 247)
  silver.addColorStop(0, '#f6fffa')
  silver.addColorStop(.55, '#daeee3')
  silver.addColorStop(1, '#8aa89a')
  context.fillStyle = '#a4f6c1'
  context.font = `600 21px ${mono}`
  context.fillText('TVA ARCHIVES / VIEWING PROGRESS', 67, 85)
  context.fillStyle = silver
  context.font = `900 100px ${display}`
  context.fillText('ROAD TO', 64, 171, 650)
  context.fillText('DOOMSDAY', 64, 248, 650)
  context.fillStyle = '#a9c1b3'
  context.font = `600 21px ${mono}`
  context.fillText(data.path.toUpperCase(), 67, 303, 645)
  context.fillStyle = '#eaf2ed'
  context.font = `800 76px ${display}`
  context.fillText(`${data.watched} / ${data.total}`, 65, 401)
  context.font = `600 20px ${mono}`
  context.fillText('TITLES WATCHED', 67, 435)
  context.fillStyle = '#a4f6c1'
  const time = formatRuntime(data.remainingMinutes).toUpperCase()
  const estimate = data.estimatedRuntimes ? ' EST.' : ''
  const unknown = data.unknownRuntimes ? ' + UNKNOWN' : ''
  context.fillText(`${time}${estimate}${unknown} LEFT TO WATCH`, 67, 477, 620)
  context.strokeStyle = '#73988552'
  context.beginPath()
  context.moveTo(67, 528)
  context.lineTo(682, 528)
  context.stroke()
  context.fillStyle = '#a9c1b3'
  context.font = `600 15px ${mono}`
  context.fillText('UNOFFICIAL FAN PROJECT · MARVEL CHARACTERS © MARVEL', 67, 562, 650)

  return new Promise((resolve, reject) => canvas.toBlob((blob) => {
    if (blob) resolve(blob)
    else reject(new Error('The progress graphic could not be saved.'))
  }, 'image/png'))
}
