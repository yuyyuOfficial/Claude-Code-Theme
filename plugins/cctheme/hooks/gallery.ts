import { say, type Both, type Lang } from './lang'
import type { Look } from './looks'
import { MONTH_NAMES, SEASON_NAMES, SLOT_NAMES } from './schedule'
import type { Slot } from './spec'

// 图库: a pane that shows the looks the way a gallery hangs them. A list in
// the order of the day, each part of the day on its own line of name labels,
// and one painting on show above it: the look picked in the list, drawn from
// its own scene cut to its painted square (chibi.ts: squareSvg), so what is on
// show is the painting itself, not a smaller copy of it. Under the painting
// its label, and what can be done with it: try it behind the conversation for
// a few seconds, or hang it there.

export const GALLERY = 'cctheme-gallery'
// The pane's tab, in the language it is opened in.
export const GALLERY_TITLE: Both = { zh: 'CCTheme · 图库', en: 'CCTheme · Gallery' }

// The parts of the day in the order they come.
export const SLOTS: readonly Slot[] = ['morning', 'day', 'dusk', 'evening', 'late']

// How large the painting on show is drawn, in CSS px: a square, as the paintings are.
export const EXHIBIT = 300

// How long 试看 shows a look behind the conversation before the one it replaced comes back.
export const TRY_SECONDS = 8

// The looks of each part of the day, in the list's order; a part with none is left out.
export function bySlot(looks: readonly Look[]): Array<{ slot: Slot; looks: Look[] }> {
  return SLOTS.map(slot => ({ slot, looks: looks.filter(look => look.when.slot === slot) })).filter(part => part.looks.length > 0)
}

// When auto may show a look, as its label says it: 白天 · 全年, 夜晚 · 冬, 夜晚 · 12 月 20 日至 1 月 6 日; in English,
// Day · all year, Evening · winter, Evening · 20 December to 6 January.
export function whenWords(look: Look, lang: Lang = 'zh'): string {
  const { slot, seasons, dates } = look.when
  const part = SLOT_NAMES[slot][lang]

  if (dates !== undefined) {
    const [fromMonth, fromDate] = dates.from
    const [toMonth, toDate] = dates.to

    return say(
      lang,
      `${part} · ${fromMonth} 月 ${fromDate} 日至 ${toMonth} 月 ${toDate} 日`,
      `${part} · ${fromDate} ${MONTH_NAMES[fromMonth - 1]} to ${toDate} ${MONTH_NAMES[toMonth - 1]}`,
    )
  }
  if (seasons !== undefined) {
    return say(
      lang,
      `${part} · ${seasons.map(season => SEASON_NAMES[season].zh).join('、')}`,
      `${part} · ${seasons.map(season => SEASON_NAMES[season].en).join(', ')}`,
    )
  }

  return say(lang, `${part} · 全年`, `${part} · all year`)
}

// The look `step` places from `current` in `ids`, round from the end to the start: the label's ‹ and ›.
export function stepLook(ids: readonly string[], current: string, step: number): string {
  const at = ids.indexOf(current)

  if (at < 0 || ids.length === 0) {
    return ids[0] ?? current
  }

  return ids[(at + step + ids.length * Math.abs(step)) % ids.length]!
}
