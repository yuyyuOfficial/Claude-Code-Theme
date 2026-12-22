// The shape of a look, shared by xiaoke-look's nine (hooks/looks.ts) and the
// new ones drawn for CCTheme (hooks/extra-looks.ts).

import type { Cast } from './chibi'

export type Hex = `#${string}`

// Parts of the day, as /cctheme auto counts them (local time):
// morning 5-9, day 9-16, dusk 16-19, evening 19-23, late 23-5.
export type Slot = 'morning' | 'day' | 'dusk' | 'evening' | 'late'

// Northern-hemisphere seasons: spring 3-5, summer 6-8, autumn 9-11, winter 12-2.
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

// What the tracer writes into hooks/scenes/<id>.ts.
export type SceneModule = {
  PAPER: string
  SCENE: string
  SIDE: string
  FACE: { x: number; y: number }
  ASPECT: number
  // How far out the picture is painted, towards the window's edge on its SIDE, as a fraction of its width (like FACE.x).
  // The tracer spends no characters on what no window it draws for would show, and the widest of those is 1920 x 1031
  // px: it draws up to that window's edge, cuts its shapes some 8 px of the master further out, and past the cut there
  // is only the ground, one plain fill. So this is where that window's edge lies on the picture, or the painted
  // square's own edge (ASPECT, or 1 - ASPECT for a look on the left) where that comes first. The tracer does not write
  // this one yet, so it is added to the file after it: the tests measure where the shapes are cut, and say what a scene
  // should give here when it gives nothing or something else.
  PAINTED: number
}

// When /cctheme auto may show a look.
//   slot     its part of the day
//   seasons  the seasons it belongs to; absent, all year. In its season a
//            look joins the all-year looks of its slot, and auto picks among
//            them alike; out of it, auto leaves it out (shuffle.ts: autoPool).
//   dates    a window of the year, inclusive, [month, day] each, which may run
//            over the new year; inside it the look wins its slot outright.
export type When = {
  slot: Slot
  seasons?: Season[]
  dates?: { from: [number, number]; to: [number, number] }
}

export type Spec = {
  id: string
  title: string
  // what the English interface calls it and says of the picture (lang.ts)
  en: { title: string; alt: string }
  // its Chinese name, a word of its title: /cctheme takes it, or the id, which is its English name
  name: string
  mode: 'light' | 'dark'
  // what the picture shows, said in Chinese where it is drawn without being seen (the gallery, the backdrop)
  alt: string
  scene: SceneModule
  roles: { accent: Hex; danger: Hex; success: Hex; warning: Hex; pro: Hex }
  anchors: {
    'surface-1': Hex
    'surface-2': Hex
    'surface-3'?: Hex
    'text-primary': Hex
    'text-secondary': Hex
    'text-muted': Hex
  }
  glass: { blur: number; tint: string; opacity: number }
  when: When
  // who stands in the other gap, the chibi of the painting's own character; Claude-chan when absent
  cast?: Cast
}
