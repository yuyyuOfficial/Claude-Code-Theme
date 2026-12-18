// The two ways to change the look by chance.
//   - Auto: each part of the day has a group of looks (autoPool). When a part
//     of the day begins, auto picks one of its group at random and holds it
//     until the next part begins; the "自动" button (or /cctheme auto) rolls
//     again within the group.
//   - Random: any look at all, pinned, so auto is off until it is asked for.
// The person's range (all, light only, dark only) narrows both, and the steps
// below; auto's part of the day comes first, the range second (inTone). Whose
// paintings they want (inCast) narrows the same way, before the range.
// A pick never repeats the look on screen when there is another to choose.
// And one way not by chance, for going over every look: the next in the list (stepFrom, stepWithin).
import { inDates, seasonOf, slotOf, type Moment } from './schedule'
import type { Slot, When } from './spec'

export type AutoPick = { id: string; slot: Slot; day: number }

// Which looks the person wants to see: every look, or the light or the dark ones alone.
export type Tone = 'all' | 'light' | 'dark'

export const TONES: readonly Tone[] = ['all', 'light', 'dark']

// The part of the day a moment is in, and which day that part belongs to: the
// small hours count with the evening they began on, so one night keeps one pick.
export function slotDay(m: Moment): { slot: Slot; day: number } {
  const slot = slotOf(m.hour)

  return { slot, day: slot === 'late' && m.hour < 5 ? m.dayNumber - 1 : m.dayNumber }
}

// The month and date of the day a moment's part of the day began on: the small
// hours are still the night before's, so a night that runs over the turn of a
// season (or of a window of dates) keeps the group it began with, and its pick.
export function slotDate(m: Moment): { month: number; date: number } {
  const { day } = slotDay(m)

  if (day === m.dayNumber) {
    return { month: m.month, date: m.date }
  }
  const began = new Date(day * 86_400_000)

  return { month: began.getUTCMonth() + 1, date: began.getUTCDate() }
}

// The group auto chooses from at a moment: the looks of this part of the day
// whose dates hold on the day it began, if any do (no look has dates now);
// otherwise the all-year ones and those of that day's season.
export function autoPool<T extends { id: string; when: When }>(m: Moment, looks: readonly T[]): T[] {
  const slot = slotOf(m.hour)
  const began = slotDate(m)
  const season = seasonOf(began.month)
  const here = looks.filter(look => look.when.slot === slot)
  const dated = here.filter(look => look.when.dates !== undefined && inDates(began.month, began.date, look.when.dates))

  if (dated.length > 0) {
    return dated
  }

  return here.filter(look => look.when.dates === undefined && (look.when.seasons === undefined || look.when.seasons.includes(season)))
}

// The looks of a group in the person's range; the whole group again when it
// has none of them, so the group's own rule (auto's part of the day) wins and
// there is always a look to show.
export function inTone<T extends { mode: 'light' | 'dark' }>(pool: readonly T[], tone: Tone): T[] {
  const kept = tone === 'all' ? [...pool] : pool.filter(look => look.mode === tone)

  return kept.length > 0 ? kept : [...pool]
}

// The looks of a group painted with one character (a look with no cast is
// Claude's); the whole group again when none is, like the range above. With no
// character asked for, every look.
export function inCast<T extends { cast?: string }>(pool: readonly T[], who: string | undefined): T[] {
  const kept = who === undefined ? [...pool] : pool.filter(look => (look.cast ?? 'claude') === who)

  return kept.length > 0 ? kept : [...pool]
}

// A stored pick that still holds at this moment (same part of the same day,
// still in the group), or undefined.
export function heldPick(stored: unknown, m: Moment, pool: readonly string[]): string | undefined {
  if (typeof stored !== 'object' || stored === null) {
    return undefined
  }
  const { id, slot, day } = stored as Partial<AutoPick>
  const now = slotDay(m)

  return typeof id === 'string' && pool.includes(id) && slot === now.slot && day === now.day ? id : undefined
}

// The roll, in [0, 1), for the pick auto makes by itself when a part of the day
// begins: worked out from that part and its day alone, so it is the same in
// every session. Two sessions that find no pick at the same moment (started
// together, or both open as the part begins) then choose the same look,
// whichever of them stores it last. It differs from one part and day to the
// next as a roll of the dice would (FNV-1a over the two, then murmur3's last
// mix). The 自动 button's own roll stays a roll of the dice.
export function slotRoll(at: { slot: Slot; day: number }): number {
  let h = 2166136261

  for (const letter of `${at.day}:${at.slot}`) {
    h = Math.imul(h ^ letter.charCodeAt(0), 16777619)
  }
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16

  return (h >>> 0) / 4294967296
}

// One of `ids` other than `current` (unless it is the only one), by `roll` in [0, 1).
export function pickOther(ids: readonly string[], current: string | undefined, roll: number): string {
  const others = ids.filter(id => id !== current)
  const pool = others.length > 0 ? others : ids

  return pool[Math.min(pool.length - 1, Math.floor(roll * pool.length))]!
}

// The look `step` places after `current` in `ids` (before it when negative),
// round from the end to the start. From a look not in `ids`, forward starts at
// the first and back at the last.
export function stepFrom(ids: readonly string[], current: string | undefined, step: number): string {
  const at = current === undefined ? -1 : ids.indexOf(current)
  const from = at >= 0 ? at : step > 0 ? -1 : 0
  const n = ids.length

  return ids[(((from + step) % n) + n) % n]!
}

// The same walk through `ids`, landing only on the looks in `kept` (the range):
// from the look on screen, the first kept look after it in the list's order
// (before it when `step` is negative), whether or not that look is kept itself.
export function stepWithin(ids: readonly string[], kept: readonly string[], current: string | undefined, step: number): string {
  if (kept.length === 0) {
    return stepFrom(ids, current, step)
  }
  if (current === undefined || !ids.includes(current)) {
    return stepFrom(kept, undefined, step)
  }
  const n = ids.length
  const at = ids.indexOf(current)
  const by = step < 0 ? -1 : 1

  for (let k = 1; k <= n; k++) {
    const id = ids[(((at + by * k) % n) + n) % n]!

    if (kept.includes(id)) {
      return id
    }
  }

  return current
}
