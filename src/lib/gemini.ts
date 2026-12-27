import type { GenerateResult, WeekItem } from '../types'
import { templateWeeks } from './template'

const MODEL = 'gemini-2.5-flash'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`
const TIMEOUT_MS = 30000

const SYSTEM_INSTRUCTION = [
  'You turn one personal resolution into a year of weekly actions.',
  'Return exactly twelve weekly actions that escalate over the year.',
  'Week 1 must be tiny and doable today, in under five minutes.',
  'Week 12 must be a real habit or a finished outcome.',
  'Each action must be concrete, specific to the resolution, and doable in under an hour.',
  'Write titles as short imperatives of at most 8 words.',
  'Write details as one sentence of at most 20 words that says how or when.',
  'Never use filler such as "stay motivated", "keep going", "review your goals", "reflect on progress", "trust the process" or "be consistent".',
  'Answer with JSON only.',
].join(' ')

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    weeks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          week: { type: 'INTEGER' },
          title: { type: 'STRING' },
          detail: { type: 'STRING' },
        },
        required: ['week', 'title', 'detail'],
      },
    },
  },
  required: ['weeks'],
}

const FILLER = [
  'stay motivated',
  'keep going',
  'review your goals',
  'reflect on your progress',
  'reflect on progress',
  'trust the process',
  'be consistent',
  'stay focused',
  'believe in yourself',
  'keep the momentum',
]

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function clampWords(text: string, max: number): string {
  const words = text.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean)
  if (words.length <= max) return words.join(' ')
  return words.slice(0, max).join(' ').replace(/[,;:.\u2013\u2014-]+$/, '')
}

function extractJson(raw: string): unknown {
  const text = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  const start = text.search(/[[{]/)
  if (start === -1) throw new Error('unreadable')
  const lastObject = text.lastIndexOf('}')
  const lastArray = text.lastIndexOf(']')
  const end = Math.max(lastObject, lastArray)
  if (end <= start) throw new Error('unreadable')
  return JSON.parse(text.slice(start, end + 1))
}

function toWeeks(payload: unknown): WeekItem[] {
  const container = payload as Record<string, unknown> | unknown[]
  const list = Array.isArray(container)
    ? container
    : Array.isArray((container as Record<string, unknown>)?.weeks)
      ? ((container as Record<string, unknown>).weeks as unknown[])
      : null
  if (!list) throw new Error('unreadable')

  const cleaned: WeekItem[] = []
  list.forEach((item, index) => {
    if (!item || typeof item !== 'object') return
    const row = item as Record<string, unknown>
    const title = typeof row.title === 'string' ? clampWords(row.title, 8) : ''
    const detail = typeof row.detail === 'string' ? clampWords(row.detail, 20) : ''
    const week = typeof row.week === 'number' && Number.isFinite(row.week) ? Math.round(row.week) : index + 1
    if (!title || !detail) return
    cleaned.push({ week, title, detail, done: false })
  })

  if (cleaned.length !== 12) throw new Error('unreadable')

  const unique = new Map<number, WeekItem>()
  cleaned.forEach((item) => {
    if (item.week < 1 || item.week > 12 || unique.has(item.week)) {
      throw new Error('unreadable')
    }
    unique.set(item.week, item)
  })

  const weeks = Array.from(unique.values()).sort((a, b) => a.week - b.week)
  const fillerCount = weeks.filter((week) =>
    FILLER.some((phrase) => week.title.toLowerCase().includes(phrase)),
  ).length
  if (fillerCount >= 3) throw new Error('filler')

  return weeks.map((week, index) => ({ ...week, week: index + 1 }))
}

function fallback(message: string): GenerateResult {
  return { weeks: templateWeeks(), source: 'template', error: message }
}

/** The user's own key, stored on this device, always wins over the build-time one. */
function resolveKey(userKey?: string | null): string {
  const own = userKey?.trim()
  if (own) return own
  return import.meta.env.VITE_GEMINI_API_KEY?.trim() ?? ''
}

export async function generatePlan(resolution: string, userKey?: string | null): Promise<GenerateResult> {
  const key = resolveKey(userKey)
  const proxy = import.meta.env.VITE_GEMINI_ENDPOINT?.trim()

  if (!key && !proxy) {
    return fallback(
      'No Gemini API key is set, so this plan comes from the built-in twelve week template.',
    )
  }

  const url = proxy ? proxy : `${ENDPOINT}?key=${encodeURIComponent(key)}`
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [
          {
            role: 'user',
            parts: [{ text: `Resolution: ${resolution}\n\nReturn the twelve weekly actions as JSON.` }],
          },
        ],
        generationConfig: {
          temperature: 0.9,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      if (response.status === 429) {
        return fallback('Gemini is rate limited right now. This plan comes from the built-in template.')
      }
      if (response.status === 400 || response.status === 403) {
        return fallback('The Gemini key was rejected. This plan comes from the built-in template.')
      }
      return fallback(
        `Gemini returned an error (${response.status}). This plan comes from the built-in template.`,
      )
    }

    const data = await response.json()
    const text: string =
      data?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part?.text ?? '')
        .join('') ?? ''

    if (!text.trim()) {
      return fallback('Gemini sent back an empty answer. This plan comes from the built-in template.')
    }

    try {
      const weeks = toWeeks(extractJson(text))
      return { weeks, source: 'gemini' }
    } catch (error) {
      const reason =
        error instanceof Error && error.message === 'filler'
          ? 'Gemini answered with generic filler'
          : 'Gemini sent a plan that could not be read'
      return fallback(`${reason}. This plan comes from the built-in template.`)
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return fallback('Gemini took too long to answer. This plan comes from the built-in template.')
    }
    return fallback('Could not reach Gemini. This plan comes from the built-in template.')
  } finally {
    window.clearTimeout(timer)
  }
}

export async function testGeminiKey(key: string): Promise<{ ok: boolean; message: string }> {
  const trimmed = key.trim()
  if (!trimmed) return { ok: false, message: 'Enter a key first.' }
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(trimmed)}`,
      { method: 'GET' },
    )
    if (response.ok) return { ok: true, message: 'Key works. Gemini is reachable.' }
    if (response.status === 400 || response.status === 403) {
      return { ok: false, message: 'Google rejected this key. Check that you copied all of it.' }
    }
    if (response.status === 429) return { ok: false, message: 'The key is valid but rate limited right now.' }
    return { ok: false, message: `Gemini answered with status ${response.status}.` }
  } catch {
    return { ok: false, message: 'Could not reach Gemini. Check the connection and try again.' }
  }
}
