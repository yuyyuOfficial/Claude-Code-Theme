// The time as auto reads it: a moment on the person's clock, its part of the
// day, its season, and whether a window of dates holds. Each look says when it
// belongs (`when` in spec.ts): a part of the day, and maybe seasons or a window
// of dates; which looks make up auto's group at a moment, and the pick it holds,
// are worked out in shuffle.ts (autoPool, heldPick). Northern-hemisphere
// seasons. The time zone is a fixed offset from UTC (parseOffset), not a place,
// so it does not move with daylight saving time.
import type { Both } from './lang'
import type { Season, Slot, When } from './spec'

// What each part of the day and each season is called, in both languages (lang.ts).
export const SLOT_NAMES: Record<Slot, Both> = {
  morning: { zh: '清晨', en: 'Morning' },
  day: { zh: '白天', en: 'Day' },
  dusk: { zh: '黄昏', en: 'Dusk' },
  evening: { zh: '夜晚', en: 'Evening' },
  late: { zh: '深夜', en: 'Late night' },
}

export const SEASON_NAMES: Record<Season, Both> = {
  spring: { zh: '春', en: 'spring' },
  summer: { zh: '夏', en: 'summer' },
  autumn: { zh: '秋', en: 'autumn' },
  winter: { zh: '冬', en: 'winter' },
}

// The months as the English interface writes a date (1 December); the Chinese counts them (12 月 1 日).
export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

export type Moment = {
  hour: number
  minute: number
  month: number // 1-12
  date: number // 1-31
  dayNumber: number // days since the epoch, local
}

export function localMoment(ms: number, offsetMinutes: number): Moment {
  const local = new Date(ms + offsetMinutes * 60_000)

  return {
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
    month: local.getUTCMonth() + 1,
    date: local.getUTCDate(),
    dayNumber: Math.floor((ms + offsetMinutes * 60_000) / 86_400_000),
  }
}

export function slotOf(hour: number): Slot {
  if (hour >= 5 && hour < 9) {
    return 'morning'
  }
  if (hour >= 9 && hour < 16) {
    return 'day'
  }
  if (hour >= 16 && hour < 19) {
    return 'dusk'
  }
  if (hour >= 19 && hour < 23) {
    return 'evening'
  }

  return 'late'
}

export function seasonOf(month: number): Season {
  if (month >= 3 && month <= 5) {
    return 'spring'
  }
  if (month >= 6 && month <= 8) {
    return 'summer'
  }
  if (month >= 9 && month <= 11) {
    return 'autumn'
  }

  return 'winter'
}

// Whether month/date falls in a window that may run over the new year.
export function inDates(month: number, date: number, dates: NonNullable<When['dates']>): boolean {
  const at = month * 100 + date
  const from = dates.from[0] * 100 + dates.from[1]
  const to = dates.to[0] * 100 + dates.to[1]

  return from <= to ? at >= from && at <= to : at >= from || at <= to
}

// "+8", "-5", "+5:30", "UTC+8" -> minutes east of UTC.
export function parseOffset(text: string): number | undefined {
  const match = /^(?:utc|gmt)?([+-])(\d{1,2})(?::?(\d{2}))?$/i.exec(text.trim())

  if (match === null) {
    return undefined
  }
  const past = Number(match[3] ?? 0)
  const minutes = Number(match[2]) * 60 + past

  // an hour has sixty minutes: +5:99 is a slip of the hand, not UTC+6:39
  if (past > 59 || minutes > 14 * 60) {
    return undefined
  }

  return match[1] === '-' ? -minutes : minutes
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? '-' : '+'
  const abs = Math.abs(minutes)
  const mm = abs % 60

  return `UTC${sign}${Math.floor(abs / 60)}${mm === 0 ? '' : `:${String(mm).padStart(2, '0')}`}`
}
