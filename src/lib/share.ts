import type { DB } from '../types'
import { MONTH_SHORT, TOTAL_DAYS } from './dates'
import { computeMetrics, monthStats } from './metrics'

const WIDTH = 1080
const HEIGHT = 1350
const PAD = 84
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
const ACCENT = '#C6F24E'
const INK = '#0B0B0C'
const MUTED = '#8A8A90'
const TRACK = '#26262B'

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)

  if (lines.length <= maxLines) return lines
  const trimmed = lines.slice(0, maxLines)
  let last = trimmed[maxLines - 1]
  while (last.length > 1 && ctx.measureText(`${last}\u2026`).width > maxWidth) {
    last = last.slice(0, -1)
  }
  trimmed[maxLines - 1] = `${last.trimEnd()}\u2026`
  return trimmed
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function headlineSize(length: number): number {
  if (length <= 20) return 96
  if (length <= 34) return 84
  if (length <= 50) return 72
  if (length <= 70) return 60
  return 50
}

export function drawShareCard(db: DB, today: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const metrics = computeMetrics(db, today)
  const headline = db.plan?.resolution ?? 'My 2027'
  const done = metrics.completedDays

  ctx.fillStyle = INK
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(WIDTH / 2, 300, 40, WIDTH / 2, 300, 820)
  glow.addColorStop(0, 'rgba(198,242,78,0.11)')
  glow.addColorStop(0.55, 'rgba(198,242,78,0.04)')
  glow.addColorStop(1, 'rgba(198,242,78,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  ctx.textAlign = 'left'
  ctx.fillStyle = ACCENT
  ctx.font = `700 30px ${FONT}`
  ctx.fillText('TWELVE', PAD, 128)

  ctx.fillStyle = MUTED
  ctx.font = `400 26px ${FONT}`
  ctx.fillText('2027 \u00b7 365 days', PAD, 172)

  ctx.fillStyle = MUTED
  ctx.font = `600 23px ${FONT}`
  ctx.fillText('MY YEAR', PAD, 296)

  const size = headlineSize(headline.length)
  const lineHeight = Math.round(size * 1.2)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `700 ${size}px ${FONT}`
  const lines = wrap(ctx, headline, WIDTH - PAD * 2, 3)
  const firstBaseline = 296 + 22 + Math.round(size * 0.72)
  lines.forEach((line, index) => {
    ctx.fillText(line, PAD, firstBaseline + index * lineHeight)
  })

  const headlineBottom = firstBaseline + (lines.length - 1) * lineHeight + Math.round(size * 0.2)
  const ringRadius = 132
  const ringCenterY = Math.max(headlineBottom + 40 + ringRadius, 800)

  ctx.beginPath()
  ctx.arc(WIDTH / 2, ringCenterY, ringRadius, 0, Math.PI * 2)
  ctx.strokeStyle = TRACK
  ctx.lineWidth = 24
  ctx.stroke()

  const progress = Math.max(0, Math.min(1, done / TOTAL_DAYS))
  if (progress > 0) {
    ctx.beginPath()
    ctx.arc(WIDTH / 2, ringCenterY, ringRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress)
    ctx.strokeStyle = ACCENT
    ctx.lineWidth = 24
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `700 96px ${FONT}`
  ctx.fillText(String(done), WIDTH / 2, ringCenterY + 14)
  ctx.fillStyle = MUTED
  ctx.font = `500 28px ${FONT}`
  ctx.fillText('of 365 days', WIDTH / 2, ringCenterY + 62)

  const statY = ringCenterY + ringRadius + 84
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `600 36px ${FONT}`
  ctx.fillText(
    `${done} days completed \u00b7 ${metrics.currentStreak} day streak`,
    WIDTH / 2,
    statY,
  )

  const barTop = statY + 46
  const barHeight = 54
  const gap = 10
  const barWidth = (WIDTH - PAD * 2 - gap * 11) / 12
  MONTH_SHORT.forEach((label, month) => {
    const stats = monthStats(db, month, today)
    const rate = stats.rate ?? 0
    const x = PAD + month * (barWidth + gap)
    roundedRect(ctx, x, barTop, barWidth, barHeight, 6)
    ctx.fillStyle = TRACK
    ctx.fill()
    const filled = Math.round((barHeight * rate) / 100)
    if (filled > 0) {
      roundedRect(ctx, x, barTop + barHeight - filled, barWidth, filled, 6)
      ctx.fillStyle = ACCENT
      ctx.fill()
    }
    ctx.fillStyle = MUTED
    ctx.font = `500 18px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillText(label.slice(0, 1), x + barWidth / 2, barTop + barHeight + 24)
  })

  ctx.textAlign = 'left'
  ctx.fillStyle = MUTED
  ctx.font = `500 26px ${FONT}`
  ctx.fillText('Twelve', PAD, 1266)
  ctx.textAlign = 'right'
  ctx.fillText('2027', WIDTH - PAD, 1266)

  return canvas
}

export function shareCardDataUrl(db: DB, today: string): string {
  return drawShareCard(db, today).toDataURL('image/png')
}

export function downloadShareCard(db: DB, today: string): void {
  const canvas = drawShareCard(db, today)
  const link = document.createElement('a')
  link.href = canvas.toDataURL('image/png')
  link.download = 'twelve-2027.png'
  document.body.appendChild(link)
  link.click()
  link.remove()
}
