import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import {
  CASTS,
  CHIBI_CROSS,
  CHIBI_REACH,
  CHIBI_TALL,
  HOME,
  LIMIT,
  MOBILE_TALL,
  POSES,
  aged,
  posesOf,
  standing,
  chibiCentreAt,
  chibiOut,
  chibiPlace,
  chibiSize,
  chibiSvg,
  faceShift,
  mobileShift,
  mobileSpan,
  pictureSpan,
  poseFor,
  sceneSvg,
  stillCss,
  stillScene,
  type Pose,
} from '../hooks/chibi'
import { LOOKS, VEIL_ON, findLook, veilTint, type Look } from '../hooks/looks'
import { BEAT, bake, between, eased, framesOf, paced } from '../hooks/pace'
import { checkColors } from '../hooks/make-colors.js'
import { formatOffset, inDates, localMoment, parseOffset } from '../hooks/schedule'
import { autoPool, heldPick, inCast, inTone, pickOther, slotDate, slotDay, slotRoll, stepFrom, stepWithin } from '../hooks/shuffle'

type SetCall = {
  backdrop?: { scene?: string; glass?: { opacity: number; blur: number } }
  colors?: { label?: string }
  style?: unknown
}

// A time on the test machine's own clock, whatever its zone: 1 December 2026.
const at = (hour: number, minute = 0, month = 12, date = 1) => new Date(2026, month - 1, date, hour, minute).getTime()

function engine(on: On, sets: SetCall[], now: number | (() => number) = at(12)) {
  on('clock.now', () => ({ value: typeof now === 'function' ? now() : now }))
  on('command.register', () => ({ value: { command: 'cctheme' } }))
  on('theme.set', (_, e) => {
    sets.push(e as SetCall)

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const kept = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: kept.get((e as { key: string }).key) }))
  on('store.set', (_, e) => {
    const { key, value } = e as { key: string; value: unknown }
    kept.set(key, value)

    return { value: undefined }
  })

  return kept
}

const typed = (args: string) => ({
  command: 'cctheme',
  args,
  origin: { kind: 'composer' as const },
  presentation: { isFullscreen: false, columns: 80 },
})

const backdrop = (surface: 'desktop' | 'mobile', scene = 'afternoon', plugin = 'cctheme') =>
  ({
    plugin: 'cctheme',
    component: 'Backdrop',
    requestId: 'backdrop',
    surface,
    props: { scene, plugin, glass: { blur: 14, opacity: 0.42 } },
  }) as const

const ALL_POSES = Object.keys(POSES) as Pose[]
// both panels said to be open, at their widths in the window the looks were laid out in; and closed, as taken by default
const layout = { left: 215, right: 264 }
const closed = { left: 0, right: 0 }

// All 25 palettes and scenes are worked out here, where they are first read: about a second, more on a slower runner.
test('every look paints, and every look holds every pose under the limit', { timeoutMs: 30_000 }, () => {
  for (const look of Object.values(LOOKS)) {
    expect(look.unpainted).toBeUndefined()
    for (const pose of ALL_POSES) {
      const { source, hasChibi } = sceneSvg(look, { surface: 'desktop', layout, pose, tall: CHIBI_TALL })
      expect(hasChibi).toBe(true)
      expect(source.length <= LIMIT).toBe(true)
      // at its longest: moving, at every height, nudged, and drawn as far into its motion as it ever is
      for (const tall of [120, 200, CHIBI_TALL, 480]) {
        const longest = sceneSvg(look, { surface: 'desktop', layout, pose, tall, isLive: true, nudge: { painting: -1160, chibi: -33.5 }, phase: 599.9 })
        expect([look.id, pose, tall, longest.hasChibi, longest.source.length <= LIMIT]).toEqual([look.id, pose, tall, true, true])
      }
    }
  }
})

test('no look\'s palette or scene is worked out as the module loads, which every session waits for: each waits until it is read, and is the same from then on', () => {
  for (const look of Object.values(LOOKS)) {
    for (const key of ['scene', 'args', 'unpainted']) {
      expect([look.id, key, typeof Object.getOwnPropertyDescriptor(look, key)?.get]).toEqual([look.id, key, 'function'])
    }
  }
  const { night } = LOOKS
  expect(night!.args).toBe(night!.args)
  expect(night!.scene).toBe(night!.scene)
})

// The sweep at its end draws festival about 7,300 times: some 3 s on a desktop, more on a slower runner. So this test
// is given 30 s instead of the usual 5. Every check in it still runs.
test('shown still, a backdrop is written out again by the app, every tag in full: by an estimate of that, every look fits with every pose', { timeoutMs: 30_000 }, () => {
  // Wherever the desktop app shows a scene still (Reduce Motion, no GPU) it writes the markup out again and draws
  // nothing past the limit: <path/> becomes <path></path>, and the animation is taken out of the stylesheets. The
  // app's own rewrite cannot be read; this follows Chromium's, where what a stylesheet of these looks leaves
  // behind is 656 to 919 characters. The snow and rain looks did not fit and were seen blank in the app.
  const LEFT_OF_A_STYLESHEET = 920
  const written = (source: string) => {
    const spelled = [...source.matchAll(/<([a-zA-Z]+)(?:\s[^<>]*)?\/>/g)].reduce((sum, tag) => sum + tag[1]!.length + 2, 0)
    const sheets = [...source.matchAll(/<style>([\s\S]*?)<\/style>/g)].reduce((sum, sheet) => sum + sheet[1]!.length, 0)

    return source.length + spelled - sheets + LEFT_OF_A_STYLESHEET
  }

  expect(written('<svg><style>.a{animation:a 1s}</style><g><path d="M0 0"/><use href="#a"/></g></svg>')).toBe(83 + 6 + 5 - 18 + LEFT_OF_A_STYLESHEET)
  let longest = 0
  for (const look of Object.values(LOOKS)) {
    for (const pose of ALL_POSES) {
      // the default (panels closed), and a long one: both panels said to be open, the painting pushed as far as it
      // goes, and her moved so far that the numbers written for her place are long
      for (const set of [
        { layout: closed, tall: CHIBI_TALL },
        { layout, tall: 160, nudge: { painting: -1200, chibi: 999 } },
      ]) {
        const { source } = sceneSvg(look, { surface: 'desktop', pose, isLive: true, phase: 599.9, ...set })

        longest = Math.max(longest, written(source))
        expect([look.id, pose, set.layout.left, written(source) <= LIMIT]).toEqual([look.id, pose, set.layout.left, true])
      }
    }
  }
  // the longest look, festival, in every pose (which of them is longest can change whenever she is traced again), over
  // what the person can set: every height, the panels open or closed, the painting pushed either way, and her moved
  // where the numbers written for her place grow a digit, and as far as she goes
  const festival = LOOKS.festival!
  for (const pose of ALL_POSES) {
    for (const tall of Array.from({ length: 19 }, (_, i) => 120 + 20 * i)) {
      for (const panels of [closed, layout]) {
        for (const painting of [-1200, 1200]) {
          for (const chibi of [-CHIBI_REACH, 1 - CHIBI_REACH, -1200, -1101, -1001, -999, -101, -1, 0, 1, 99, 999, 1001, 1200, CHIBI_REACH - 1, CHIBI_REACH]) {
            const { source } = sceneSvg(festival, { surface: 'desktop', pose, isLive: true, phase: 599.9, layout: panels, tall, nudge: { painting, chibi } })

            longest = Math.max(longest, written(source))
          }
        }
      }
    }
  }
  // what is left is the room a new look or feature has
  expect(LIMIT - longest > 0 && LIMIT - longest < 400).toBe(true)
})

// The CSS px of a maximized window on the screens people use: 16:9 and 16:10 from 100% to 200% scaling,
// MacBooks, 3:2, 4:3, 21:9, 32:9, 4K at 100%, and a monitor stood on its end.
const SCREENS = [
  [1920, 1031], [1920, 1080], [1920, 1151], [2560, 1391], [1707, 1018], [1728, 1079], [1600, 900], [1536, 816],
  [1512, 944], [1470, 919], [1368, 864], [1366, 720], [1280, 672], [1600, 1151], [2560, 1031], [3440, 1391],
  [5120, 1391], [3840, 2111], [1080, 1871],
] as const
// The face keeps this far inside her gap's edge on the panel's side (chibi.ts).
const MARGIN = 100

// The pictures' width in the px of their masters, and in the units their shapes are drawn in, two to a px.
const MASTER = 1536
const UNITS = 2 * MASTER

// How far across each shape of a path spans, in units: the tracer writes M, m, l and z, and no other command.
function spansOf(d: string): [number, number][] {
  const spans: [number, number][] = []
  let x = 0
  let start = 0

  for (const [, command = '', rest = ''] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    if (!'Mmlz'.includes(command)) {
      throw new Error(`a path command the tracer has not written before: ${command}`)
    }
    if (command === 'z') {
      x = start
      continue
    }
    const numbers = (rest.match(/-?\d*\.?\d+/g) ?? []).map(Number)

    for (let i = 0; i < numbers.length; i += 2) {
      x = command === 'M' ? numbers[i]! : x + numbers[i]!
      if (i === 0 && command !== 'l') {
        start = x
        spans.push([x, x])
      }
      const span = spans[spans.length - 1]!

      span[0] = Math.min(span[0], x)
      span[1] = Math.max(span[1], x)
    }
  }

  return spans
}

// How far out a look's shapes go, towards the window's edge on its side: the farthest point of any but the ground, which
// is as wide as the painted square or wider, as a fraction of the picture's width like Look.painted. The strip at the
// master's own far edge (#ez) is drawn apart from them, and left out.
function shapesEnd(look: Look): number {
  const from = look.scene.indexOf('<g mask="url(#my)"><path ')
  const to = look.scene.indexOf('<mask id="ez"', from)

  expect([look.id, from > 0, to > from]).toEqual([look.id, true, true])
  const shapes = [...look.scene.slice(from, to).matchAll(/ d="([^"]*)"/g)]
    .flatMap(([, d = '']) => spansOf(d))
    .filter(([left, right]) => right - left < 2 * 1024 - 8)

  return (look.side === 'right' ? Math.max(...shapes.map(([, right]) => right)) : Math.min(...shapes.map(([left]) => left))) / UNITS
}

test('every look says how far out it is painted, just short of where its shapes are cut: past the cut there is only the ground', { timeoutMs: 30_000 }, () => {
  // the tracer cuts the shapes 8 px of the master past the last a window it draws for shows, and its polish moves the
  // corners at the cut a px or two either way. A number nearer the cut would let those ragged ends into the window, one
  // past it the ground, and one farther in would push the painting out for nothing
  const CUT = 8
  const GIVE = 4
  const wrong: string[] = []

  for (const look of Object.values(LOOKS)) {
    const out = look.side === 'right' ? 1 : -1
    const end = shapesEnd(look)
    const past = (end - look.painted) * out * MASTER
    // or it is painted to the edge of its square, and the shapes are not cut but end there or past it
    const square = look.side === 'right' ? look.aspect : 1 - look.aspect
    const isWhole = Math.abs(look.painted - square) < 1e-6 && past >= 0
    const fits = isWhole || Math.abs(past - CUT) <= GIVE

    if (!fits) {
      const inside = end - (out * CUT) / MASTER
      const due = out > 0 ? Math.min(square, inside) : Math.max(square, inside)

      wrong.push(`${look.id}: PAINTED is ${look.painted}, should be ${due.toFixed(4)}`)
    }
  }
  // every scene that says nothing, or a number that does not fit, named with the number it should say
  expect(wrong).toEqual([])
})

// Where a look's painting ends towards the window's edge on its side, for the span its picture has in a window. It is
// worked out from the number the look gives and not asked of the code that places it, which may be wrong about it.
const paintedTo = (look: Look, { from, to }: { from: number; to: number }) => from + look.painted * (to - from)

test('every look is one master; on any screen what is painted of it reaches the edge on its side, and her face keeps clear of the panel', () => {
  for (const look of Object.values(LOOKS)) {
    expect(Math.abs(look.aspect - 1024 / 1536) < 0.001).toBe(true)
    // her face on her side of the master, the scenery on the other
    if (look.side === 'right') {
      expect(look.face.x > 0.2 && look.face.x < 0.5).toBe(true)
    } else {
      expect(look.face.x > 0.5 && look.face.x < 0.85).toBe(true)
    }
    for (const [width, height] of SCREENS) {
      for (const left of [0, 215]) {
        for (const right of [0, 264]) {
          const span = pictureSpan(look, { left, right }, width, height)
          // the column midway between the panels, and the room between it and each panel
          const column = { from: left + (width - left - right - 760) / 2, to: left + (width - left - right + 760) / 2 }
          if (look.side === 'right') {
            // what is painted runs on under the panel, or to the window's edge: the plain ground past it never shows
            expect(paintedTo(look, span) >= width - right - 0.01).toBe(true)
            // her face never under the panel, and in her gap whenever the gap has room for it
            expect(span.face <= width - right - MARGIN + 0.01).toBe(true)
            if (width - right - column.to >= MARGIN) {
              expect(span.face >= column.to).toBe(true)
            }
          } else {
            expect(paintedTo(look, span) <= left + 0.01).toBe(true)
            expect(span.face >= left + MARGIN - 0.01).toBe(true)
            if (column.from - left >= MARGIN) {
              expect(span.face <= column.from).toBe(true)
            }
          }
        }
      }
    }
    // in the window the looks were laid out in (1920 px, both panels open then), with the panels closed as they are
    // taken to be now, her face is where it stood then: the middle of her gap. In a lower window it may move out, only
    // as far as what is painted needs to reach the window's edge
    const middle = look.side === 'right' ? 0.75 * 1920 + (215 - 3 * 264 + 760) / 4 : 0.25 * 1920 + (3 * 215 - 264 - 760) / 4
    expect(Math.abs(pictureSpan(look, closed, 1920, 1080).face - middle) < 0.01).toBe(true)
    const low = pictureSpan(look, closed, 1920, 1032)
    const out = (low.face - middle) * (look.side === 'right' ? 1 : -1)
    const reaches = Math.abs(paintedTo(look, low) - (look.side === 'right' ? 1920 : 0)) < 0.01
    expect([look.id, out > -0.01, out < 0.01 || reaches]).toEqual([look.id, true, true])
  }
})

// The px a translateX() of the Svg's comes to, by the window's size: its calc() worked out as a browser would.
function pxOf(css: string): (width: number, height: number) => number {
  type Px = (width: number, height: number) => number
  const words = css.match(/[\d.]+(?:vw|vh|px)?|[a-zA-Z]+|[-+*(),]/g) ?? []
  let at = 0
  const value = (): Px => {
    const word = words[at++]!

    if (word === '-') {
      const of = value()

      return (w, h) => -of(w, h)
    }
    if (/^[a-z]/.test(word)) {
      const list: Px[] = []

      do {
        at++
        list.push(sum())
      } while (words[at] === ',')
      at++
      const pick = word === 'min' ? Math.min : word === 'max' ? Math.max : (first: number) => first

      return (w, h) => pick(...(list.map(of => of(w, h)) as [number]))
    }
    const number = parseFloat(word)

    return word.endsWith('vw') ? w => (number * w) / 100 : word.endsWith('vh') ? (_, h) => (number * h) / 100 : () => number
  }
  const product = (): Px => {
    let all = value()

    while (words[at] === '*') {
      at++
      const [before, by] = [all, value()]

      all = (w, h) => before(w, h) * by(w, h)
    }

    return all
  }
  const sum = (): Px => {
    let all = product()

    while (words[at] === '+' || words[at] === '-') {
      const sign = words[at++] === '+' ? 1 : -1
      const [before, more] = [all, product()]

      all = (w, h) => before(w, h) + sign * more(w, h)
    }

    return all
  }

  return sum()
}

test('in a window of any size what is painted reaches the edge on its side, and the painting moves out no farther than that takes', { timeoutMs: 30_000 }, () => {
  // plain ground shows when her face stands farther from the window's edge than the painting goes on past it, and for no
  // other reason, whatever the screen: so she keeps her place where the painting covers that far, and else stands just
  // where it does. (In a window under about 270 px tall her face's MARGIN comes first.)
  for (const look of Object.values(LOOKS)) {
    const isRight = look.side === 'right'
    const shift = pxOf(faceShift(look, closed))
    let bare = 0
    let astray = 0
    let apart = 0

    for (let width = 440; width <= 7680; width += 80) {
      for (let height = 280; height <= 4320; height += 80) {
        const span = pictureSpan(look, closed, width, height)
        const { from, to, face } = span
        const place = width / 2 - 380 - (isRight ? HOME.right : HOME.left)
        const stands = isRight ? width - face : face
        const covers = Math.abs(paintedTo(look, span) - face)
        // where the Svg's own words put the picture: at the window's edge on its side, moved by its transform
        const drawn = (isRight ? width - (to - from) : 0) + shift(width, height)

        bare = Math.max(bare, stands - covers)
        astray = Math.max(astray, Math.abs(stands - Math.max(MARGIN, Math.min(place, covers))))
        apart = Math.max(apart, Math.abs(drawn - from) / ((to - from) * look.aspect))
      }
    }
    // the Svg's numbers are written to three decimals of the picture's height
    expect([look.id, bare < 0.01, astray < 0.01, apart < 0.0015]).toEqual([look.id, true, true, true])
  }
})

test('on a phone the painting is cut to its painted square around her face: no edge colours, no fade, nothing cut off', () => {
  // phones and tablets, upright and on their side
  const phones = [[390, 844], [360, 800], [375, 667], [412, 915], [430, 932], [768, 1024], [820, 1180], [1024, 1366],
    [844, 390], [1024, 768], [1366, 1024]] as const

  for (const look of Object.values(LOOKS)) {
    const { source, hasChibi } = sceneSvg(look, { surface: 'mobile', layout, pose: 'tea' })
    expect(hasChibi).toBe(false)
    // the picture's own box is the painted square, sliced to fill the width; no fade towards a column; her face moved
    // to the middle by CSS, which a renderer without CSS math may drop and keep the square's middle there instead
    expect(source).toContain(look.side === 'right' ? 'viewBox="0 0 2048 2048"' : 'viewBox="1024 0 2048 2048"')
    expect(source).toContain(`height="${Math.round(MOBILE_TALL * 100)}%" viewBox=`)
    expect(source).toContain('preserveAspectRatio="xMidYMin slice"')
    expect(source.includes('mask="url(#mx)"')).toBe(false)
    expect(source).toContain(`<g class="mv" style="transform:${mobileShift(look)}">`)
    for (const [width, height] of phones) {
      const span = mobileSpan(look, width, height)
      // the painted square spans the screen's width, so neither its edge colours nor its unfaded inner edge show
      expect(span.from <= 0.01 && span.to >= width - 0.01).toBe(true)
      // MOBILE_TALL of the screen at least, more on a screen wider than that
      expect(Math.abs(span.tall - Math.max(width, MOBILE_TALL * height)) < 0.01).toBe(true)
      // her face on screen, in its middle half
      expect(span.face >= width / 4 && span.face <= (width * 3) / 4).toBe(true)
    }
  }
})

test('a phone\'s veil lies over its whole picture, last in its root, in the look\'s tint; every look holds it under the limit, and the desktop takes none', () => {
  for (const look of Object.values(LOOKS)) {
    const tint = veilTint(look)
    expect([look.id, /^#[0-9a-f]{6}$/.test(tint ?? '')]).toEqual([look.id, true])
    const veil = { tint: tint!, opacity: VEIL_ON }
    // at its longest: drawn as far into its motion as it ever is
    const plain = sceneSvg(look, { surface: 'mobile', layout, phase: 599.9 }).source
    const veiled = sceneSvg(look, { surface: 'mobile', layout, phase: 599.9, veil }).source
    expect(veiled).toBe(`${plain.slice(0, -'</svg>'.length)}<rect width="100%" height="100%" fill="${tint}" opacity="${VEIL_ON}"/></svg>`)
    expect([look.id, veiled.length <= LIMIT]).toEqual([look.id, true])
    // held still, it carries no animation either
    expect(/@keyframes|animation/.test(sceneSvg(look, { surface: 'mobile', layout, isStill: true, veil }).source)).toBe(false)
    // the desktop's glass is the app's own
    expect(sceneSvg(look, { surface: 'desktop', layout, veil }).source).toBe(sceneSvg(look, { surface: 'desktop', layout }).source)
  }
})

// A length in a calc(): ` + 12px` or ` - 12px`, as the Svg writes it.
const signed = (value: number) => (value < 0 ? ` - ${-value}px` : ` + ${value}px`)

test('the chibi stands across the column from the painting, where she stood in a 1920 px window, always at her height', () => {
  const left = Object.values(LOOKS).find(look => look.side === 'left')!
  const right = Object.values(LOOKS).find(look => look.side === 'right')!
  const size = chibiSize('tea', 240)
  const half = size.width / 2

  expect(size.height).toBe(240)
  // in a 1920 px window with the panels closed, as they are taken to be, she stands where she stood with them open:
  // the middle of her gap then. The painting on the left, she takes the right gap; on the right, the left one
  expect(chibiCentreAt(left, closed, 1920)).toBe(0.75 * 1920 + (215 - 3 * 264 + 760) / 4)
  expect(chibiCentreAt(right, closed, 1920)).toBe(0.25 * 1920 + (3 * 215 - 264 - 760) / 4)
  // so in the Svg: her top left corner, from HOME out from the column's edge or the middle of a gap too narrow for
  // that, her half width in and her height up from her feet
  expect(chibiPlace(right, closed, size)).toBe(`translate(max(50vw${signed(-(380 + HOME.left + half))}, 25vw${signed(-(190 + half))}), calc(100vh - 266px))`)
  expect(chibiPlace(left, closed, size)).toBe(`translate(min(50vw${signed(380 + HOME.right - half)}, 75vw${signed(190 - half)}), calc(100vh - 266px))`)
  // sitting she is shorter, so her head stays one size
  expect(chibiSize('read', 240).height).toBe(195)
  // nothing shrinks or hides her, wherever she is: her place is all her transform has, and her stylesheet is her
  // motion alone, none at all held still
  for (const look of [left, right]) {
    for (const panels of [closed, layout]) {
      for (const out of [-CHIBI_REACH, -400, 0, 400, CHIBI_REACH]) {
        const place = chibiPlace(look, panels, chibiSize('tea', 480), out)
        const svg = chibiSvg(look, panels, 'tea', 480, true, out)
        expect([look.id, panels.left, out, place.includes('scale'), svg.includes(`<g class="cb" style="transform:${place}">`), /display:none|@media\(max/.test(svg)])
          .toEqual([look.id, panels.left, out, false, true, false])
      }
    }
    expect(chibiSvg(look, closed, 'tea', 240, false).startsWith('<g class="cb"')).toBe(true)
  }

  // every pose, at the heights people use, the panels open or closed, over windows narrow to wide: where her gap
  // is as wide as she is she stands wholly in it, clear of the column and of the panel or the window's edge; in a
  // narrower one she stands in its middle, and the conversation is drawn over her. (Taller than this, her place by
  // the column can be nearer it than her half width: she is drawn over by the conversation there too, as she is
  // anywhere the person moves her.) The ones that fail are gathered and expected once
  const amiss: unknown[] = []
  for (const tall of [160, 240, 360]) {
    for (const panels of [closed, layout, { left: 0, right: 264 }]) {
      for (const look of [left, right]) {
        for (const pose of ALL_POSES) {
          const s = chibiSize(pose, tall)
          for (let width = 900; width <= 2600; width += 5) {
            const colFrom = panels.left + (width - panels.left - panels.right - 760) / 2
            const [from, to] = look.side === 'left' ? [colFrom + 760, width - panels.right] : [panels.left, colFrom]
            const centre = chibiCentreAt(look, panels, width)
            const at = [tall, panels.left, panels.right, look.id, pose, width]
            if (to - from >= s.width) {
              if (!(centre - s.width / 2 >= from - 1e-6 && centre + s.width / 2 <= to + 1e-6)) amiss.push([...at, 'out of her gap'])
            } else if (Math.abs(centre - (from + to) / 2) > 1e-6) {
              amiss.push([...at, 'not in the middle'])
            }
          }
        }
      }
    }
  }
  expect(amiss).toEqual([])
})

test('位置: a nudged painting moves as far as asked, cut off past the window, paper where it moved away; a nudged chibi moves as far, at her height', () => {
  const left = Object.values(LOOKS).find(look => look.side === 'left')!
  const right = Object.values(LOOKS).find(look => look.side === 'right')!
  const unmasked = (svg: string) => svg.replace(/<mask id="mx"[\s\S]*?<\/mask>(<linearGradient id="PE"[\s\S]*?<\/linearGradient>)?/, '')

  for (const look of Object.values(LOOKS)) {
    // out is towards the painting's panel: right for a look painted on the right, left for one on the left
    const screen = look.side === 'right' ? 1 : -1
    for (const [width, height] of SCREENS) {
      for (const out of [-400, -40, 40, 400]) {
        const at = pictureSpan(look, layout, width, height)
        const moved = pictureSpan(look, layout, width, height, out)
        // the whole picture moves by the nudge, with no bound: past the window it is simply cut off
        for (const edge of [moved.from - at.from, moved.to - at.to, moved.face - at.face]) {
          expect(Math.abs(edge - out * screen) < 1e-6).toBe(true)
        }
      }
    }
    // in the Svg, the nudge is added to the face's place
    expect(faceShift(look, layout, 40)).toBe(faceShift(look, layout).replace(/\)\)$/, `${screen > 0 ? ' + ' : ' - '}40px))`))
    // nudged at all, the painting is cut to its painted square, whose plain edge colours would show as a band where
    // it moved away: past the square they fade into paper within 96 units, and nothing is drawn beyond. Only the
    // fade's mask changes; not nudged, the scene is as it ever was
    const plain = sceneSvg(look, { surface: 'desktop', layout }).source
    const nudged = sceneSvg(look, { surface: 'desktop', layout, nudge: { painting: -40, chibi: 0 } }).source
    expect(plain).toContain('<mask id="mx" maskUnits="userSpaceOnUse" x="0" y="0" width="3072" height="2048">')
    expect(plain.includes('url(#PE)')).toBe(false)
    expect(nudged).toContain(`<mask id="mx" maskUnits="userSpaceOnUse" x="${screen > 0 ? 0 : 1024 - 96}" y="0" width="${2048 + 96}" height="2048">`)
    expect(nudged).toContain(`<rect x="${screen > 0 ? 2048 : 1024 - 96}" width="96" height="2048" fill="url(#PE)"/></mask>`)
    expect(nudged).toContain(`<linearGradient id="PE"${screen > 0 ? '' : ' x1="1" x2="0"'}><stop offset="0" stop-opacity="0"/><stop offset="1"/></linearGradient>`)
    expect(unmasked(nudged).replace(/translateX\(calc\([^"]*\)\)/, '')).toBe(unmasked(plain).replace(/translateX\(calc\([^"]*\)\)/, ''))
    // a phone keeps its own layout
    expect(sceneSvg(look, { surface: 'mobile', layout, nudge: { painting: 80, chibi: 40 } }).source)
      .toBe(sceneSvg(look, { surface: 'mobile', layout }).source)
    // and every look still holds every pose under the limit, nudged as far as it goes
    for (const pose of ALL_POSES) {
      const far = sceneSvg(look, { surface: 'desktop', layout, nudge: { painting: -1200, chibi: CHIBI_REACH }, pose, tall: 480 })
      expect([look.id, pose, far.hasChibi, far.source.length <= LIMIT]).toEqual([look.id, pose, true, true])
    }
  }

  // the chibi moves by the nudge on the screen too, as far as asked: out is away from the column, so for a look
  // painted on the right she goes left; in, towards the column, behind it and on across it, at her height all the way
  const size = chibiSize('tea', 240)
  const half = size.width / 2
  for (const look of [left, right]) {
    for (const out of [-CHIBI_REACH, -60, 60, CHIBI_REACH]) {
      expect(chibiCentreAt(look, closed, 1920, out) - chibiCentreAt(look, closed, 1920)).toBe(out * chibiOut(look))
    }
  }
  // as far as she can be nudged, in or out, she leaves a window up to 7680 px wide past its edge, whichever side she
  // stands on, at any height, the panels open or closed: the nudge never stops her short of where she is put
  const short: unknown[] = []
  for (const width of [1280, 1920, 2560, 3440, 5120, 7680]) {
    for (const tall of [120, 240, 480]) {
      const widest = Math.max(...ALL_POSES.map(pose => chibiSize(pose, tall).width)) / 2
      for (const panels of [closed, layout]) {
        for (const look of [left, right]) {
          // where she is put all the way in, and all the way out, on the screen; in is right where she stands left
          const inward = -chibiOut(look)
          const allIn = chibiCentreAt(look, panels, width, -CHIBI_REACH)
          const allOut = chibiCentreAt(look, panels, width, CHIBI_REACH)
          const isPast = (centre: number, toRight: boolean) => (toRight ? centre - widest >= width : centre + widest <= 0)
          if (!isPast(allIn, inward > 0) || !isPast(allOut, inward < 0)) short.push([width, tall, panels.left, look.id])
        }
      }
    }
  }
  expect(short).toEqual([])
  expect(chibiPlace(right, closed, size, 60)).toBe(`translate(max(50vw${signed(-(380 + HOME.left + 60 + half))}, 25vw${signed(-(190 + 60 + half))}), calc(100vh - 266px))`)
  expect(chibiPlace(left, closed, size, 60)).toBe(`translate(min(50vw${signed(380 + HOME.right + 60 - half)}, 75vw${signed(190 + 60 - half)}), calc(100vh - 266px))`)
  // CHIBI_CROSS px in, she stands across the column, where she stands for a look painted on the other side
  expect(Math.abs(chibiCentreAt(right, closed, 1920, -CHIBI_CROSS) - chibiCentreAt(left, closed, 1920)) < 1).toBe(true)
  expect(Math.abs(chibiCentreAt(left, closed, 1920, -CHIBI_CROSS) - chibiCentreAt(right, closed, 1920)) < 1).toBe(true)
})

test('moving, she blinks and her earrings, tassel and hair ends swing; held still, she is her plain drawing', () => {
  const look = Object.values(LOOKS)[0]!
  for (const pose of ALL_POSES) {
    const { art } = POSES[pose]
    const moving = chibiSvg(look, layout, pose, CHIBI_TALL, true)
    const still = chibiSvg(look, layout, pose, CHIBI_TALL, false)
    // her drawing exactly once in each; only the moving one is cut and copied
    expect(moving.split(art.paths).length).toBe(2)
    expect(still.split(art.paths).length).toBe(2)
    expect(moving).toContain(`<g mask="url(#QM)"><g id="QA">${art.paths.slice(0, 40)}`)
    expect(still.includes('id="QA"')).toBe(false)
    // one copy for the earrings, one for the tassel, one for the hair ends, and a lid on each open eye
    for (const piece of ['cbe', 'cbt', 'cbh']) {
      expect(moving.split(`class="${piece}"`).length).toBe(2)
    }
    expect(moving.split('class="cbl"').length - 1).toBe(pose === 'proud' || pose === 'sleepy' ? 0 : 2)
    // nothing points at a name it does not define
    const defined = new Set([...moving.matchAll(/ id="([^"]+)"/g)].map(m => m[1]))
    for (const used of moving.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) {
      expect(defined.has(used[1])).toBe(true)
    }
  }
})

test('one Svg, one id space: no id is defined twice, so every url(#id) finds its own element', () => {
  // url(#id) takes the first element with that id, and the scene comes before her: a scene id equal to one of
  // hers would take her mask away (detective's #qm particle did, until her ids went upper case)
  for (const look of Object.values(LOOKS)) {
    for (const pose of ALL_POSES) {
      const { source } = sceneSvg(look, { surface: 'desktop', layout, pose, isLive: true })
      const ids = [...source.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
      expect([look.id, pose, ids.filter((id, i) => ids.indexOf(id) !== i)]).toEqual([look.id, pose, []])
    }
  }
})

test('the characters: a painting and a chibi are tagged apart and chosen apart; each chibi has all six poses and her own motion; one not traced yet is stood in for by Claude', () => {
  for (const [cast, sheet] of Object.entries(CASTS)) {
    expect([cast, Object.keys(sheet?.poses ?? {}).sort()]).toEqual([cast, [...ALL_POSES].sort()])
    // which poses sit is hers to say (chibiSize reads it from her own set); her motion is her own stylesheet
    expect([cast, /@keyframes/.test(sheet?.motion ?? '')]).toEqual([cast, true])
  }
  const garden = LOOKS.garden!

  expect(posesOf(garden)).toBe(POSES)
  expect(posesOf({ ...garden, cast: 'gemini' })).toBe(CASTS.gemini?.poses ?? POSES)
  // the chibi: the person's pick, else the painting's own character, else Claude; one without a chibi passes on
  expect(standing(garden)).toBe('claude')
  expect(standing({ cast: 'gemini' })).toBe(CASTS.gemini === undefined ? 'claude' : 'gemini')
  expect(standing({ cast: 'gemini' }, 'claude')).toBe('claude')
  expect(standing(garden, 'chatgpt')).toBe(CASTS.chatgpt === undefined ? 'claude' : 'chatgpt')
  // the paintings: one character's alone, every look when none is asked for or none is theirs
  const shelf = [{ id: 'a' }, { id: 'b', cast: 'gemini' }, { id: 'c', cast: 'claude' }]
  expect(inCast(shelf, undefined).map(look => look.id)).toEqual(['a', 'b', 'c'])
  expect(inCast(shelf, 'claude').map(look => look.id)).toEqual(['a', 'c'])
  expect(inCast(shelf, 'gemini').map(look => look.id)).toEqual(['b'])
  expect(inCast(shelf, 'chatgpt').map(look => look.id)).toEqual(['a', 'b', 'c'])
  for (const look of Object.values(LOOKS)) {
    const { source } = sceneSvg(look, { surface: 'desktop', layout, pose: 'tea', tall: CHIBI_TALL, isLive: false })

    expect([look.id, source.includes(posesOf(look).tea.art.paths)]).toEqual([look.id, true])
  }
})

test('the beat: every particle, and every swing of hers, changes on one clock 30 times a second', () => {
  // a value part of the way to another, and an eased curve read at a share of its time
  expect(between('translate(0px,-260px) rotate(0deg)', 'translate(46px,0px) rotate(90deg)', 0.2)).toBe('translate(9.2px,-208px) rotate(18deg)')
  expect(between('scale(.2)', 'translate(1px,2px)', 0.5)).toBeUndefined()
  expect(Math.abs(eased([0.42, 0, 0.58, 1], 0.5) - 0.5) < 1e-6).toBe(true)
  expect(Math.abs(eased([0.42, 0, 0.58, 1], 1 / 3) - 0.2314) < 1e-3).toBe(true)

  // a mote for a 10 s period, 300 beats: every property at every keyframe, each stretch that changes stepped once a beat
  const mote = framesOf('0%{transform:translate(0,40px);opacity:0}20%{opacity:.7}80%{opacity:.7}100%{transform:translate(70px,-180px);opacity:0}')
  expect(bake(mote, 10, 'linear')).toEqual({
    frames:
      '0%{transform:translate(0,40px);opacity:0;animation-timing-function:steps(60)}' +
      '20%{transform:translate(14px,-4px);opacity:.7;animation-timing-function:steps(180)}' +
      '80%{transform:translate(56px,-136px);opacity:.7;animation-timing-function:steps(60)}' +
      '100%{transform:translate(70px,-180px);opacity:0}',
  })
  // an eased twinkle is six straight stretches of equal length: its steps go on the element, and one text serves every period
  const twinkle = framesOf('0%{opacity:.2}50%{opacity:.9}100%{opacity:.2}')
  expect(bake(twinkle, 10, 'ease-in-out')).toEqual({
    frames: '0%{opacity:.2}16.666667%{opacity:.362}33.333333%{opacity:.738}50%{opacity:.9}66.666667%{opacity:.738}83.333333%{opacity:.362}100%{opacity:.2}',
    steps: 50,
  })
  expect(bake(twinkle, 8, 'ease-in-out')).toEqual({ ...bake(twinkle, 10, 'ease-in-out')!, steps: 40 })
  // what it does not know how to bake is left as it was
  expect(bake(twinkle, 10, 'cubic-bezier(.1,.2,.3,.4)')).toBeUndefined()
  expect(paced('<svg><rect/></svg>')).toBe('<svg><rect/></svg>')

  // every scene: each particle's animation has its keyframes on beats of its own period, and steps a whole
  // number of beats long wherever anything changes
  const smooth: string[] = []
  for (const look of Object.values(LOOKS)) {
    const css = /<style>([\s\S]*?)<\/style>/.exec(look.scene)![1]!
    const kinds = new Map([...css.matchAll(/\.([\w-]+)\{animation:([\w-]+) ([\d.]+)s ([\w-]+(?:\(\d+\))?) infinite/g)].map(m => [m[1]!, { name: m[2]!, seconds: Number(m[3]), timing: m[4]! }]))
    const periods = new Map([...css.matchAll(/\.([\w-]+)\{animation-duration:([\d.]+)s(?:;animation-name:([\w-]+))?(?:;animation-timing-function:steps\((\d+)\))?/g)].map(m => [m[1]!, { seconds: Number(m[2]), name: m[3], steps: m[4] }]))
    const blocks = new Map([...css.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)].map(m => [m[1]!, framesOf(m[2]!)]))
    const worn = new Set([...look.scene.matchAll(/ class="([^"]*)"/g)].map(m => m[1]!))

    expect(kinds.size > 0).toBe(true)
    for (const classes of worn) {
      const words = classes.split(' ')
      const kind = words.find(word => kinds.has(word))

      if (kind === undefined) {
        continue
      }
      const rule = kinds.get(kind)!
      const period = periods.get(words.find(word => periods.has(word)) ?? '')
      const name = period?.name ?? rule.name
      const seconds = period?.seconds ?? rule.seconds
      const steps = period?.steps ?? /^steps\((\d+)\)$/.exec(rule.timing)?.[1]
      const frames = blocks.get(name)!
      const beats = frames.map(frame => frame.at * seconds * BEAT)
      const isStepped = frames.every((frame, i) => {
        const next = frames[i + 1]
        const own = /^steps\((\d+)\)$/.exec(frame.rules['animation-timing-function'] ?? '')?.[1] ?? steps
        const changes = next !== undefined && Object.keys(next.rules).some(rule => rule !== 'animation-timing-function' && next.rules[rule] !== frame.rules[rule])

        return !changes || (own !== undefined && Number.isInteger(Math.round(beats[i + 1]! - beats[i]!) / Number(own)))
      })

      if (!/^k\d+$/.test(name)) {
        smooth.push(`${look.id} ${kind}`)
        continue
      }
      // on the beat to a ten-thousandth of one, some microseconds (a percentage is written to six places): one a
      // tenth of a millisecond off is drawn in a frame of its own while the screen's frames fall on the beat
      expect([look.id, classes, beats.every(beat => Math.abs(beat - Math.round(beat)) < 1e-4)]).toEqual([look.id, classes, true])
      expect([look.id, classes, isStepped]).toEqual([look.id, classes, true])
    }
    // nothing names keyframes that are not there, and none are left over
    for (const name of [...[...kinds.values()].map(rule => rule.name), ...[...periods.values()].flatMap(period => (period.name === undefined ? [] : [period.name]))]) {
      expect([look.id, name, blocks.has(name)]).toEqual([look.id, name, true])
    }
  }
  // left smooth: the fireworks' bursts, whose baked keyframes would cost too much of the Svg's limit
  expect([...new Set(smooth)].sort()).toEqual(['festival burst'])

  // her own motion: each swing in thirds of 15 steps a second, a whole number of steps to a period and to the
  // tassel's head start; her lids on beats
  const motion = CASTS.claude!.motion
  const swings = [...motion.matchAll(/([\d.]+)s(?:;animation-timing-function:| )steps\((\d+)\)(?:;animation-delay:-([\d.]+)s)?/g)].map(m => [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)])
  expect(swings.map(([seconds, steps]) => [seconds, steps])).toEqual([[3.4, 17], [9, 45], [2.6, 13], [3.4, 17], [3, 15], [9, 3]])
  for (const [seconds, steps, start] of swings.slice(0, 5)) {
    expect([seconds, (seconds! * 15) / 3]).toEqual([seconds, steps])
    expect(Number.isInteger(Math.round(start! * 15 * 1e6) / 1e6)).toBe(true)
  }
  const lids = framesOf(/@keyframes cbl\{((?:[^{}]*\{[^{}]*\})*)\}/.exec(motion)![1]!)
  expect(lids.length).toBe(12)
  expect(lids.every(frame => Math.abs(frame.at * 9 * BEAT - Math.round(frame.at * 9 * BEAT)) < 2e-4)).toBe(true)
  // every keyframe of hers, the thirds too, to four places: within microseconds of its step
  const marks = [...motion.matchAll(/([\d.]+)%(?=[,{])/g)].map(m => (Number(m[1]) / 100) * 9 * BEAT)
  expect(marks.length).toBe(23)
  expect(marks.every(mark => Math.abs(mark - Math.round(mark)) < 2e-4)).toBe(true)
})

test('rain falls all the time: ten or more drops or ripples on one period start a tenth of it apart, not all at once', () => {
  // the tracer's delays are 7.5 s apart: nothing to a raindrop that falls in one second
  const drop = (classes: string) => `<g transform="translate(1 2)"><use href="#rn" class="${classes}"/></g>`
  const sheet = (more = '') =>
    `<style>@keyframes fall{0%{transform:translate(100px,-500px);opacity:0}10%{opacity:.55}90%{opacity:.55}100%{transform:translate(-100px,500px);opacity:0}}` +
    `@keyframes mote{0%{opacity:0}100%{opacity:1}}.fall{animation:fall 30s linear infinite}.mote{animation:mote 30s linear infinite}` +
    `.a{animation-duration:1s}.c{animation-duration:40s}.d0{animation-delay:-0s}.d1{animation-delay:-7s}${more}</style>`
  const worn = (scene: string) => [...scene.matchAll(/ class="([^"]*)"/g)].map(m => m[1]!)
  const ten = paced(`<svg>${sheet()}${drop('fall a d0').repeat(11)}${drop('mote c d1')}</svg>`)

  // each takes the next hand but six (so neighbours are not a step apart); the first wears no delay at all
  expect(worn(ten)).toEqual(['fall a', 'fall a e7', 'fall a e4', 'fall a e1', 'fall a e8', 'fall a e5', 'fall a e2', 'fall a e9', 'fall a e6', 'fall a e3', 'fall a', 'mote c d1'])
  expect(ten).toContain('.d1{animation-delay:-7s}')
  expect(ten).toContain('.e1{animation-delay:-1.1s}.e2{animation-delay:-2.2s}')
  expect(ten).toContain('.e9{animation-delay:-9.9s}')
  // nine are left as traced, and cost nothing
  const nine = paced(`<svg>${sheet()}${drop('fall a d0').repeat(9)}</svg>`)
  expect(worn(nine)).toEqual(Array.from({ length: 9 }, () => 'fall a d0'))
  expect(nine).not.toContain('.e1{')
  // a scene that has an e3 of its own is dealt f1 to f9
  expect(worn(paced(`<svg>${sheet('.e3{opacity:.5}')}${drop('fall a d0').repeat(10)}</svg>`))[1]).toBe('fall a f7')

  // the looks: every crowd of drops or ripples is spread evenly round its period, on the beat; who is dealt
  const dealt: string[] = []
  for (const look of Object.values(LOOKS)) {
    const css = /<style>([\s\S]*?)<\/style>/.exec(look.scene)![1]!
    const periods = new Map([...css.matchAll(/\.([\w-]+)\{animation-duration:([\d.]+)s/g)].map(m => [m[1]!, Number(m[2])]))
    const delays = new Map([...css.matchAll(/\.([\w-]+)\{animation-delay:-([\d.]+)s/g)].map(m => [m[1]!, Number(m[2])]))
    const crowds = new Map<string, number[]>()

    for (const classes of worn(look.scene)) {
      const words = classes.split(' ')
      const period = periods.get(words.find(word => periods.has(word)) ?? '')

      if ((words[0] !== 'fall' && words[0] !== 'ripple') || period === undefined) {
        continue
      }
      const delay = delays.get(words.find(word => delays.has(word)) ?? '') ?? 0

      expect([look.id, classes, Number.isInteger(Math.round(delay * BEAT * 1e6) / 1e6)]).toEqual([look.id, classes, true])
      crowds.set(`${words[0]} ${period}`, [...(crowds.get(`${words[0]} ${period}`) ?? []), Math.round((delay % period) * BEAT) / BEAT])
    }
    for (const [crowd, starts] of crowds) {
      if (starts.length < 10) {
        continue
      }
      const counts = new Map<number, number>()

      for (const start of starts) counts.set(start, (counts.get(start) ?? 0) + 1)
      dealt.push(`${look.id} ${crowd}`)
      // ten starts, as many particles at each as the count allows, none further than a fifth of the period from the next
      expect([look.id, crowd, counts.size]).toEqual([look.id, crowd, 10])
      expect([look.id, crowd, Math.max(...counts.values()) - Math.min(...counts.values()) <= 1]).toEqual([look.id, crowd, true])
      const order = [...counts.keys()].sort((a, b) => a - b)
      const period = Number(crowd.split(' ')[1])
      expect([look.id, crowd, order.every((start, i) => (i === 0 ? start + period - order.at(-1)! : start - order[i - 1]!) <= period / 5 + 1e-9)]).toEqual([look.id, crowd, true])
    }
  }
  expect(dealt.sort()).toEqual(['drizzle fall 1', 'drizzle ripple 5', 'rain fall 1', 'rain ripple 5', 'rainnight fall 1', 'rainnight ripple 5'])
  // a raindrop's ten starts are a tenth of its second apart exactly: as long as it takes to fade in, so as many show at every beat
  const rain = /<style>([\s\S]*?)<\/style>/.exec(LOOKS.rain!.scene)![1]!
  expect([...rain.matchAll(/\.e\d\{animation-delay:-([\d.]+)s\}/g)].map(m => Math.round((Number(m[1]) % 1) * 10))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
})

test('a crowd of rain or snow is thinned by a fifth; a smaller one, and every other particle, is as traced', () => {
  const flake = (n: number, classes: string) => `<g transform="translate(${n} 2)scale(1.5)"><use href="#fl" class="${classes}"/></g>`
  const sheet =
    `<style>@keyframes snow{0%{transform:translate(0,0)}100%{transform:translate(40px,900px)}}@keyframes mote{0%{opacity:0}100%{opacity:1}}` +
    `.snow{animation:snow 30s linear infinite}.mote{animation:mote 30s linear infinite}.a{animation-duration:30s}.b{animation-duration:20s}.d0{animation-delay:-0s}</style>`
  const placed = (scene: string, classes: string) => [...scene.matchAll(new RegExp(`translate\\((\\d+) 2\\)scale\\(1\\.5\\)"><use href="#fl" class="${classes}"`, 'g'))].map(m => Number(m[1]))
  const crowd = paced(`<svg>${sheet}${Array.from({ length: 45 }, (_, n) => flake(n, 'snow a d0')).join('')}${Array.from({ length: 44 }, (_, n) => flake(n, 'snow b d0')).join('')}${Array.from({ length: 50 }, (_, n) => flake(n, 'mote a d0')).join('')}</svg>`)

  // 45 on one period: the fifth, the tenth and so on are left out, wrapper and all
  expect(placed(crowd, 'snow a d0')).toEqual(Array.from({ length: 45 }, (_, n) => n).filter(n => n % 5 !== 4))
  expect(crowd.match(/<g /g)!.length).toBe(36 + 44 + 50)
  // 44 on another period are not a crowd, and motes are not thinned however many
  expect(placed(crowd, 'snow b d0').length).toBe(44)
  expect(placed(crowd, 'mote a d0').length).toBe(50)

  // the looks: three of rain and one of snow, a fifth fewer than traced; the other winter looks keep every flake
  const count = (id: string, classes: string) => [...LOOKS[id]!.scene.matchAll(/ class="([^"]*)"/g)].filter(m => m[1]!.startsWith(classes)).length
  expect([count('rain', 'fall a'), count('drizzle', 'fall a'), count('rainnight', 'fall a'), count('snow', 'snow a')]).toEqual([45, 45, 40, 45])
  expect([count('snow', 'snow b'), count('holiday', 'snow a'), count('frost', 'snow a'), count('kotatsu', 'snow a')]).toEqual([10, 40, 30, 24])
})

test('a picture drawn again goes on where the last one was: every animation starts as far back as the time since', async ($, on) => {
  const look = LOOKS.snow!
  const base = { surface: 'desktop' as const, layout, pose: 'think' as const, tall: CHIBI_TALL, isLive: true }
  const fresh = sceneSvg(look, base).source
  const later = sceneSvg(look, { ...base, phase: 12.5 }).source

  expect(sceneSvg(look, { ...base, phase: 0 }).source).toBe(fresh)
  expect(aged(fresh, 0)).toBe(fresh)
  // the delay classes, her tassel's head start, and every shorthand (which named no delay)
  expect(fresh).toContain('.d1{animation-delay:-7s}')
  expect(later).toContain('.d1{animation-delay:-19.5s}')
  expect(later).toContain('animation-timing-function:steps(17);animation-delay:-13.7s}')
  expect(later).toContain('.cbl{transform:scaleY(0);animation:cbl 9s steps(3) -12.5s infinite;')
  expect(later.split(' -12.5s infinite').length).toBe(fresh.split(' infinite').length)
  // and nothing else: taken back out, it is the same picture
  const undone = later
    .replace(/ -12\.5s infinite/g, ' infinite')
    .replace(/animation-delay:-([\d.]+)s/g, (_, delay: string) => `animation-delay:-${Number((Number(delay) - 12.5).toFixed(3))}s`)
  expect(undone).toBe(fresh)
  // a phone's picture too; a still one has nothing to start
  expect(sceneSvg(look, { surface: 'mobile', layout, phase: 12.5 }).source).toContain('.d1{animation-delay:-19.5s}')
  expect(sceneSvg(look, { ...base, isStill: true, phase: 12.5 }).source).toBe(sceneSvg(look, { ...base, isStill: true }).source)

  // on the page: the same picture again is the very same Svg (the app loads nothing anew); a changed one is
  // drawn as far in as the time since the first
  let now = at(12)
  const kept = engine(on, [], () => now)
  const draw = async () => {
    const mounted = await $.ui.mount(backdrop('desktop', 'snow'))
    const source = JSON.stringify(await mounted.find({ type: 'Svg' }))

    await mounted.unmount()

    return source
  }
  const first = await draw()
  expect(first).toContain('.d1{animation-delay:-7s}')
  now += 30_000
  expect(await draw()).toBe(first)
  kept.set('tall', 260)
  const taller = await draw()
  expect(taller).toContain('.d1{animation-delay:-37s}')
  now += 5_400
  expect(await draw()).toBe(taller)
  kept.set('tall', CHIBI_TALL)
  expect(await draw()).toContain('.d1{animation-delay:-42.4s}')
  // past ten minutes it starts over once, so the number stays short
  now = at(12) + 10 * 60_000 + 2_000
  kept.set('tall', 260)
  expect(await draw()).toContain('.d1{animation-delay:-9s}')
})

test('static mode: nothing in the picture moves, and the picture itself is the same', () => {
  const unstyled = (svg: string) => svg.replace(/<style>[\s\S]*?<\/style>/g, '')

  for (const look of Object.values(LOOKS)) {
    const moving = sceneSvg(look, { surface: 'desktop', layout, pose: 'tea', tall: CHIBI_TALL })
    const still = sceneSvg(look, { surface: 'desktop', layout, pose: 'tea', tall: CHIBI_TALL, isStill: true })
    // no animation text left anywhere (even naming it keeps the app redrawing)
    expect(/@keyframes/.test(moving.source)).toBe(true)
    expect(/@(-webkit-)?keyframes|animation|transition|<animate|<set\b/.test(still.source)).toBe(false)
    // only the styles differ: every particle stays where it rests, and she is drawn plain
    expect(unstyled(stillScene(look.scene))).toBe(unstyled(look.scene))
    expect(still.hasChibi).toBe(true)
    expect(still.source.includes('id="QA"')).toBe(false)
    expect(still.source.includes(POSES.tea.art.paths)).toBe(true)
    // a phone gets the still painting too
    expect(/@keyframes|animation/.test(sceneSvg(look, { surface: 'mobile', layout, isStill: true }).source)).toBe(false)
  }
  // a particle keeps its colour and opacity, and loses only its motion
  expect(stillCss('@keyframes f{0%{opacity:0}}.f{animation:f 3s infinite}.a{animation-duration:1s;opacity:.4;stroke:#123}.d1{animation-delay:-7s}@media (prefers-reduced-motion: reduce){.f{animation:none}}'))
    .toBe('.a{opacity:.4;stroke:#123}')
})

test('she follows the session, and nods off late at night', () => {
  const noon = at(12)
  expect(poseFor('thinking', 12, noon)).toBe('think')
  expect(poseFor('working', 12, noon)).toBe('write')
  expect(poseFor('done', 12, noon)).toBe('proud')
  expect(poseFor('idle', 1, noon)).toBe('sleepy')
  const idle = new Set(Array.from({ length: 12 }, (_, k) => poseFor('idle', 12, noon + k * 15 * 60_000)))
  expect([...idle].sort().join(' ')).toBe('read tea')
})

test('with 动作 off she just reads, as the setting says: no tea, no nodding off', async ($, on) => {
  let now = at(12)
  const kept = engine(on, [], () => now)
  kept.set('motion', false)
  const reading = JSON.stringify(POSES.read.art.paths).slice(1, 120)

  // late at night, and each quarter of an hour round the clock's tea time
  for (const time of [at(1), at(12), at(12, 15), at(12, 30), at(12, 45)]) {
    now = time
    const shown = await $.ui.mount(backdrop('desktop', 'night'))
    expect(JSON.stringify(await shown.find({ type: 'Svg' }))).toContain(reading)
    await shown.unmount()
  }
})

test('a new install follows the clock, and says once which clock that is, when the desktop app has drawn it; a look kept is shown again', async ($, on) => {
  const sets: SetCall[] = []
  const toasts: { text?: string | undefined; timeoutMs?: number }[] = []
  const { clock, kept } = onClock(on, sets) // noon, 1 December
  on('ui.toast', (_, e) => {
    toasts.push(e)

    return { value: undefined }
  })
  const noon = idsOf(autoPool(here(12), Object.values(LOOKS)))

  // nothing kept: auto, a pick from this part of the day's group, held
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(noon.includes(sets.at(-1)?.backdrop?.scene ?? '')).toBe(true)
  expect((kept.get('pick') as { id: string }).id).toBe(sets.at(-1)?.backdrop?.scene)
  // and the defaults: 文字底 at 中, the cards set with the look, and the veil clear, with no blur; an app that takes no
  // style has VEIL_ON in the cards' place
  const drawn = sets.at(-1)
  expect([drawn?.backdrop?.glass?.opacity, drawn?.backdrop?.glass?.blur]).toEqual(drawn?.style === undefined ? [VEIL_ON, 14] : [0, 0])
  // a mod is not told the person's time zone, so the first session says which time it goes by and how to set it; not
  // before the desktop app draws, when no one is there to read it: a `claude -p` run draws nothing, and a phone shows
  // no backdrop. The note is then left unsaid, for a session that does
  await clock.advance(10_000)
  const phone = await $.ui.mount(backdrop('mobile'))
  await clock.advance(10_000)
  expect([toasts.length, kept.get('met')]).toEqual([0, undefined])
  await phone.unmount()
  const desktop = await $.ui.mount(backdrop('desktop'))
  await clock.advance(2000)
  expect([toasts.length, kept.get('met')]).toEqual([1, true])
  expect(toasts[0]!.text).toContain('CCTheme 跟着时间换主题')
  expect(toasts[0]!.text).toContain('现在按 12 月 1 日 12:00（UTC')
  expect(toasts[0]!.text).toContain('/cctheme 时区 +8')
  // two full lines to read: it stays longer than the app's own four seconds
  expect(toasts[0]!.timeoutMs).toBe(20_000)
  expect((await $.command.run(typed(''))).text).toContain('● auto')
  // once: neither this session nor the next, which shows the same pick, says it again
  const first = sets.at(-1)?.backdrop?.scene
  await clock.advance(10_000)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.advance(10_000)
  expect([toasts.length, sets.at(-1)?.backdrop?.scene]).toEqual([1, first])
  await desktop.unmount()

  kept.set('look', 'night')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.at(-1)?.backdrop?.scene).toBe('night')
  expect(sets.at(-1)?.colors?.label).toBe('CCTheme · 夜读·台灯')

  // a kept look that is not in the list gives way to afternoon, pinned
  kept.set('look', 'library')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.at(-1)?.backdrop?.scene).toBe('afternoon')
  expect(toasts.length).toBe(1)
})

test('/cctheme switches, lists and remembers the settings', async ($, on) => {
  const sets: SetCall[] = []
  const kept = engine(on, sets)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const shown = await $.command.run(typed(''))
  expect(shown.text).toContain('● auto')
  expect(shown.text).toContain('位置　人物 原位，Q 版 Claude 原位')
  expect(shown.text).not.toContain('侧栏')

  await $.command.run(typed('樱花'))
  expect(kept.get('look')).toBe('spring')
  expect(sets.at(-1)?.backdrop?.scene).toBe('spring')
  expect(findLook('侦探')?.id).toBe('detective')

  await $.command.run(typed('遮罩 20'))
  expect(kept.get('veil')).toBe(0.2)
  expect(sets.at(-1)?.backdrop?.glass?.opacity).toBe(0.2)
  // one word each for it, 遮罩 and veil: 透明, which an older build took as well, is no look and no setting now
  expect((await $.command.run(typed('透明 30'))).text).toContain('没有叫「透明」的主题或设置')
  expect([kept.get('veil'), sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([0.2, 0.2])

  // the side panels are no setting: 位置's arrows move the painting and her clear of an open one. 左栏 and 右栏,
  // sidebar and panel, which an older build took, are no look and no setting now, and nothing is kept
  for (const said of ['左栏 开', '右栏', 'sidebar on', 'panel off']) {
    const word = said.split(' ')[0]!

    expect([said, (await $.command.run(typed(said))).text]).toEqual([said, `没有叫「${word}」的主题或设置，/cctheme 列表 看全部。`])
  }
  expect([kept.get('left'), kept.get('right')]).toEqual([undefined, undefined])
  await $.command.run(typed('Q版 260'))
  expect(kept.get('tall')).toBe(260)
  expect((await $.command.run(typed('Q版 900'))).text).toContain('不在 120 到 480 之间')
  await $.command.run(typed('Q版 关'))
  expect(kept.get('chibi')).toBe(false)
  // 开 and 关 are her switch; a number is a height, so 1 and 0 are heights out of range, and nothing changes
  for (const amount of ['1', '0']) {
    expect((await $.command.run(typed(`Q版 ${amount}`))).text).toContain(`「${amount}」不在 120 到 480 之间`)
    expect([kept.get('chibi'), kept.get('tall')]).toEqual([false, 260])
  }
  // she is Q 版 Claude: Q版, Q 版 and Q版 Claude all reach her, and so does chibi; 小人, which an older build took as
  // well, does not
  expect((await $.command.run(typed('Q版 开'))).text).toBe('Q 版 Claude 回来了。')
  expect((await $.command.run(typed('Q 版 关'))).text).toBe('Q 版 Claude 收起来了。')
  expect((await $.command.run(typed('q版 claude 280'))).text).toBe('Q 版 Claude 站高 280px。')
  expect([kept.get('chibi'), kept.get('tall')]).toEqual([true, 280])
  expect((await $.command.run(typed('小人 300'))).text).toContain('没有叫「小人」的主题或设置')
  expect([kept.get('chibi'), kept.get('tall')]).toEqual([true, 280])
  await $.command.run(typed('Q版 260'))
  await $.command.run(typed('chibi 关'))
  expect([kept.get('chibi'), kept.get('tall')]).toEqual([false, 260])
  expect((await $.command.run(typed('静态 开'))).text).toBe('静态：开。')
  expect(kept.get('still')).toBe(true)
  expect((await $.command.run(typed(''))).text).toContain('静态　开')
  await $.command.run(typed('静态'))
  expect(kept.get('still')).toBe(false)

  const auto = await $.command.run(typed('auto'))
  expect(kept.get('look')).toBe('auto')
  expect(auto.text).toContain('换成「')

  expect((await $.command.run(typed('海滩'))).text).toContain('没有叫「海滩」的主题或设置')
  // 重置: nothing kept, so the look follows the clock again
  const reset = await $.command.run(typed('重置'))
  expect(kept.get('look')).toBe(null)
  expect(reset.text).toBe('都回到默认了，界面语言不变。')
  expect((await $.command.run(typed(''))).text).toContain('● auto')
  expect(idsOf(autoPool(here(12), Object.values(LOOKS))).includes(sets.at(-1)?.backdrop?.scene ?? '')).toBe(true)
})

test('a panel kept by an older build, open or a width, is not read: the picture is drawn for both closed', async ($, on) => {
  const kept = engine(on, [])
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const draw = async () => {
    const mounted = await $.ui.mount(backdrop('desktop', 'festival'))
    const source = JSON.stringify(await mounted.find({ type: 'Svg' }))

    await mounted.unmount()

    return source
  }
  const shut = await draw()

  // what an older build kept for /cctheme 左栏 and 右栏: a width, or open
  for (const [left, right] of [[1, 1200], [215, 264], [0, 264], [215, 0], [true, true], [true, null]]) {
    kept.set('left', left)
    kept.set('right', right)
    expect([left, right, (await $.command.run(typed(''))).text?.includes('侧栏'), (await draw()) === shut]).toEqual([left, right, false, true])
  }
})

test('/cctheme 角色: whose paintings and which chibi are chosen apart, and kept', async ($, on) => {
  const sets: SetCall[] = []
  const kept = engine(on, sets)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const state = (await $.command.run(typed('角色'))).text ?? ''
  expect(state).toContain('角色：主题 全部，Q 版 跟随主题。')
  expect(state).toContain('有主题的：Claude；有 Q 版的：Claude。')
  // the chibi alone
  expect((await $.command.run(typed('角色 Q版 Claude'))).text).toBe('角色：Q 版固定 Claude。')
  expect([kept.get('cast'), kept.get('who')]).toEqual(['claude', undefined])
  // a character with no chibi yet is kept for when she has one; Claude stands in
  expect((await $.command.run(typed('角色 Q版 gemini'))).text).toBe('角色：Q 版固定 Gemini。她的 Q 版还没画，先由 Q 版 Claude 代替。')
  expect(kept.get('cast')).toBe('gemini')
  expect((await $.command.run(typed(''))).text).toContain('角色　主题 全部，Q 版 固定 Gemini')
  const drawn = await $.ui.mount(backdrop('desktop', 'afternoon'))
  // her pose at noon by the clock the tests run on: reading, or every third while her tea (poseFor), which turns on
  // the hour of the world's clock, not of this one
  const pose = POSES[poseFor('idle', 12, at(12))]
  expect(JSON.stringify(await drawn.find({ type: 'Svg' }))).toContain(JSON.stringify(pose.art.paths).slice(1, 120))
  await drawn.unmount()
  await $.command.run(typed('角色 Q版 跟随'))
  expect(kept.get('cast')).toBe(null)
  // the paintings alone: a character with none painted changes nothing
  expect((await $.command.run(typed('角色 主题 Claude'))).text).toBe('角色：主题只看 Claude。')
  expect([kept.get('who'), kept.get('cast')]).toEqual(['claude', null])
  expect((await $.command.run(typed('角色 主题 deepseek'))).text).toBe('还没有 DeepSeek 的主题，没有改。有主题的：Claude。')
  expect(kept.get('who')).toBe('claude')
  await $.command.run(typed('角色 主题 全部'))
  expect(kept.get('who')).toBe(null)
  expect((await $.command.run(typed('角色 主题 谁'))).text).toContain('没有叫「谁」的角色')
  // each character has one name, in any case: ChatGPT is chatgpt, and gpt, which an older build took, is no name
  expect((await $.command.run(typed('角色 Q版 ChatGPT'))).text).toContain('角色：Q 版固定 ChatGPT。')
  expect(kept.get('cast')).toBe('chatgpt')
  expect((await $.command.run(typed('角色 Q版 gpt'))).text).toBe('没有叫「gpt」的角色，可以写：Claude、DeepSeek、Gemini、ChatGPT。')
  expect(kept.get('cast')).toBe('chatgpt')
  expect((await $.command.run(typed('角色 天气 Claude'))).text).toContain('写「主题」或「Q版」')
  // 重置 forgets both
  kept.set('who', 'claude')
  kept.set('cast', 'claude')
  await $.command.run(typed('重置'))
  expect([kept.get('who'), kept.get('cast')]).toEqual([null, null])
})

test('every look has two names, its id in English and one word of its title in Chinese: each reaches it, none is a command word, and nothing else does', async ($, on) => {
  const kept = engine(on, [])
  const looks = Object.values(LOOKS)

  // the id in small Latin letters, the Chinese name a word of the title; no two looks share either
  for (const look of looks) {
    expect([look.id, /^[a-z]+$/.test(look.id), /^\p{Script=Han}+$/u.test(look.name), look.title.includes(look.name)]).toEqual([look.id, true, true, true])
  }
  expect([new Set(looks.map(look => look.id)).size, new Set(looks.map(look => look.name)).size]).toEqual([looks.length, looks.length])
  // either name, the id in any case, reaches the look (a name that were a command word would run the command instead)
  for (const look of looks) {
    for (const name of [look.id, look.id.toUpperCase(), look.name]) {
      await $.command.run(typed(name))
      expect(`${name} -> ${String(kept.get('look'))}`).toBe(`${name} -> ${look.id}`)
    }
  }
  // 列表 and /cctheme alone list the looks alike, a row each as in English: the id, the title, light or dark and when.
  // The Chinese names are in the gallery
  const full = (await $.command.run(typed('列表'))).text ?? ''
  expect(full).toBe((await $.command.run(typed(''))).text)
  for (const look of looks) {
    const row = full.split('\n').find(line => line.slice(2).startsWith(`${look.id.padEnd(10)} `)) ?? ''

    expect([look.id, row.startsWith(`○ ${look.id.padEnd(10)} ${look.title}（`) || row.startsWith(`● ${look.id.padEnd(10)} ${look.title}（`), row.endsWith('）')]).toEqual([look.id, true, true])
  }
  expect(full.includes('也可以叫')).toBe(false)
  // a title, another word of one, or a name an older build took as well is no name: it is said so, and nothing changes
  kept.set('look', 'afternoon')
  for (const said of [LOOKS.spring!.title, '春日', 'sakura', '窗边', '深夜', 'midnight']) {
    const reply = (await $.command.run(typed(said))).text ?? ''

    expect([said, reply, kept.get('look')]).toEqual([said, `没有叫「${said}」的主题或设置，/cctheme 列表 看全部。`, 'afternoon'])
  }
  // a command word is the command, never a look's name
  await $.command.run(typed('auto'))
  expect(kept.get('look')).toBe('auto')
})

test('the backdrop draws the painting and the chibi on the desktop, as a bare Svg with no shader', async ($, on) => {
  const kept = engine(on, [])

  // the Svg alone, drawn at full size, with no Shader over it
  const desktop = await $.ui.mount(backdrop('desktop', 'rain'))
  expect(await desktop.find({ type: 'Shader' })).toBeUndefined()
  const drawn = JSON.stringify(await desktop.find({ type: 'Svg' }))
  // the painting moved so its face sits in the left gap; she stands in the right one
  expect(drawn).toContain('<g class=\\"mv\\" style=\\"transform:translateX(calc(max(min(50vw - ')
  expect(drawn).toContain('<g class=\\"cb\\" style=\\"transform:translate(min(50vw + ')
  expect(drawn).toContain('class=\\"cbb\\"')
  // moving: her drawing cut where a piece swings, the pieces copies of it
  expect(drawn).toContain('<g mask=\\"url(#QM)\\"><g id=\\"QA\\">')
  await desktop.unmount()

  // a phone: the painting alone, cut to its painted square around her face
  const mobile = await $.ui.mount(backdrop('mobile', 'rain'))
  expect(await mobile.find({ type: 'Shader' })).toBeUndefined()
  const phone = JSON.stringify(await mobile.find({ type: 'Svg' }))
  expect(phone.includes('class=\\"cb\\"')).toBe(false)
  expect(phone).toContain('preserveAspectRatio=\\"xMidYMin slice\\"')
  expect(phone).toContain('<g class=\\"mv\\" style=\\"transform:translateX(clamp(')
  await mobile.unmount()

  // chibi held still
  kept.set('motion', false)
  const still = await $.ui.mount(backdrop('desktop', 'night'))
  const quiet = JSON.stringify(await still.find({ type: 'Svg' }))
  expect(quiet).toContain('<g class=\\"cb\\" style=\\"transform:translate(max(50vw - ')
  expect(quiet.includes('class=\\"cbb\\"')).toBe(false)
  expect(quiet.includes('id=\\"QA\\"')).toBe(false)
  // held still, nothing hides her: no stylesheet of hers at all
  expect(quiet.includes('.cb{display:none}')).toBe(false)
  await still.unmount()

  // static mode: nothing moves anywhere, so the app takes the Svg for a still picture
  kept.set('motion', true)
  kept.set('still', true)
  const frozen = await $.ui.mount(backdrop('desktop', 'night'))
  const fixed = JSON.stringify(await frozen.find({ type: 'Svg' }))
  expect(fixed).toContain('<g class=\\"cb\\" style=\\"transform:translate(max(50vw - ')
  expect(fixed.includes('.cb{display:none}')).toBe(false)
  expect(/@keyframes|animation|transition/.test(fixed)).toBe(false)
  await frozen.unmount()
  kept.set('still', false)

  // chibi off: the painting alone
  kept.set('chibi', false)
  const alone = await $.ui.mount(backdrop('desktop', 'night'))
  expect(JSON.stringify(await alone.find({ type: 'Svg' })).includes('class=\\"cb\\"')).toBe(false)
  await alone.unmount()
})

// 自动 and 随机: auto rolls within the part of the day's group and holds it; 随机 pins any look.
const here = (hour: number, month = 12, date = 1) => {
  const ms = at(hour, 0, month, date)

  return localMoment(ms, -new Date(ms).getTimezoneOffset())
}
const idsOf = (looks: readonly { id: string }[]) => looks.map(look => look.id).sort()

// the looks CCTheme ships: a look added later joins its own part of the day, so the groups below
// are checked on these alone
const SHIPPED = new Set(['afternoon', 'autumn', 'cafe', 'ceramics', 'code', 'detective', 'doze', 'drizzle', 'dusk',
  'festival', 'frost', 'garden', 'holiday', 'iced', 'kotatsu', 'moon', 'morning', 'night', 'rain', 'rainnight',
  'seaside', 'snow', 'spring', 'stargaze', 'wisteria'])

test('auto chooses within the part of the day, and holds its pick until the next part', () => {
  const all = Object.values(LOOKS).filter(look => SHIPPED.has(look.id))
  // a winter noon: the all-year day looks and the snow, not the summer, spring or autumn ones
  const noon = idsOf(autoPool(here(12), all))
  expect(noon).toEqual(['afternoon', 'cafe', 'drizzle', 'rain', 'snow'])
  // Christmas is one of winter's evenings, on the 24th as on any other; a summer evening has the fireworks among the rest
  expect(idsOf(autoPool(here(20, 12, 24), all))).toEqual(['holiday', 'kotatsu', 'night', 'rainnight'])
  expect(idsOf(autoPool(here(20, 2, 10), all))).toEqual(['holiday', 'kotatsu', 'night', 'rainnight'])
  const summer = idsOf(autoPool(here(20, 7, 10), all))
  expect(summer.includes('festival') && summer.includes('night')).toBe(true)
  expect(summer.includes('holiday') || summer.includes('kotatsu')).toBe(false)
  // never the look on screen while there is another; the only one when it is alone
  for (const roll of [0, 0.3, 0.5, 0.999]) {
    const id = pickOther(noon, 'afternoon', roll)
    expect(id === 'afternoon').toBe(false)
    expect(noon.includes(id)).toBe(true)
  }
  expect(pickOther(['holiday'], 'holiday', 0.7)).toBe('holiday')
  // a pick holds for its part of the day, then lets go
  const evening = { id: 'night', ...slotDay(here(20)) }
  expect(heldPick(evening, here(22), idsOf(autoPool(here(22), all)))).toBe('night')
  expect(heldPick(evening, here(23), idsOf(autoPool(here(23), all)))).toBeUndefined()
  expect(heldPick(evening, here(20, 12, 2), idsOf(autoPool(here(20, 12, 2), all)))).toBeUndefined()
  // the small hours count with the evening they began on
  const late = { id: 'doze', ...slotDay(here(23)) }
  expect(heldPick(late, here(2, 12, 2), idsOf(autoPool(here(2, 12, 2), all)))).toBe('doze')
  // and a pick that is no longer in the group is let go
  expect(heldPick({ id: 'iced', ...slotDay(here(12)) }, here(12), noon)).toBeUndefined()
})

test('each part of the day has its own group, of the season of the day it began on', () => {
  const all = Object.values(LOOKS).filter(look => SHIPPED.has(look.id))
  // a spring morning, a summer dusk: that part's all-year looks and its season's, no other part's
  expect(idsOf(autoPool(here(6, 3, 1), all))).toEqual(['ceramics', 'garden', 'morning'])
  expect(idsOf(autoPool(here(17, 7, 1), all))).toEqual(['dusk', 'seaside'])
  // late at night the code, the detective and the doze, and one o'clock is still the evening before's
  expect(idsOf(autoPool(here(1, 4, 11), all))).toEqual(['code', 'detective', 'doze'])
  expect(slotDay(here(1, 4, 11))).toEqual(slotDay(here(23, 4, 10)))
  // a window of dates may run over the new year (no look has one now)
  expect(inDates(12, 24, { from: [12, 20], to: [1, 6] })).toBe(true)
  expect(inDates(1, 7, { from: [12, 20], to: [1, 6] })).toBe(false)
})

test('/cctheme auto rolls within the part of the day; /cctheme 随机 pins any look', async ($, on) => {
  const sets: SetCall[] = []
  const kept = engine(on, sets) // noon, 1 December
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const noon = idsOf(autoPool(here(12), Object.values(LOOKS)))
  await start()

  // auto: a pick from noon's group, kept, and a new one each time auto is asked for
  const turnedOn = await $.command.run(typed('auto'))
  expect(kept.get('look')).toBe('auto')
  expect(turnedOn.text).toContain('换成「')
  let last = scene()
  expect(noon.includes(last)).toBe(true)
  expect((kept.get('pick') as { id: string }).id).toBe(last)
  for (let k = 0; k < 6; k++) {
    await $.command.run(typed('auto'))
    expect(noon.includes(scene())).toBe(true)
    expect(scene() === last).toBe(false)
    last = scene()
  }
  // a new session in the same part of the day keeps the pick
  await start()
  expect(scene()).toBe(last)
  // a pick left from another part of the day gives way to a fresh roll
  kept.set('pick', { id: 'night', ...slotDay(here(20)) })
  await start()
  expect(noon.includes(scene())).toBe(true)
  expect((kept.get('pick') as { slot: string }).slot).toBe('day')

  // 随机: any look but the one on screen, pinned, auto off; a new session keeps it
  const before = scene()
  const pinned = await $.command.run(typed('随机'))
  expect(kept.get('look')).toBe(scene())
  expect(scene() === before).toBe(false)
  expect(pinned.text).toContain('固定')
  await start()
  expect(scene()).toBe(kept.get('look'))
})

test('/cctheme 下一套 goes over every look in the list order, round to the first; 上一套 goes back', async ($, on) => {
  const ids = Object.keys(LOOKS)
  // the step itself: on, round, back, and from a look not in the list
  expect(stepFrom(ids, ids[0], 1)).toBe(ids[1])
  expect(stepFrom(ids, ids.at(-1), 1)).toBe(ids[0])
  expect(stepFrom(ids, ids[0], -1)).toBe(ids.at(-1))
  expect(stepFrom(ids, 'gone', 1)).toBe(ids[0])
  expect(stepFrom(ids, undefined, -1)).toBe(ids.at(-1))

  const sets: SetCall[] = []
  const kept = engine(on, sets)
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  await $.command.run(typed('auto'))
  await start()
  // from the look on screen, every press the next one in the list, pinned (auto off)
  const from = ids.indexOf(scene())
  const seen: string[] = []
  for (let k = 1; k <= ids.length; k++) {
    const said = await $.command.run(typed('下一套'))
    const id = ids[(from + k) % ids.length]!
    expect(scene()).toBe(id)
    expect(kept.get('look')).toBe(id)
    expect(said.text).toBe(`下一套：第 ${ids.indexOf(id) + 1}/${ids.length} 套「${LOOKS[id]!.title}」，已固定。`)
    seen.push(id)
  }
  // all of them once, and back where it began
  expect([...seen].sort()).toEqual([...ids].sort())
  expect(scene()).toBe(ids[from])
  // back one, and a new session keeps it
  await $.command.run(typed('上一套'))
  expect(scene()).toBe(ids[(from - 1 + ids.length) % ids.length])
  await start()
  expect(scene()).toBe(kept.get('look'))
  // a word it does not know changes nothing
  const before = scene()
  expect((await $.command.run(typed('下一套 跳'))).text).toBe('「跳」看不懂：下一套、上一套后面不用写别的。')
  expect(scene()).toBe(before)
})

const BAND = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 6,
  bodyColumns: 80,
  scroll: { offset: 0, bodyRows: 6 },
  view: {},
}

test('the 自动, 随机, 下一套 and 上一套 buttons, above the prompt and in the right-click menu', async ($, on) => {
  const sets: SetCall[] = []
  const toasts: string[] = []
  const kept = engine(on, sets)
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const noon = idsOf(autoPool(here(12), Object.values(LOOKS)))

  for (const surface of ['desktop', 'terminal', 'mobile'] as const) {
    const band = await $.ui.mount({ plugin: 'cctheme', surface, component: 'AbovePrompt', props: BAND })
    await band.press({ key: 'auto' })
    expect(kept.get('look')).toBe('auto')
    expect(noon.includes(scene())).toBe(true)
    expect(toasts.at(-1)).toBe(`自动：换成「${LOOKS[scene()]!.title}」（冬季·白天）。`)
    const before = scene()
    await band.press({ key: 'random' })
    expect(kept.get('look')).toBe(scene())
    expect(scene() === before).toBe(false)
    expect(toasts.at(-1)).toBe(`随机：换成「${LOOKS[scene()]!.title}」，已固定。`)
    const ids = Object.keys(LOOKS)
    const next = ids[(ids.indexOf(scene()) + 1) % ids.length]!
    await band.press({ key: 'order' })
    expect(scene()).toBe(next)
    expect(kept.get('look')).toBe(next)
    expect(toasts.at(-1)).toBe(`下一套：第 ${ids.indexOf(next) + 1}/${ids.length} 套「${LOOKS[next]!.title}」，已固定。`)
    await band.unmount()
  }

  // 上一套: the look before, round from the first to the last
  const ids = Object.keys(LOOKS)
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  const prev = ids[(ids.indexOf(scene()) - 1 + ids.length) % ids.length]!
  await band.press({ key: 'reverse' })
  expect(scene()).toBe(prev)
  expect(kept.get('look')).toBe(prev)
  expect(toasts.at(-1)).toBe(`上一套：第 ${ids.indexOf(prev) + 1}/${ids.length} 套「${LOOKS[prev]!.title}」，已固定。`)
  expect((await band.find({ key: 'auto' }))?.text).toBe('自动')
  // the row is drawn again with the new look: its name, not the one before
  expect(await band.find({ type: 'Text', text: LOOKS[prev]!.title })).toBeDefined()
  const next2 = ids[(ids.indexOf(prev) + 1) % ids.length]!
  await band.press({ key: 'order' })
  expect(await band.find({ type: 'Text', text: LOOKS[next2]!.title })).toBeDefined()
  await band.unmount()

  const menu = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'ContextMenu', props: {} })
  await menu.press({ key: 'auto' })
  expect(kept.get('look')).toBe('auto')
  expect(noon.includes(scene())).toBe(true)
  await menu.press({ key: 'random' })
  expect(kept.get('look')).toBe(scene())
  const next = ids[(ids.indexOf(scene()) + 1) % ids.length]!
  await menu.press({ key: 'order' })
  expect(scene()).toBe(next)
  expect(kept.get('look')).toBe(next)
  await menu.press({ key: 'reverse' })
  expect(scene()).toBe(ids[(ids.indexOf(next) - 1 + ids.length) % ids.length]!)
  await menu.unmount()
})

test('设置 opens quick settings under the buttons; 隐藏 hides the row, the right-click menu brings it back', async ($, on) => {
  const sets: SetCall[] = []
  const toasts: string[] = []
  const kept = engine(on, sets)
  kept.set('look', 'afternoon')
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const mountBand = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })

  let band = await mountBand()
  expect(await band.find({ key: 'bigger' })).toBeUndefined()
  // the row names the look on screen, and 自动 is marked while auto is on
  expect(await band.find({ type: 'Text', text: LOOKS.afternoon!.title })).toBeDefined()
  expect(await band.find({ key: 'skip' })).toBeUndefined()
  await band.press({ key: 'auto' })
  await band.unmount()
  band = await mountBand()
  expect((await band.find({ key: 'auto' }))?.props.dimColor).toBe(false)
  expect(JSON.stringify(await band.find({ key: 'auto' }))).toContain('"color":"claude"')
  await band.press({ key: 'random' })
  await band.unmount()
  band = await mountBand()
  expect((await band.find({ key: 'auto' }))?.props.dimColor).toBe(true)
  await band.press({ key: 'panel' })
  await band.unmount()
  band = await mountBand()
  // her height, 20px a press, and the veil, 10% a press, from clear (set so: an app that takes no style starts at
  // VEIL_ON), and no further than clear or solid
  await band.press({ key: 'bigger' })
  expect(kept.get('tall')).toBe(CHIBI_TALL + 20)
  await band.press({ key: 'smaller' })
  await band.press({ key: 'smaller' })
  expect(kept.get('tall')).toBe(CHIBI_TALL - 20)
  await $.command.run(typed('遮罩 0'))
  await band.press({ key: 'denser' })
  expect(kept.get('veil')).toBe(0.1)
  expect(sets.at(-1)?.backdrop?.glass?.opacity).toBe(0.1)
  await band.press({ key: 'clearer' })
  await band.press({ key: 'clearer' })
  expect([kept.get('veil'), sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([0, 0])
  for (let i = 0; i < 12; i += 1) {
    await band.press({ key: 'denser' })
  }
  expect([kept.get('veil'), sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([1, 1])
  // no pointer-light row
  expect(await band.find({ key: 'fx' })).toBeUndefined()
  expect(await band.find({ key: 'brighter' })).toBeUndefined()
  expect(await band.find({ key: 'wider' })).toBeUndefined()
  // the switches flip what they say
  await band.press({ key: 'still' })
  expect(kept.get('still')).toBe(true)
  await band.press({ key: 'motion' })
  expect(kept.get('motion')).toBe(false)
  await band.press({ key: 'chibi' })
  expect(kept.get('chibi')).toBe(false)
  await band.unmount()
  band = await mountBand()
  expect((await band.find({ key: 'still' }))?.text).toBe('开')
  expect((await band.find({ key: 'motion' }))?.text).toBe('关')
  expect((await band.find({ key: 'chibi' }))?.text).toBe('显示')
  // no 侧栏 row: the backdrop is drawn for both panels closed, and 位置's arrows move the painting and her clear of an open one
  expect(await band.find({ type: 'Text', text: '位置' })).toBeDefined()
  expect(await band.find({ type: 'Text', text: '侧栏' })).toBeUndefined()
  expect([await band.find({ key: 'side-left' }), await band.find({ key: 'side-right' })]).toEqual([undefined, undefined])
  // 范围: the range's three buttons, the chosen one marked; a dark range turns a light look into a dark one
  await $.command.run(typed('afternoon'))
  await band.press({ key: 'tone-dark' })
  expect(kept.get('tone')).toBe('dark')
  expect(LOOKS[sets.at(-1)?.backdrop?.scene ?? '']?.mode).toBe('dark')
  expect(toasts.at(-1)).toBe(`范围：仅深色，换成「${LOOKS[sets.at(-1)?.backdrop?.scene ?? '']!.title}」。`)
  await band.unmount()
  band = await mountBand()
  expect((await band.find({ key: 'tone-dark' }))?.props.dimColor).toBe(false)
  expect((await band.find({ key: 'tone-all' }))?.props.dimColor).toBe(true)
  await band.press({ key: 'tone-all' })
  expect(kept.get('tone')).toBe(null)

  // 隐藏: the row goes, and takes the right-click menu's theme rows along: the menu keeps the way back alone
  const mountMenu = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'ContextMenu', props: {} })
  const themeRows = ['auto', 'random', 'order', 'reverse', 'gallery']
  await band.press({ key: 'hide' })
  expect(kept.get('button')).toBe(false)
  expect(toasts.at(-1)).toBe('按钮栏收起来了。找回：右键菜单「显示按钮栏」，或 /cctheme 按钮 开。')
  await band.unmount()
  band = await mountBand()
  expect(await band.find({ type: 'Button' })).toBeUndefined()
  await band.unmount()
  let menu = await mountMenu()
  expect((await menu.find({ key: 'bar' }))?.text).toContain('显示按钮栏')
  for (const key of themeRows) {
    expect([key, await menu.find({ key })]).toEqual([key, undefined])
  }
  await menu.press({ key: 'bar' })
  expect(kept.get('button')).toBe(true)
  expect(toasts.at(-1)).toBe('按钮栏回来了。')
  await menu.unmount()
  // shown again, the row brings the menu's rows back, its last the way to hide both
  menu = await mountMenu()
  for (const key of themeRows) {
    expect([key, (await menu.find({ key })) !== undefined]).toEqual([key, true])
  }
  expect((await menu.find({ key: 'bar' }))?.text).toContain('隐藏按钮栏')
  await menu.unmount()
  band = await mountBand()
  expect(await band.find({ key: 'auto' })).toBeDefined()
  await band.unmount()
  // with the menu off, a hidden row leaves no row in it at all: /cctheme 按钮 开 brings it back
  await $.command.run(typed('菜单 关'))
  expect((await $.command.run(typed('按钮 关'))).text).toBe('按钮栏收起来了。找回：/cctheme 按钮 开。')
  menu = await mountMenu()
  expect(await menu.find({ key: 'bar' })).toBeUndefined()
  await menu.unmount()
  expect((await $.command.run(typed('按钮 开'))).text).toBe('按钮栏回来了。')
  await $.command.run(typed('菜单 开'))

  // /cctheme 按钮 关 hides the row alone; /cctheme 菜单 关 takes the rows out of the menu
  await $.command.run(typed('按钮 关'))
  expect(kept.get('button')).toBe(false)
  await $.command.run(typed('菜单 关'))
  expect(kept.get('menu')).toBe(false)
  const menuOff = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'ContextMenu', props: {} })
  expect(await menuOff.find({ type: 'Button' })).toBeUndefined()
  await menuOff.unmount()
  expect((await $.command.run(typed('按钮 开'))).text).toBe('按钮栏回来了。')
})

test('位置: its arrows move the painting and the chibi on the screen, kept as out from the column, so a look painted on the other side mirrors them; 归位 and 重置 put them back', async ($, on) => {
  const kept = engine(on, [])
  // with 动作 off she reads at any hour, in any time zone, so her size below is known
  kept.set('motion', false)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const mountBand = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  const drawnOn = async (scene: string) => {
    const shown = await $.ui.mount(backdrop('desktop', scene))
    const svg = JSON.stringify(await shown.find({ type: 'Svg' }))
    await shown.unmount()

    return svg
  }

  // afternoon is painted on the right, so she stands on the left
  await $.command.run(typed('afternoon'))
  let band = await mountBand()
  if ((await band.find({ key: 'painting-left' })) === undefined) {
    await band.press({ key: 'panel' })
    await band.unmount()
    band = await mountBand()
  }
  expect((await band.find({ key: 'painting-left' }))?.text).toBe('←')
  expect((await band.find({ key: 'chibi-right' }))?.text).toBe('→')
  expect(await band.find({ key: 'nudge-home' })).toBeUndefined()
  // the painting 40 px a press, the chibi 20
  await band.press({ key: 'painting-right' })
  expect(kept.get('paintingNudge')).toBe(40)
  await band.press({ key: 'chibi-left' })
  await band.press({ key: 'chibi-left' })
  await band.press({ key: 'chibi-right' })
  expect(kept.get('chibiNudge')).toBe(20)
  await band.unmount()
  band = await mountBand()
  expect(await band.find({ type: 'Text', text: '右 40px' })).toBeDefined()
  expect(await band.find({ type: 'Text', text: '左 20px' })).toBeDefined()
  expect(await band.find({ key: 'nudge-home' })).toBeDefined()
  // the backdrop is drawn with them: the face 40 px further right, nothing past the painted square, and she 20 px left
  const afternoon = LOOKS.afternoon!
  const moved = await drawnOn('afternoon')
  expect(moved).toContain(faceShift(afternoon, closed, 40))
  expect(moved).toContain('fill=\\"url(#PE)\\"')
  expect(moved).toContain(chibiPlace(afternoon, closed, chibiSize('read', CHIBI_TALL), 20))

  // on a look painted on the left the same nudges are mirrored, out still: the painting left, she right
  await $.command.run(typed('rain'))
  await band.unmount()
  band = await mountBand()
  expect(await band.find({ type: 'Text', text: '左 40px' })).toBeDefined()
  expect(await band.find({ type: 'Text', text: '右 20px' })).toBeDefined()
  expect(await drawnOn('rain')).toContain(faceShift(LOOKS.rain!, closed, 40))
  // and its arrows still move them on the screen: right is in there
  await band.press({ key: 'painting-right' })
  expect(kept.get('paintingNudge')).toBe(null)
  expect((await drawnOn('rain')).includes('url(#PE)')).toBe(false)
  await band.press({ key: 'nudge-home' })
  expect(kept.get('chibiNudge')).toBe(null)
  await band.unmount()
  band = await mountBand()
  expect(await band.find({ key: 'nudge-home' })).toBeUndefined()

  // the command, on the screen as the look on screen shows it
  expect((await $.command.run(typed('位置'))).text).toBe('位置：人物 原位，Q 版 Claude 原位。用法：/cctheme 位置 人物|Q版 左|右|<像素>，/cctheme 位置 归位')
  expect((await $.command.run(typed('位置 人物 右'))).text).toBe('人物：右 40px。')
  expect(kept.get('paintingNudge')).toBe(-40)
  await $.command.run(typed('位置 Q 版 -60'))
  expect(kept.get('chibiNudge')).toBe(-60)
  expect((await $.command.run(typed('位置 Q版'))).text).toBe('Q 版 Claude：左 60px。')
  // a number past the reach is out of range, as the other numbers are, and nothing moves
  expect((await $.command.run(typed('位置 人物 5000'))).text).toBe('「5000」不在 -1200 到 1200 之间。')
  expect(kept.get('paintingNudge')).toBe(-40)
  expect((await $.command.run(typed('位置 人物 远'))).text).toBe('「远」看不懂：写「左」「右」「归位」或像素数。')
  expect((await $.command.run(typed('位置 天空'))).text).toBe('「天空」看不懂：写「人物」「Q版」或「归位」。')
  // the list says it as kept, for every look: towards the window's edge or towards the conversation
  expect((await $.command.run(typed(''))).text).toContain('位置　人物 朝对话栏 40px，Q 版 Claude 朝对话栏 60px')
  await $.command.run(typed('位置 Q版 归位'))
  expect(kept.get('chibiNudge')).toBe(null)
  // her arrows bring her back if she was put away, as Q 版's − and + do
  await $.command.run(typed('Q版 关'))
  await band.press({ key: 'chibi-right' })
  expect(kept.get('chibi')).toBe(true)
  expect(kept.get('chibiNudge')).toBe(20)
  await band.unmount()
  // 位置 归位 puts both back, and so does 重置
  expect((await $.command.run(typed('位置 归位'))).text).toBe('人物和 Q 版 Claude 都回到原位了。')
  expect([kept.get('paintingNudge'), kept.get('chibiNudge')]).toEqual([null, null])
  await $.command.run(typed('位置 人物 -80'))
  await $.command.run(typed('重置'))
  expect(kept.get('paintingNudge')).toBe(null)
})

test('位置: the chibi goes where her arrows take her, behind the conversation and across it, at her height; 归位 and 重置 bring her back', async ($, on) => {
  const kept = engine(on, [])
  // with 动作 off she reads at any hour, in any time zone, so her size below is known
  kept.set('motion', false)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const afternoon = LOOKS.afternoon!
  const size = chibiSize('read', CHIBI_TALL, posesOf(afternoon))
  const drawn = async (scene = 'afternoon') => {
    const shown = await $.ui.mount(backdrop('desktop', scene))
    const svg = JSON.stringify(await shown.find({ type: 'Svg' }))
    await shown.unmount()

    return svg
  }
  const mountBand = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  let band = await mountBand()
  if ((await band.find({ key: 'chibi-right' })) === undefined) {
    await band.press({ key: 'panel' })
    await band.unmount()
    band = await mountBand()
  }

  // afternoon is painted on the right, so she stands on the left, and right is in: pressed on, she goes behind the
  // conversation at her height, and nothing stops her
  for (let press = 0; press < 20; press += 1) {
    await band.press({ key: 'chibi-right' })
  }
  expect(kept.get('chibiNudge')).toBe(-400)
  const behind = await drawn()
  expect(behind).toContain(`transform:${chibiPlace(afternoon, closed, size, -400)}\\"`)
  expect([chibiPlace(afternoon, closed, size, -400).includes('scale'), behind.includes('.cb{display:none}')]).toEqual([false, false])
  // 位置 alone says where both are on the screen; the command takes her across in one go
  expect((await $.command.run(typed('位置'))).text).toBe('位置：人物 原位，Q 版 Claude 右 400px。用法：/cctheme 位置 人物|Q版 左|右|<像素>，/cctheme 位置 归位')
  expect((await $.command.run(typed(`位置 Q版 ${CHIBI_CROSS}`))).text).toBe(`Q 版 Claude：右 ${CHIBI_CROSS}px。`)
  expect(kept.get('chibiNudge')).toBe(-CHIBI_CROSS)
  expect(await drawn()).toContain(chibiPlace(afternoon, closed, size, -CHIBI_CROSS))
  // on past the painting's 1200, as far as CHIBI_REACH and no further, drawn where she is put; the painting keeps its 1200
  await $.command.run(typed('位置 Q版 1200'))
  await band.press({ key: 'chibi-right' })
  expect(kept.get('chibiNudge')).toBe(-1220)
  await $.command.run(typed(`位置 Q版 ${CHIBI_REACH}`))
  await band.press({ key: 'chibi-right' })
  expect(kept.get('chibiNudge')).toBe(-CHIBI_REACH)
  expect(await drawn()).toContain(chibiPlace(afternoon, closed, size, -CHIBI_REACH))
  expect((await $.command.run(typed(`位置 Q版 ${CHIBI_REACH + 1}`))).text).toBe(`「${CHIBI_REACH + 1}」不在 -${CHIBI_REACH} 到 ${CHIBI_REACH} 之间。`)
  expect(kept.get('chibiNudge')).toBe(-CHIBI_REACH)
  expect((await $.command.run(typed('位置 人物 1201'))).text).toBe('「1201」不在 -1200 到 1200 之间。')
  expect(kept.get('paintingNudge')).toBe(undefined)
  expect((await $.command.run(typed('位置 人物 1200'))).text).toBe('人物：右 1200px。')
  expect(kept.get('paintingNudge')).toBe(1200)
  await $.command.run(typed('位置 人物 归位'))
  // on a look painted on the left the nudge is mirrored, and so is the way across
  await $.command.run(typed('rain'))
  expect((await $.command.run(typed('位置'))).text).toBe(`位置：人物 原位，Q 版 Claude 左 ${CHIBI_REACH}px。用法：/cctheme 位置 人物|Q版 左|右|<像素>，/cctheme 位置 归位`)
  expect((await $.command.run(typed(`位置 Q版 -${CHIBI_CROSS}`))).text).toBe(`Q 版 Claude：左 ${CHIBI_CROSS}px。`)
  expect(kept.get('chibiNudge')).toBe(-CHIBI_CROSS)
  // 归位, Q 版's own, the band's and 重置, put her back
  await $.command.run(typed('位置 Q版 归位'))
  expect(kept.get('chibiNudge')).toBe(null)
  await band.press({ key: 'chibi-left' })
  expect(kept.get('chibiNudge')).toBe(-20)
  await band.unmount()
  band = await mountBand()
  await band.press({ key: 'nudge-home' })
  expect(kept.get('chibiNudge')).toBe(null)
  await $.command.run(typed('位置 Q版 -300'))
  await $.command.run(typed('重置'))
  expect(kept.get('chibiNudge')).toBe(null)
  await band.unmount()
})

test('/cctheme 范围 keeps 随机, 下一套 and 上一套 to the light or the dark looks; auto keeps to its part of the day first', async ($, on) => {
  const all = Object.values(LOOKS)
  const darkIds = all.filter(look => look.mode === 'dark').map(look => look.id)
  const lightIds = all.filter(look => look.mode === 'light').map(look => look.id)
  // the pieces: the range narrows a group, and gives the whole group back when it has none in range
  expect(idsOf(inTone(all, 'dark'))).toEqual([...darkIds].sort())
  expect(inTone(all, 'all').length).toBe(all.length)
  expect(inTone([{ id: 'a', mode: 'light' as const }], 'dark')).toEqual([{ id: 'a', mode: 'light' }])
  const ids = Object.keys(LOOKS)
  // from a look outside the range, the next one in range after it in the list's order
  const after = ids.slice(ids.indexOf(lightIds[0]!) + 1).concat(ids).find(id => darkIds.includes(id))
  expect(stepWithin(ids, darkIds, lightIds[0], 1)).toBe(after)
  expect(stepWithin(ids, [], ids[0], 1)).toBe(ids[1])
  // the words for the range belong to no look
  for (const look of all) {
    for (const word of ['浅色', 'light', '深色', 'dark', '全部', 'all', '范围', 'range']) {
      expect([look.id, word, look.id === word || look.name === word]).toEqual([look.id, word, false])
    }
  }

  const sets: SetCall[] = []
  const kept = engine(on, sets, at(20)) // an evening, 1 December: its group has light and dark looks
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''

  // a dark range: the light look on screen gives way to a dark one at once
  await $.command.run(typed('afternoon'))
  const said = await $.command.run(typed('范围 深色'))
  expect(kept.get('tone')).toBe('dark')
  expect(said.text).toBe(`范围：仅深色，换成「${LOOKS[scene()]!.title}」。`)
  expect(LOOKS[scene()]!.mode).toBe('dark')
  // 随机 stays dark
  for (let i = 0; i < 10; i += 1) {
    await $.command.run(typed('随机'))
    expect(LOOKS[scene()]!.mode).toBe('dark')
  }
  // 下一套 walks the dark looks alone, each once, counted among them
  const walked = new Set<string>()
  for (let i = 0; i < darkIds.length; i += 1) {
    const step = await $.command.run(typed('下一套'))
    expect(step.text).toContain(`/${darkIds.length} 套（仅深色）「${LOOKS[scene()]!.title}」，已固定。`)
    walked.add(scene())
  }
  expect([...walked].sort()).toEqual([...darkIds].sort())
  await $.command.run(typed('上一套'))
  expect(LOOKS[scene()]!.mode).toBe('dark')
  // a look named outright is shown whatever the range
  await $.command.run(typed('afternoon'))
  expect(scene()).toBe('afternoon')
  // auto: the evening's group first, then the range within it
  const evening = autoPool(here(20), all)
  for (let i = 0; i < 8; i += 1) {
    await $.command.run(typed('auto'))
    expect(evening.some(look => look.id === scene())).toBe(true)
    expect(LOOKS[scene()]!.mode).toBe(evening.some(look => look.mode === 'dark') ? 'dark' : LOOKS[scene()]!.mode)
  }
  // the range is said after 范围 alone: 浅色 by itself is no look and no setting, and changes nothing; nor do the range's
  // words an older build took as well
  expect((await $.command.run(typed('浅色'))).text).toBe('没有叫「浅色」的主题或设置，/cctheme 列表 看全部。')
  expect(kept.get('tone')).toBe('dark')
  for (const word of ['亮色', '仅浅色', '不限', 'any']) {
    expect([word, (await $.command.run(typed(`范围 ${word}`))).text?.includes('看不懂'), kept.get('tone')]).toEqual([word, true, 'dark'])
  }
  expect((await $.command.run(typed('色调 浅色'))).text).toBe('没有叫「色调」的主题或设置，/cctheme 列表 看全部。')
  await $.command.run(typed('范围 浅色'))
  expect(kept.get('tone')).toBe('light')
  expect((await $.command.run(typed('范围 紫色'))).text).toBe('「紫色」看不懂：写「浅色」「深色」或「全部」。')
  expect(kept.get('tone')).toBe('light')
  expect((await $.command.run(typed('范围'))).text).toBe('范围：仅浅色。用法：/cctheme 范围 浅色|深色|全部')
  expect((await $.command.run(typed('list'))).text).toContain('范围　仅浅色')
  await $.command.run(typed('范围 全部'))
  expect(kept.get('tone')).toBe(null)
  // 列表 lists every look; 全部, which an older build took for it as well, is no look and no setting now
  expect(((await $.command.run(typed('列表'))).text ?? '').split('\n')[0]).toBe('CCTheme 主题：')
  expect((await $.command.run(typed('全部'))).text).toBe('没有叫「全部」的主题或设置，/cctheme 列表 看全部。')
  // a reset clears the range
  kept.set('tone', 'dark')
  await $.command.run(typed('重置'))
  expect(kept.get('tone')).toBe(null)
})

test('at start, a theme that stands until the desktop app attaches is not logged; one that cannot draw is', async ($, on) => {
  const logs: string[] = []
  let answer: { isDrawn: false; requestId?: string; reason: string } = {
    isDrawn: false,
    requestId: 'theme',
    reason: 'no attached desktop or mobile client draws themes yet; the theme stands and draws when one attaches',
  }
  on('clock.now', () => ({ value: at(12) }))
  on('command.register', () => ({ value: { command: 'cctheme' } }))
  on('theme.set', () => ({ value: answer }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  // the transcript's lines; one for the debug log alone is no notice, and the only one there is the paper's, from an
  // app that takes no style
  const debug: string[] = []
  on('ui.log', (_, e) => {
    const { text, to } = e as { text: string; to?: string }

    if (to === 'debug') {
      debug.push(text)
    } else {
      logs.push(text)
    }

    return { value: undefined }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(logs).toEqual([])
  expect(debug.every(line => line.includes('不支持文字底'))).toBe(true)

  answer = { isDrawn: false, reason: 'the theme was cleared' }
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(logs).toEqual(['CCTheme: the theme was cleared'])
})

// The same shelf as engine(), on a clock the test moves: its timers (auto's check, the demo's step) run as it is
// advanced. `answer` is what the app says to each theme asked for.
type Answer = { isDrawn: true; requestId: string } | { isDrawn: false; requestId?: string; reason: string }

function onClock(on: On, sets: SetCall[], answer: () => Answer = () => ({ isDrawn: true, requestId: 'backdrop' }), now = at(12)) {
  const clock = mock.clock(on, { now })
  on('command.register', () => ({ value: { command: 'cctheme' } }))
  on('theme.set', (_, e) => {
    sets.push(e as SetCall)

    return { value: answer() }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const kept = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: kept.get((e as { key: string }).key) }))
  on('store.set', (_, e) => {
    const { key, value } = e as { key: string; value: unknown }
    kept.set(key, value)

    return { value: undefined }
  })

  return { clock, kept }
}

test('a mobile backdrop rendered last does not stop the desktop pose clock at dawn', async ($, on) => {
  const { clock } = onClock(on, [], undefined, at(4, 59))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const desktop = await $.ui.mount(backdrop('desktop'))
  const sleepy = JSON.stringify(POSES.sleepy.art.paths).slice(1, 120)
  const picture = async () => JSON.stringify(await desktop.find({ type: 'Svg' }))
  expect(await picture()).toContain(sleepy)
  const phone = await $.ui.mount(backdrop('mobile'))
  await clock.advance(60_000)
  expect((await picture()).includes(sleepy)).toBe(false)
  await phone.unmount()
  await desktop.unmount()
})

test('with the desktop gone, a phone is asked to draw once for a change of pose, not every five seconds', async ($, on) => {
  const clock = mock.clock(on, { now: at(4, 59) })
  on('command.register', () => ({ value: { command: 'cctheme' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'backdrop' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.toast', () => ({ value: undefined }))
  // the plugin asks for every drawing with $.ui.invalidate: each ask is counted here, on its way to the kit beneath
  let asks = 0
  on('ui.invalidate', (_, e, next) => {
    asks += 1

    return next(e)
  })
  const kept = new Map<string, unknown>()
  on('store.get', (_, e) => ({ value: kept.get((e as { key: string }).key) }))
  on('store.set', (_, e) => {
    const { key, value } = e as { key: string; value: unknown }
    kept.set(key, value)

    return { value: undefined }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const desktop = await $.ui.mount(backdrop('desktop'))
  const phone = await $.ui.mount(backdrop('mobile'))
  await desktop.unmount()
  asks = 0
  // 05:00 ends the night: she would wake, a change of pose nobody is left to draw
  await clock.advance(60_000)
  expect(asks).toBe(1)
  await clock.advance(5 * 60_000)
  expect(asks).toBe(1)
  await phone.unmount()
})

test('reading the list across a slot boundary reports the screen without changing the shared pick', async ($, on) => {
  const sets: SetCall[] = []
  const { clock, kept } = onClock(on, sets, undefined, at(15, 59))
  // with no time zone set, the list reads the clock where the tests run: at() is that clock's, and so is the offset
  const zone = (time: number) => formatOffset(-new Date(time).getTimezoneOffset())
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect((await $.command.run(typed(''))).text).toContain(`现在 12 月 1 日 15:59（${zone(at(15, 59))}），冬季·白天`)
  await $.command.run(typed('auto'))
  const previous = kept.get('pick')
  const id = sets.at(-1)!.backdrop!.scene!
  await clock.advance(60_000)
  const list = await $.command.run(typed('list'))
  expect(list.text).toContain(`现在 12 月 1 日 16:00（${zone(at(16))}），冬季·黄昏`)
  expect(list.text).toContain(`● ${id}`)
  expect(kept.get('pick')).toEqual(previous)
  await $.command.run(typed('遮罩 %'))
  expect(kept.get('pick')).toEqual(previous)
  await clock.advance(9 * 60_000)
  expect(sets.at(-1)?.backdrop?.scene).toBe('dusk')
  expect((await $.command.run(typed('list'))).text).toContain('● dusk')
})

test('a stale character setting must resolve to a registered character', async ($, on) => {
  const kept = engine(on, [])
  kept.set('look', 'afternoon')
  kept.set('cast', 'constructor')
  kept.set('who', 'toString')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const state = await $.command.run(typed('角色'))
  expect(state.text?.split('\n')[0]).toBe('角色：主题 全部，Q 版 跟随主题。')
  const desktop = await $.ui.mount(backdrop('desktop'))
  expect(await desktop.find({ type: 'Svg' })).toBeDefined()
  await desktop.unmount()
})

test('the demo gives way to a look asked for by name and to a reset; the veil and the paper draw the look it is at again, and it goes on', async ($, on) => {
  const sets: SetCall[] = []
  const { clock, kept } = onClock(on, sets)
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const ids = Object.keys(LOOKS)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.command.run(typed('demo 2'))
  expect(scene()).toBe(ids[0])
  expect((await $.command.run(typed('list'))).text).toContain(`● ${ids[0]}`)
  await clock.advance(2000)
  expect(scene()).toBe(ids[1])
  // the veil and the paper draw the look the demo is at, not the one kept, and nothing is skipped
  await $.command.run(typed('遮罩 20'))
  expect([scene(), sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([ids[1], 0.2])
  // the paper as it is (中, the default) changes nothing and sends nothing; another level draws the look the demo is at,
  // where the engine draws the paper at all
  const hasStyle = sets.some(set => set.style !== undefined)
  const drawn = sets.length
  await $.command.run(typed('文字底 中'))
  expect(sets.length).toBe(drawn)
  await $.command.run(typed('文字底 深'))
  expect([sets.length > drawn, scene()]).toEqual([hasStyle, ids[1]])
  await clock.advance(2000)
  expect(scene()).toBe(ids[2])

  // a look asked for by name ends the demo: it is kept, and no later step takes the screen from it
  await $.command.run(typed('night'))
  expect([scene(), kept.get('look')]).toEqual(['night', 'night'])
  let asked = sets.length
  await clock.advance(10_000)
  expect([sets.length, scene()]).toEqual([asked, 'night'])

  // so does a reset
  await $.command.run(typed('demo 2'))
  await clock.advance(2000)
  expect(scene()).toBe(ids[1])
  await $.command.run(typed('重置'))
  // back to following the clock: one of noon's group, and it stays
  const afterReset = scene()
  expect(idsOf(autoPool(here(12), Object.values(LOOKS))).includes(afterReset)).toBe(true)
  asked = sets.length
  await clock.advance(10_000)
  expect([sets.length, scene()]).toEqual([asked, afterReset])

  // left alone, it still goes over every look and ends on the one kept
  await $.command.run(typed('spring'))
  await $.command.run(typed('demo 2'))
  await clock.advance(2000 * (ids.length - 1))
  expect(scene()).toBe(ids.at(-1))
  await clock.advance(2000)
  expect(scene()).toBe('spring')
  // and stopped by hand it goes back to it at once
  await $.command.run(typed('demo 2'))
  expect((await $.command.run(typed('demo'))).text).toContain('轮播停了')
  expect(scene()).toBe('spring')
})

test('范围 changed while the demo runs is only kept: the demo goes on, and what was chosen before it, a look pinned or auto\'s pick, comes back at its end', async ($, on) => {
  const sets: SetCall[] = []
  const { clock, kept } = onClock(on, sets)
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const ids = Object.keys(LOOKS)
  // the demo starts on a light look, so a dark range finds the look on screen outside it
  expect(LOOKS[ids[0]!]!.mode).toBe('light')
  kept.set('look', 'code')
  kept.set('met', true)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.command.run(typed('轮播 2'))
  expect((await $.command.run(typed('范围 深色'))).text).toBe('范围：仅深色。')
  expect([scene(), kept.get('tone'), kept.get('look')]).toEqual([ids[0], 'dark', 'code'])
  await clock.advance(2000)
  expect(scene()).toBe(ids[1])
  await clock.advance(2000 * (ids.length - 1))
  expect([scene(), kept.get('look')]).toEqual(['code', 'code'])

  // auto the same: its pick is not rolled again over the demo
  await $.command.run(typed('范围 全部'))
  await $.command.run(typed('自动'))
  const pick = JSON.stringify(kept.get('pick'))
  const before = scene()
  await $.command.run(typed('轮播 2'))
  await clock.advance(2000 * ids.indexOf('night'))
  expect(scene()).toBe('night')
  expect((await $.command.run(typed('范围 浅色'))).text).toBe('范围：仅浅色。')
  expect([scene(), kept.get('look'), JSON.stringify(kept.get('pick'))]).toEqual(['night', 'auto', pick])
  await $.command.run(typed('轮播'))
  expect(scene()).toBe(before)
})

test('a theme the app refuses is not said to be on, and is asked for again thirty seconds on, then at waits twice as long up to ten minutes; one that stands is left to draw', async ($, on) => {
  const sets: SetCall[] = []
  let answer: Answer = { isDrawn: true, requestId: 'backdrop' }
  // when each set was asked for
  const times: number[] = []
  const { clock, kept } = onClock(on, sets, () => {
    times.push(clock.now())

    return answer
  })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const check = 10 * 60_000
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  // the range moves off a look outside it: refused, the answer says so rather than 换成
  answer = { isDrawn: false, reason: 'the theme was cleared' }
  const dark = await $.command.run(typed('范围 深色'))
  expect(LOOKS[scene()]?.mode).toBe('dark')
  expect(dark.text).toContain(`已记住「${LOOKS[scene()]!.title}」，但这里不显示主题：the theme was cleared`)
  expect((dark.text ?? '').includes('换成')).toBe(false)
  await $.command.run(typed('范围 全部'))
  // drawn, it says 换成 as before
  answer = { isDrawn: true, requestId: 'backdrop' }
  await $.command.run(typed('afternoon'))
  expect((await $.command.run(typed('范围 深色'))).text).toContain(`换成「${LOOKS[scene()]!.title}」`)
  await $.command.run(typed('范围 全部'))

  // auto, refused: the same pick is asked for again at waits of 30 s, 60, 120 and 240, then at auto's ten minutes at
  // most, and once it is drawn, no more
  answer = { isDrawn: false, reason: 'the theme was cleared' }
  const from = clock.now()
  const rejected = await $.command.run(typed('auto'))
  expect(rejected.text).toContain('但这里不显示主题')
  expect((rejected.text ?? '').includes('换成')).toBe(false)
  const pick = (kept.get('pick') as { id: string }).id
  expect((await $.command.run(typed('list'))).text).toContain(`「${LOOKS[pick]!.title}」未显示`)
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await band.find({ type: 'Text', text: `未显示 · ${LOOKS[pick]!.title}` })).toBeDefined()
  let asked = sets.length
  const since = () => times.slice(asked).map(time => (time - from) / 1000)
  await clock.advance(check)
  expect(since()).toEqual([30, 60, 120, 240, 480])
  expect(sets.slice(asked).every(call => call.backdrop?.scene === pick)).toBe(true)
  answer = { isDrawn: true, requestId: 'backdrop' }
  asked = sets.length
  await clock.advance(check)
  expect([since(), scene()]).toEqual([[960], pick])
  expect(await band.find({ type: 'Text', text: LOOKS[pick]!.title })).toBeDefined()
  await band.unmount()
  await clock.advance(check)
  expect(sets.length).toBe(asked + 1)

  // one that stands until the desktop app attaches draws by itself: it is not asked for again
  answer = { isDrawn: false, requestId: 'theme', reason: 'no attached desktop or mobile client draws themes yet' }
  await $.command.run(typed('auto'))
  asked = sets.length
  await clock.advance(check)
  expect(sets.length).toBe(asked)

  await $.command.run(typed('demo 2'))
  answer = { isDrawn: false, reason: 'the theme was cleared' }
  expect((await $.command.run(typed('demo'))).text).toContain('轮播停了，但这里不显示主题：the theme was cleared')
})

test('a night keeps its group, and its pick, over the turn of a season or the end of a window of dates', () => {
  const all = Object.values(LOOKS).filter(look => SHIPPED.has(look.id))
  // the last night of summer runs to 5:00 on 1 September with summer's group
  const began = autoPool(here(23, 8, 31), all)
  const summerOnly = began.filter(look => look.when.seasons !== undefined && !look.when.seasons.includes('autumn'))
  expect(summerOnly.length > 0).toBe(true)
  expect(idsOf(autoPool(here(0, 9, 1), all))).toEqual(idsOf(began))
  expect(idsOf(autoPool(here(4, 9, 1), all))).toEqual(idsOf(began))
  expect(slotDate(here(4, 9, 1))).toEqual({ month: 8, date: 31 })
  expect(slotDate(here(23, 8, 31))).toEqual({ month: 8, date: 31 })
  const pick = { id: summerOnly[0]!.id, ...slotDay(here(23, 8, 31)) }
  expect(heldPick(pick, here(0, 9, 1), idsOf(autoPool(here(0, 9, 1), all)))).toBe(pick.id)
  expect(heldPick(pick, here(4, 9, 1), idsOf(autoPool(here(4, 9, 1), all)))).toBe(pick.id)
  // at 5:00 the morning is autumn's, and the next night too
  expect(slotDate(here(5, 9, 1))).toEqual({ month: 9, date: 1 })
  expect(autoPool(here(5, 9, 1), all).some(look => look.when.seasons?.includes('summer') === true && !look.when.seasons.includes('autumn'))).toBe(false)
  expect(idsOf(autoPool(here(23, 9, 1), all)).includes(pick.id)).toBe(false)
  // over the new year the night of 31 December is still December's
  expect(slotDate(here(2, 1, 1))).toEqual({ month: 12, date: 31 })
  expect(idsOf(autoPool(here(2, 1, 1), all))).toEqual(idsOf(autoPool(here(23, 12, 31), all)))
  // a window of dates holds for the nights that began in it: the last one runs into the next morning, and the
  // small hours of its first day are still the night before's
  const dated = [
    { id: 'eve', when: { slot: 'late' as const, dates: { from: [12, 20] as [number, number], to: [1, 6] as [number, number] } } },
    { id: 'plain', when: { slot: 'late' as const } },
  ]
  expect(idsOf(autoPool(here(23, 1, 6), dated))).toEqual(['eve'])
  expect(idsOf(autoPool(here(2, 1, 7), dated))).toEqual(['eve'])
  expect(idsOf(autoPool(here(23, 1, 7), dated))).toEqual(['plain'])
  expect(idsOf(autoPool(here(2, 12, 20), dated))).toEqual(['plain'])
  expect(idsOf(autoPool(here(23, 12, 20), dated))).toEqual(['eve'])
})

test("auto's own pick is the same in every session: one roll for each part of each day, spread like dice over the days", async ($, on) => {
  // the roll: the same wherever it is worked out, within [0, 1), another for the next part or day
  const noon = slotDay(here(12))
  expect(slotRoll(noon)).toBe(slotRoll({ ...noon }))
  expect(slotRoll(noon) === slotRoll(slotDay(here(20)))).toBe(false)
  expect(slotRoll(noon) === slotRoll({ ...noon, day: noon.day + 1 })).toBe(false)
  const counts = [0, 0, 0, 0, 0]
  let repeats = 0

  for (let day = noon.day; day < noon.day + 400; day += 1) {
    for (const slot of ['morning', 'day', 'dusk', 'evening', 'late'] as const) {
      const roll = slotRoll({ slot, day })
      expect(roll >= 0 && roll < 1).toBe(true)
      counts[Math.floor(roll * 5)]! += 1
      repeats += Math.floor(roll * 5) === Math.floor(slotRoll({ slot, day: day + 1 }) * 5) ? 1 : 0
    }
  }
  // 2000 rolls over five looks: about 400 each, and about one day in five the same look as the day before
  expect(counts.every(count => count > 320 && count < 480)).toBe(true)
  expect(repeats > 300 && repeats < 500).toBe(true)

  // a session that finds no pick chooses what any other session finding none would: the part's own roll
  const sets: SetCall[] = []
  let now = at(12)
  const kept = engine(on, sets, () => now)
  kept.set('look', 'auto')
  const fresh = (hour: number, date: number) => {
    const m = here(hour, 12, date)

    return pickOther(autoPool(m, Object.values(LOOKS)).map(look => look.id), undefined, slotRoll(slotDay(m)))
  }

  for (const [hour, date] of [[12, 1], [17, 1], [20, 1], [23, 1], [6, 2], [12, 2]] as const) {
    now = at(hour, 0, 12, date)
    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    expect([hour, date, sets.at(-1)?.backdrop?.scene, (kept.get('pick') as { id: string }).id]).toEqual([hour, date, fresh(hour, date), fresh(hour, date)])
  }
  // the 自动 button's roll is still its own: asked again at noon, with five looks to choose from, it leaves the
  // look on screen
  const before = sets.at(-1)?.backdrop?.scene
  await $.command.run(typed('auto'))
  expect(sets.at(-1)?.backdrop?.scene === before).toBe(false)
})

test('an expired shared pick gives the same next look on different screens, without repeating it', async ($, on) => {
  const sets: SetCall[] = []
  const kept = engine(on, sets)
  const moment = here(12)
  const pool = autoPool(moment, Object.values(LOOKS)).map(look => look.id)
  const roll = slotRoll(slotDay(moment))
  const last = pickOther(pool, undefined, roll)
  const expected = pickOther(pool, last, roll)

  for (const screen of [last, 'night']) {
    await $.command.run(typed(screen))
    kept.set('look', 'auto')
    kept.set('pick', { id: last, slot: 'day', day: moment.dayNumber - 1 })
    await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
    expect(sets.at(-1)?.backdrop?.scene).toBe(expected)
    expect(kept.get('pick')).toEqual({ id: expected, ...slotDay(moment) })
  }
})

test('in every look the text reads on an editor comment, active or not', () => {
  for (const look of Object.values(LOOKS)) {
    expect([look.id, checkColors(look.args.colors).filter(line => line.startsWith('text-primary on '))]).toEqual([look.id, []])
  }
})

test('a slip of the hand is not a number: a time zone with 99 minutes, a bare % or px, are refused and nothing is changed', async ($, on) => {
  // minutes east of UTC, as before, with no more than 59 past the hour
  expect([parseOffset('+8'), parseOffset('-5'), parseOffset('+5:30'), parseOffset('+0530'), parseOffset('UTC+14'), parseOffset('gmt-3')])
    .toEqual([480, -300, 330, 330, 840, -180])
  expect([parseOffset('+5:99'), parseOffset('+13:60'), parseOffset('+14:01'), parseOffset('+599'), parseOffset('8'), parseOffset('')])
    .toEqual([undefined, undefined, undefined, undefined, undefined, undefined])

  const sets: SetCall[] = []
  const kept = engine(on, sets)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run(typed('遮罩 30'))
  await $.command.run(typed('时区 +8'))
  await $.command.run(typed('位置 人物 80'))
  await $.command.run(typed('动作 关'))
  await $.command.run(typed('Q版 250'))
  const moved = kept.get('paintingNudge')
  expect([kept.get('veil'), kept.get('tz'), typeof moved, kept.get('motion'), kept.get('tall')]).toEqual([0.3, 480, 'number', false, 250])
  const asked = sets.length

  expect((await $.command.run(typed('遮罩 %'))).text).toContain('不是 0 到 100 之间的百分比')
  expect((await $.command.run(typed('遮罩 0x10'))).text).toContain('不是 0 到 100 之间的百分比')
  expect((await $.command.run(typed('时区 +5:99'))).text).toContain('不是时区')
  expect((await $.command.run(typed('时区 +13:60'))).text).toContain('不是时区')
  expect((await $.command.run(typed('位置 人物 px'))).text).toBe('「px」看不懂：写「左」「右」「归位」或像素数。')
  // a switch takes 开 or 关 alone: a number, read or not, changes nothing
  for (const amount of ['0x50', '3e2', 'px', '215', '260px']) {
    expect((await $.command.run(typed(`动作 ${amount}`))).text).toBe(`「${amount}」看不懂：写「开」或「关」。`)
  }
  // her height is a number as the rest are (Number() alone took 0x100 as 256); one it cannot read says both what
  // it takes: a switch, or a height
  const unread = (await $.command.run(typed('Q版 0x100'))).text ?? ''
  expect([unread.includes('「0x100」看不懂'), unread.includes('开'), unread.includes('120 到 480')]).toEqual([true, true, true])
  expect((await $.command.run(typed('demo 1e1'))).text).toContain('不是 2 到 60 之间的整秒数')
  // the demo steps on whole seconds: a fraction would be stepped late by its clock, more each time
  expect((await $.command.run(typed('轮播 2.1'))).text).toBe('「2.1」不是 2 到 60 之间的整秒数。')
  expect([kept.get('veil'), kept.get('tz'), kept.get('paintingNudge'), kept.get('motion'), kept.get('tall'), sets.length])
    .toEqual([0.3, 480, moved, false, 250, asked])
  // what was a number before still is, with its unit or without; a switch takes the English words as well
  await $.command.run(typed('遮罩 25%'))
  await $.command.run(typed('位置 人物 -40px'))
  await $.command.run(typed('时区 +5:30'))
  await $.command.run(typed('动作 on'))
  await $.command.run(typed('Q版 260px'))
  expect([kept.get('veil'), kept.get('tz'), Math.abs(kept.get('paintingNudge') as number), kept.get('motion'), kept.get('tall')])
    .toEqual([0.25, 330, 40, true, 260])
})

test('a word too many is refused before anything is done: 重置 遮罩 resets nothing, and no command so typed changes the store, its mark, the screen or a demo under way', async ($, on) => {
  const sets: SetCall[] = []
  const times: number[] = []
  const { clock, kept } = onClock(on, sets, () => {
    times.push(clock.now())

    return { isDrawn: true, requestId: 'backdrop' }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run(typed('遮罩 30'))
  await $.command.run(typed('时区 +8'))
  await $.command.run(typed('位置 人物 80'))
  await $.command.run(typed('Q版 250'))
  await $.command.run(typed('night'))
  const store = () => JSON.stringify([...kept.entries()])
  const before = [store(), sets.length]
  // each command one word past what it takes: the word is named with the command as typed, and nothing changes
  const once = '后面不用写别的。'
  const one = '后面只写一个值。'
  const two = '后面最多写两个词。'
  const cases: [string, string][] = [
    ['重置 遮罩', `「遮罩」看不懂：/cctheme 重置 ${once}`],
    ['RESET veil', `「veil」看不懂：/cctheme RESET ${once}`],
    ['列表 全部', `「全部」看不懂：/cctheme 列表 ${once}`],
    ['自动 现在', `「现在」看不懂：/cctheme 自动 ${once}`],
    ['随机 两次', `「两次」看不懂：/cctheme 随机 ${once}`],
    ['图库 night', `「night」看不懂：/cctheme 图库 ${once}`],
    ['afternoon 现在', `「现在」看不懂：/cctheme afternoon ${once}`],
    ['遮罩 30 50', `「50」看不懂：/cctheme 遮罩 ${one}`],
    ['时区 UTC +9', `「+9」看不懂：/cctheme 时区 ${one}`],
    ['轮播 5 10', `「10」看不懂：/cctheme 轮播 ${one}`],
    ['范围 浅色 深色', `「深色」看不懂：/cctheme 范围 ${one}`],
    ['语言 英文 中文', `「中文」看不懂：/cctheme 语言 ${one}`],
    ['文字底 深 浅', `「浅」看不懂：/cctheme 文字底 ${one}`],
    ['Q版 关 250', `「250」看不懂：/cctheme Q版 ${one}`],
    ['动作 关 开', `「开」看不懂：/cctheme 动作 ${one}`],
    ['静态 开 关', `「关」看不懂：/cctheme 静态 ${one}`],
    ['按钮 关 开', `「开」看不懂：/cctheme 按钮 ${one}`],
    ['菜单 关 开', `「开」看不懂：/cctheme 菜单 ${one}`],
    ['位置 人物 80 40', `「40」看不懂：/cctheme 位置 ${two}`],
    ['位置 归位 人物', `「人物」看不懂：/cctheme 位置 归位 ${once}`],
    ['角色 Q版 Gemini 现在', `「现在」看不懂：/cctheme 角色 ${two}`],
  ]
  for (const [args, reply] of cases) {
    expect((await $.command.run(typed(args))).text).toBe(reply)
    expect([store(), sets.length]).toEqual(before)
  }
  // a demo steps on whole seconds, at its own time and no later, and a command with a word too many ends nothing
  await $.command.run(typed('轮播 3'))
  const started = times.length
  const from = clock.now()
  await clock.advance(6000)
  await $.command.run(typed('轮播 5 10'))
  await $.command.run(typed('重置 遮罩'))
  await clock.advance(24_000)
  expect(times.slice(started).map(time => (time - from) / 1000)).toEqual([3, 6, 9, 12, 15, 18, 21, 24, 27, 30])
  expect(kept.get('veil')).toBe(0.3)
})
