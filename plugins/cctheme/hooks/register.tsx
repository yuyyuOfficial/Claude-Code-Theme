import type { EngineInterface, Register, ThemeResult, ThemeSetArgs, Timer } from 'claude-code'

import {
  CASTS,
  CAST_NAMES,
  CHIBI_REACH,
  CHIBI_TALL,
  chibiOut,
  paintingOut,
  poseFor,
  posesOf,
  sceneSvg,
  squareSvg,
  standing,
  type Activity,
  type Cast,
  type Nudge,
  type Pose,
} from './chibi'
import { EXHIBIT, GALLERY, GALLERY_TITLE, TRY_SECONDS, bySlot, stepLook, whenWords } from './gallery'
import { LANG_KEY, LANG_NAMES, LANG_WORDS, capital, langOf, langSaid, say, type Both, type Lang } from './lang'
import { DEFAULT_LOOK, DEFAULT_VEIL, LOOKS, VEIL_ON, altOf, findLook, lookArgs, titleOf, veilTint, type Look } from './looks'
import { CARD_LEVELS, CARD_NAMES, CARD_OFF, cardColor, cardKept, withCards, type CardLevel } from './paper'
import { MONTH_NAMES, SEASON_NAMES, SLOT_NAMES, formatOffset, localMoment, parseOffset, seasonOf, slotOf } from './schedule'
import { TONES, autoPool, heldPick, inCast, inTone, pickOther, slotDate, slotDay, slotRoll, stepWithin, type Tone } from './shuffle'

// CCTheme: painted looks of Claude-chan (the first ones after xiaoke-look),
// with a chibi Claude in the other gap. The look follows the clock (`auto`,
// which a new install starts in) or is pinned with /cctheme; the chibi
// follows the session: she thinks when a turn begins, writes while tools run,
// is pleased with herself when it ends, reads and has tea when nothing is
// going on, and nods off late at night. Settings live in this mod's store.
// Everything it shows is in Chinese, or in English once the person asks (lang.ts: /cctheme lang en, or the 设置
// panel's last row); the words typed after /cctheme work in both languages either way. Each command, and each value
// it takes, is one Chinese word and one English word: where the 设置 panel has a row for it, the English is the row's
// English label, but for lang (Language) and its en and zh, kept short.
const LOOK_KEY = 'look'
const AUTO = 'auto'
const AUTO_WORDS = ['自动', 'auto']
const LIST_WORDS = ['列表', 'list']
// Minutes east of UTC, when the person set it; else the runtime's own offset.
const TZ_KEY = 'tz'
const TZ_WORDS = ['时区', 'tz']
// The app's side panels are drawn opaque over the backdrop, and the app does not tell a mod whether they are open:
// the backdrop is laid out for both closed (chibi.ts), and where an open one covers the face or her, 位置 moves them.
const PANELS_CLOSED = { left: 0, right: 0 }
// How far the person moved the painting and the chibi from their places, in CSS
// px out from the column (chibi.ts: Nudge): the 设置 panel's 位置 row, whose
// arrows move them on the screen, or /cctheme 位置. Kept as out and in rather
// than left and right, so a look painted on the other side shows the same move
// mirrored: nearer its panel, or nearer the column, as before.
const NUDGE_KEYS: Record<keyof Nudge, string> = { painting: 'paintingNudge', chibi: 'chibiNudge' }
const NUDGE_WORDS = ['位置', 'position']
const PAINTING_WORDS = ['人物', 'painting']
const HOME_WORDS = ['归位', 'home']
const LEFTWARD_WORDS = ['左', 'left']
const RIGHTWARD_WORDS = ['右', 'right']
// How solid the veil over the picture behind the conversation is, 0 to 1: clear unless the person sets one.
const VEIL_KEY = 'veil'
const VEIL_WORDS = ['遮罩', 'veil']
// The chibi: shown or not, and her standing height in CSS px.
const CHIBI_KEY = 'chibi'
const TALL_KEY = 'tall'
const CHIBI_WORDS = ['q版', 'chibi']
// The characters (chibi.ts: Cast): whose paintings are shown, and which chibi
// stands in the gap, each chosen apart from the other with /cctheme 角色. With
// neither chosen, every painting is shown and the chibi is the painting's own
// character's. Kept by the character's tag, and said as CAST_NAMES spells her
// name, in any case.
const WHO_KEY = 'who'
const CAST_KEY = 'cast'
const CAST_WORDS = ['角色', 'cast']
const THEME_WORDS = ['主题', 'theme']
// Back to every character's looks (角色 主题 全部), and back to the look's own chibi (角色 Q版 跟随).
const ALL_WORDS = ['全部', 'all']
const FOLLOW_WORDS = ['跟随', 'follow']
// Whether this install has said once that it follows the clock, and by which clock.
const MET_KEY = 'met'
// Whether she follows the session (and breathes), or just reads.
const MOTION_KEY = 'motion'
const MOTION_WORDS = ['动作', 'motion']
// Static mode: nothing moves, neither the particles nor her (she still changes
// pose). The Svg then carries no animation at all, so the app draws it once as
// a still picture. Off by default.
const STILL_KEY = 'still'
const STILL_WORDS = ['静态', 'still']
const RESET_WORDS = ['重置', 'reset']
const DEMO_WORDS = ['轮播', 'demo']
// Auto's pick for the part of the day it is in (shuffle.ts): rolled at random
// from that part's group when it begins, or when the person asks for auto again.
const PICK_KEY = 'pick'
// Any look at random, pinned: /cctheme 随机, or the 随机 button.
const RANDOM_WORDS = ['随机', 'random']
// Every look in the list's order, one at a time, pinned, for going over them
// all: /cctheme 下一套, or the 下一套 button (Next); /cctheme 上一套, or the
// 上一套 button (Previous), goes back one.
const NEXT_WORDS = ['下一套', 'next']
const PREVIOUS_WORDS = ['上一套', 'previous']
// The range the looks are chosen from: every look, or the light or the dark
// ones alone (/cctheme 范围 浅色|深色|全部, or the 设置 panel).
// 随机, 下一套 and 上一套 keep to it; auto keeps to its part of the day first and to
// the range within that. A look named outright is shown whatever the range.
const TONE_KEY = 'tone'
const TONE_WORDS = ['范围', 'range']
const TONE_NAMES: Record<Tone, Both> = {
  all: { zh: '全部', en: 'All' },
  light: { zh: '仅浅色', en: 'Light' },
  dark: { zh: '仅深色', en: 'Dark' },
}
// A range's looks in a sentence: 浅色 and 深色, light and dark.
const TONE_WORD: Record<Exclude<Tone, 'all'>, Both> = {
  light: { zh: '浅色', en: 'light' },
  dark: { zh: '深色', en: 'dark' },
}
const TONE_SAYS: Record<Tone, string[]> = {
  all: ALL_WORDS,
  light: ['浅色', 'light'],
  dark: ['深色', 'dark'],
}
// The row of buttons above the prompt: shown unless hidden by its own 隐藏
// button or /cctheme 按钮 关; the right-click menu's 显示按钮栏 or
// /cctheme 按钮 开 brings it back.
const BUTTON_KEY = 'button'
const BUTTON_WORDS = ['按钮', 'button']
// The same in the desktop app's right-click menu: offered unless /cctheme 菜单 关. While the row is hidden, the menu
// keeps one row alone, 显示按钮栏, which brings the row and the menu's other rows back.
const MENU_KEY = 'menu'
const MENU_WORDS = ['菜单', 'menu']
// 文字底 (paper.ts): the look's own paper under the words, at a level, so the painting can stand clear behind
// them, with no veil. 中 by default; turned off, CARD_OFF is kept.
const CARD_KEY = 'card'
const CARD_WORDS = ['文字底', 'paper']
const CARD_SAYS: Record<CardLevel, string[]> = {
  faint: ['浅', 'faint'],
  medium: ['中', 'medium'],
  dense: ['深', 'dense'],
}
// 图库 (gallery.ts): a pane with every look, each part of the day on its line, and the one picked on show.
const GALLERY_WORDS = ['图库', 'gallery']
const ON_WORDS = ['开', 'on']
const OFF_WORDS = ['关', 'off']
// How many words each command takes after it, at most; a look's name takes none. A command given more does nothing
// and says which word is too many (tooManySays).
const ARITY: [string[], number][] = [
  [['', ...LIST_WORDS], 0],
  [AUTO_WORDS, 0],
  [RANDOM_WORDS, 0],
  [NEXT_WORDS, 0],
  [PREVIOUS_WORDS, 0],
  [GALLERY_WORDS, 0],
  [RESET_WORDS, 0],
  [DEMO_WORDS, 1],
  [TONE_WORDS, 1],
  [LANG_WORDS, 1],
  [CARD_WORDS, 1],
  [VEIL_WORDS, 1],
  [CHIBI_WORDS, 1],
  [MOTION_WORDS, 1],
  [STILL_WORDS, 1],
  [BUTTON_WORDS, 1],
  [MENU_WORDS, 1],
  [TZ_WORDS, 1],
  [NUDGE_WORDS, 2],
  [CAST_WORDS, 2],
]
// What one press of a 设置 row's − or + changes, and the ranges the settings
// take. Every scene is traced small enough for the chibi at any of them
// (TALL_MIN to TALL_MAX standing, wherever 位置 puts her).
const TALL_STEP = 20
const TALL_MIN = 120
const TALL_MAX = 480
const VEIL_STEP = 0.1
// One press of 位置's arrows: the painting is wide, the chibi small. Each is
// kept within its NUDGE_MAX either way, cut off past the window: the painting
// as far as is any use, the chibi as far as chibi.ts's CHIBI_REACH.
const NUDGE_STEP: Record<keyof Nudge, number> = { painting: 40, chibi: 20 }
const NUDGE_MAX: Record<keyof Nudge, number> = { painting: 1200, chibi: CHIBI_REACH }

const CHECK_MS = 10 * 60_000
// Every session reads the one store, so a look or a setting changed in one is every session's. A change is marked
// under REV_KEY with a token of its writer's own (put), and each session looks at the mark every SYNC_MS: moved by
// another session, it shows the look and the settings as they are now (followStore). Left to their own, two sessions
// would keep showing different looks; and the desktop app holds one light or dark for a whole page, taken from the
// session whose theme changed last, so a light look kept in one session after a dark one in another was drawn in the
// app's dark colours, and the other way round.
const REV_KEY = 'rev'
const SYNC_MS = 2000
// The mark can miss a change: another session's write made after this one read the mark and before it wrote its own
// (put) is marked by the other's mark, which this one's then writes over. So every FULL_MS each session also reads the
// whole store and follows anything in it other than what it took in (lookAgain). A look the app refused, whose set
// failed at the call, or that went without its cards for a reason other than the build's, is asked for again then, at
// waits that double from FULL_MS up to CHECK_MS while it keeps failing; a follow that failed part way (followStore) is
// tried again at the same waits.
const FULL_MS = 30_000
// What `/cctheme 重置` puts back to its default: every setting and the look. The language is not a setting of the
// looks, and stays.
const SETTING_KEYS = [LOOK_KEY, TZ_KEY, NUDGE_KEYS.painting, NUDGE_KEYS.chibi, VEIL_KEY, CHIBI_KEY, TALL_KEY, MOTION_KEY, STILL_KEY, PICK_KEY, BUTTON_KEY, MENU_KEY, TONE_KEY, WHO_KEY, CAST_KEY, CARD_KEY]
// Everything a session shows from the store: the settings, the look and the language.
const SHARED_KEYS = [...SETTING_KEYS, LANG_KEY]
// How often her pose is looked at again, and how long she stays pleased with
// herself after a turn before going back to her book.
const POSE_MS = 5_000
const PROUD_MS = 40_000
const DEMO_SECONDS = 6
// How long a toast with a few lines to read stays, where the app's own four seconds are too short: the first-run note
// (greet), and a store that cannot be read (cannotRead). A click takes it away sooner.
const NOTE_MS = 20_000
// How far into its motion a picture is drawn again at most (chibi.ts: aged). Past this it starts from the
// beginning once, which keeps the number short in every animation it is written into.
const PHASE_WRAP_MS = 10 * 60_000

type Get = (key: string) => Promise<unknown>

// A value of the store as text, to tell one from another: absent and null alike, as the store may keep a null.
const asText = (value: unknown): string => JSON.stringify(value ?? null)

// Every key a session shows, as the store has it now (held, lookAgain).
async function storeNow($: EngineInterface): Promise<Map<string, string>> {
  const now = new Map<string, string>()

  for (const key of SHARED_KEYS) {
    now.set(key, asText(await $.store.get(key)))
  }

  return now
}

// A value as this session last took the store in (held), unset where it never did.
function known(key: string): unknown {
  const text = held?.get(key)

  return text === undefined ? undefined : JSON.parse(text)
}

// The settings are read through this: the store as it is now, where a read that fails is its caller's to deal with; or,
// while the whole store is closed to this session (unreadable), what it knows, so there is still a look, a row and
// /cctheme.
const reader = ($: EngineInterface): Get => async key => (unreadable === undefined ? $.store.get(key) : known(key))

const asNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

// A number as a person types one: digits, with a sign or a decimal part if any.
// Number() alone takes nothing at all as 0, so a bare % or px would set one.
const asAmount = (text: string): number => (/^[+-]?\d+(\.\d+)?$/.test(text) ? Number(text) : Number.NaN)

type Settings = {
  nudge: Nudge
  veil: number
  // the veil a phone shows: a phone draws no 文字底, so where it is on and the person set no veil, VEIL_ON
  phoneVeil: number
  chibi: boolean
  tall: number
  motion: boolean
  still: boolean
  button: boolean
  menu: boolean
  tone: Tone
  // whose paintings, and which chibi: absent, every painting and the painting's own character
  who?: Cast
  cast?: Cast
  // 文字底's level: absent, off
  card?: CardLevel
}

// The veil when the person has set none: clear. Where the cards are on but this build of the app refused them,
// VEIL_ON stands in for them, so the words are never left bare on the painting.
const usualVeil = (card: CardLevel | undefined) => (card !== undefined && styleRefused ? VEIL_ON : DEFAULT_VEIL)

const toneOf = (value: unknown): Tone => (TONES.includes(value as Tone) ? (value as Tone) : 'all')

const castOf = (value: unknown): Cast | undefined =>
  typeof value === 'string' && Object.hasOwn(CAST_NAMES, value) ? (value as Cast) : undefined

// A character as a person names one: her name, in any case.
const castSaid = (said: string): Cast | undefined =>
  (Object.keys(CAST_NAMES) as Cast[]).find(cast => CAST_NAMES[cast].toLowerCase() === said.toLowerCase())

// What the chibi beside a look is called: Q 版 and her character's name; in English, chibi and her name.
const chibiName = (look: Look, pick?: Cast) =>
  say(lang, `Q 版 ${CAST_NAMES[standing(look, pick)]}`, `chibi ${CAST_NAMES[standing(look, pick)]}`)

// Auto unless a look is pinned: with nothing kept (a new install, or after 重置) the look follows the clock.
const followsClock = (stored: unknown) => typeof stored !== 'string' || stored === AUTO

// The settings as kept. Reading them reads the language too (lang), so whatever reads the settings and then says
// something says it in the language as it is now.
async function settings(get: Get): Promise<Settings> {
  const who = castOf(await get(WHO_KEY))
  const cast = castOf(await get(CAST_KEY))
  const card = cardKept(await get(CARD_KEY))
  const veil = asNumber(await get(VEIL_KEY))

  lang = langOf(await get(LANG_KEY))

  return {
    nudge: {
      painting: asNumber(await get(NUDGE_KEYS.painting)) ?? 0,
      chibi: asNumber(await get(NUDGE_KEYS.chibi)) ?? 0,
    },
    veil: veil ?? usualVeil(card),
    phoneVeil: veil ?? (card === undefined ? DEFAULT_VEIL : VEIL_ON),
    chibi: (await get(CHIBI_KEY)) !== false,
    tall: asNumber(await get(TALL_KEY)) ?? CHIBI_TALL,
    motion: (await get(MOTION_KEY)) !== false,
    still: (await get(STILL_KEY)) === true,
    button: (await get(BUTTON_KEY)) !== false,
    menu: (await get(MENU_KEY)) !== false,
    tone: toneOf(await get(TONE_KEY)),
    ...(who === undefined ? {} : { who }),
    ...(cast === undefined ? {} : { cast }),
    ...(card === undefined ? {} : { card }),
  }
}

// A write to the store, marked for the other sessions (REV_KEY): a fresh token, kept here as seen, so this session
// does not follow its own change. Had the mark moved since this session last looked, another session changed something
// meanwhile, and the next look here follows it. The value is also taken in with the rest (held), so the look at the
// whole store does not take this session's own write for another's.
async function put($: EngineInterface, key: string, value: unknown) {
  const before = await $.store.get(REV_KEY)

  await $.store.set(key, value)
  held?.set(key, asText(value))
  const rev = Math.random().toString(36).slice(2, 12)

  await $.store.set(REV_KEY, rev)
  if (before !== seenRev) {
    missedRev = true
  }
  seenRev = rev
}

// The looks the person's choices keep, in the list's order: the chosen character's paintings, then the range
// (each keeps every look when it would keep none).
async function inRange(get: Get): Promise<Look[]> {
  return inTone(inCast(Object.values(LOOKS), castOf(await get(WHO_KEY))), toneOf(await get(TONE_KEY)))
}

// Auto's group for a moment, narrowed to the range when the group has looks in it.
async function autoIds(get: Get, now: number): Promise<{ moment: ReturnType<typeof localMoment>; pool: string[] }> {
  const moment = localMoment(now, await offsetOf(get, now))
  const pool = inTone(inCast(autoPool(moment, Object.values(LOOKS)), castOf(await get(WHO_KEY))), toneOf(await get(TONE_KEY))).map(look => look.id)

  return { moment, pool }
}

async function offsetOf(get: Get, now: number): Promise<number> {
  return asNumber(await get(TZ_KEY)) ?? -new Date(now).getTimezoneOffset()
}

type Choice = { look: Look; isAuto: boolean }

const fallback = () => LOOKS[DEFAULT_LOOK]!

// The look to show now. Auto mode is where a new install starts (followsClock): the look is
// then the pick held for this part of
// the day; when the part has just begun there is none, so one is rolled from
// its group (in the range, when the group has looks in it) and kept, and every
// session and check until the next part agrees. The roll is the part's own
// (slotRoll), so sessions that find no pick at the same moment agree at once,
// and one the store does not take is shown all the same: it is rolled again as
// it was at the next look.
async function chosen($: EngineInterface, now: number): Promise<Choice> {
  const get = reader($)
  const stored = await get(LOOK_KEY)

  if (followsClock(stored)) {
    const { moment, pool } = await autoIds(get, now)

    if (pool.length === 0) {
      return { look: fallback(), isAuto: true }
    }
    const previous = await get(PICK_KEY)
    const held = heldPick(previous, moment, pool)

    if (held !== undefined) {
      return { look: LOOKS[held]!, isAuto: true }
    }
    // Different sessions can have different screens, especially after sleep.
    // Exclude the shared last pick so every session rolls over the same pool.
    const last = typeof previous === 'object' && previous !== null && 'id' in previous ? previous.id : undefined
    const at = slotDay(moment)
    const id = pickOther(pool, typeof last === 'string' ? last : undefined, slotRoll(at))

    // not while the store cannot be read: it may hold a pick this session does not know of
    if (unreadable === undefined) {
      await put($, PICK_KEY, { id, ...at }).catch(error => $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' }))
    }

    return { look: LOOKS[id]!, isAuto: true }
  }
  return { look: findLook(stored as string) ?? fallback(), isAuto: false }
}

// The part of the day a moment counts as, with its season: the small hours are still the night before's, and its
// season's (shuffle.ts: slotDate).
function periodOf(m: ReturnType<typeof localMoment>): Both {
  const season = SEASON_NAMES[seasonOf(slotDate(m).month)]
  const slot = SLOT_NAMES[slotOf(m.hour)]

  return { zh: `${season.zh}季·${slot.zh}`, en: `${slot.en} in ${season.en}` }
}

// The clock auto goes by, in pieces: `at`, the date and time; `zone`, the offset and whether the person set it;
// `time`, the two together; `period`, the part of the day and season it counts as.
type Clock = { at: Both; zone: Both; time: Both; period: Both }

async function clockOf(get: Get, now: number): Promise<Clock> {
  const offset = await offsetOf(get, now)
  const m = localMoment(now, offset)
  const hhmm = `${String(m.hour).padStart(2, '0')}:${String(m.minute).padStart(2, '0')}`
  const isSet = asNumber(await get(TZ_KEY)) !== undefined
  const at = { zh: `${m.month} 月 ${m.date} 日 ${hhmm}`, en: `${hhmm} on ${m.date} ${MONTH_NAMES[m.month - 1]}` }

  return {
    at,
    zone: {
      zh: `${formatOffset(offset)}（${isSet ? '手动' : '跟随系统'}）`,
      en: `${formatOffset(offset)} (${isSet ? 'set by hand' : 'the system\'s'})`,
    },
    time: {
      zh: `${at.zh}（${formatOffset(offset)}${isSet ? '，手动' : ''}）`,
      en: `${at.en} (${formatOffset(offset)}${isSet ? ', set by hand' : ''})`,
    },
    period: periodOf(m),
  }
}

// The settings, one line each under the list: what each is now, and nothing more. `chibi`: what the chibi on screen
// is called (chibiName).
function settingLines(s: Settings, chibi: string): string[] {
  const onOff = (isOn: boolean) => (isOn ? say(lang, '开', 'on') : say(lang, '关', 'off'))

  return [
    say(lang, `范围　${TONE_NAMES[s.tone].zh}`, `Range: ${TONE_NAMES[s.tone].en.toLowerCase()}`),
    say(lang, `位置　人物 ${away(s.nudge.painting)}，${chibi} ${away(s.nudge.chibi)}`, `Position: painting ${away(s.nudge.painting)}, ${chibi} ${away(s.nudge.chibi)}`),
    say(lang, `Q 版　${s.chibi ? `开，站高 ${s.tall}px` : '关'}`, `Chibi: ${s.chibi ? `on, ${s.tall} px tall` : 'off'}`),
    say(
      lang,
      `角色　主题 ${s.who === undefined ? '全部' : `只看 ${CAST_NAMES[s.who]}`}，Q 版 ${s.cast === undefined ? '跟随主题' : `固定 ${CAST_NAMES[s.cast]}`}`,
      `Cast: looks of ${s.who === undefined ? 'every character' : `${CAST_NAMES[s.who]} alone`}, the chibi ${s.cast === undefined ? 'follows the look' : `always ${CAST_NAMES[s.cast]}`}`,
    ),
    say(lang, `动作　${onOff(s.motion)}`, `Motion: ${onOff(s.motion)}`),
    say(lang, `静态　${onOff(s.still)}`, `Still: ${onOff(s.still)}`),
    say(lang, `文字底　${s.card === undefined ? '关' : CARD_NAMES[s.card].zh}`, `Paper: ${s.card === undefined ? 'off' : CARD_NAMES[s.card].en.toLowerCase()}`),
    say(
      lang,
      `遮罩　${Math.round(s.veil * 100)}%`,
      `Veil: ${Math.round(s.veil * 100)} %`,
    ),
    say(lang, `按钮　${onOff(s.button)}`, `Button: ${onOff(s.button)}`),
    say(lang, `菜单　${onOff(s.menu)}`, `Menu: ${onOff(s.menu)}`),
  ]
}

// /cctheme and /cctheme 列表: every look, a row each as in English (id, title, light or dark, when), the clock auto
// goes by, then the settings, with one line on how to change them and the way to the other language.
function listText(choice: Choice, s: Settings, clock: Clock): string {
  const rows = Object.values(LOOKS).map(look => {
    const mark = look.id === choice.look.id ? '●' : '○'
    const { slot, seasons } = look.when

    return say(
      lang,
      `${mark} ${look.id.padEnd(10)} ${look.title}（${look.mode === 'dark' ? '深色' : '浅色'}，${SLOT_NAMES[slot].zh}${seasons === undefined ? '' : `·${seasons.map(each => SEASON_NAMES[each].zh).join('')}`}）`,
      `${mark} ${look.id.padEnd(10)} ${look.en.title} (${look.mode}, ${SLOT_NAMES[slot].en}${seasons === undefined ? '' : `, ${seasons.map(each => SEASON_NAMES[each].en).join(', ')}`})`,
    )
  })
  const auto = choice.isAuto ? '●' : '○'

  return [
    refused
      ? say(lang, `CCTheme 主题（「${choice.look.title}」未显示）：`, `CCTheme looks (“${choice.look.en.title}” is not shown):`)
      : say(lang, 'CCTheme 主题：', 'CCTheme looks:'),
    ...rows,
    '',
    say(
      lang,
      `${auto} auto       按时段随机换（默认）。现在 ${clock.time.zh}，${clock.period.zh}`,
      `${auto} auto       A random look for each part of the day (default). It is ${clock.time.en}, ${clock.period.en}`,
    ),
    '',
    say(
      lang,
      '换一套：/cctheme <id 或中文名>，比如 /cctheme spring 或 /cctheme 樱花；/cctheme 图库 看大图和中文名',
      'Switch: /cctheme <id>, for example /cctheme spring; /cctheme gallery shows each look large',
    ),
    ...settingLines(s, chibiName(choice.look, s.cast)),
    say(
      lang,
      '改设置：/cctheme <设置> <值>，比如 /cctheme 时区 +8；/cctheme 重置 恢复默认',
      'Change a setting: /cctheme <setting> <value>, for example /cctheme tz +8; /cctheme reset restores the defaults',
    ),
    // the way to the other language, written for the one who needs it
    say(lang, 'English: /cctheme lang en', 'Chinese: /cctheme lang zh'),
  ].join('\n')
}

// A nudge in words, as kept: out towards the window's edge, or in towards the column.
function away(px: number): string {
  return px === 0
    ? say(lang, '原位', 'in place')
    : px > 0
      ? say(lang, `朝窗口边 ${px}px`, `${px} px towards the window's edge`)
      : say(lang, `朝对话栏 ${-px}px`, `${-px} px towards the conversation`)
}

// The same as the screen shows it for one look: 左 40px or 右 40px of its place. In English a reply says 40 px left;
// the 设置 panel's 位置 row, with less room, says −40 px (`isShort`), as wide as the Chinese or narrower.
function onSide(px: number, isShort = false): string {
  if (px === 0) {
    return say(lang, '原位', 'in place')
  }
  const far = Math.abs(px)

  return say(lang, `${px > 0 ? '右' : '左'} ${far}px`, isShort ? `${px > 0 ? '+' : '−'}${far} px` : `${far} px ${px > 0 ? 'right' : 'left'}`)
}

// How far right on the screen a nudge kept as out moves a look's painting or chibi.
const screenward = (look: Look, what: keyof Nudge) => (what === 'painting' ? paintingOut(look) : chibiOut(look))

// A command given more words than it takes: the first one too many, and what the command takes.
function tooManySays(word: string, extra: string, takes: number): string {
  if (takes === 0) {
    return say(lang, `「${extra}」看不懂：/cctheme ${word} 后面不用写别的。`, `Can't make sense of “${extra}”: /cctheme ${word} takes nothing after it.`)
  }

  return takes === 1
    ? say(lang, `「${extra}」看不懂：/cctheme ${word} 后面只写一个值。`, `Can't make sense of “${extra}”: /cctheme ${word} takes one value.`)
    : say(lang, `「${extra}」看不懂：/cctheme ${word} 后面最多写两个词。`, `Can't make sense of “${extra}”: /cctheme ${word} takes two words at most.`)
}

// An on/off word's argument: none flips it.
function switchFrom(amount: string | undefined, current: boolean): boolean | string {
  if (amount === undefined) {
    return !current
  }
  const key = amount.toLowerCase()

  if (ON_WORDS.includes(key)) {
    return true
  }
  if (OFF_WORDS.includes(key)) {
    return false
  }

  return say(lang, `「${amount}」看不懂：写「开」或「关」。`, `Can't make sense of “${amount}”: write on or off.`)
}

// The interface's language (lang.ts) as last read from the store: settings() reads it with the rest, followStore when
// another session moved the mark, session.start before anything is said. Every text takes it from here.
let lang: Lang = 'zh'
// The language as this session last took it in whole (session.start, setLang, followStore), which the command's
// description is in: a render reads `lang` for itself, so this is what tells followStore that it changed.
let heard: Lang = 'zh'
// A look kept but not drawn here, and why: what each way of choosing one says then.
const keptOnly = (look: Look, reason: string | undefined) =>
  say(lang, `已记住「${look.title}」，但这里不显示主题：${reason}`, `Kept “${look.en.title}”, but no look is shown here: ${reason}`)
// A look named outright, or 换上 in the gallery: pinned, as it is in new sessions too.
const pinnedSays = (look: Look) => say(lang, `换成「${look.title}」，已固定。`, `Now “${look.en.title}”, pinned.`)

// What Claude Code says of a store file it cannot read (2.1.326 to 2.1.354): `store file <path> is malformed (<why>)`,
// or `is unreadable (<why>)` where the system will not let it. A malformed one stays so, every read and write of it
// refused, until the person deletes it; Claude Code then starts it anew, in open sessions too.
const STORE_FILE = /store file (.+) is (malformed|unreadable) \(/

// Why nothing can be read or kept, and the way out, with the file's path on a line of its own. In both languages where
// the store has never been read here: which one the person chose is in it too.
function unreadableSays(why: string): string {
  const [, path, how] = STORE_FILE.exec(why) ?? []
  const isDamaged = how === 'malformed'
  const lines: Both = isDamaged
    ? {
      zh: 'CCTheme 的设置文件坏了，读不出来，改了也存不下。删掉这个文件就能恢复，设置回到默认：',
      en: "CCTheme's settings file is damaged: it can't be read, and changes can't be kept. Delete this file to fix it; the settings go back to the defaults:",
    }
    : {
      zh: 'CCTheme 读不了自己的设置，改了也存不下：',
      en: "CCTheme can't read its settings, and changes can't be kept:",
    }

  return `${held === undefined ? `${lines.zh}\n${lines.en}` : lines[lang]}\n${isDamaged ? path : why}`
}

// Why a press or a command came to nothing.
function failedSays(why: string): string {
  return STORE_FILE.test(why) ? unreadableSays(why) : say(lang, `没做成：${why}`, `That didn't work: ${why}`)
}

// A Button's press: what it says is a toast, and so is why it failed, where it would have looked as if it did nothing.
const pressed = ($: EngineInterface, press: () => Promise<unknown>) => async () => {
  try {
    const says = await press()

    if (typeof says === 'string') {
      $.ui.toast(says)
    }
  } catch (error) {
    $.ui.toast(failedSays(String(error)))
  }
}

// /cctheme 语言 with nothing after it, or a word it does not know: which language is on and the way to the other, in
// both languages, the one on first; the other line is for whoever cannot read this one.
function langUsage(amount: string | undefined): string {
  const lines: Both = {
    zh: `${amount === undefined ? '' : `「${amount}」看不懂。`}语言：${lang === 'en' ? '英文。换成中文：/cctheme 语言 中文' : '中文。换成英文：/cctheme 语言 英文'}`,
    en: `${amount === undefined ? '' : `Can't make sense of “${amount}”. `}Language: ${lang === 'en' ? 'English. For Chinese: /cctheme lang zh' : 'Chinese. For English: /cctheme lang en'}`,
  }

  return lang === 'en' ? `${lines.en}\n${lines.zh}` : `${lines.zh}\n${lines.en}`
}

// What the typeahead and /help say of /cctheme, one line, in the language of the interface. In Chinese the way to
// English comes first, in both languages, where a line cut short still shows it; in English, the way back.
const DESCRIPTION: Both = {
  zh: 'CCTheme 主题（English: /cctheme lang en）：/cctheme 列表 看全部主题和设置，/cctheme <名字> 换一套，/cctheme 自动 按时段随机换，/cctheme 图库 看大图',
  en: 'CCTheme looks (Chinese: /cctheme lang zh): /cctheme list shows every look and setting, /cctheme <name> pins one, /cctheme auto follows the time of day, /cctheme gallery shows them large',
}

// The command described again once the language changes (a name registered again is replaced). Not waited for, so
// a command under way never waits on its own name; a refusal is only logged.
function describeAgain($: EngineInterface) {
  $.command.register({ name: 'cctheme', description: DESCRIPTION[lang] }).catch(error => $.ui.log(`CCTheme: ${String(error)}`))
}

// The last requested look. Keep it for navigation even when the host refuses it.
let shown: string | undefined
// Whether the app refused that look outright: not drawn, and not kept to draw
// once a desktop app attaches (then it stands, with a request id). Auto's
// check then asks for it again, where it would otherwise take it as shown.
let refused = false
// /cctheme demo: every look in turn, for a recording; nothing is stored. Its timer runs while it does (startDemo).
let demo: { ids: string[]; index: number; nextAt: number; stepMs: number } | undefined
let demoTimer: Timer | undefined
// What the session is doing, as far as she can tell, and since when she is pleased.
let activity: Activity = 'idle'
let proudUntil = 0
// The pose on the desktop's page, so the ticker asks for a redraw only when it changes; undefined while she is
// not drawn there. The ticker sets it to the pose it asks for, so with no desktop left to draw it (a phone alone
// shows no chibi) each change of pose is asked for once, not every five seconds.
let drawn: Pose | undefined
// When the picture began to move, and per surface the last picture drawn with how far into its motion it was
// drawn. The app loads a changed Svg anew, which would start every particle and her breath over at each change
// of pose; a picture that differs from the last is drawn as far in as the time since (chibi.ts: aged), so it
// goes on where the last one was. The same picture again is drawn exactly as before, so nothing is loaded.
let born: number | undefined
const lastDrawn = new Map<string, { key: string; phase: number }>()
// 文字底's level on screen: the one the last theme that stands (drawn, or waiting for an app to attach) was set for,
// kept here so the rows it wraps (a command's output, a summary of the model's words, the row above the prompt) match
// the screen and are drawn without a store read each. A level whose theme the app refused is kept in the store all the
// same, and comes with the next theme that stands. Whether this build of the app refused a theme with a style, which
// an older one does: then every look is set without one, and the cards wait for a build that takes it. And whether the
// last set that stands meant to have the cards and went without them for another reason (setTheme).
let card: CardLevel | undefined
let styleRefused = false
let cardsFailed = false
// 试看 (the gallery's): a look shown for now in this session alone, nothing stored, until it ends (its time is up,
// it is ended, or a look is chosen). `token` tells one trial from the next, so an old one's timer ends nothing.
let trial: { look: Look; token: number } | undefined
let trialCount = 0
let trialTimer: Timer | undefined
// 图库: the look picked in the gallery's list.
let galleryPick: string | undefined
// The other sessions' changes (REV_KEY): the mark as this session last took it in, whether another session moved it
// before a write of this one's (so the next look follows anyway), and whether a look at it is under way.
let seenRev: unknown
let missedRev = false
let isFollowing = false
// A follow that failed part way (followStore): the mark it was for, when it is tried again, and the wait before that.
let failed: { rev: unknown; at: number; wait: number } | undefined
// The store as this session last took it in (followStore), its own writes since put in (put): each key's value as
// text, absent and null alike. Taken as the session starts, before its first look is chosen, so nothing another
// session writes meanwhile is in it; undefined until then, and where the store could not be read then.
let held: Map<string, string> | undefined
// Why the store cannot be read, as Claude Code says it, and whether the person has been told (cannotRead); undefined
// while it can. Its file is damaged, or closed to this session, and until that is put right every read and every write
// fails. followStore goes on asking every SYNC_MS, and takes the store in whole once it answers.
let unreadable: string | undefined
let isToldUnreadable = false
// Whether the first-run note is still to be said here (greet): this install has said none yet (MET_KEY).
let isNew = false
// A set this session still owes the screen: the last one failed at the call, or went without the cards for a reason
// other than the build's (show). With `refused`, what retry asks for again, and when next, and how long it waits
// after that.
let owed = false
let retryAt = 0
let retryMs = FULL_MS
// The theme as last set here, as text, with what the app answered: a session following another's change sets its
// theme again only when it differs, so a setting that changes no theme (her height, the row) asks the app for nothing.
let lastTheme: { text: string; result: ThemeResult } | undefined

// A theme built for the veil kept, with the cards when they are on. A build that takes no style refuses the whole
// set: the look is then set again without it, under VEIL_ON in their place (unless the person set a veil), and
// the cards wait (said once, in the debug log alone: they are on by default, so the person may never have asked for
// them, and 文字底 says it when they do). Only a refusal that names the style as an attribute the build does not take
// (styleRefusal), with the same theme without the cards then drawn or waiting, is taken for that. Any other failure
// was not about the cards: this one set goes without them, and the cards are owed (show), so retry asks for them
// again. One that refuses the theme without the cards too goes up to the caller, which says it. The cards' level the
// screen has (card), and whether it has them, change only with a theme that is drawn or waits: one the app refuses
// outright leaves the screen, and the rows' paper (withoutCards), as they were. `onlyIfChanged`: not again when the
// same theme stands, drawn or waiting.
async function setTheme($: EngineInterface, argsFor: (veil: number) => ThemeSetArgs, look: Look, onlyIfChanged = false) {
  const get = reader($)
  const level = cardKept(await get(CARD_KEY))
  const veil = asNumber(await get(VEIL_KEY)) ?? usualVeil(level)
  const args = level === undefined || styleRefused ? argsFor(veil) : withCards(argsFor(veil), look, level)
  const text = JSON.stringify(args)

  if (onlyIfChanged && lastTheme !== undefined && stands(lastTheme.result) && lastTheme.text === text) {
    card = level

    return lastTheme.result
  }
  if (level === undefined || styleRefused) {
    const result = await $.theme.set(args)

    if (stands(result)) {
      card = level
    }

    return keep(text, result)
  }
  try {
    const result = await $.theme.set(args)

    if (stands(result)) {
      card = level
      cardsFailed = false
    }

    return keep(text, result)
  } catch (error) {
    const plain = argsFor(asNumber(await get(VEIL_KEY)) ?? VEIL_ON)
    const result = await $.theme.set(plain)

    if (stands(result)) {
      card = level
      cardsFailed = true
    }
    if (styleRefusal(error) && stands(result)) {
      styleRefused = true
      $.ui.log(
        say(
          lang,
          `CCTheme: 这个版本的桌面版还不支持文字底，先不带它显示（${String(error)}）`,
          `CCTheme: this version of the desktop app doesn't take the paper yet, so the look is shown without it (${String(error)})`,
        ),
        { to: 'debug' },
      )
    } else {
      $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
    }

    return keep(JSON.stringify(plain), result)
  }
}

// What a build older than the cards says to a theme with a style: that it does not know the attribute (2.1.326:
// 'theme.set does not know the attribute "style": this build takes backdrop, overrideColorScheme, colors').
const styleRefusal = (error: unknown) => /\bstyle\b/.test(String(error)) && /\battribute\b/i.test(String(error))

// Whether the screen is without the cards the person has on: the build takes none, or the last set that stands failed
// with them. Then no row is laid on paper the screen does not show.
const withoutCards = () => card !== undefined && (styleRefused || cardsFailed)

// A theme the app drew, or keeps to draw once a desktop app attaches: not one it refused outright.
const stands = (result: ThemeResult) => result.isDrawn || result.requestId !== undefined

function keep(text: string, result: ThemeResult): ThemeResult {
  lastTheme = { text, result }

  return result
}

// The look set as the one on screen. A set that fails at the call, that the app refuses outright, or that goes
// without the cards for a reason other than the build's, is owed: retry asks for the look chosen then again
// (lookAgain); one that is drawn whole, or waits for an app to attach, settles it.
async function show($: EngineInterface, look: Look, onlyIfChanged = false) {
  let set: ThemeResult

  try {
    set = await setTheme($, veil => lookArgs(look, veil, lang), look, onlyIfChanged)
  } catch (error) {
    owed = true
    throw error
  }
  owed = withoutCards() && !styleRefused
  shown = look.id
  refused = !set.isDrawn && set.requestId === undefined
  if (!refused && !owed) {
    retryAt = 0
    retryMs = FULL_MS
  }
  endTrialTimer()
  trial = undefined
  // the row above the prompt names the look and marks auto: drawn again with it, since 下一套 and 上一套
  // change the look without anything else asking for a redraw of the row
  $.ui.invalidate('ui.render')

  return set
}

// The look whose paper and colours are on screen: a trial's, or the look shown.
function lookOnScreen(): Look | undefined {
  if (trial !== undefined) {
    return trial.look
  }

  return shown === undefined ? undefined : LOOKS[shown]
}

function endTrialTimer() {
  trialTimer?.cancel()
  trialTimer = undefined
}

// The demo ends (a look asked for, a reset, its last look, a trial, /cctheme demo again), and its timer with it.
function endDemo() {
  demo = undefined
  demoTimer?.cancel()
  demoTimer = undefined
}

// The demo starts: the next look every `stepMs`, then the look chosen by then. A timer runs until it is cancelled or
// the module reloads, wherever it was started, so this one is started with the demo and ends with it.
function startDemo($: EngineInterface, run: NonNullable<typeof demo>) {
  endDemo()
  demo = run
  demoTimer = $.clock.every(1000, async () => {
    const now = await $.clock.now()

    // a look chosen by hand, a reset or a new demo ended this run while the clock was read: its step is void
    if (demo !== run || now < run.nextAt) {
      return
    }
    run.index += 1
    const id = run.ids[run.index]

    if (id === undefined) {
      endDemo()
      try {
        await showChosen($)
      } catch (error) {
        $.ui.log(`CCTheme: ${String(error)}`)
      }

      return
    }
    // the next step counted from when this one was due, so a late tick does not push every step after it later; after
    // a long gap (the computer asleep), from now
    run.nextAt += run.stepMs
    if (run.nextAt <= now) {
      run.nextAt = now + run.stepMs
    }
    // a step not shown is passed over: the next comes all the same, and the end gives the screen back
    try {
      await show($, LOOKS[id]!)
    } catch (error) {
      $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
    }
  })
}

// A trial's theme: its look's own, as show sets it, but not taken for the look shown.
async function drawTrial($: EngineInterface, look: Look, onlyIfChanged = false) {
  return setTheme($, veil => lookArgs(look, veil, lang), look, onlyIfChanged)
}

// The first-run note. A new install follows the clock, and a mod is not told the person's time zone: it has the clock of
// wherever the session runs, which for a session in the cloud is not theirs. So it says once which time it goes by, and
// how to set that right; in Chinese, with the way to English on a line of its own. It waits until the desktop app has
// drawn the backdrop (lastDrawn), so there is someone to read it, and what it is about is on the screen: a `claude -p`
// run draws none, and leaves the note to the first session that does. A look pinned by then follows no clock, and
// another session may have said it meanwhile: then nothing is said.
async function greet($: EngineInterface) {
  if (!isNew || !lastDrawn.has('desktop')) {
    return
  }
  isNew = false
  try {
    const get = reader($)

    if ((await get(MET_KEY)) === true) {
      return
    }
    // kept before it is said, so no other session says it too; one that cannot be kept is said all the same
    await put($, MET_KEY, true).catch(error => $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' }))
    if (!followsClock(await get(LOOK_KEY))) {
      return
    }
    const clock = await clockOf(get, await $.clock.now())

    $.ui.toast(
      say(
        lang,
        `CCTheme 跟着时间换主题，现在按 ${clock.time.zh}算，${clock.period.zh}。时间不对就设时区：/cctheme 时区 +8\nEnglish: /cctheme lang en`,
        `CCTheme follows the time of day: it is ${clock.time.en}, ${clock.period.en}. If that is wrong, set your time zone: /cctheme tz +8`,
      ),
      { timeoutMs: NOTE_MS },
    )
  } catch (error) {
    $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
  }
}

// The store did not answer a read of its mark (session.start, followStore): from here on the settings are those this
// session knows (reader), and whatever failed to draw without them is asked for again. Once is let pass, since a file
// can be busy for a moment; the second time running, SYNC_MS on, the person is told: a line in the transcript, where
// the file's path can be copied, and a toast. Told once, until the store has been read again.
function cannotRead($: EngineInterface, error: unknown) {
  const isAgain = unreadable !== undefined

  unreadable = String(error)
  if (!isAgain) {
    $.ui.log(`CCTheme: ${unreadable}`, { to: 'debug' })
    $.ui.invalidate('ui.render')
  } else if (!isToldUnreadable) {
    isToldUnreadable = true
    $.ui.log(unreadableSays(unreadable))
    $.ui.toast(unreadableSays(unreadable), { timeoutMs: NOTE_MS })
  }
}

// Another session moved the store's mark (REV_KEY): this one shows the look and the settings as they are now. A trial
// here stays, drawn again with them; the demo keeps the screen until it ends, and shows what is chosen then. Every
// drawing is asked again (the row, the panes, the backdrop: her height, her place), and the theme set only if it changed.
// The mark and the store are taken in only once all that is done. A follow that fails part way (a read, the set) leaves
// them as they were and is tried again whole: at once for a newer mark, else at waits that double from FULL_MS up to
// CHECK_MS while it keeps failing (the first failure said, the rest in the debug log alone). A mark that cannot be read
// is no follow that failed: it is asked for again at the next look, and the first to answer is followed whole.
async function followStore($: EngineInterface) {
  if (isFollowing) {
    return
  }
  isFollowing = true
  let rev: unknown

  try {
    try {
      rev = await $.store.get(REV_KEY)
    } catch (error) {
      cannotRead($, error)

      return
    }
    if (unreadable !== undefined) {
      unreadable = undefined
      isToldUnreadable = false
      missedRev = true
      failed = undefined
    }
    if (rev === seenRev && !missedRev) {
      return
    }
    if (failed !== undefined && failed.rev === rev && (await $.clock.now()) < failed.at) {
      return
    }
    const taken = await storeNow($)
    // the language too, before anything is drawn: the palette's name is in it. Changed since this session last took
    // it in, the command is described again (a render may have read it since, but registers nothing)
    const before = heard

    lang = langOf(await $.store.get(LANG_KEY))
    heard = lang
    if (heard !== before) {
      describeAgain($)
    }
    if (demo !== undefined) {
      // the demo's next look takes the palette's name in it; the row, now
      if (heard !== before) {
        $.ui.invalidate('ui.render')
      }
    } else if (trial !== undefined) {
      await drawTrial($, trial.look, true)
      $.ui.invalidate('ui.render')
    } else {
      await show($, (await chosen($, await $.clock.now())).look, true)
    }
    seenRev = rev
    missedRev = false
    held = taken
    failed = undefined
  } catch (error) {
    const wait = failed === undefined ? FULL_MS : Math.min(failed.wait * 2, CHECK_MS)

    if (failed === undefined) {
      $.ui.log(`CCTheme: ${String(error)}`)
    } else {
      $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
    }
    failed = { rev, at: (await $.clock.now()) + wait, wait }
  } finally {
    isFollowing = false
  }
}

// Every FULL_MS: the whole store against what this session took in (held), else what it owes the screen (retry). A
// change the mark missed is followed as a moved mark is (followStore), and only then: a session whose store is as it
// took it in, and that owes nothing, asks the app for nothing. One that has not taken the store in (it could not be
// read) follows it whole; while it cannot be read, there is nothing to look at (followStore asks for it).
async function lookAgain($: EngineInterface) {
  if (isFollowing) {
    return
  }
  try {
    if (unreadable === undefined) {
      const now = await storeNow($)

      if (held === undefined || [...now].some(([key, text]) => held?.get(key) !== text)) {
        missedRev = true
        await followStore($)

        return
      }
    }
    await retry($)
  } catch (error) {
    $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
  }
}

// What the screen is owed (show), or a first look never set, asked for again: the look chosen now, not the one that
// failed, at waits that double from FULL_MS up to CHECK_MS while it keeps failing (each failure in the debug log
// alone). A look waiting for an app to attach is not owed: it draws once one does. A trial or the demo keeps the
// screen; it shows the look chosen then when it ends.
async function retry($: EngineInterface) {
  if (!(refused || owed || shown === undefined) || demo !== undefined || trial !== undefined) {
    return
  }
  const now = await $.clock.now()

  if (now < retryAt) {
    return
  }
  try {
    await show($, (await chosen($, now)).look)
  } catch (error) {
    $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
  }
  if (refused || owed) {
    retryAt = now + retryMs
    retryMs = Math.min(retryMs * 2, CHECK_MS)
  }
}

// 试看: a look shown now for `seconds`, or until it is ended; the look shown before comes back after. It ends the demo.
// A trial already under way keeps its time until this one is drawn. If this one is not, that one is over too, or the
// demo is, and the look chosen now comes back at once: the app may still show the first trial's look, or the demo's,
// with nothing left to end it.
async function startTrial($: EngineInterface, look: Look, seconds: number) {
  const replaces = trial !== undefined || demo !== undefined

  endDemo()
  trialCount += 1
  const token = trialCount

  trial = { look, token }
  let set: ThemeResult

  try {
    set = await drawTrial($, look)
  } catch (error) {
    await notTried($, token, replaces)
    throw error
  }
  // refused outright (not one waiting for an app to attach): nothing is on trial, and the look on screen stays, so
  // the row does not say 试看 and a change of veil or paper draws that look, not this one
  if (!stands(set)) {
    await notTried($, token, replaces)
    $.ui.invalidate('ui.render')

    return set
  }
  // ended or replaced while the app answered: nothing of this one is left to time
  if (trial?.token !== token) {
    return set
  }
  endTrialTimer()
  trialTimer = $.clock.after(seconds * 1000, () => {
    if (trial?.token === token) {
      endTrial($).catch(error => $.ui.log(`CCTheme: ${String(error)}`))
    }
  })
  $.ui.invalidate('ui.render')

  return set
}

// A trial the app did not draw: nothing of it is on trial. The trial or the demo it took the place of is over as well,
// and the look chosen now is shown again; a failure there is only logged, the caller says this one's. What was done
// while the app answered stands: a look chosen ended this trial, and another trial has a newer token.
async function notTried($: EngineInterface, token: number, replaces: boolean) {
  if (trial?.token !== token) {
    return
  }
  trial = undefined
  if (replaces) {
    try {
      await endTrial($)
    } catch (error) {
      $.ui.log(`CCTheme: ${String(error)}`)
    }
  }
}

// The look chosen now (auto's, or the one pinned), shown again where a trial, the demo or 重置 gives the screen back.
// Should reading the choice fail, or the set, the screen is owed it, and retry asks for the look chosen then, at its
// waits: a trial's look or the demo's is never left on screen with nothing left to end it.
async function showChosen($: EngineInterface): Promise<{ look: Look; set: ThemeResult }> {
  try {
    const { look } = await chosen($, await $.clock.now())

    return { look, set: await show($, look) }
  } catch (error) {
    owed = true
    throw error
  }
}

// The end of a trial: the look chosen now is shown again (showChosen).
async function endTrial($: EngineInterface) {
  endTrialTimer()
  trial = undefined

  return (await showChosen($)).set
}

// 结束试看 (the row's button): what it says.
async function stopTrial($: EngineInterface): Promise<string> {
  if (trial === undefined) {
    return say(lang, '没有在试看的画。', 'Nothing is being tried.')
  }
  const set = await endTrial($)

  if (!set.isDrawn) {
    return say(lang, `试看结束了，但这里不显示主题：${set.reason}`, `The try is over, but no look is shown here: ${set.reason}`)
  }
  const back = await onScreen($)

  return say(lang, `试看结束，回到「${back.title}」。`, `The try is over: back to “${back.en.title}”.`)
}

// The look on screen drawn again after a change of layout, veil or cards: a trial's, or the look. The theme is set
// again only where it changed: the same one, standing, is not sent to the app a second time.
async function redraw($: EngineInterface, look?: Look) {
  if (trial !== undefined) {
    return drawTrial($, trial.look, true)
  }

  return show($, look ?? (await onScreen($)), true)
}

// 自动 (the button, or /cctheme auto): auto mode on, and a new roll from this
// part of the day's group (in the range, when the group has looks in it),
// never the look already on screen when it has company.
async function rollAuto($: EngineInterface) {
  const get = reader($)
  const { moment, pool } = await autoIds(get, await $.clock.now())
  const look = pool.length > 0 ? LOOKS[pickOther(pool, shown, Math.random())]! : fallback()

  endDemo()
  await put($, LOOK_KEY, AUTO)
  await put($, PICK_KEY, { id: look.id, ...slotDay(moment) })

  return { look, set: await show($, look), period: periodOf(moment) }
}

// 随机 (the button, or /cctheme 随机): any look in the range but the one on
// screen, pinned, so auto is off until 自动 or /cctheme auto.
async function pinRandom($: EngineInterface) {
  const ids = (await inRange(reader($))).map(each => each.id)
  const look = LOOKS[pickOther(ids, shown, Math.random())]!

  endDemo()
  await put($, LOOK_KEY, look.id)

  return { look, set: await show($, look) }
}

// 下一套 (the button, or /cctheme 下一套): the look after the one on screen in the
// list's order (before it with 上一套), round from the last to the first, among
// the looks in the range; pinned like 随机, so every look in the range can be
// gone over one press at a time. `place` says where in the range it is.
async function pinInOrder($: EngineInterface, step: number) {
  const s = await settings(reader($))
  const kept = (await inRange(reader($))).map(each => each.id)
  const id = stepWithin(Object.keys(LOOKS), kept, shown, step)
  const look = LOOKS[id]!
  const isEvery = s.tone === 'all' || kept.length === Object.keys(LOOKS).length
  const at = kept.indexOf(id) + 1
  const place: Both = {
    zh: `第 ${at}/${kept.length} 套${isEvery ? '' : `（${TONE_NAMES[s.tone].zh}）`}`,
    en: `${at} of ${kept.length}${isEvery ? '' : ` (${TONE_NAMES[s.tone].en.toLowerCase()})`}`,
  }

  endDemo()
  await put($, LOOK_KEY, look.id)

  return { look, set: await show($, look), place }
}

// The range (the 设置 panel's 全部 / 仅浅色 / 仅深色, or /cctheme 范围 …): kept,
// and when the look on screen is outside it, the screen follows at once: auto
// rolls again within its group, a pinned look gives way to a random one in range.
// While the demo runs the range is only kept: the look on screen is the demo's, no
// choice of the person's, and it ends on the look chosen, as with 角色's looks.
async function setTone($: EngineInterface, tone: Tone): Promise<string> {
  const get = reader($)
  await put($, TONE_KEY, tone === 'all' ? null : tone)
  $.ui.invalidate('ui.render')
  const on = await onScreen($)
  const name: Both = { zh: TONE_NAMES[tone].zh, en: TONE_NAMES[tone].en.toLowerCase() }

  if (tone === 'all' || on.mode === tone || demo !== undefined) {
    return say(lang, `范围：${name.zh}。`, `Range: ${name.en}.`)
  }
  // what the range brought on screen, or kept where nothing is drawn
  const moved = (look: Look, set: ThemeResult) => set.isDrawn
    ? say(lang, `范围：${name.zh}，换成「${look.title}」。`, `Range: ${name.en}; now “${look.en.title}”.`)
    : say(lang, `范围：${name.zh}，已记住「${look.title}」，但这里不显示主题：${set.reason}`, `Range: ${name.en}. Kept “${look.en.title}”, but no look is shown here: ${set.reason}`)

  if (followsClock(await get(LOOK_KEY))) {
    const { pool } = await autoIds(get, await $.clock.now())

    if (!pool.some(id => LOOKS[id]!.mode === tone)) {
      return say(
        lang,
        `范围：${name.zh}。这个时段没有${TONE_WORD[tone].zh}的，先不换。`,
        `Range: ${name.en}. This part of the day has no ${TONE_WORD[tone].en} look, so the look stays.`,
      )
    }
    const { look, set } = await rollAuto($)

    return moved(look, set)
  }
  const { look, set } = await pinRandom($)

  return moved(look, set)
}

// What 自动, 随机, 下一套 and 上一套 say, pressed or typed alike: the look they brought, and for 自动 the part of the
// day it was picked for; a look picked by the others is pinned, which ends auto.
async function pressAuto($: EngineInterface): Promise<string> {
  const { look, set, period } = await rollAuto($)

  return set.isDrawn
    ? say(lang, `自动：换成「${look.title}」（${period.zh}）。`, `Auto: now “${look.en.title}” (${period.en}).`)
    : say(lang, `自动：已记住「${look.title}」，但这里不显示主题：${set.reason}`, `Auto: kept “${look.en.title}”, but no look is shown here: ${set.reason}`)
}

async function pressRandom($: EngineInterface): Promise<string> {
  const { look, set } = await pinRandom($)

  return set.isDrawn ? say(lang, `随机：换成「${look.title}」，已固定。`, `Random: now “${look.en.title}”, pinned.`) : keptOnly(look, set.reason)
}

async function pressOrder($: EngineInterface, step: number): Promise<string> {
  const { look, set, place } = await pinInOrder($, step)

  return set.isDrawn
    ? say(
      lang,
      `${step > 0 ? '下一套' : '上一套'}：${place.zh}「${look.title}」，已固定。`,
      `${step > 0 ? 'Next' : 'Previous'}: ${place.en}, “${look.en.title}”, pinned.`,
    )
    : keptOnly(look, set.reason)
}

// The look on screen (or, before anything is drawn, the one that would be).
async function onScreen($: EngineInterface): Promise<Look> {
  return (shown === undefined ? undefined : LOOKS[shown]) ?? (await chosen($, await $.clock.now())).look
}

// The look whose painting is on screen, a trial's included: 位置's arrows move what is seen, and a look on trial
// may be painted on the other side from the look it replaced.
async function facingLook($: EngineInterface): Promise<Look> {
  return lookOnScreen() ?? (await onScreen($))
}

// The 设置 rows under the buttons, open or not; each of their presses changes one
// setting and redraws, so the row itself shows what it is now.
let panel = false

// Q 版's − and +: her height a step smaller or bigger, and she is shown again if she was put away. At either end,
// with her shown, a press changes nothing and sends nothing (see stepVeil).
async function stepTall($: EngineInterface, by: number) {
  const s = await settings(reader($))
  const tall = Math.min(TALL_MAX, Math.max(TALL_MIN, s.tall + by))

  if (tall === s.tall && s.chibi) {
    return
  }
  await put($, TALL_KEY, tall)
  await put($, CHIBI_KEY, true)
  $.ui.invalidate('ui.render')
}

// A step from the veil as the screen pressed on shows it (a phone's may be VEIL_ON where the desktop's is clear),
// kept for every screen from then on. Past either end (− at 0 %, + at 100 %) a press changes nothing, and it sends
// nothing: no write to the store, no theme, no redraw. A cloud session's desktop app gets each of these over the
// network, and after a quick run of presses that each set the same theme again it was seen to draw the settings row
// with parts missing until it reloaded.
async function stepVeil($: EngineInterface, by: number, isPhone: boolean) {
  const s = await settings(reader($))
  const from = isPhone ? s.phoneVeil : s.veil
  const veil = Math.min(1, Math.max(0, Math.round((from + by) * 100) / 100))

  if (veil === from) {
    return
  }
  await put($, VEIL_KEY, veil)
  await redraw($)
  $.ui.invalidate('ui.render')
}

async function flip($: EngineInterface, key: string, isOn: boolean) {
  await put($, key, !isOn)
  $.ui.invalidate('ui.render')
}

// 位置's arrows and /cctheme 位置: the painting or the chibi set `px` right of
// its place on the screen for the look on screen (negative: left), kept as out
// from the column; she is shown again if she was put away, as Q 版's − and +
// do. Nothing holds either: behind the conversation, across it or out of the
// window, it goes where it is put. The backdrop is drawn again at once.
async function placeNudge($: EngineInterface, what: keyof Nudge, px: number): Promise<number> {
  const look = await facingLook($)
  const out = Math.min(NUDGE_MAX[what], Math.max(-NUDGE_MAX[what], Math.round(px))) * screenward(look, what)

  await put($, NUDGE_KEYS[what], out === 0 ? null : out)
  if (what === 'chibi') {
    await put($, CHIBI_KEY, true)
  }
  $.ui.invalidate('ui.render')

  return out * screenward(look, what)
}

async function stepNudge($: EngineInterface, what: keyof Nudge, toRight: boolean): Promise<number> {
  const s = await settings(reader($))
  const now = s.nudge[what] * screenward(await facingLook($), what)
  const step = toRight ? NUDGE_STEP[what] : -NUDGE_STEP[what]
  const to = Math.min(NUDGE_MAX[what], Math.max(-NUDGE_MAX[what], now + step))

  // at the end of its reach (the chibi shown) an arrow changes nothing and sends nothing (see stepVeil)
  if (to === now && (what === 'painting' || s.chibi)) {
    return now
  }

  return placeNudge($, what, to)
}

async function homeNudge($: EngineInterface) {
  await put($, NUDGE_KEYS.painting, null)
  await put($, NUDGE_KEYS.chibi, null)
  $.ui.invalidate('ui.render')
}

// The row put away, 隐藏 or /cctheme 按钮 关: the way back is said, since nothing on screen shows it.
function hiddenSays(menu: boolean): string {
  return menu
    ? say(lang, '按钮栏收起来了。找回：右键菜单「显示按钮栏」，或 /cctheme 按钮 开。', 'The button row is put away. To bring it back: “Show button row” in the right-click menu, or /cctheme button on.')
    : say(lang, '按钮栏收起来了。找回：/cctheme 按钮 开。', 'The button row is put away. To bring it back: /cctheme button on.')
}

const shownSays = () => say(lang, '按钮栏回来了。', 'The button row is back.')

async function pressHide($: EngineInterface): Promise<string> {
  const s = await settings(reader($))
  await put($, BUTTON_KEY, false)
  panel = false
  $.ui.invalidate('ui.render')

  return hiddenSays(s.menu)
}

async function pressShowBar($: EngineInterface): Promise<string> {
  await put($, BUTTON_KEY, true)
  $.ui.invalidate('ui.render')

  return shownSays()
}

// 文字底: a level as a person says one, null for off; undefined when it is neither.
function cardSaid(said: string): CardLevel | null | undefined {
  const key = said.toLowerCase()

  if (OFF_WORDS.includes(key)) {
    return null
  }
  if (ON_WORDS.includes(key)) {
    return 'medium'
  }

  return CARD_LEVELS.find(level => CARD_SAYS[level].includes(key))
}

// 文字底 set to a level, or off: kept (off as CARD_OFF, since nothing kept is 中), and the look drawn again with it.
// The veil stays as it is. Where the look is not drawn, the level is said to be kept only: the screen and the rows it
// wraps keep the paper they have until a theme with the new level stands (setTheme).
async function setCard($: EngineInterface, level: CardLevel | null): Promise<string> {
  await put($, CARD_KEY, level ?? CARD_OFF)
  const set = await redraw($)

  $.ui.invalidate('ui.render')
  if (level === null) {
    return set.isDrawn
      ? say(lang, '文字底：关。', 'Paper: off.')
      : say(lang, `文字底：关，已记住，但这里不显示主题：${set.reason}`, `Paper: off, kept, but no look is shown here: ${set.reason}`)
  }
  const name: Both = { zh: CARD_NAMES[level].zh, en: CARD_NAMES[level].en.toLowerCase() }

  if (styleRefused) {
    return say(
      lang,
      `文字底：${name.zh}，已记住。这个版本的桌面版还不支持文字底，更新后生效。`,
      `Paper: ${name.en}, kept. This version of the desktop app doesn't take it yet; it comes on after an update.`,
    )
  }
  if (!set.isDrawn) {
    return say(lang, `文字底：${name.zh}，已记住，但这里不显示主题：${set.reason}`, `Paper: ${name.en}, kept, but no look is shown here: ${set.reason}`)
  }

  return say(lang, `文字底：${name.zh}。`, `Paper: ${name.en}.`)
}

// The language, kept for every session (each follows within SYNC_MS: followStore), and here at once: the command
// described again, and the look drawn again, since the palette's name is in it. Said in the language chosen, with
// the way back. A look that cannot be drawn again keeps the language all the same; that is only logged.
async function setLang($: EngineInterface, to: Lang): Promise<string> {
  await put($, LANG_KEY, to === 'en' ? 'en' : null)
  lang = to
  heard = to
  describeAgain($)
  try {
    await redraw($)
  } catch (error) {
    $.ui.log(`CCTheme: ${String(error)}`)
  }
  $.ui.invalidate('ui.render')

  return say(lang, '界面换成中文了。English: /cctheme lang en', 'The interface is in English now. Back to Chinese: /cctheme lang zh')
}

// 图库, opened on the look on screen, a look on trial included.
async function openGallery($: EngineInterface): Promise<{ isPlaced: boolean; says: string }> {
  galleryPick = (lookOnScreen() ?? (await onScreen($))).id
  $.ui.invalidate('ui.render')
  // the pane's title in the language of now; a pane already open keeps the one it had
  const opened = await $.ui.open({ id: GALLERY, title: GALLERY_TITLE[lang], focus: true })

  return opened.isPlaced
    ? { isPlaced: true, says: say(lang, '图库开了。', 'The gallery is open.') }
    : { isPlaced: false, says: say(lang, `图库开了，但这里画不出面板：${opened.reason}`, `The gallery is open, but no pane can be drawn here: ${opened.reason}`) }
}

// The gallery's 试看: the look behind the conversation for TRY_SECONDS, then the look before it again. The look already
// on screen (drawn, and none on trial) has nothing to try.
async function tryLook($: EngineInterface, look: Look): Promise<string> {
  if (trial === undefined && !refused && shown === look.id) {
    return say(lang, `「${look.title}」就是现在这套。`, `“${look.en.title}” is the look on now.`)
  }
  const set = await startTrial($, look, TRY_SECONDS)

  return set.isDrawn
    ? say(lang, `试看「${look.title}」${TRY_SECONDS} 秒。`, `Trying “${look.en.title}” for ${TRY_SECONDS} s.`)
    : say(lang, `试看不了：${set.reason}`, `Can't try it: ${set.reason}`)
}

// The gallery's 换上: the look pinned, as /cctheme <name> pins it.
async function pinLook($: EngineInterface, look: Look): Promise<string> {
  endDemo()
  await put($, LOOK_KEY, look.id)
  const set = await show($, look)

  return set.isDrawn ? pinnedSays(look) : keptOnly(look, set.reason)
}

// With 动作 off she just reads, as /cctheme 动作 关 says: no tea, no nodding off.
async function poseNow(get: Get, motion: boolean, now: number): Promise<Pose> {
  if (!motion) {
    return 'read'
  }
  const hour = localMoment(now, await offsetOf(get, now)).hour

  return poseFor(activity, hour, now)
}

function turnTo($: EngineInterface, next: Activity) {
  if (activity !== next) {
    activity = next
    $.ui.invalidate('ui.render')
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const get = reader($)

    // From here on, what another session changes is followed here (followStore). The mark is read before anything
    // else: a change made elsewhere while this session starts is then followed at the first look, not taken as seen.
    // Where the store cannot be read, nothing below is given up for it: the look, the row and /cctheme are there on the
    // defaults (reader), and the clocks go on asking for it.
    try {
      seenRev = await $.store.get(REV_KEY)
      missedRev = false
      unreadable = undefined
    } catch (error) {
      cannotRead($, error)
    }
    // So is the whole store (held), before the first look is chosen or anything written: this session's own writes are
    // put in as it makes them, so whatever else the store holds at the next look at it (lookAgain) is another
    // session's, even one whose mark this session's own then took the place of.
    if (unreadable === undefined) {
      try {
        held = await storeNow($)
      } catch (error) {
        $.ui.log(`CCTheme: ${String(error)}`)
      }
    }
    // Then the language: the command's description is in it, and so is everything said from here.
    lang = langOf(known(LANG_KEY))
    heard = lang
    try {
      await $.command.register({ name: 'cctheme', description: DESCRIPTION[lang] })
    } catch (error) {
      $.ui.log(`CCTheme: ${String(error)}`)
    }
    try {
      const { look } = await chosen($, await $.clock.now())

      if (look.unpainted !== undefined) {
        $.ui.toast(look.unpainted)
      }
      const set = await show($, look)

      // At start the desktop app may not have attached yet: the theme then stands
      // (it keeps a request id) and draws once it does, so that is not worth a line.
      if (!set.isDrawn && set.requestId === undefined) {
        $.ui.log(`CCTheme: ${set.reason}`)
      }
    } catch (error) {
      // The first look failed at the call: the clocks below start all the same, so retry asks for it again within
      // FULL_MS, and the session still follows the others and her poses.
      $.ui.log(`CCTheme: ${String(error)}`)
    }
    // the first-run note, for greet to say once the desktop app has drawn
    try {
      isNew = unreadable === undefined && (await get(MET_KEY)) !== true
    } catch (error) {
      $.ui.log(`CCTheme: ${String(error)}`, { to: 'debug' })
    }
    $.clock.every(SYNC_MS, () => void greet($).then(() => followStore($)))
    $.clock.every(FULL_MS, () => void lookAgain($))
    $.clock.every(CHECK_MS, async () => {
      // the demo and a trial keep the screen until they end
      if (demo !== undefined || trial !== undefined) {
        return
      }
      try {
        const choice = await chosen($, await $.clock.now())

        // a new part of the day's look; one refused or failed, or a first look never set, is retry's, at its waits
        if (choice.isAuto && choice.look.id !== shown && !refused && !owed && shown !== undefined) {
          await show($, choice.look)
        }
      } catch (error) {
        $.ui.log(`CCTheme: ${String(error)}`)
      }
    })
    // And she does not hold one pose for ever.
    $.clock.every(POSE_MS, async () => {
      const now = await $.clock.now()

      if (activity === 'done' && now >= proudUntil) {
        activity = 'idle'
      }
      if (drawn === undefined) {
        return
      }
      const motion = (await get(MOTION_KEY)) !== false
      const pose = await poseNow(get, motion, now)

      if (pose !== drawn) {
        drawn = pose
        $.ui.invalidate('ui.render')
      }
    })

    return next(e)
  })

  // What she does follows the main conversation alone: a subagent's turns and
  // tools are not hers to mind. Each of these only watches, and passes on.
  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) {
      turnTo($, 'thinking')
    }

    return next(e)
  })

  on('tool.call', ($, e, next) => {
    // Never in the way of a tool call: whatever goes wrong here, it passes on.
    try {
      if (activity === 'thinking' && (e as { agentId?: string }).agentId === undefined) {
        turnTo($, 'working')
      }
    } catch (error) {
      $.ui.log(`CCTheme: ${String(error)}`)
    }

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)

    if ((e as { agentId?: string }).agentId === undefined) {
      proudUntil = (await $.clock.now()) + PROUD_MS
      turnTo($, e.reason === 'answer' ? 'done' : 'idle')
    }

    return result
  })

  // /cctheme. One that fails part way says why (catch), where Claude Code would say that the plugin gave no answer.
  on('command.run', { command: 'cctheme' }, async ($, e) => {
    const get = reader($)
    const now = await $.clock.now()
    const s = await settings(get)
    // Q 版 and Q版 are one word here, and so is Q版 Claude, except after 角色, where the name says which character
    const spaced = e.args.trim().replace(/q\s+版/gi, 'Q版')
    const named = new RegExp(`Q版\\s*(${Object.values(CAST_NAMES).join('|')})(?=\\s|$)`, 'gi')
    const said = CAST_WORDS.includes((spaced.split(/\s+/)[0] ?? '').toLowerCase()) ? spaced : spaced.replace(named, 'Q版')
    const words = said === '' ? [] : said.split(/\s+/)
    const [word = '', amount, extra] = words
    const key = word.toLowerCase()
    // More words than the command takes: nothing is done, before anything is read, ended or written, and the first
    // word too many is named (next and previous say it as they always have, below).
    const takes = ARITY.find(([names]) => names.includes(key))?.[1] ?? (findLook(word) === undefined ? undefined : 0)
    const tooMany = takes === undefined ? undefined : words[takes + 1]

    if (tooMany !== undefined && !NEXT_WORDS.includes(key) && !PREVIOUS_WORDS.includes(key)) {
      return { text: tooManySays(word, tooMany, takes!) }
    }
    const screen = await onScreen($)
    const chibi = chibiName(screen, s.cast)
    // A list or a typo must not roll and save the next slot before the timer draws it.
    const list = async () => {
      const current = { look: screen, isAuto: followsClock(await get(LOOK_KEY)) }
      const listed = listText(current, s, await clockOf(get, now))

      return unreadable === undefined ? listed : `${unreadableSays(unreadable)}\n\n${listed}`
    }
    // Apply layout changes to the current slot, or keep the demo on its current frame.
    const facing = async () => (demo === undefined ? (await chosen($, now)).look : await onScreen($))

    if (DEMO_WORDS.includes(key)) {
      // whole seconds, as the demo steps on a clock that ticks once a second; a wrong one changes nothing, even a demo
      // under way
      const seconds = amount === undefined ? DEMO_SECONDS : /^\d+$/.test(amount) ? Number(amount) : Number.NaN

      if (seconds < 2 || seconds > 60 || !Number.isFinite(seconds)) {
        return { text: say(lang, `「${amount}」不是 2 到 60 之间的整秒数。`, `“${amount}” is not a whole number of seconds from 2 to 60.`) }
      }
      if (demo !== undefined) {
        endDemo()
        const { look: back, set } = await showChosen($)

        return {
          text: set.isDrawn
            ? say(lang, `轮播停了，回到「${back.title}」。`, `The demo has stopped: back to “${back.en.title}”.`)
            : say(lang, `轮播停了，但这里不显示主题：${set.reason}`, `The demo has stopped, but no look is shown here: ${set.reason}`),
        }
      }
      const ids = Object.keys(LOOKS)
      startDemo($, { ids, index: 0, nextAt: now + seconds * 1000, stepMs: seconds * 1000 })
      await show($, LOOKS[ids[0]!]!)

      return {
        text: say(
          lang,
          `轮播 ${ids.length} 套，每套 ${seconds} 秒。再输一次 /cctheme 轮播 停止。`,
          `Showing all ${ids.length} looks, ${seconds} s each. /cctheme demo again stops it.`,
        ),
      }
    }
    if (RANDOM_WORDS.includes(key)) {
      return { text: await pressRandom($) }
    }
    if (NEXT_WORDS.includes(key) || PREVIOUS_WORDS.includes(key)) {
      if (amount !== undefined) {
        return {
          text: say(lang, `「${amount}」看不懂：下一套、上一套后面不用写别的。`, `Can't make sense of “${amount}”: next and previous take nothing after them.`),
        }
      }

      return { text: await pressOrder($, PREVIOUS_WORDS.includes(key) ? -1 : 1) }
    }
    // the range: /cctheme 范围 浅色|深色|全部
    const toneSaid = (said: string): Tone | undefined => TONES.find(tone => TONE_SAYS[tone].includes(said.toLowerCase()))

    if (TONE_WORDS.includes(key)) {
      if (amount === undefined) {
        return {
          text: say(
            lang,
            `范围：${TONE_NAMES[s.tone].zh}。用法：/cctheme 范围 浅色|深色|全部`,
            `Range: ${TONE_NAMES[s.tone].en.toLowerCase()}. Usage: /cctheme range light|dark|all`,
          ),
        }
      }
      const tone = toneSaid(amount)

      if (tone === undefined) {
        return { text: say(lang, `「${amount}」看不懂：写「浅色」「深色」或「全部」。`, `Can't make sense of “${amount}”: write light, dark or all.`) }
      }

      return { text: await setTone($, tone) }
    }
    if (word === '' || LIST_WORDS.includes(key)) {
      return { text: await list() }
    }
    // /cctheme 语言 英文|中文 (lang en|zh): the language of everything this mod shows, in every session. None, or a
    // word it does not know, says in both languages which it is and how to change it.
    if (LANG_WORDS.includes(key)) {
      const to = amount === undefined ? undefined : langSaid(amount)

      return { text: to === undefined ? langUsage(amount) : await setLang($, to) }
    }
    // /cctheme 文字底 [浅|中|深|关]: none switches between off and 中
    if (CARD_WORDS.includes(key)) {
      const level = amount === undefined ? (s.card === undefined ? 'medium' : null) : cardSaid(amount)

      if (level === undefined) {
        return { text: say(lang, `「${amount}」看不懂：写「浅」「中」「深」或「关」。`, `Can't make sense of “${amount}”: write faint, medium, dense or off.`) }
      }

      return { text: await setCard($, level) }
    }
    if (GALLERY_WORDS.includes(key)) {
      return { text: (await openGallery($)).says }
    }
    if (RESET_WORDS.includes(key)) {
      endDemo()
      for (const name of SETTING_KEYS) {
        await put($, name, null)
      }
      await showChosen($)

      // the language is not a setting of the looks: it stays as it is, and the reply says so
      return { text: say(lang, '都回到默认了，界面语言不变。', 'Everything is back to its default; the language stays.') }
    }
    // /cctheme 位置 [人物|Q版] [右 | 左 | 80 | -80 | 归位], on the screen as the look on screen shows it
    if (NUDGE_WORDS.includes(key)) {
      const look = await facingLook($)
      const here = (what: keyof Nudge) => onSide(s.nudge[what] * screenward(look, what))
      const which = amount?.toLowerCase()

      if (which === undefined) {
        return {
          text: say(
            lang,
            `位置：人物 ${here('painting')}，${chibi} ${here('chibi')}。用法：/cctheme 位置 人物|Q版 左|右|<像素>，/cctheme 位置 归位`,
            `Position: painting ${here('painting')}, ${chibi} ${here('chibi')}. Usage: /cctheme position painting|chibi left|right|<px>, /cctheme position home`,
          ),
        }
      }
      if (HOME_WORDS.includes(which)) {
        if (extra !== undefined) {
          return { text: tooManySays(`${word} ${amount}`, extra, 0) }
        }
        await homeNudge($)

        return { text: say(lang, `人物和 ${chibi} 都回到原位了。`, `The painting and ${chibi} are both back in place.`) }
      }
      const what: keyof Nudge | undefined = PAINTING_WORDS.includes(which) ? 'painting' : CHIBI_WORDS.includes(which) ? 'chibi' : undefined

      if (what === undefined) {
        return { text: say(lang, `「${amount}」看不懂：写「人物」「Q版」或「归位」。`, `Can't make sense of “${amount}”: write painting, chibi or home.`) }
      }
      const name = what === 'painting' ? say(lang, '人物', 'Painting') : say(lang, chibi, capital(chibi))
      const to = extra?.toLowerCase()
      let px: number

      if (to === undefined) {
        return { text: say(lang, `${name}：${here(what)}。`, `${name}: ${here(what)}.`) }
      } else if (HOME_WORDS.includes(to)) {
        px = 0
      } else if (LEFTWARD_WORDS.includes(to) || RIGHTWARD_WORDS.includes(to)) {
        px = s.nudge[what] * screenward(look, what) + (RIGHTWARD_WORDS.includes(to) ? 1 : -1) * NUDGE_STEP[what]
      } else {
        px = asAmount(to.replace(/px$/, ''))

        if (!Number.isFinite(px)) {
          return { text: say(lang, `「${extra}」看不懂：写「左」「右」「归位」或像素数。`, `Can't make sense of “${extra}”: write left, right, home or a number of pixels.`) }
        }
        // a number past the reach: said as the other numbers out of range are (遮罩, Q版, 轮播)
        if (Math.abs(px) > NUDGE_MAX[what]) {
          return { text: say(lang, `「${extra}」不在 -${NUDGE_MAX[what]} 到 ${NUDGE_MAX[what]} 之间。`, `“${extra}” is not from -${NUDGE_MAX[what]} to ${NUDGE_MAX[what]}.`) }
        }
      }
      const placed = await placeNudge($, what, px)

      return { text: say(lang, `${name}：${onSide(placed)}。`, `${name}: ${onSide(placed)}.`) }
    }
    if (VEIL_WORDS.includes(key)) {
      let veil = s.veil > 0 ? 0 : VEIL_ON

      if (amount !== undefined) {
        const percent = asAmount(amount.replace(/%$/, ''))

        if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
          return { text: say(lang, `「${amount}」不是 0 到 100 之间的百分比。`, `“${amount}” is not a percentage from 0 to 100.`) }
        }
        veil = Math.round(percent) / 100
      }
      await put($, VEIL_KEY, veil)
      await redraw($, await facing())

      return { text: say(lang, `遮罩：${Math.round(veil * 100)}%。`, `Veil: ${Math.round(veil * 100)} %.`) }
    }
    if (CHIBI_WORDS.includes(key)) {
      // 开 and 关 show and hide her; a number is her standing height, in px, said or not
      const isSwitch = amount !== undefined && (ON_WORDS.includes(amount.toLowerCase()) || OFF_WORDS.includes(amount.toLowerCase()))
      const tall = amount === undefined || isSwitch ? undefined : asAmount(amount.replace(/px$/i, ''))

      if (tall !== undefined && Number.isFinite(tall)) {
        if (tall < TALL_MIN || tall > TALL_MAX) {
          return {
            text: say(lang, `「${amount}」不在 ${TALL_MIN} 到 ${TALL_MAX} 之间（默认 ${CHIBI_TALL}）。`, `“${amount}” is not from ${TALL_MIN} to ${TALL_MAX} (default ${CHIBI_TALL}).`),
          }
        }
        await put($, TALL_KEY, Math.round(tall))
        await put($, CHIBI_KEY, true)
        $.ui.invalidate('ui.render')

        return { text: say(lang, `${chibi} 站高 ${Math.round(tall)}px。`, `${capital(chibi)} now stands ${Math.round(tall)} px tall.`) }
      }
      const isShown = switchFrom(amount, s.chibi)

      // neither a switch nor a height: say both, since either may have been meant
      if (typeof isShown === 'string') {
        return {
          text: say(lang, `「${amount}」看不懂：写「开」「关」或 ${TALL_MIN} 到 ${TALL_MAX} 之间的高度。`, `Can't make sense of “${amount}”: write on, off or a height from ${TALL_MIN} to ${TALL_MAX}.`),
        }
      }
      await put($, CHIBI_KEY, isShown)
      $.ui.invalidate('ui.render')

      return {
        text: isShown ? say(lang, `${chibi} 回来了。`, `${capital(chibi)} is back.`) : say(lang, `${chibi} 收起来了。`, `${capital(chibi)} is put away.`),
      }
    }
    // /cctheme 角色 [主题 <名字|全部> | Q版 <名字|跟随>]: whose paintings, and which chibi, each on its own
    if (CAST_WORDS.includes(key)) {
      const names = (casts: Cast[]) => casts.map(cast => CAST_NAMES[cast]).join(say(lang, '、', ', '))
      const painted = (Object.keys(CAST_NAMES) as Cast[]).filter(cast => Object.values(LOOKS).some(look => (look.cast ?? 'claude') === cast))
      const traced = (Object.keys(CAST_NAMES) as Cast[]).filter(cast => CASTS[cast] !== undefined)
      const state = say(
        lang,
        `角色：主题 ${s.who === undefined ? '全部' : `只看 ${CAST_NAMES[s.who]}`}，Q 版 ${s.cast === undefined ? '跟随主题' : `固定 ${CAST_NAMES[s.cast]}`}。`,
        `Cast: looks of ${s.who === undefined ? 'every character' : `${CAST_NAMES[s.who]} alone`}, the chibi ${s.cast === undefined ? 'follows the look' : `always ${CAST_NAMES[s.cast]}`}.`,
      )
      const usage = say(
        lang,
        `用法：/cctheme 角色 主题 <名字>|全部，/cctheme 角色 Q版 <名字>|跟随。有主题的：${names(painted)}；有 Q 版的：${names(traced)}。`,
        `Usage: /cctheme cast theme <name>|all, /cctheme cast chibi <name>|follow. With looks: ${names(painted)}; with a chibi: ${names(traced)}.`,
      )
      const which = amount?.toLowerCase()
      const forChibi = which !== undefined && CHIBI_WORDS.includes(which)

      if (which === undefined || extra === undefined) {
        return { text: `${state}\n${usage}` }
      }
      if (!forChibi && !THEME_WORDS.includes(which)) {
        return { text: say(lang, `「${amount}」看不懂：写「主题」或「Q版」。`, `Can't make sense of “${amount}”: write theme or chibi.`) }
      }
      const pick = (forChibi ? FOLLOW_WORDS : ALL_WORDS).includes(extra.toLowerCase()) ? null : castSaid(extra)

      if (pick === undefined) {
        return {
          text: say(
            lang,
            `没有叫「${extra}」的角色，可以写：${names(Object.keys(CAST_NAMES) as Cast[])}。`,
            `There is no character called “${extra}”; you can write ${names(Object.keys(CAST_NAMES) as Cast[])}.`,
          ),
        }
      }
      if (forChibi) {
        await put($, CAST_KEY, pick)
        $.ui.invalidate('ui.render')

        if (pick === null) {
          return { text: say(lang, '角色：Q 版跟随主题。', 'Cast: the chibi follows the look.') }
        }

        return {
          text: CASTS[pick] === undefined
            ? say(
              lang,
              `角色：Q 版固定 ${CAST_NAMES[pick]}。她的 Q 版还没画，先由 Q 版 Claude 代替。`,
              `Cast: the chibi is always ${CAST_NAMES[pick]}. Hers isn't drawn yet, so chibi Claude stands in.`,
            )
            : say(lang, `角色：Q 版固定 ${CAST_NAMES[pick]}。`, `Cast: the chibi is always ${CAST_NAMES[pick]}.`),
        }
      }
      if (pick !== null && !painted.includes(pick)) {
        return {
          text: say(
            lang,
            `还没有 ${CAST_NAMES[pick]} 的主题，没有改。有主题的：${names(painted)}。`,
            `There are no looks of ${CAST_NAMES[pick]} yet, so nothing changed. With looks: ${names(painted)}.`,
          ),
        }
      }
      await put($, WHO_KEY, pick)
      $.ui.invalidate('ui.render')
      const facingNow = await onScreen($)
      const rule: Both = pick === null
        ? { zh: '角色：主题 全部', en: 'Cast: looks of every character' }
        : { zh: `角色：主题只看 ${CAST_NAMES[pick]}`, en: `Cast: looks of ${CAST_NAMES[pick]} alone` }

      // the look on screen is someone else's: the screen follows at once, as it does for the range
      if (pick !== null && (facingNow.cast ?? 'claude') !== pick && demo === undefined) {
        const { look } = followsClock(await get(LOOK_KEY)) ? await rollAuto($) : await pinRandom($)

        return { text: say(lang, `${rule.zh}，换成「${look.title}」。`, `${rule.en}; now “${look.en.title}”.`) }
      }

      return { text: say(lang, `${rule.zh}。`, `${rule.en}.`) }
    }
    if (MOTION_WORDS.includes(key)) {
      const motion = switchFrom(amount, s.motion)

      if (typeof motion === 'string') {
        return { text: motion }
      }
      await put($, MOTION_KEY, motion)
      $.ui.invalidate('ui.render')

      return { text: motion ? say(lang, '动作：开。', 'Motion: on.') : say(lang, '动作：关。', 'Motion: off.') }
    }
    if (STILL_WORDS.includes(key)) {
      const still = switchFrom(amount, s.still)

      if (typeof still === 'string') {
        return { text: still }
      }
      await put($, STILL_KEY, still)
      $.ui.invalidate('ui.render')

      return { text: still ? say(lang, '静态：开。', 'Still: on.') : say(lang, '静态：关。', 'Still: off.') }
    }
    if (BUTTON_WORDS.includes(key)) {
      const button = switchFrom(amount, s.button)

      if (typeof button === 'string') {
        return { text: button }
      }
      await put($, BUTTON_KEY, button)
      $.ui.invalidate('ui.render')

      return { text: button ? shownSays() : hiddenSays(s.menu) }
    }
    if (MENU_WORDS.includes(key)) {
      const menu = switchFrom(amount, s.menu)

      if (typeof menu === 'string') {
        return { text: menu }
      }
      await put($, MENU_KEY, menu)

      return { text: menu ? say(lang, '菜单：开。', 'Menu: on.') : say(lang, '菜单：关。', 'Menu: off.') }
    }
    if (TZ_WORDS.includes(key)) {
      if (amount === undefined) {
        const clock = await clockOf(get, now)

        return {
          text: say(
            lang,
            `时区：${clock.zone.zh}，现在 ${clock.at.zh}，${clock.period.zh}。用法：/cctheme 时区 +8|自动`,
            `Time zone: ${clock.zone.en}; it is ${clock.at.en}, ${clock.period.en}. Usage: /cctheme tz +8|auto`,
          ),
        }
      }
      if (amount === '自动' || amount.toLowerCase() === 'auto') {
        await put($, TZ_KEY, null)
      } else {
        const offset = parseOffset(amount)

        if (offset === undefined) {
          return { text: say(lang, `「${amount}」不是时区：写成 +8、-5 或 +5:30 这样。`, `“${amount}” is not a time zone: write it like +8, -5 or +5:30.`) }
        }
        await put($, TZ_KEY, offset)
      }
      const after = await chosen($, now)

      // while the demo runs it keeps the screen; it ends on the look chosen then
      if (demo === undefined && after.isAuto && after.look.id !== shown) {
        await show($, after.look)
      }

      const clock = await clockOf(get, now)

      return { text: say(lang, `时区：${clock.zone.zh}，现在 ${clock.at.zh}，${clock.period.zh}。`, `Time zone: ${clock.zone.en}; it is ${clock.at.en}, ${clock.period.en}.`) }
    }
    if (AUTO_WORDS.includes(key)) {
      return { text: await pressAuto($) }
    }
    const look = findLook(word)

    if (look === undefined) {
      return { text: say(lang, `没有叫「${word}」的主题或设置，/cctheme 列表 看全部。`, `There is no look or setting called “${word}”; /cctheme list shows them all.`) }
    }
    // a look asked for by name ends the demo, as 自动, 随机 and 下一套 do
    endDemo()
    await put($, LOOK_KEY, look.id)
    const set = await show($, look)

    return { text: set.isDrawn ? pinnedSays(look) : keptOnly(look, set.reason) }
  }).catch(($, e, next) => ({ text: failedSays(next.error.message ?? next.error.kind) }))

  // The row above the prompt, read like the label beside a painting: the
  // look's name, then the few controls, out of the way of a survey. Under it,
  // while 设置 is open, the quick settings, one labelled line each.
  //
  // Colours are the app's theme keys alone, and every look switches the app to
  // its own light or dark, so the row follows the painting by itself. One accent
  // (the claude key) marks what is on or chosen; everything at rest is dim.
  // The app gives a mod no choice of typeface: the row keeps the app's own,
  // ordered by size and weight.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await settings(reader($))

    if (e.props.hasSurvey || !s.button) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const toast = (press: () => Promise<unknown>) => pressed($, press)
    const look = shown === undefined ? undefined : LOOKS[shown]
    const onTrial = trial
    // the veil as this screen shows it: a phone's may be VEIL_ON where the desktop's is clear
    const isPhone = e.surface === 'mobile'
    const veilHere = isPhone ? s.phoneVeil : s.veil
    const isAuto = followsClock(await reader($)(LOOK_KEY))
    // what is on or chosen, in the accent; the rest drawn dim by its Button
    const chip = (word: string, isOn: boolean) => (isOn ? <Text color="claude" weight="semibold">{word}</Text> : word)
    // The quick settings read as a small form: a label column, then the row's
    // groups. Inside a group (a word and its switch, or − value +) the parts sit
    // close; between groups, and between rows, there is clear air, so no two
    // buttons read as one.
    const name = (word: string) => (
      <Box width={10}>
        <Text size="footnote" dimColor wrap="truncate-end">{word}</Text>
      </Box>
    )
    // a value between − and +, as wide as its widest reading, so the buttons do not move as it changes
    const value = (word: string, wide: number) => (
      <Box minWidth={wide} justifyContent="center">
        <Text tabular>{word}</Text>
      </Box>
    )
    type Step = { key: string; label: string; press: () => Promise<unknown> }
    // − and + as each language writes them: full-width beside Chinese
    const stepper = (less: Step, shown: string, more: Step, marks: [string, string] = lang === 'en' ? ['−', '+'] : ['－', '＋'], wide = 6) => (
      <Box alignItems="center" columnGap="sm">
        <Button key={less.key} label={less.label} dimColor onPress={toast(less.press)}>{marks[0]}</Button>
        {value(shown, wide)}
        <Button key={more.key} label={more.label} dimColor onPress={toast(more.press)}>{marks[1]}</Button>
      </Box>
    )
    const word = (text: string) => <Text size="footnote" dimColor>{text}</Text>
    const onOff = (isOn: boolean) => (isOn ? say(lang, '开', 'On') : say(lang, '关', 'Off'))
    const row = (label: string, groups: JSX.Element) => (
      <Box alignItems="center" columnGap="md">
        {name(label)}
        {groups}
      </Box>
    )
    // 位置's arrows move the painting or the chibi on the screen, as the look on screen shows them
    const facing = lookOnScreen() ?? look ?? fallback()
    const chibi = chibiName(facing, s.cast)
    const mover = (what: keyof Nudge, name: string) => (
      <Box alignItems="center" columnGap="sm">
        {word(name)}
        {stepper(
          { key: `${what}-left`, label: say(lang, `${name}往左`, `${name} left`), press: () => stepNudge($, what, false) },
          onSide(s.nudge[what] * screenward(facing, what), true),
          { key: `${what}-right`, label: say(lang, `${name}往右`, `${name} right`), press: () => stepNudge($, what, true) },
          ['←', '→'],
          // 原位 to 右 120px; in place to +120 px
          8,
        )}
      </Box>
    )
    const isNudged = s.nudge.painting !== 0 || s.nudge.chibi !== 0
    // under the cards the row is on the same paper as the screen, so it reads over a painting with no veil
    const paper = e.surface === 'desktop' && card !== undefined && !withoutCards() ? cardColor(lookOnScreen() ?? facing, card) : undefined

    return (
      <Box flexDirection="column" {...(paper === undefined ? {} : { backgroundColor: paper, paddingX: 'md', paddingY: 'sm' })}>
        <Box justifyContent="space-between" alignItems="center" columnGap="md">
          <Box alignItems="center" columnGap="md">
            {onTrial !== undefined ? (
              <Box alignItems="center" columnGap="sm">
                <Text weight="medium" wrap="truncate-end">{say(lang, `试看 · ${onTrial.look.title}`, `Trying · ${onTrial.look.en.title}`)}</Text>
                <Button key="trial-end" label={say(lang, '结束试看', 'End try')} dimColor onPress={toast(() => stopTrial($))} />
              </Box>
            ) : (
              look !== undefined && (
                <Text weight="medium" wrap="truncate-end">
                  {refused ? say(lang, `未显示 · ${look.title}`, `Not shown · ${look.en.title}`) : titleOf(look, lang)}
                </Text>
              )
            )}
            <Box columnGap="xs">
              <Button key="auto" label={say(lang, '自动', 'Auto')} dimColor={!isAuto} onPress={toast(() => pressAuto($))}>
                {chip(say(lang, '自动', 'Auto'), isAuto)}
              </Button>
              <Button key="random" label={say(lang, '随机', 'Random')} dimColor onPress={toast(() => pressRandom($))} />
              <Button key="order" label={say(lang, '下一套', 'Next')} dimColor onPress={toast(() => pressOrder($, 1))} />
              <Button key="reverse" label={say(lang, '上一套', 'Previous')} dimColor onPress={toast(() => pressOrder($, -1))} />
            </Box>
          </Box>
          <Box columnGap="xs">
            <Button
              key="gallery"
              label={say(lang, '图库', 'Gallery')}
              dimColor
              onPress={async () => {
                const opened = await openGallery($)

                if (!opened.isPlaced) {
                  $.ui.toast(opened.says)
                }
              }}
            />
            <Button
              key="panel"
              label={`${say(lang, '设置', 'Settings')} ${panel ? '▴' : '▾'}`}
              dimColor={!panel}
              onPress={() => {
                panel = !panel
                $.ui.invalidate('ui.render')
              }}
            />
            <Button key="hide" label={say(lang, '隐藏', 'Hide')} dimColor onPress={toast(() => pressHide($))} />
          </Box>
        </Box>
        {panel && (
          <Box flexDirection="column" rowGap="md" marginTop="md">
            {row(
              say(lang, '范围', 'Range'),
              <Box alignItems="center" columnGap="sm">
                {TONES.map(tone => (
                  <Button key={`tone-${tone}`} label={TONE_NAMES[tone][lang]} dimColor={s.tone !== tone} onPress={toast(() => setTone($, tone))}>
                    {chip(TONE_NAMES[tone][lang], s.tone === tone)}
                  </Button>
                ))}
              </Box>,
            )}
            {row(
              say(lang, '位置', 'Position'),
              <Box alignItems="center" columnGap="lg">
                {mover('painting', say(lang, '人物', 'Painting'))}
                {/* in English the word alone, Chibi, so the row is no wider than in Chinese */}
                {mover('chibi', say(lang, chibi, 'Chibi'))}
                {isNudged && <Button key="nudge-home" label={say(lang, '归位', 'Home')} dimColor onPress={toast(() => homeNudge($))} />}
              </Box>,
            )}
            {row(
              say(lang, 'Q 版', 'Chibi'),
              <Box alignItems="center" columnGap="lg">
                {stepper(
                  { key: 'smaller', label: say(lang, `${chibi} 小一点`, `${capital(chibi)} smaller`), press: () => stepTall($, -TALL_STEP) },
                  s.chibi ? say(lang, `${s.tall}px`, `${s.tall} px`) : say(lang, '收起', 'hidden'),
                  { key: 'bigger', label: say(lang, `${chibi} 大一点`, `${capital(chibi)} bigger`), press: () => stepTall($, TALL_STEP) },
                )}
                <Button key="chibi" label={s.chibi ? say(lang, '收起', 'Hide') : say(lang, '显示', 'Show')} dimColor onPress={toast(() => flip($, CHIBI_KEY, s.chibi))} />
              </Box>,
            )}
            {row(
              say(lang, '遮罩', 'Veil'),
              stepper(
                { key: 'clearer', label: say(lang, '遮罩淡一点', 'Fainter veil'), press: () => stepVeil($, -VEIL_STEP, isPhone) },
                say(lang, `${Math.round(veilHere * 100)}%`, `${Math.round(veilHere * 100)} %`),
                { key: 'denser', label: say(lang, '遮罩浓一点', 'Denser veil'), press: () => stepVeil($, VEIL_STEP, isPhone) },
              ),
            )}
            {row(
              say(lang, '文字底', 'Paper'),
              <Box alignItems="center" columnGap="sm">
                <Button key="card-off" label={say(lang, '关', 'Off')} dimColor={s.card !== undefined} onPress={toast(() => setCard($, null))}>
                  {chip(say(lang, '关', 'Off'), s.card === undefined)}
                </Button>
                {CARD_LEVELS.map(level => (
                  <Button key={`card-${level}`} label={CARD_NAMES[level][lang]} dimColor={s.card !== level} onPress={toast(() => setCard($, level))}>
                    {chip(CARD_NAMES[level][lang], s.card === level)}
                  </Button>
                ))}
              </Box>,
            )}
            {row(
              say(lang, '画面', 'Picture'),
              <Box alignItems="center" columnGap="lg">
                <Box alignItems="center" columnGap="sm">
                  {word(say(lang, '静态', 'Still'))}
                  <Button key="still" label={onOff(s.still)} dimColor={!s.still} onPress={toast(() => flip($, STILL_KEY, s.still))}>{chip(onOff(s.still), s.still)}</Button>
                </Box>
                <Box alignItems="center" columnGap="sm">
                  {word(say(lang, '动作', 'Motion'))}
                  <Button key="motion" label={onOff(s.motion)} dimColor={!s.motion} onPress={toast(() => flip($, MOTION_KEY, s.motion))}>{chip(onOff(s.motion), s.motion)}</Button>
                </Box>
              </Box>,
            )}
            {/* the way to the other language: the label in the language on, the two choices the same in both, each
                language named in its own words, so anyone finds theirs */}
            {row(
              say(lang, '语言', 'Language'),
              <Box alignItems="center" columnGap="sm">
                {(['zh', 'en'] as const).map(each => (
                  <Button key={`lang-${each}`} label={LANG_NAMES[each]} dimColor={lang !== each} onPress={toast(() => setLang($, each))}>
                    {chip(LANG_NAMES[each], lang === each)}
                  </Button>
                ))}
              </Box>,
            )}
          </Box>
        )}
      </Box>
    )
  })

  // And the theme buttons as rows in the desktop app's right-click menu. Hidden, the row takes them along: the menu
  // keeps one row alone, the way back to both.
  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    const s = await settings(reader($))

    if (!s.menu) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const toast = (press: () => Promise<unknown>) => pressed($, press)

    if (!s.button) {
      return (
        <Box flexDirection="column">
          <Button key="bar" onPress={toast(() => pressShowBar($))}>
            {say(lang, '显示按钮栏', 'Show button row')}
            <Text dimColor>{say(lang, '找回输入框上方那一排，和右键菜单里主题的几项', 'Brings back the row above the prompt, and the theme items in this menu')}</Text>
          </Button>
        </Box>
      )
    }

    // the range's looks, said as a menu row's hint says them: 浅色, a light look
    const kind = s.tone === 'all' ? undefined : TONE_WORD[s.tone]

    return (
      <Box flexDirection="column">
        <Button key="auto" onPress={toast(() => pressAuto($))}>
          {say(lang, '主题：自动', 'Theme: Auto')}
          <Text dimColor>{say(lang, '从这个时段的那组里随机挑一套，下个时段再换', 'A random look from this part of the day; a new one at the next part')}</Text>
        </Button>
        <Button key="random" onPress={toast(() => pressRandom($))}>
          {say(lang, '主题：随机', 'Theme: Random')}
          <Text dimColor>
            {kind === undefined
              ? say(lang, '从全部主题里挑一套，固定下来', 'Picks any look and pins it')
              : say(lang, `从${kind.zh}主题里挑一套，固定下来`, `Picks a ${kind.en} look and pins it`)}
          </Text>
        </Button>
        <Button key="order" onPress={toast(() => pressOrder($, 1))}>
          {say(lang, '主题：下一套', 'Theme: Next')}
          <Text dimColor>
            {kind === undefined
              ? say(lang, '按列表往后换一套', 'The look after this one in the list')
              : say(lang, `按列表往后换一套${kind.zh}的`, `The ${kind.en} look after this one in the list`)}
          </Text>
        </Button>
        <Button key="reverse" onPress={toast(() => pressOrder($, -1))}>
          {say(lang, '主题：上一套', 'Theme: Previous')}
          <Text dimColor>
            {kind === undefined
              ? say(lang, '按列表往前换一套', 'The look before this one in the list')
              : say(lang, `按列表往前换一套${kind.zh}的`, `The ${kind.en} look before this one in the list`)}
          </Text>
        </Button>
        <Button
          key="gallery"
          onPress={async () => {
            const opened = await openGallery($)

            if (!opened.isPlaced) {
              $.ui.toast(opened.says)
            }
          }}
        >
          {say(lang, '主题：图库', 'Theme: Gallery')}
          <Text dimColor>{say(lang, '一张张看大图，试看几秒再决定换不换', 'Every look, large; try one for a few seconds before you choose')}</Text>
        </Button>
        <Button key="bar" onPress={toast(() => pressHide($))}>
          {say(lang, '隐藏按钮栏', 'Hide button row')}
          <Text dimColor>{say(lang, '收起输入框上方那一排，右键菜单里也只留「显示按钮栏」', 'Puts away the row above the prompt; this menu keeps only “Show button row”')}</Text>
        </Button>
      </Box>
    )
  })

  // 图库: the painting picked on show, cut to its painted square, beside its label and what can be done with it;
  // under them every look, a line of names for each part of the day. The terminal draws no Svg: there the label
  // and the list alone. Minimized to a widget, the look on screen at a glance.
  on('ui.render', { component: 'Pane', requestId: GALLERY }, async ($, e) => {
    const table = $.ui.resolve(e)
    const { Box, Button, Text } = table
    const Svg = 'Svg' in table ? table.Svg : undefined
    const s = await settings(reader($))
    const here = lookOnScreen()
    const pick = LOOKS[galleryPick ?? here?.id ?? ''] ?? (await onScreen($))
    const ids = Object.keys(LOOKS)
    const toast = (press: () => Promise<unknown>) => pressed($, press)
    const choose = (id: string) => () => {
      galleryPick = id
      $.ui.invalidate('ui.render')
    }

    if (e.props.placement === 'widget') {
      const glance = here ?? pick

      return (
        <Box flexDirection="column" rowGap="xs" alignItems="center">
          {Svg !== undefined && <Svg source={squareSvg(glance, true)} alt={altOf(glance, lang)} width={120} height={120} />}
          <Text size="footnote" wrap="truncate-end">
            {trial === undefined ? titleOf(glance, lang) : say(lang, `试看 · ${trial.look.title}`, `Trying · ${trial.look.en.title}`)}
          </Text>
        </Box>
      )
    }
    const isPinned = !followsClock(await reader($)(LOOK_KEY))
    const state =
      trial?.look.id === pick.id
        ? say(lang, '正在试看', 'Trying now')
        : trial === undefined && here?.id === pick.id
          ? isPinned ? say(lang, '正在显示 · 已固定', 'Showing · pinned') : say(lang, '正在显示 · 自动', 'Showing · auto')
          : ''
    // its Chinese name, in Chinese; in English the id on the line above is its name
    const named = say(lang, `也可以叫：${pick.name}`, '')
    const label = (
      <Box flexDirection="column" rowGap="xs" flexShrink={1} minWidth={22}>
        <Text weight="semibold" wrap="wrap">{titleOf(pick, lang)}</Text>
        <Text size="footnote" dimColor wrap="wrap">
          {say(lang, `${pick.id} · ${pick.mode === 'dark' ? '深色' : '浅色'} · ${whenWords(pick)}`, `${pick.id} · ${pick.mode} · ${whenWords(pick, 'en')}`)}
        </Text>
        {named !== '' && <Text size="footnote" dimColor wrap="wrap">{named}</Text>}
        {state !== '' && <Text size="footnote" color="claude">{state}</Text>}
        <Box alignItems="center" columnGap="sm" rowGap="xs" flexWrap="wrap" marginTop="sm">
          <Button key="g-prev" label={say(lang, '上一张', 'Previous painting')} dimColor onPress={choose(stepLook(ids, pick.id, -1))}>‹</Button>
          <Button key="g-next" label={say(lang, '下一张', 'Next painting')} dimColor onPress={choose(stepLook(ids, pick.id, 1))}>›</Button>
          <Button key="g-try" label={say(lang, `试看 ${TRY_SECONDS} 秒`, `Try for ${TRY_SECONDS} s`)} dimColor onPress={toast(() => tryLook($, pick))} />
          <Button key="g-pin" label={say(lang, '换上', 'Use')} onPress={toast(() => pinLook($, pick))}>
            <Text color="claude" weight="semibold">{say(lang, '换上', 'Use')}</Text>
          </Button>
        </Box>
      </Box>
    )

    return (
      <Box flexDirection="column" rowGap="md">
        <Box alignItems="flex-start" columnGap="lg" rowGap="md" flexWrap="wrap">
          {Svg !== undefined && <Svg source={squareSvg(pick, s.still)} alt={altOf(pick, lang)} width={EXHIBIT} height={EXHIBIT} />}
          {label}
        </Box>
        <Box flexDirection="column" rowGap="sm">
          {bySlot(Object.values(LOOKS)).map(({ slot, looks }) => (
            <Box alignItems="flex-start" columnGap="md">
              {/* as wide as the longest name of a part of the day: 清晨, Late night */}
              <Box width={lang === 'en' ? 10 : 6}>
                <Text size="footnote" dimColor>{SLOT_NAMES[slot][lang]}</Text>
              </Box>
              <Box flexWrap="wrap" columnGap="sm" rowGap="xs" flexShrink={1}>
                {looks.map(look => {
                  const title = titleOf(look, lang)

                  return (
                    <Button key={`g-${look.id}`} label={title} dimColor={look.id !== pick.id} onPress={choose(look.id)}>
                      {look.id === pick.id ? <Text color="claude" weight="semibold">{title}</Text> : look.id === here?.id ? `${title} ·` : title}
                    </Button>
                  )
                })}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    )
  })

  // Under the cards, the rows the style does not reach are laid on the same paper: a command's output (/cctheme's
  // own and every other's), and a summary of the model's words between two tool calls. The desktop app alone draws
  // the cards. Off, each row is passed on untouched, with no store read. Of the model's words the summaries alone are
  // asked for, so no reply waits for this plugin to be drawn.
  on('ui.render', { component: 'CommandOutput' }, async ($, e, next) => {
    const look = card === undefined || withoutCards() || e.surface !== 'desktop' ? undefined : lookOnScreen()

    if (look === undefined || card === undefined) {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)

    return (
      <Box backgroundColor={cardColor(look, card)} paddingX="md" paddingY="sm">
        {await next(e)}
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage', props: { isSummary: true } }, async ($, e, next) => {
    const look = card === undefined || withoutCards() || e.surface !== 'desktop' ? undefined : lookOnScreen()

    if (look === undefined || card === undefined) {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)

    return (
      <Box backgroundColor={cardColor(look, card)} paddingX="md" paddingY="sm">
        {await next(e)}
      </Box>
    )
  })

  // The engine's API lets the mobile app ask for a backdrop too, so a phone's picture is kept ready. As of December
  // 2026 the app draws none (Claude Code's docs list Backdrop for the desktop alone), and the README says so.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    // only the backdrop this plugin set ($.plugin.name: the manifest's name, so a rename cannot break it)
    if (e.props.plugin !== $.plugin.name || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const look = LOOKS[e.props.scene]

    if (look === undefined) {
      return next(e)
    }
    const get = reader($)
    const s = await settings(get)
    const now = await $.clock.now()
    const pose = s.chibi && e.surface === 'desktop' ? await poseNow(get, s.motion, now) : undefined
    // A phone draws no 文字底, and the glass is the whole session's, clear where the desktop's paper backs the words:
    // the veil a phone shows beyond it is laid in its own picture (the glass is clear whenever there is any).
    const tint = veilTint(look)
    const veil = e.surface === 'mobile' && tint !== undefined && s.phoneVeil > s.veil ? { tint, opacity: s.phoneVeil } : undefined
    const picture = {
      surface: e.surface,
      layout: PANELS_CLOSED,
      nudge: s.nudge,
      ...(pose === undefined ? {} : { pose }),
      tall: s.tall,
      ...(s.cast === undefined ? {} : { cast: s.cast }),
      isLive: s.motion,
      isStill: s.still,
      ...(veil === undefined ? {} : { veil }),
    }
    // the same picture as last time is drawn as far into its motion as last time: the very same Svg
    const key = JSON.stringify([look.id, picture])
    const last = lastDrawn.get(e.surface)

    born ??= now
    const phase = last?.key === key ? last.phase : Math.round(((now - born) % PHASE_WRAP_MS) / 100) / 10
    const { source, hasChibi } = sceneSvg(look, { ...picture, phase })

    lastDrawn.set(e.surface, { key, phase })
    // A phone rendering the same scene has no pose and must not stop the desktop ticker.
    if (e.surface === 'desktop') {
      drawn = pose
    }
    if (pose !== undefined && !hasChibi) {
      $.ui.log(
        say(
          lang,
          `CCTheme: 「${look.title}」的背景太长，放不下 ${chibiName(look, s.cast)}，这一张不画她。`,
          `CCTheme: the backdrop of “${look.en.title}” is too long to hold ${chibiName(look, s.cast)}, so she is left out of this one.`,
        ),
      )
    }
    // what the picture shows and what she is doing, in the language of now
    const says = hasChibi && pose !== undefined ? posesOf(look, s.cast)[pose].says : undefined
    const alt = say(lang, `${look.alt}${says === undefined ? '' : `。${says.zh}`}`, `${look.en.alt}${says === undefined ? '' : `. ${says.en}`}`)

    // The Svg alone, with no shader over it: the app draws a moving Svg at full size, where under a shader it
    // would show a softer capture at about 85%.
    return <Svg source={source} alt={alt} isInteractive />
  })
}
