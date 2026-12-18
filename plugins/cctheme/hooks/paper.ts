import type { ThemeMessageRule, ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { Both } from './lang'
import type { Look } from './looks'

// 文字底: each look's own paper laid under the words, as cut paper on the
// painting, so the picture can stay clear (its veil off) and the words still
// read. Every painting fades into its paper at its edge; the cards are cut from
// that paper, so they belong to the painting rather than to the app.
//
// The paintings are drawn after screen prints, and the cards are printed the
// same way:
// - Claude's words are on a sheet with one corner folded over (the back of the
//   paper a shade towards the ink), the person's on a plain slip with a breath
//   of the accent in it;
// - under each sheet a second ink lies a little off register: a hard offset with
//   no blur, the look's ink under Claude's words, its accent under the person's;
// - headings are in the second ink, the accent, deepened where it would not
//   read on the paper.
// The words keep the look's own text colour. Where the app finds them under 3:1
// on what may lie behind a card it draws them in its own colours instead (for a
// look, its own theme's), and the card still draws, so no level leaves words unread.

export type CardLevel = 'faint' | 'medium' | 'dense'

// The levels in the order the 设置 row shows them, and what the row and the commands call them, in both languages.
export const CARD_LEVELS: readonly CardLevel[] = ['faint', 'medium', 'dense']
export const CARD_NAMES: Record<CardLevel, Both> = {
  faint: { zh: '浅', en: 'Faint' },
  medium: { zh: '中', en: 'Medium' },
  dense: { zh: '深', en: 'Dense' },
}

// How solid each card is. 中 is what 开 gives. Even 浅, over black or over white, keeps every look's words over
// 4.5:1 on Claude's sheet and on the person's slip (the least: rainnight's slip, 4.55), so the app never has to
// take them for its own colours (tests: the cards).
export const CARD_ALPHA: Record<CardLevel, number> = { faint: 0.7, medium: 0.82, dense: 0.94 }

// Lengths in points, as the app's style takes them: the slip's corners (cut paper: nearly square), room round the
// words, how far the second ink is off register, and the folded corner of Claude's sheet.
const RADIUS = 2
const PAD_X = 14
const PAD_Y = 9
const OFFSET = 3
// The sheet is drawn in a SHEET-unit square cut in nine (`slice`): its corners, CORNER units (one a point) each,
// are drawn once whatever the size of the words, and the folded one keeps its FOLD.
const SHEET = 64
const CORNER = 12
const FOLD = 10
// How far towards the ink the back of the paper is, and how much of the accent is in the person's slip.
const FOLD_SHADE = 0.12
const FOLD_DENSER = 0.1
const SLIP_TINT = 0.07
// What a heading in the accent must reach, on the opaque paper and on the card at its level over anything, or it
// is deepened towards the ink until it does.
const HEADING_CONTRAST = 4.5
const HEADING_WORST = 3.2

const channels = (hex: string): [number, number, number] => {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] ?? '808080'

  return [0, 2, 4].map(at => parseInt(h.slice(at, at + 2), 16)) as [number, number, number]
}

const round3 = (value: number) => Math.round(value * 1000) / 1000

// A colour as rgba(), alpha to three places.
export function rgba(hex: string, alpha: number): `rgb${string}` {
  const [r, g, b] = channels(hex)

  return `rgba(${r}, ${g}, ${b}, ${round3(Math.min(1, Math.max(0, alpha)))})`
}

// `from` moved `t` of the way to `to`, as #rrggbb.
export function mix(from: string, to: string, t: number): `#${string}` {
  const a = channels(from)
  const b = channels(to)

  return `#${a.map((v, i) => Math.round(v + (b[i]! - v) * t).toString(16).padStart(2, '0')).join('')}`
}

// WCAG's relative luminance and contrast, as the app weighs words against what is behind them.
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map(v => {
    const c = v / 255

    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]

  return (hi + 0.05) / (lo + 0.05)
}

// `paper` at `alpha` over black and over white, the two ends of what a painting can put behind a card: the
// lesser contrast of `color` on the two.
export function worstOn(color: string, paper: string, alpha: number): number {
  return Math.min(contrast(color, mix('#000000', paper, alpha)), contrast(color, mix('#ffffff', paper, alpha)))
}

// The folded corner shows the back of the paper: a shade towards the ink, and denser than the sheet. The app counts
// every colour of a fill as behind the words, so the fold has to read as well as the sheet does: a tenth denser, the
// least over black or white is 5.1:1 (rainnight at 浅), where the sheet's own density gave 4.3.
export const foldColor = (look: Look): `#${string}` => mix(look.paper, look.ink, FOLD_SHADE)
export const foldAlpha = (alpha: number): number => Math.min(1, alpha + FOLD_DENSER)

// The person's slip: the paper with a breath of the accent.
export const slipColor = (look: Look): `#${string}` => mix(look.paper, look.accent, SLIP_TINT)

// The second ink for headings: the accent, deepened towards the ink a tenth at a time until it reads on the paper,
// and over anything on every card a heading can stand on (the rule is every message's headings alike): Claude's sheet
// and its folded corner, and the person's slip. A rule under 3:1 there would be drawn in the app's own colours.
export function headingInk(look: Look, alpha: number): `#${string}` {
  const behind: [string, number][] = [[look.paper, alpha], [foldColor(look), foldAlpha(alpha)], [slipColor(look), alpha]]

  for (let step = 0; step <= 10; step += 1) {
    const ink = mix(look.accent, look.ink, step / 10)

    if (contrast(ink, look.paper) >= HEADING_CONTRAST && behind.every(([paper, a]) => worstOn(ink, paper, a) >= HEADING_WORST)) {
      return ink
    }
  }

  return mix(look.ink, look.ink, 0)
}

// The card colour of a look at a level: its paper, see-through by the level. Also what the rows the style cannot
// reach are laid on (a command's output, a summary of the model's words, the row above the prompt).
export function cardColor(look: Look, level: CardLevel): `rgb${string}` {
  return rgba(look.paper, CARD_ALPHA[level])
}

// Claude's sheet: a square of paper with its bottom-right corner folded over, cut in nine so it fits any words.
function sheet(look: Look, alpha: number): NonNullable<ThemeMessageRule['fill']> {
  const cut = SHEET - FOLD

  return {
    vector: {
      viewBox: SHEET,
      slice: CORNER,
      paths: [
        { d: `M0 0H${SHEET}V${cut}L${cut} ${SHEET}H0Z`, color: rgba(look.paper, alpha) },
        { d: `M${cut} ${SHEET}V${cut}H${SHEET}Z`, color: rgba(foldColor(look), foldAlpha(alpha)) },
      ],
    },
  }
}

// The style of the cards at a level.
export function cardStyle(look: Look, level: CardLevel): ThemeStyle {
  const alpha = CARD_ALPHA[level]
  const isDark = look.mode === 'dark'
  const words = { color: 'text-primary', paddingX: PAD_X, paddingY: PAD_Y } as const
  const offRegister = (color: `rgb${string}`) => ({ x: OFFSET, y: OFFSET, blur: 0, color })

  return {
    Heading: { color: headingInk(look, alpha) },
    AssistantMessage: {
      ...words,
      backgroundColor: rgba(look.paper, alpha),
      fill: sheet(look, alpha),
      shadow: offRegister(isDark ? rgba('#000000', 0.45) : rgba(mix(look.ink, look.paper, 0.3), 0.24)),
    },
    UserMessage: {
      ...words,
      backgroundColor: rgba(slipColor(look), alpha),
      radius: RADIUS,
      shadow: offRegister(rgba(look.accent, isDark ? 0.42 : 0.34)),
    },
    // a tool call's row: a strip of the same paper, a little thinner, with no second ink
    ToolUse: { color: 'text-primary', backgroundColor: rgba(look.paper, alpha * 0.9), radius: RADIUS, paddingX: 8 },
  }
}

// A look's whole theme with its cards, or as it is with none.
export function withCards(args: ThemeSetArgs, look: Look, level: CardLevel | undefined): ThemeSetArgs {
  return level === undefined ? args : { ...args, style: cardStyle(look, level) }
}

export const cardLevelOf = (value: unknown): CardLevel | undefined =>
  CARD_LEVELS.includes(value as CardLevel) ? (value as CardLevel) : undefined

// 文字底 as kept: 中 when nothing is kept (a new install, or after 重置), none when it was turned off (kept as
// CARD_OFF), else the level kept.
export const DEFAULT_CARD: CardLevel = 'medium'
export const CARD_OFF = 'off'
export const cardKept = (value: unknown): CardLevel | undefined =>
  value === CARD_OFF ? undefined : (cardLevelOf(value) ?? DEFAULT_CARD)
