// The beat: every moving thing in a backdrop changes on one shared clock, BEAT
// times a second, instead of whenever the screen refreshes.
//
// A scene's particles are CSS animations the app's compositor runs. Left
// smooth, sixty-odd of them ask for a new frame of the whole window at every
// refresh (60 a second on most screens) for as long as the session is open.
// Stepped onto one beat they all change in the same frame, so the window is
// drawn BEAT times a second and rests in between: half the frames, and in
// headless Chromium about two thirds of the processor time. A snowflake
// crosses under one pixel a beat, so the picture reads the same.
//
// CSS can only step a whole animation or the stretch between two keyframes,
// and a stretch's steps land on the beat only if it starts on one and lasts a
// whole number of them. So each animation is baked for its own period: its
// keyframes moved to the nearest beat, every property written at every
// keyframe, an eased stretch cut in three straight ones (five where it grows
// or shrinks something, which shows a bend sooner; none for a fade beside a
// movement, where the easing is not seen), and each stretch that changes
// anything given as many steps as it lasts beats.
//
// What this costs the eye, measured against the tracer's own scenes held at
// the same instants: nothing is ever more than one beat behind where it was.
// For steam and a ripple, soft shapes both, that is 3.3 px at most, for
// everything else but rain 1.6 px; a raindrop falls its whole path in a second, so a beat is about a third of its own length
// (17 to 30 px in a 1080p window), the way film shows rain.
export const BEAT = 30

// What the beat costs of the Svg's 131,072 characters: 405 to 2,077 for a
// scene (doze the least; spring and autumn the most, whose petals and leaves
// each need keyframes for their own period), and 492 for the chibi's motion
// (chibi.ts). If a later look or feature finds no room, this is where some
// can be had back, at the price of frames: a lower COSTLY leaves a scene's
// longest animations smooth, and that scene is drawn at every refresh again;
// a kind in SMOOTH does the same for every scene that wears it.

// Kinds of particle left smooth whatever they cost: none. A scene that wears
// one of these is drawn at every refresh again, so name one here only if its
// steps show (to try rain smooth: 'fall').
const SMOOTH: readonly string[] = []

// Keyframes baked longer than this are not used: the animation stays smooth.
// (A firework's burst eases through four short stretches and would take over
// 900 characters for each of its three periods, of the few a scene has to
// spare under the app's limit on an Svg. Steam, the longest that is used,
// takes about 750.)
const COSTLY = 800

// Kinds of particle dealt round their period. The tracer spaces a scene's
// delays 7.5 s apart, a whole number of turns of anything quicker: all the
// rain of a look fell as one sheet and faded out together once a second, and
// most of its ripples opened at once. Where a scene has HANDS or more of one
// of these kinds on one period, they take HANDS delays in turn instead, DEAL
// seconds apart: a whole number of beats, a tenth of a second on from each
// other for a raindrop's second (the time it takes to fade in, so as many
// show at every beat) and half a second or so for a ripple's five. The other
// particles keep the tracer's delays. It costs such a scene about 220
// characters: nine rules, less the delay class a tenth of them no longer wear.
const DEALT: readonly string[] = ['fall', 'ripple']
const DEAL = 1.1
const HANDS = 10

// Kinds of particle thinned: of a crowd of CROWD or more on one period, every
// fifth is left out (the fifth, the tenth, and so on, in the order drawn).
// Rain, because a fifth less of it was asked for; snow, because the app
// writes a scene's markup out again wherever it shows it still (Reduce
// Motion, no GPU), every tag spelled out, and draws nothing if that passes
// its limit: the rain and snow looks, with the most particles, were the two
// that did. A particle is about 85 characters, 90 written out again, so this
// gives a look some 950 back. Smaller crowds (the flakes of the other winter
// looks, 40 at most) are left as traced.
const THINNED: readonly string[] = ['fall', 'snow']
const CROWD = 45
const SPARED = 5
const PARTICLE = /<g transform="[^"]*"><use [^<>]*? class="([^"]*)"\/><\/g>/g

type Frame = { at: number; rules: Record<string, string> }
type Point = { beat: number; value: string }

// what bake() returns: the keyframes' text, and the step count when every
// stretch takes the same (it then goes on the element, and the same text
// serves every period)
type Baked = { frames: string; steps?: number }

const CURVES: Record<string, [number, number, number, number] | undefined> = {
  'linear': undefined,
  'ease': [0.25, 0.1, 0.25, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
}

const NUMBER = /(-?\d*\.?\d+)(px|deg)?/g
const BLOCK = /@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g

function trim(n: number, places: number): string {
  return String(Number(n.toFixed(places))).replace(/^(-?)0\./, '$1.')
}

// How far along a CSS cubic-bezier easing is at a share t of its time.
export function eased(curve: [number, number, number, number], t: number): number {
  const [x1, y1, x2, y2] = curve
  const along = (s: number, a: number, b: number) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3
  let low = 0
  let high = 1

  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2

    if (along(mid, x1, x2) < t) low = mid
    else high = mid
  }

  return along((low + high) / 2, y1, y2)
}

// A value part of the way to another of the same shape: each number moved,
// lengths and angles to a tenth, the rest (opacity, scale) to a thousandth.
// Undefined when the two do not have the same numbers to move.
export function between(from: string, to: string, t: number): string | undefined {
  const ends = [...to.matchAll(NUMBER)]

  if (ends.length !== [...from.matchAll(NUMBER)].length) return undefined

  let i = 0

  return from.replace(NUMBER, (_, n: string, unit: string = '') => {
    const end = Number(ends[i++]![1])

    return trim(Number(n) + (end - Number(n)) * t, unit === '' ? 3 : 1) + unit
  })
}

// translate(0,-260px) with its bare zero given the unit, so that numbers part
// of the way keep one; `none` as the scale it stands for beside a scaleY()
function whole(value: string): string {
  return value
    .replace(/translate\(([^)]*)\)/g, (_, inner: string) => `translate(${inner.split(',').map(part => (/[a-z]/.test(part) ? part.trim() : `${part.trim()}px`)).join(',')})`)
    .replace(/^none$/, 'scaleY(1)')
}

export function framesOf(body: string): Frame[] {
  const frames: Frame[] = []

  for (const [, selectors = '', text = ''] of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const rules: Record<string, string> = {}

    for (const rule of text.split(';')) {
      const colon = rule.indexOf(':')

      if (colon > 0) rules[rule.slice(0, colon).trim()] = whole(rule.slice(colon + 1).trim())
    }

    for (const selector of selectors.split(',')) {
      const word = selector.trim()

      frames.push({ at: word === 'from' ? 0 : word === 'to' ? 1 : parseFloat(word) / 100, rules })
    }
  }

  return frames.sort((a, b) => a.at - b.at)
}

// One animation's keyframes for a period of `seconds`, on the beat. `rest` is
// what a property is where the keyframes leave out its first or last value.
// Undefined when it cannot be baked (an easing not known here, values of
// different shapes): the animation is then left as it was, smooth.
export function bake(frames: Frame[], seconds: number, timing: string, rest: Record<string, string> = {}): Baked | undefined {
  if (!(timing in CURVES)) return undefined

  const curve = CURVES[timing]
  const beats = Math.round(seconds * BEAT)
  // where an eased stretch is cut: thirds, or fifths for one that scales (a ripple spreading: in thirds its
  // edge is up to 3 px off the curve, and the two bends show)
  const cuts = frames.some(frame => /scale/.test(frame.rules.transform ?? '')) ? [0.2, 0.4, 0.6, 0.8] : [1 / 3, 2 / 3]
  const names = [...new Set(frames.flatMap(frame => Object.keys(frame.rules)))]
  const tracks: Point[][] = []

  for (const name of names) {
    const said = frames.filter(frame => name in frame.rules).map(frame => ({ at: frame.at, value: frame.rules[name]! }))
    const resting = rest[name]

    if (resting !== undefined && said[0]!.at > 0) said.unshift({ at: 0, value: resting })
    if (resting !== undefined && said[said.length - 1]!.at < 1) said.push({ at: 1, value: resting })
    if (said[0]!.at > 0 || said[said.length - 1]!.at < 1) return undefined

    const track: Point[] = []
    const put = (at: number, value: string) => {
      const beat = Math.round(at * beats)

      // two points on one beat: the later says what the property is from there
      if (track.length > 0 && track[track.length - 1]!.beat === beat) track[track.length - 1] = { beat, value }
      else track.push({ beat, value })
    }

    for (let i = 0; i < said.length; i++) {
      const here = said[i]!
      const next = said[i + 1]

      put(here.at, here.value)

      // a fade beside a movement is taken straight: its easing is not seen, and its cuts would be keyframes
      if (curve === undefined || next === undefined || next.value === here.value || (name !== 'transform' && names.includes('transform'))) continue

      for (const cut of cuts) {
        const value = between(here.value, next.value, eased(curve, cut))

        if (value === undefined) return undefined

        put(here.at + (next.at - here.at) * cut, value)
      }
    }

    tracks.push(track)
  }

  const stops = [...new Set(tracks.flatMap(track => track.map(point => point.beat)))].sort((a, b) => a - b)
  const valueAt = (track: Point[], beat: number): string | undefined => {
    const index = track.findIndex(point => point.beat >= beat)
    const after = track[index]!

    if (after.beat === beat) return after.value

    const before = track[index - 1]!

    return between(before.value, after.value, (beat - before.beat) / (after.beat - before.beat))
  }
  const rows: { beat: number; values: string[]; steps: number }[] = []

  for (const beat of stops) {
    const values: string[] = []

    for (const track of tracks) {
      const value = valueAt(track, beat)

      if (value === undefined) return undefined

      values.push(value)
    }

    rows.push({ beat, values, steps: 0 })
  }

  rows.forEach((row, i) => {
    const next = rows[i + 1]

    // a stretch where nothing changes needs no steps
    if (next !== undefined && next.values.some((value, k) => value !== row.values[k])) row.steps = next.beat - row.beat
  })

  const counts = new Set(rows.map(row => row.steps).filter(steps => steps > 0))
  const shared = counts.size === 1 ? [...counts][0]! : undefined
  const text = rows
    .map(row => {
      const rules = names.map((name, k) => `${name}:${row.values[k]!.replace(/(^|[(,\s])0px/g, '$10')}`)

      if (shared === undefined && row.steps > 0) rules.push(`animation-timing-function:steps(${row.steps})`)

      // six places: a keyframe a tenth of a millisecond off its beat is drawn in a frame of its own for the
      // first seconds after a load, while the screen's frames and the beat still fall together
      return `${trim((row.beat / beats) * 100, 6)}%{${rules.join(';')}}`
    })
    .join('')

  return { frames: text, steps: shared }
}

// A scene with its particles on the beat. The scene's stylesheet is the
// tracer's: a kind of particle is a class with `animation:<name> 30s <easing>
// infinite`, and most particles carry a second class that sets their period
// (`animation-duration`). Each period class is given keyframes baked for its
// period, and the ones nothing uses any more are dropped. What the stylesheet
// does not say this way is left alone.
export function paced(scene: string): string {
  const style = /<style>([\s\S]*?)<\/style>/.exec(scene)

  if (style === null) return scene

  let css = style[1]!
  const written = new Map<string, Frame[]>()
  const kinds = new Map<string, { name: string; seconds: number; timing: string }>()
  const periods = new Map<string, number>()

  for (const [, name = '', body = ''] of css.matchAll(BLOCK)) written.set(name, framesOf(body))
  for (const [, kind = '', name = '', seconds, timing = ''] of css.matchAll(/\.([\w-]+)\{animation:([\w-]+) ([\d.]+)s ([\w-]+) infinite/g)) kinds.set(kind, { name, seconds: Number(seconds), timing })
  for (const [, period = '', seconds] of css.matchAll(/\.([\w-]+)\{animation-duration:([\d.]+)s/g)) periods.set(period, Number(seconds))

  // which kind each period class times (a class that times two kinds would need two sets of keyframes: left alone)
  const timed = new Map<string, string | undefined>()
  const bare = new Set<string>()

  for (const [, classes = ''] of scene.slice(style.index + style[0].length).matchAll(/ class="([^"]*)"/g)) {
    const words = classes.split(' ')
    const kind = words.find(word => kinds.has(word))
    const period = words.find(word => periods.has(word))

    if (kind === undefined) continue
    if (period === undefined) bare.add(kind)
    else timed.set(period, timed.has(period) && timed.get(period) !== kind ? undefined : kind)
  }

  // the baked keyframes, each text once: the same text serves every period that bakes to it
  const blocks = new Map<string, string>()
  const named = (frames: string): string => {
    if (!blocks.has(frames)) blocks.set(frames, `k${blocks.size}`)

    return blocks.get(frames) as string
  }
  const fitted = (frames: Frame[] | undefined, seconds: number, timing: string, kind: string): Baked | undefined => {
    const made = frames === undefined || SMOOTH.includes(kind) ? undefined : bake(frames, seconds, timing)

    return made === undefined || made.frames.length > COSTLY ? undefined : made
  }
  // per kind: the keyframes its own rule names (its bare particles', else its first period's)
  const own = new Map<string, string>()

  for (const [kind, rule] of kinds) {
    const made = bare.has(kind) ? fitted(written.get(rule.name), rule.seconds, rule.timing, kind) : undefined

    if (made !== undefined) {
      own.set(kind, named(made.frames))
      css = css.replace(
        `.${kind}{animation:${rule.name} ${rule.seconds}s ${rule.timing} infinite`,
        `.${kind}{animation:${named(made.frames)} ${rule.seconds}s ${made.steps === undefined ? rule.timing : `steps(${made.steps})`} infinite`,
      )
    }
  }

  for (const [period, kind] of timed) {
    const rule = kind === undefined ? undefined : kinds.get(kind)
    const made = rule === undefined || kind === undefined ? undefined : fitted(written.get(rule.name), periods.get(period) as number, rule.timing, kind)

    if (kind === undefined || rule === undefined || made === undefined) continue

    const name = named(made.frames)

    if (!own.has(kind) && !bare.has(kind)) {
      own.set(kind, name)
      css = css.replace(`.${kind}{animation:${rule.name} `, `.${kind}{animation:${name} `)
    }

    const names = own.get(kind) === name ? '' : `;animation-name:${name}`
    const steps = made.steps === undefined ? '' : `;animation-timing-function:steps(${made.steps})`

    css = css.replace(new RegExp(`\\.${period}\\{animation-duration:[\\d.]+s`), found => `${found}${names}${steps}`)
  }

  let body = scene.slice(style.index + style[0].length)
  const flock = (words: string[], known: readonly string[]) => {
    const kind = words.find(word => known.includes(word) && kinds.has(word))

    return kind === undefined ? undefined : `${kind} ${words.find(word => periods.has(word)) ?? ''}`
  }
  const many = new Map<string, number>()

  for (const [, classes = ''] of body.matchAll(PARTICLE)) {
    const name = flock(classes.split(' '), THINNED)

    if (name !== undefined) many.set(name, (many.get(name) ?? 0) + 1)
  }
  if ([...many.values()].some(count => count >= CROWD)) {
    const seen = new Map<string, number>()

    body = body.replace(PARTICLE, (whole, classes: string) => {
      const name = flock(classes.split(' '), THINNED)

      if (name === undefined || (many.get(name) as number) < CROWD) return whole

      const nth = (seen.get(name) ?? 0) + 1

      seen.set(name, nth)

      return nth % SPARED === 0 ? '' : whole
    })
  }

  const delays = new Set([...css.matchAll(/\.([\w-]+)\{animation-delay:/g)].map(found => found[1]))
  const worn = new Set([...css.matchAll(/\.([\w-]+)[{,.]/g)].map(found => found[1]))
  const crowd = new Map<string, number>()
  const group = (words: string[]) => flock(words, DEALT)

  for (const [, classes = ''] of body.matchAll(/ class="([^"]*)"/g)) {
    const words = classes.split(' ')
    const name = group(words)

    for (const word of words) worn.add(word)
    if (name !== undefined) crowd.set(name, (crowd.get(name) ?? 0) + 1)
  }

  // a letter no class of the scene's starts a hand's name with: e1 to e9 in the tracer's scenes
  const stem = [...'efghijklmnopqrstuvwxyz'].find(letter => Array.from({ length: HANDS }, (_, k) => `${letter}${k}`).every(name => !worn.has(name)))

  if (stem !== undefined && [...crowd.values()].some(count => count >= HANDS)) {
    const turns = new Map<string, number>()

    body = body.replace(/ class="([^"]*)"/g, (whole, classes: string) => {
      const words = classes.split(' ')
      const name = group(words)

      if (name === undefined || (crowd.get(name) as number) < HANDS) return whole

      // by sevens, so two drawn one after the other are not a step apart
      const turn = turns.get(name) ?? 0
      const hand = (turn * 7) % HANDS

      turns.set(name, turn + 1)

      return ` class="${[...words.filter(word => !delays.has(word)), ...(hand === 0 ? [] : [`${stem}${hand}`])].join(' ')}"`
    })
    css += Array.from({ length: HANDS - 1 }, (_, k) => `.${stem}${k + 1}{animation-delay:-${trim((k + 1) * DEAL, 6)}s}`).join('')
  }

  // Reduce Motion's rule lists every kind the tracer knows: only this scene's are needed
  css = css.replace(/(@media \(prefers-reduced-motion: ?reduce\)\{)([^{}]*)(\{animation:none\}\})/, (_, head: string, list: string, tail: string) => {
    const worn = list.split(',').filter(selector => kinds.has(selector.trim().slice(1)))

    return worn.length === 0 ? '' : `${head}${worn.join(',')}${tail}`
  })

  // the tracer's keyframes nothing names any more
  css = css.replace(BLOCK, (block, name: string) => (new RegExp(`animation(-name)?:${name}[ ;}]`).test(css) ? block : ''))

  const added = [...blocks].map(([frames, name]) => `@keyframes ${name}{${frames}}`).join('')

  return scene.slice(0, style.index) + `<style>${css}${added}</style>` + body
}
