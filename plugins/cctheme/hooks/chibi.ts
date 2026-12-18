// The chibi Claude-chan, in the gap on the other
// side of the conversation from the painting's own Claude-chan, and how both
// are placed. Two styles side by side: the painting keeps xiaoke-look's
// screen-print style, the chibi keeps her own.
//
// The app does not tell a mod whether its side panels are open, so the backdrop
// is laid out for both closed (a Layout of 0 and 0), the conversation's column
// TRANSCRIPT wide in the window's middle; where an open panel covers the face
// or her, the person moves them clear (the 设置 panel's 位置 row). The scene knows
// its own window size (vw, vh) and nothing of the app, so each place is a CSS
// calc() over the window and those widths. The painting's face and the chibi
// each stand HOME out from the column's edge, where they stood in a 1920 px
// window with both panels open. The chibi is always drawn at the height the
// person set: where her gap is narrower than she is (in a narrow gap she stands
// in its middle), the conversation is drawn over part of her, and past the
// window she is cut off, but nothing shrinks or hides her. From those places
// the person can nudge either one (the 设置 panel's 位置 row) as far as they like:
// the painting cut off past the window and leaving paper where it moved away,
// the chibi behind the conversation or across it. Phones have neither panels
// nor a column: there the painting is cut to its painted square around her face
// (mobileShift), and nudges do not apply.
import { PROUD } from './chibi/proud'
import { READ } from './chibi/read'
import { SLEEPY } from './chibi/sleepy'
import { TEA } from './chibi/tea'
import { THINK } from './chibi/think'
import { WRITE } from './chibi/write'
import type { Both } from './lang'
import type { Look } from './looks'

export type Pose = 'read' | 'tea' | 'think' | 'write' | 'proud' | 'sleepy'

export type Traced = {
  width: number
  height: number
  paths: string
  // Her animation layer, drawn only when she moves: `under` lies below her drawing (flat
  // colours, seen only where a piece swings away from its place), `over` above it (the masks, the swinging copies
  // of her drawing and the lids). Held still she is `paths` alone.
  anim?: { under: string; over: string }
}

// The characters. A painting is tagged with the one painted in it (a look's `cast`) and a chibi is one of them
// too, and the two tags are apart: the person picks whose paintings auto mode shows and which chibi stands in
// the gap separately (/cctheme 角色). Each chibi has the same six poses; which of them sit, and how she moves,
// are her own.
export type Cast = 'claude' | 'deepseek' | 'gemini' | 'chatgpt'
// `says`: the pose in words, in both languages (lang.ts), for the scene's alt text.
export type PoseSet = Record<Pose, { art: Traced; sits: boolean; says: Both }>
// What a character brings to the gap: her drawings, and her motion, a stylesheet for the classes her drawings'
// animation layers carry (written on the beat, see pace.ts; hers alone, so her lids take her own line colour
// and her hair its own swing).
export type CastSheet = { poses: PoseSet; motion: string }

// What each cast is called: in what is said of her, in the scene's alt text, and as the one name /cctheme 角色 takes
// for her (in any case). Each tag is her name in lower case.
export const CAST_NAMES: Record<Cast, string> = {
  claude: 'Claude',
  deepseek: 'DeepSeek',
  gemini: 'Gemini',
  chatgpt: 'ChatGPT',
}

// Standing she is the chosen height; sitting, as much shorter as a person is,
// so her head stays one size from pose to pose (a sitting pose is 292 / 360 of a standing one).
const SITTING = 292 / 360

const CLAUDE = CAST_NAMES.claude

export const POSES: PoseSet = {
  read: {
    art: READ,
    sits: true,
    says: { zh: `${CLAUDE} 坐在地上，膝上摊着一本书在读。`, en: `${CLAUDE} sits on the floor, reading a book open on her knees.` },
  },
  tea: {
    art: TEA,
    sits: false,
    says: { zh: `${CLAUDE} 端着茶杯，从容地喝茶。`, en: `${CLAUDE} holds a teacup and sips her tea, unhurried.` },
  },
  think: {
    art: THINK,
    sits: false,
    says: { zh: `${CLAUDE} 一根手指点着下巴，抬眼在想。`, en: `${CLAUDE} rests a finger on her chin and looks up, thinking.` },
  },
  write: {
    art: WRITE,
    sits: false,
    says: { zh: `${CLAUDE} 握着羽毛笔，在本子上记着什么。`, en: `${CLAUDE} holds a quill and notes something down in her notebook.` },
  },
  proud: {
    art: PROUD,
    sits: false,
    says: { zh: `${CLAUDE} 双手叉腰，一脸理所当然。`, en: `${CLAUDE} stands with her hands on her hips, as if it all went without saying.` },
  },
  sleepy: {
    art: SLEEPY,
    sits: true,
    says: { zh: `${CLAUDE} 抱着书打起了瞌睡。`, en: `${CLAUDE} has nodded off, hugging her book.` },
  },
}

// Claude's motion: her breath and a slow sway from the feet, a blink now and then, her earrings and the tassel
// swinging, the ends of her hair stirring; all held still under Reduce Motion. Every class and name carries the
// cb prefix, since a <style> reaches the whole page.
//
// On the beat (pace.ts): each swing eases in and out, written as three straight thirds (the eased curve is at
// 23.1% and 76.9% of the way there) of as many steps as make 15 a second, so she is redrawn 15 times a second
// rather than 60. No step moves any part of her a quarter of a pixel, at any height she can be set to. Every
// period is a whole number of those steps (3.4 s is 51), and so is the tassel's head start.
// The thirds are written to four places: a keyframe some microseconds off its step is nothing, one a tenth of a
// millisecond off is drawn in a frame of its own for a moment after each load.
const CLAUDE_MOTION = [
  // the slow swings share one shorthand; each sets its own name, period and steps to a third
  '.cbb,.cbs,.cbe,.cbt,.cbh{animation:cbb 3.4s steps(17) infinite alternate}',
  '.cbb,.cbs,.cbl{transform-box:fill-box}.cbb,.cbs{transform-origin:50% 100%}',
  '.cbs{animation-name:cbs;animation-duration:9s;animation-timing-function:steps(45)}',
  '@keyframes cbb{33.3333%{transform:scale(1.0014,1.0042)}66.6667%{transform:scale(1.0046,1.0138)}to{transform:scale(1.006,1.018)}}',
  '@keyframes cbs{0%{transform:rotate(-.6deg)}33.3333%{transform:rotate(-.322deg)}66.6667%{transform:rotate(.322deg)}to{transform:rotate(.6deg)}}',
  // earrings (cbe) and the tassel (cbt) swing 5 degrees about where they hang, the hair ends (cbh) 2.5, every 3 s.
  // Not much more: her hair-end piece is cut along the skirt and overlaps the drawing under it by 8 units, which the
  // tips' 220 units of drop use up near 2 degrees; 2.5 shows no seam at 280 px tall, 3 a faint streak along the skirt
  '.cbe,.cbt{animation-name:cbe;animation-duration:2.6s;animation-timing-function:steps(13)}',
  '.cbt{animation-duration:3.4s;animation-timing-function:steps(17);animation-delay:-1.2s}',
  '.cbh{animation-name:cbh;animation-duration:3s;animation-timing-function:steps(15)}',
  '@keyframes cbe{0%{transform:skewX(-5deg)}33.3333%{transform:skewX(-2.686deg)}66.6667%{transform:skewX(2.686deg)}to{transform:skewX(5deg)}}',
  '@keyframes cbh{0%{transform:skewX(-2.5deg)}33.3333%{transform:skewX(-1.343deg)}66.6667%{transform:skewX(1.343deg)}to{transform:skewX(2.5deg)}}',
  // the lids (cbl), hidden until they close from the top: one blink at 2.2 s, two at 6.4 s, every 9 s. A lid
  // closes in three beats and opens in six (three, between the two blinks), in three steps either way
  '.cbl{transform:scaleY(0);animation:cbl 9s steps(3) infinite;stroke:#4f3126;stroke-width:6px}',
  '@keyframes cbl{24.4444%,28.1481%,71.1111%,73.7037%,74.0741%,77.7778%{transform:scaleY(0)}25.5556%,25.9259%,72.2222%,72.5926%,75.1852%,75.5556%{transform:none}}',
  '@media (prefers-reduced-motion:reduce){.cbs,.cbs *{animation:none}}',
].join('')

// The chibi each character has. One without a chibi yet (not traced) is stood in for by Claude.
export const CASTS: Partial<Record<Cast, CastSheet>> = { claude: { poses: POSES, motion: CLAUDE_MOTION } }

// Which chibi stands beside a look: the one the person picked, else the look's own character, else Claude; a
// character with no chibi yet passes the turn on.
export function standing(look: { cast?: Cast }, pick?: Cast): Cast {
  for (const cast of [pick, look.cast]) {
    if (cast !== undefined && CASTS[cast] !== undefined) {
      return cast
    }
  }

  return 'claude'
}

export function sheetOf(cast: Cast): CastSheet {
  return CASTS[cast] ?? { poses: POSES, motion: CLAUDE_MOTION }
}

export function posesOf(look: { cast?: Cast }, pick?: Cast): PoseSet {
  return sheetOf(standing(look, pick)).poses
}

// What the session is doing, as far as she can tell.
export type Activity = 'idle' | 'thinking' | 'working' | 'done'

const TEA_EVERY = 15 * 60_000

// The pose for what the session is doing. With nothing going on she reads,
// has her tea one quarter of an hour in three, and from eleven at night to
// five in the morning nods off over her book.
export function poseFor(activity: Activity, hour: number, now: number): Pose {
  if (activity === 'thinking') {
    return 'think'
  }
  if (activity === 'working') {
    return 'write'
  }
  if (activity === 'done') {
    return 'proud'
  }
  if (hour >= 23 || hour < 5) {
    return 'sleepy'
  }

  return Math.floor(now / TEA_EVERY) % 3 === 2 ? 'tea' : 'read'
}

// The side panels' widths in CSS px (0: closed), and the chibi's standing height. The backdrop is drawn for both
// closed; the looks were laid out in a window with both open, LEFT_WIDTH and RIGHT_WIDTH wide (HOME), and the preview
// tool draws them open over the backdrop.
export type Layout = { left: number; right: number }

export const LEFT_WIDTH = 215
export const RIGHT_WIDTH = 264
export const CHIBI_TALL = 240
// The conversation's column, in CSS px.
const TRANSCRIPT = 760
// Keep the painting's face this far inside its gap's edge.
const MARGIN = 100
// The chibi's feet stand this far above the window's foot.
const FOOT = 26
// How far out from the column's edge the painting's face and the chibi stand,
// in the left gap and in the right one: where they stood in the window the
// looks were laid out in, 1920 px wide with both panels open, measured from the
// column as it stands with them closed, in the window's middle. With them open
// the column stood (LEFT_WIDTH - RIGHT_WIDTH) / 2 left of the middle, so the
// two differ.
const STANDARD = 1920
export const HOME = {
  left: (STANDARD - TRANSCRIPT) / 2 - (STANDARD / 4 + (3 * LEFT_WIDTH - RIGHT_WIDTH - TRANSCRIPT) / 4),
  right: (STANDARD * 3) / 4 + (LEFT_WIDTH - 3 * RIGHT_WIDTH + TRANSCRIPT) / 4 - (STANDARD + TRANSCRIPT) / 2,
}
// How far the chibi's place is from the like place across the column, in a window wide enough for both, in whole
// px: nudged so far in, she stands across the conversation (/cctheme 位置 Q版 1100).
export const CHIBI_CROSS = Math.floor(HOME.left + TRANSCRIPT + HOME.right)
// How far the person can nudge the chibi either way, in px: from her place on past either edge of a window 7680 px
// wide, at any height, the panels open or closed (the painting's 1200 would leave her up to 246 px short of the far
// edge of a 1920 px window). The numbers written for her place stay four digits that far, so no backdrop is
// longer for it.
export const CHIBI_REACH = 5000
// The app refuses an Svg over this many characters.
export const LIMIT = 131072

const n = (value: number) => Number(value.toFixed(3))

// How far the painted square reaches past her face towards the window's edge on
// the painting's side, in picture heights. A master is 1536 x 1024 and only the
// 1024 square around her face is painted: its left one when the painting stands
// on the window's right, its right one when it stands on the left. The other
// 512 columns carry the square's edge colours on outwards, so the picture can
// run on under a panel. Since the square is as wide as the picture is tall,
// this is a plain fraction of `tall`.
const reach = (look: Look) => (look.side === 'right' ? 1 - look.face.x / look.aspect : 1 - (1 - look.face.x) / look.aspect)

// Which way is out, away from the conversation's column, on the screen: 1 to
// the right, -1 to the left. The painting stands on its look's side and the
// chibi on the other. The 位置 offsets the person sets by hand are kept as
// distances out (negative: in, towards the column and past it), so they mirror
// between looks painted on the right and on the left, and mean the same on
// both.
export const paintingOut = (look: Look): 1 | -1 => (look.side === 'right' ? 1 : -1)
export const chibiOut = (look: Look): 1 | -1 => (look.side === 'right' ? -1 : 1)

// A CSS translateX for the painting's group that puts its face HOME out from
// the column's edge on the painting's side (in the 1920 px window it was laid
// out for, the middle of the gap between the column and the panel); the
// picture is laid out at min(100vh, aspect * 100vw) tall. (xiaoke-look.) Two
// bounds hold it: the face keeps MARGIN clear of that panel (which is opaque),
// and in a window much wider than tall (21:9, 32:9) the face moves out towards
// the panel as far as needed for the painted square to reach the panel's edge,
// or the window's when the panel is closed, so the plain edge colours never
// show. The margin wins if the two ever cross (a window under about 270 px tall).
// `out` px set by hand move it on from there with no bound at all: past the
// window it is cut off, and where it leaves, paper shows (sceneSvg).
export function faceShift(look: Look, layout: Layout, out = 0): string {
  const { left: L, right: R } = layout
  const tall = `min(100vh, ${n(look.aspect * 100)}vw)`
  const j = n(reach(look))
  const by = out === 0 ? '' : plus(out * paintingOut(look))

  if (look.side === 'right') {
    // her place = the column's right edge + HOME.right = 50vw + (L - R + T) / 2 + HOME.right, from the window's right
    const c = (L - R + TRANSCRIPT) / 2 + HOME.right
    const k = n((1 - look.face.x) / look.aspect)

    const edge = R === 0 ? `-${j} * ${tall}` : `${-R}px - ${j} * ${tall}`

    return `translateX(calc(min(max(-50vw${plus(c)}, ${edge}), ${-R - MARGIN}px) + ${k} * ${tall}${by}))`
  }
  // her place = the column's left edge - HOME.left = 50vw + (L - R - T) / 2 - HOME.left
  const c = (L - R - TRANSCRIPT) / 2 - HOME.left
  const k = n(look.face.x / look.aspect)

  const edge = L === 0 ? `${j} * ${tall}` : `${L}px + ${j} * ${tall}`

  return `translateX(calc(max(min(50vw${plus(c)}, ${edge}), ${L + MARGIN}px) - ${k} * ${tall}${by}))`
}

// Where the picture spans in a window, in CSS px from its left edge, where its
// painted square spans, and where her face is: the same sums as faceShift,
// worked out for one size.
export function pictureSpan(
  look: Look,
  layout: Layout,
  width: number,
  height: number,
  out = 0,
): { from: number; to: number; face: number; painted: { from: number; to: number } } {
  const { left: L, right: R } = layout
  const tall = Math.min(height, look.aspect * width)
  const wide = tall / look.aspect
  const j = reach(look)
  const by = out * paintingOut(look)

  if (look.side === 'right') {
    const home = width / 2 + (L - R + TRANSCRIPT) / 2 + HOME.right
    const face = Math.min(Math.max(home, width - R - j * tall), width - R - MARGIN) + by
    const from = face - look.face.x * wide

    return { from, to: from + wide, face, painted: { from, to: from + tall } }
  }
  const home = width / 2 + (L - R - TRANSCRIPT) / 2 - HOME.left
  const face = Math.max(Math.min(home, L + j * tall), L + MARGIN) + by
  const from = face - look.face.x * wide

  return { from, to: from + wide, face, painted: { from: from + wide - tall, to: from + wide } }
}

// On a phone the painting is MOBILE_TALL of the screen's height tall, or as
// tall as the screen is wide when that is more, cut to its painted square: the
// square then always spans the screen's width, so neither the edge colours nor
// the fade towards the column (which a phone does not have) are seen, and the
// whole painting shows down to the fade at its foot.
export const MOBILE_TALL = 0.6

// Her face across the painted square, 0 at its left edge and 1 at its right.
const inSquare = (look: Look) => (look.side === 'right' ? look.face.x / look.aspect : (look.face.x - (1 - look.aspect)) / look.aspect)

const PICTURE = /<svg class="pic"[^>]*>/

// The picture's own viewBox: the master at twice its size, 3072 x 2048.
function pictureBox(look: Look): { wide: number; tall: number } {
  const box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(PICTURE.exec(look.scene)?.[0] ?? '')

  return box === null ? { wide: 3072, tall: 2048 } : { wide: Number(box[1]), tall: Number(box[2]) }
}

// The painted square's left edge in the picture's viewBox.
const squareFrom = (look: Look) => (look.side === 'right' ? 0 : pictureBox(look).wide - pictureBox(look).tall)

// The picture's own svg on a phone: its viewBox cut to the painted square (as
// tall as the master, at the master's left or right end), sliced to fill the
// width and MOBILE_TALL of the height, the square's middle in the screen's
// middle. Plain SVG attributes, so any renderer lays it out.
export function mobilePicture(look: Look): string {
  const { tall } = pictureBox(look)
  const x = squareFrom(look)

  return (
    `<svg class="pic" x="0" y="0" width="100%" height="${n(MOBILE_TALL * 100)}%" viewBox="${n(x)} 0 ${n(tall)} ${n(tall)}"` +
    ' preserveAspectRatio="xMidYMin slice" overflow="visible">'
  )
}

// And a CSS translateX that brings her face to the screen's middle, as far as
// the square still spans the screen's width. A renderer without CSS math drops
// it and keeps the square's middle in the screen's middle.
export function mobileShift(look: Look): string {
  const tall = `max(100vw, ${n(MOBILE_TALL * 100)}vh)`
  const d = n(0.5 - inSquare(look))

  return `translateX(clamp(calc(50vw - ${tall} / 2), calc(${d} * ${tall}), calc(${tall} / 2 - 50vw)))`
}

// The painting alone, cut to its painted square and nothing past it: the
// gallery's exhibit (gallery.ts). As on a phone the fade towards the column is
// left out, so the square shows whole; the particles and their motion stay,
// unless static mode holds everything still.
export function squareSvg(look: Look, isStill = false): string {
  const { tall } = pictureBox(look)
  const scene = isStill ? stillScene(look.scene) : look.scene

  return scene
    .replace(
      PICTURE,
      `<svg class="pic" x="0" y="0" width="100%" height="100%" viewBox="${n(squareFrom(look))} 0 ${n(tall)} ${n(tall)}"` +
        ' preserveAspectRatio="xMidYMid slice" overflow="hidden">',
    )
    .replace(FADE, '<g>')
}

// Where the painted square spans on a phone, and where her face is: the same
// sums as mobilePicture and mobileShift, worked out for one size.
export function mobileSpan(look: Look, width: number, height: number): { from: number; to: number; face: number; tall: number } {
  const tall = Math.max(width, MOBILE_TALL * height)
  const room = (tall - width) / 2
  const shift = Math.min(Math.max((0.5 - inSquare(look)) * tall, -room), room)
  const from = (width - tall) / 2 + shift

  return { from, to: from + tall, face: from + inSquare(look) * tall, tall }
}

// The chibi's size in CSS px for a pose at a standing height (of `set`'s drawing: Claude-chan's by default).
export function chibiSize(pose: Pose, tall: number, set: PoseSet = POSES): { width: number; height: number } {
  const { art, sits } = set[pose]
  const height = Math.round(sits ? tall * SITTING : tall)

  return { width: Math.round((height * art.width) / art.height), height }
}

// ` + 12px` or ` - 12px`, for a calc().
const plus = (value: number) => (value < 0 ? ` - ${n(-value)}px` : ` + ${n(value)}px`)

type Size = { width: number; height: number }

// Her place, out from the column's edge on her side: HOME, or the middle of her
// gap when that is nearer (a narrow window).
const homeOf = (onRight: boolean) => HOME[onRight ? 'right' : 'left']
// The column's edge on her side, from the window's middle; and half a gap's width, from a quarter of the window's.
const edgeOf = (layout: Layout, onRight: boolean) => (layout.left - layout.right + (onRight ? TRANSCRIPT : -TRANSCRIPT)) / 2
const halfGap = (layout: Layout) => (layout.left + layout.right + TRANSCRIPT) / 4

// Where the chibi stands, as a CSS transform: her feet near the window's foot,
// her middle at her place in the gap across the column from the painting, then
// `out` px further out as the person moved her (negative: in). She is always
// drawn at the height the person set. Where her gap is narrower than she is
// (in a narrow window she stands in its middle), or moved in, the conversation
// is drawn over her; past the window she is cut off. The transform takes her
// to her top left corner, with her half width and her height folded into its
// two lengths (written as short as it goes: every backdrop carries it, and the
// longest are near the app's limit).
export function chibiPlace(look: Look, layout: Layout, size: Size, out = 0): string {
  const onRight = look.side === 'left'
  const home = homeOf(onRight)
  const edge = edgeOf(layout, onRight)
  const half = halfGap(layout)
  const left = size.width / 2
  // her place, HOME out or the gap's middle, whichever is nearer the column, each side of the min or max moved alike
  const x = onRight
    ? `min(50vw${plus(edge + home + out - left)}, 75vw${plus(edge - half + out - left)})`
    : `max(50vw${plus(edge - home - out - left)}, 25vw${plus(edge + half - out - left)})`

  return `translate(${x}, calc(100vh - ${FOOT + size.height}px))`
}

// Where her feet stand in a window `width` CSS px wide: her middle. (The same
// sum as chibiPlace, for the tests and the scripts.)
export function chibiCentreAt(look: Look, layout: Layout, width: number, out = 0): number {
  const onRight = look.side === 'left'
  const edge = width / 2 + edgeOf(layout, onRight)
  const away = Math.min(homeOf(onRight), (width - layout.left - layout.right - TRANSCRIPT) / 4) + out

  return onRight ? edge + away : edge - away
}

const MOVER = '<g class="mv">'
// The fade over the painting's inner edge, towards the conversation's column.
const FADE = '<g mask="url(#mx)">'
// That fade's mask, as every scene writes it: over the whole picture.
const FADE_MASK = /<mask id="mx" maskUnits="userSpaceOnUse" x="0" y="0" width="[\d.]+" height="([\d.]+)">(<rect [^>]*\/>)<\/mask>/
// How far past the painted square its edge colours still run, fading out, in
// the picture's units (twice the master's px): about 48 CSS px in a 1080p window.
const SOFT_EDGE = 96

// The painting cut to its painted square: the plain edge colours that run on
// past it under a panel fade into paper within SOFT_EDGE, and nothing is drawn
// beyond. Moved in by hand from its edge, the painting leaves paper behind it
// rather than a band of those colours; moved out to the window's edge, it is
// whole up to that edge. (With no move the square reaches its panel or the
// window, so this is only drawn for a move.)
export function paintedOnly(look: Look, scene: string): string {
  const x = squareFrom(look)
  const { tall } = pictureBox(look)
  const isRight = look.side === 'right'
  // the edge colours' fade, from the square's outer edge outwards: clear there, opaque black (hidden) at its end
  const fade = isRight ? x + tall : x - SOFT_EDGE
  const turn = isRight ? '' : ' x1="1" x2="0"'

  return scene.replace(
    FADE_MASK,
    (_, high: string, rect: string) =>
      `<mask id="mx" maskUnits="userSpaceOnUse" x="${n(isRight ? x : fade)}" y="0" width="${n(tall + SOFT_EDGE)}" height="${high}">${rect}` +
      `<rect x="${n(fade)}" width="${SOFT_EDGE}" height="${high}" fill="url(#PE)"/></mask>` +
      `<linearGradient id="PE"${turn}><stop offset="0" stop-opacity="0"/><stop offset="1"/></linearGradient>`,
  )
}

// How far the person moved the painting and the chibi from their places (the
// 设置 panel's 位置 row), in CSS px out from the column (negative: in towards
// it). The desktop alone: a phone keeps its own layout.
export type Nudge = { painting: number; chibi: number }

export type SceneOptions = {
  surface: 'desktop' | 'mobile'
  layout: Layout
  nudge?: Nudge
  // absent: no chibi
  pose?: Pose
  tall?: number
  // which chibi, when the person picked one (absent: the look's own character's)
  cast?: Cast
  // how long the picture has been moving, in seconds: everything is drawn that far into its motion, so a
  // picture drawn again (another pose, a nudge) goes on from where the last one was instead of starting over
  phase?: number
  // whether she breathes, sways, blinks and swings
  isLive?: boolean
  // nothing moves at all (static mode): the particles rest where they are, she is drawn still, and the Svg
  // carries no animation, so the app takes it for a still picture
  isStill?: boolean
  // a phone's alone: a veil over the whole picture, in the look's tint, where no paper backs the words and the
  // glass (the whole session's) is left clear for the desktop
  veil?: { tint: string; opacity: number }
}

// A stylesheet with everything that moves taken out: keyframes, animation and
// transition rules, and the reduced-motion rule that only names them. What is
// left (a particle's colour, opacity, origin) draws it where it rests. Any
// animation text keeps the app treating the Svg as moving, so none may stay.
export function stillCss(css: string): string {
  let out = ''
  let at = 0

  while (at < css.length) {
    const open = css.indexOf('{', at)

    if (open < 0) {
      break
    }
    let depth = 1
    let end = open + 1

    while (end < css.length && depth > 0) {
      depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0
      end++
    }
    const head = css.slice(at, open).trim()
    const body = css.slice(open + 1, end - 1)

    at = end
    if (head.startsWith('@')) {
      if (/^@(-webkit-)?keyframes\b/i.test(head) || /prefers-reduced-motion/i.test(head)) {
        continue
      }
      const inner = stillCss(body)

      out += inner === '' ? '' : `${head}{${inner}}`
      continue
    }
    const kept = body.split(';').filter(rule => rule.trim() !== '' && !/^\s*(animation|transition)(-[a-z-]+)?\s*:/i.test(rule))

    out += kept.length === 0 ? '' : `${head}{${kept.join(';')}}`
  }

  return out
}

// A scene with every stylesheet made still (scenes move only through their styles).
export function stillScene(svg: string): string {
  return svg.replace(/<style>([\s\S]*?)<\/style>/g, (_, css: string) => {
    const still = stillCss(css)

    return still === '' ? '' : `<style>${still}</style>`
  })
}

// A picture's stylesheets `seconds` into their motion: every animation's start moved that much further back.
// The app draws a moving Svg in a frame of its own and loads a changed Svg anew, which starts each animation
// over; started this far back, the new picture is where the old one had got to. All move by the same amount,
// so they keep the beat they share (pace.ts).
export function aged(svg: string, seconds: number): string {
  if (!(seconds > 0)) {
    return svg
  }
  const back = (already: number) => `-${n(already + seconds)}s`

  return svg.replace(/<style>([\s\S]*?)<\/style>/g, (_, css: string) => {
    const moved = css
      .replace(/animation-delay:-([\d.]+)s/g, (_rule, delay: string) => `animation-delay:${back(Number(delay))}`)
      // a shorthand names no delay (a class after it may): its animation starts `seconds` back too
      .replace(/(animation:[\w-]+ [\d.]+s [\w-]+(?:\([^)]*\))?) infinite/g, (_rule, head: string) => `${head} ${back(0)} infinite`)

    return `<style>${moved}</style>`
  })
}

// The chibi as SVG markup, to lay over a scene's root, moved `out` px by hand: the look's own character's, or
// `pick`'s when the person chose one.
export function chibiSvg(look: Look, layout: Layout, pose: Pose, tall: number, isLive: boolean, out = 0, pick?: Cast): string {
  const sheet = sheetOf(standing(look, pick))
  const set = sheet.poses
  const { art } = set[pose]
  const size = chibiSize(pose, tall, set)
  // a little softer on dark paper, so she does not glare
  const dim = look.mode === 'dark' ? ' opacity="0.9"' : ''
  // moving, her drawing (#QA) is cut (#QM) wherever a piece swings, and each piece is a copy of it. Her ids are
  // upper case: the scene shares the Svg's one id space and url(#id) takes the first match, and scene ids are
  // lower case (detective's particles include a #qm)
  const drawn =
    isLive && art.anim ? `${art.anim.under}<g mask="url(#QM)"><g id="QA">${art.paths}</g></g>${art.anim.over}` : art.paths
  const body = `<svg width="${size.width}" height="${size.height}" viewBox="0 0 ${art.width} ${art.height}"${dim}>${drawn}</svg>`
  const live = isLive ? `<g class="cbs"><g class="cbb">${body}</g></g>` : body
  // her moving styles only when she moves (any animation text would keep a still Svg moving)
  const style = isLive ? `<style>${sheet.motion}</style>` : ''

  return `${style}<g class="cb" style="transform:${chibiPlace(look, layout, size, out)}">${live}</g>`
}

// A veil over the whole picture, last in its root, as an app lays its glass over a backdrop.
function veiled(svg: string, veil: { tint: string; opacity: number }): string {
  const end = svg.lastIndexOf('</svg>')

  return `${svg.slice(0, end)}<rect width="100%" height="100%" fill="${veil.tint}" opacity="${n(veil.opacity)}"/>${svg.slice(end)}`
}

// The whole backdrop: the painting moved so its face sits in its gap, and the
// chibi in the other gap, each then moved as far as the person nudged it (a
// painting nudged at all is drawn without the edge colours past its painted
// square). Phones have no panels:
// the painting is cut to its painted square
// around her face there (no fade towards a column), the chibi is left out, and
// a veil is laid over it where one is asked for.
// Should the two together pass the app's limit, the chibi is left out rather
// than the scene refused.
export function sceneSvg(look: Look, options: SceneOptions): { source: string; hasChibi: boolean } {
  const isStill = options.isStill === true
  const scene = isStill ? stillScene(look.scene) : look.scene

  if (options.surface !== 'desktop') {
    const picture = scene
      .replace(PICTURE, mobilePicture(look))
      .replace(FADE, '<g>')
      .replace(MOVER, `<g class="mv" style="transform:${mobileShift(look)}">`)
    const source = options.veil === undefined ? picture : veiled(picture, options.veil)

    return { source: isStill ? source : aged(source, options.phase ?? 0), hasChibi: false }
  }
  const nudge = options.nudge ?? { painting: 0, chibi: 0 }
  const moved = (nudge.painting === 0 ? scene : paintedOnly(look, scene)).replace(
    MOVER,
    `<g class="mv" style="transform:${faceShift(look, options.layout, nudge.painting)}">`,
  )

  if (options.pose === undefined) {
    return { source: isStill ? moved : aged(moved, options.phase ?? 0), hasChibi: false }
  }
  const end = moved.lastIndexOf('</svg>')
  const tall = options.tall ?? CHIBI_TALL
  const chibi = chibiSvg(look, options.layout, options.pose, tall, options.isLive !== false && !isStill, nudge.chibi, options.cast)
  const phase = isStill ? 0 : (options.phase ?? 0)
  const source = aged(`${moved.slice(0, end)}${chibi}${moved.slice(end)}`, phase)

  return source.length <= LIMIT ? { source, hasChibi: true } : { source: aged(moved, phase), hasChibi: false }
}
