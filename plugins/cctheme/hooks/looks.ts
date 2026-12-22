import type { ThemeSetArgs } from 'claude-code'

import type { Cast } from './chibi'

import { EXTRA } from './extra-looks'
import { say, type Lang } from './lang'
import { makeColors } from './make-colors.js'
import { paced } from './pace'
import * as code from './scenes/code'
import * as detective from './scenes/detective'
import * as dusk from './scenes/dusk'
import * as festival from './scenes/festival'
import * as holiday from './scenes/holiday'
import * as night from './scenes/night'
import * as rain from './scenes/rain'
import * as snow from './scenes/snow'
import * as spring from './scenes/spring'
import type { Spec, When } from './spec'

// A look: one painting of Claude-chan in her situation, its palette, and when
// /cctheme auto shows it. The nine below are the scenes of xiaoke-look
// (bananaeat, MIT code), painted again on new masters and traced so that the
// chibi fits into the same SVG; four more of its scenes (morning, afternoon,
// cafe, autumn) are in extra-looks.ts under their own names. New looks come
// from extra-looks.ts.
//
// Every look is painted on one master, 1536x1024: its face is measured there,
// and the picture is the size of the whole master, painted as far out as
// `painted` says.
//
// `scene`, `args` and `unpainted` are worked out when first read (build).
export type Look = {
  id: string
  title: string
  // the English interface's title and alt (titleOf, altOf)
  en: { title: string; alt: string }
  // its Chinese name, a word of its title; the id is its English name (findLook)
  name: string
  mode: 'light' | 'dark'
  alt: string
  scene: string
  paper: string
  // The palette's strongest text and its accent, for what the look lays over the painting (paper.ts: 文字底).
  ink: string
  accent: string
  // The edge the picture is pinned to, where its face is (fractions of the
  // picture), and the picture's height over its width.
  side: 'left' | 'right'
  face: { x: number; y: number }
  aspect: number
  // How far out it is painted, towards the edge it is pinned to (a fraction of its width, like face.x): past that
  // there is only its ground, one plain fill (chibi.ts keeps that out of the window).
  painted: number
  when: When
  args: ThemeSetArgs
  // why the app would not paint the palette, where it would not
  unpainted: string | undefined
  // who stands in the other gap: Claude-chan when absent
  cast?: Cast
}

const SPECS: Spec[] = [
  {
    id: 'night',
    title: '夜读·台灯',
    en: {
      title: 'Desk lamp',
      alt: 'Claude-chan writing in a notebook under a desk lamp at night, fading into dark paper',
    },
    name: '夜读',
    mode: 'dark',
    alt: 'Claude 娘夜里在台灯下往本子上写字，画面渐隐成深色纸面',
    scene: night,
    roles: { accent: '#e0823f', danger: '#e06a5c', success: '#8fbf7a', warning: '#e3b25a', pro: '#b79be0' },
    anchors: {
      'surface-1': '#25203a',
      'surface-2': '#2b2641',
      'surface-3': '#2f2a46',
      'text-primary': '#f1eadf',
      'text-secondary': '#cfc6bb',
      'text-muted': '#aba3a0',
    },
    glass: { blur: 14, tint: '#231e37', opacity: 0.42 },
    when: { slot: 'evening' },
  },
  {
    id: 'code',
    title: '深夜·敲代码',
    en: {
      title: 'Late-night code',
      alt: 'Claude-chan frowning at a bug in the glow of a monitor late at night, fading into dark paper',
    },
    name: '敲代码',
    mode: 'dark',
    alt: 'Claude 娘深夜对着发光的显示器，皱眉盯着一个 bug，画面渐隐成深色纸面',
    scene: code,
    roles: { accent: '#e8874a', danger: '#e2675e', success: '#7fc48f', warning: '#e0b45c', pro: '#9fb3f0' },
    anchors: {
      'surface-1': '#19212d',
      'surface-2': '#1e2633',
      'surface-3': '#222a38',
      'text-primary': '#e8edf3',
      'text-secondary': '#c3cbd6',
      'text-muted': '#9aa4b2',
    },
    glass: { blur: 14, tint: '#18202b', opacity: 0.42 },
    when: { slot: 'late' },
  },
  {
    id: 'rain',
    title: '雨天·窗边茶',
    en: {
      title: 'Rainy-day tea',
      alt: 'Claude-chan holding a cup of tea and watching the rain, fading into grey-blue paper',
    },
    name: '雨天',
    mode: 'light',
    alt: 'Claude 娘捧着一杯茶看雨，画面渐隐成灰蓝纸面',
    scene: rain,
    roles: { accent: '#c25a2c', danger: '#b23a35', success: '#4f7d5b', warning: '#9c6c17', pro: '#5b5f9e' },
    anchors: {
      'surface-1': '#e3e9ef',
      'surface-2': '#edf1f5',
      'text-primary': '#1d2128',
      'text-secondary': '#3f4651',
      'text-muted': '#525a66',
    },
    glass: { blur: 14, tint: '#e3e9ef', opacity: 0.42 },
    when: { slot: 'day' },
  },
  {
    id: 'snow',
    title: '冬日·初雪',
    en: {
      title: 'First snow',
      alt: 'Claude-chan catching the first snowflake on her glove, fading into snow-white paper',
    },
    name: '初雪',
    mode: 'light',
    alt: 'Claude 娘用手套接住第一片雪花，画面渐隐成雪白纸面',
    scene: snow,
    roles: { accent: '#c8561f', danger: '#b3392f', success: '#4b7a5a', warning: '#9a6b12', pro: '#5e5a9c' },
    anchors: {
      'surface-1': '#eef3f8',
      'surface-2': '#f5f8fb',
      'text-primary': '#1f2228',
      'text-secondary': '#454953',
      'text-muted': '#575c67',
    },
    glass: { blur: 14, tint: '#eef3f8', opacity: 0.42 },
    when: { slot: 'day', seasons: ['winter'] },
  },
  {
    id: 'dusk',
    title: '黄昏·放学',
    en: {
      title: 'After school',
      alt: 'Claude-chan in a sailor uniform leaning on a rooftop railing at sunset, fading into peach paper',
    },
    name: '黄昏',
    mode: 'light',
    alt: 'Claude 娘穿着水手服，夕阳下倚在天台栏杆上，画面渐隐成桃色纸面',
    scene: dusk,
    roles: { accent: '#bf4a1c', danger: '#a5302c', success: '#4f7536', warning: '#96600e', pro: '#6d4b8a' },
    anchors: {
      'surface-1': '#f7dfd0',
      'surface-2': '#fae9de',
      'text-primary': '#2c1a1f',
      'text-secondary': '#56383f',
      'text-muted': '#664850',
    },
    glass: { blur: 14, tint: '#f7dfd0', opacity: 0.42 },
    when: { slot: 'dusk' },
  },
  {
    id: 'detective',
    title: '深夜·侦探推理',
    en: {
      title: 'Detective',
      alt: 'Claude-chan in a detective coat finding the bug with a magnifying glass on a corkboard of printouts, fading into dark paper',
    },
    name: '侦探',
    mode: 'dark',
    alt: 'Claude 娘穿着侦探风衣，拿放大镜在钉满打印纸的软木板上找到 bug，画面渐隐成深色纸面',
    scene: detective,
    roles: { accent: '#e8874a', danger: '#e2675e', success: '#86c39a', warning: '#e0b45c', pro: '#a8b4e8' },
    anchors: {
      'surface-1': '#212935',
      'surface-2': '#262e3b',
      'surface-3': '#29323f',
      'text-primary': '#e9ece8',
      'text-secondary': '#c6cbc4',
      'text-muted': '#9ea69f',
    },
    glass: { blur: 14, tint: '#1f2733', opacity: 0.42 },
    when: { slot: 'late' },
  },
  {
    id: 'spring',
    title: '春日·樱花',
    en: {
      title: 'Cherry blossoms',
      alt: 'Claude-chan in a cardigan under a cherry tree, petals blowing past, fading into blank paper',
    },
    name: '樱花',
    mode: 'light',
    alt: 'Claude 娘穿着开衫站在樱花树下，花瓣随风飘过，画面渐隐成留白纸面',
    scene: spring,
    roles: { accent: '#c8561f', danger: '#b3392f', success: '#557d3c', warning: '#a86f14', pro: '#9a4f7a' },
    anchors: {
      'surface-1': '#f8eee8',
      'surface-2': '#fbf5f1',
      'text-primary': '#2e1f22',
      'text-secondary': '#5a4246',
      'text-muted': '#6e575b',
    },
    glass: { blur: 14, tint: '#f8eee8', opacity: 0.42 },
    when: { slot: 'day', seasons: ['spring'] },
  },
  {
    id: 'festival',
    title: '夏夜·烟花祭',
    en: {
      title: 'Fireworks festival',
      alt: 'Claude-chan in a yukata with a candied apple looking up at fireworks over a festival, fading into night paper',
    },
    name: '烟花',
    mode: 'dark',
    alt: 'Claude 娘穿着浴衣、拿着苹果糖，仰望祭典上空的烟花，画面渐隐成夜色纸面',
    scene: festival,
    roles: { accent: '#ec8a48', danger: '#e86a5e', success: '#8cc48a', warning: '#e8b85a', pro: '#b49be6' },
    anchors: {
      'surface-1': '#1f2440',
      'surface-2': '#242a47',
      'surface-3': '#282e4c',
      'text-primary': '#eef0f7',
      'text-secondary': '#c9cde0',
      'text-muted': '#a2a8c0',
    },
    glass: { blur: 14, tint: '#1e233e', opacity: 0.42 },
    when: { slot: 'evening', seasons: ['summer'] },
  },
  {
    id: 'holiday',
    title: '圣诞·新年',
    en: {
      title: 'Christmas',
      alt: 'Claude-chan in a red capelet hanging an ornament on a lit Christmas tree, fading into dark paper',
    },
    name: '圣诞',
    mode: 'dark',
    alt: 'Claude 娘披着红色短斗篷，往亮着灯的圣诞树上挂装饰，画面渐隐成深色纸面',
    scene: holiday,
    roles: { accent: '#ec8a48', danger: '#ec6a5e', success: '#8cc48a', warning: '#e8b85a', pro: '#c79be0' },
    anchors: {
      'surface-1': '#31222a',
      'surface-2': '#37272f',
      'surface-3': '#3a2a32',
      'text-primary': '#f3e9e4',
      'text-secondary': '#d4c4c0',
      'text-muted': '#b0a19f',
    },
    glass: { blur: 14, tint: '#2f2128', opacity: 0.42 },
    when: { slot: 'evening', seasons: ['winter'] },
  },
]

// The order /cctheme lists the nine in: through the day, then the seasons.
// New looks follow, in extra-looks.ts's order.
const ORDER = [
  'rain', 'dusk', 'night', 'code', 'detective', 'spring', 'festival', 'snow', 'holiday',
]

// The stop of the warning ramp a dark look fills with. The app mixes the active
// editor comment's ground from that fill (45% of it over the surface), and at
// the generator's own stop for dark themes (200) the text on it comes to
// 4.08-4.40:1 in the dark looks, under the 4.5:1 it asks for. One step deeper
// in the same ramp, every dark look is over it, and the generator's checker finds
// no pair newly short.
const DARK_WARNING_SHADE = 300

// A look's palette from its few colours, and why the app would not paint it, where it would not.
function paletteOf(spec: Spec) {
  const half = { gray: { anchors: { 'surface-0': spec.scene.PAPER as `#${string}`, ...spec.anchors } } }
  const { theme, problems } = makeColors({
    label: `CCTheme · ${spec.title}`,
    only: spec.mode,
    roles: spec.mode === 'dark' ? { ...spec.roles, warning: { seed: spec.roles.warning, fillShade: DARK_WARNING_SHADE } } : spec.roles,
    ...(spec.mode === 'light' ? { light: half } : { dark: half }),
  })

  return { theme, unpainted: problems.find(line => line.startsWith("Desktop won't paint")) }
}

// What `make` answers, worked out the first time it is asked for and kept.
function once<T>(make: () => T): () => T {
  let made: { it: T } | undefined

  return () => (made ??= { it: make() }).it
}

// The palette and the scene on the beat wait until they are read: a session shows one look at a time, and working out
// all 25 as the module loaded kept every session, a `claude -p` run too, waiting up to a second more to start (a mod's
// code runs without a JIT from Claude Code 2.1.339 on).
function build(spec: Spec): Look {
  const palette = once(() => paletteOf(spec))
  // the tracer's scene, its particles put on the beat (pace.ts)
  const scene = once(() => paced(spec.scene.SCENE))
  const args = once((): ThemeSetArgs => ({ colors: palette().theme, backdrop: { scene: spec.id, glass: spec.glass } }))

  return {
    id: spec.id,
    title: spec.title,
    en: spec.en,
    name: spec.name,
    mode: spec.mode,
    alt: spec.alt,
    get scene() {
      return scene()
    },
    paper: spec.scene.PAPER,
    ink: spec.anchors['text-primary'],
    accent: spec.roles.accent,
    side: spec.scene.SIDE === 'left' ? 'left' : 'right',
    face: spec.scene.FACE,
    aspect: spec.scene.ASPECT,
    painted: spec.scene.PAINTED,
    when: spec.when,
    get args() {
      return args()
    },
    get unpainted() {
      return palette().unpainted
    },
    ...(spec.cast === undefined ? {} : { cast: spec.cast }),
  }
}

const rank = (id: string) => ORDER.indexOf(id)
const taken = new Set(SPECS.map(spec => spec.id))

export const LOOKS: Record<string, Look> = Object.fromEntries([
  ...[...SPECS].sort((a, b) => rank(a.id) - rank(b.id)).map(spec => [spec.id, build(spec)] as const),
  // a new look may not take an old one's name
  ...EXTRA.filter(spec => !taken.has(spec.id)).map(spec => [spec.id, build(spec)] as const),
])

export const DEFAULT_LOOK = 'afternoon'

// What the interface calls a look: its title in `lang`.
export const titleOf = (look: Look, lang: Lang): string => say(lang, look.title, look.en.title)

// What its picture shows, for one who cannot see it: in `lang`.
export const altOf = (look: Look, lang: Lang): string => say(lang, look.alt, look.en.alt)

// A look has two names, its id in English and one word of its title in Chinese, and is found by either, said whole.
export function findLook(said: string): Look | undefined {
  const key = said.trim().toLowerCase()

  return Object.values(LOOKS).find(look => key !== '' && (look.id === key || look.name === key))
}

// The veil when the person has set none: clear, since 文字底 keeps the words readable. VEIL_ON is the one a bare
// 遮罩 turns on, and the one that stands in for 文字底 where it isn't drawn (an app that can't draw it, and every
// phone), so the words are never bare.
export const DEFAULT_VEIL = 0
export const VEIL_ON = 0.42

// The colour a look's veil is laid in: its glass's tint, where it has one.
export function veilTint(look: Look): string | undefined {
  const backdrop = look.args.backdrop

  return backdrop !== undefined && 'scene' in backdrop && backdrop.glass !== false ? backdrop.glass?.tint : undefined
}

// The look's theme with the conversation's veil at `veil` (0 clear to 1 solid);
// a clear veil drops the blur too, so nothing is laid over the picture. The palette's name, which the app may show
// in a picker, is in `lang`.
export function lookArgs(look: Look, veil = DEFAULT_VEIL, lang: Lang = 'zh'): ThemeSetArgs {
  const named = lang === 'en' && look.args.colors !== undefined
    ? { ...look.args, colors: { ...look.args.colors, label: `CCTheme · ${look.en.title}` } }
    : look.args
  const backdrop = named.backdrop

  if (backdrop === undefined || !('scene' in backdrop) || backdrop.scene === undefined || backdrop.glass === false) {
    return named
  }

  return {
    ...named,
    backdrop: { ...backdrop, glass: { ...backdrop.glass, opacity: veil, blur: veil === 0 ? 0 : (backdrop.glass?.blur ?? 14) } },
  }
}
