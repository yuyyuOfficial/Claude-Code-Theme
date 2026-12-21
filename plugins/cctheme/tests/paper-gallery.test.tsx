import type { On } from 'claude-code'
import { expect, mock, test, type TestOptions } from 'claude-code/testing'

import { LIMIT, squareSvg } from '../hooks/chibi'
import { EXHIBIT, GALLERY, SLOTS, TRY_SECONDS, bySlot, stepLook, whenWords } from '../hooks/gallery'
import { DEFAULT_VEIL, LOOKS, VEIL_ON, veilTint, type Look } from '../hooks/looks'
import {
  CARD_ALPHA,
  CARD_LEVELS,
  cardColor,
  cardStyle,
  contrast,
  foldAlpha,
  foldColor,
  headingInk,
  mix,
  worstOn,
  type CardLevel,
} from '../hooks/paper'

// 文字底 (the cards) and 图库 (the gallery), with its 试看.

type SetCall = {
  backdrop?: { scene?: string; glass?: { opacity: number; blur: number } }
  colors?: { label?: string }
  style?: Record<string, unknown>
}

// a time on the test machine's own clock, whatever its zone: 1 December 2026
const at = (hour: number, minute = 0) => new Date(2026, 11, 1, hour, minute).getTime()

const typed = (args: string) => ({
  command: 'cctheme',
  args,
  origin: { kind: 'composer' as const },
  presentation: { isFullscreen: false, columns: 80 },
})

const BAND = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 6,
  bodyColumns: 80,
  scroll: { offset: 0, bodyRows: 6 },
  view: {},
} as const

const PANE = {
  plugin: 'cctheme',
  component: 'Pane',
  requestId: GALLERY,
  props: {
    title: 'CCTheme · 图库',
    isFocused: true,
    bodyColumns: 100,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const backdrop = (scene: string) =>
  ({
    plugin: 'cctheme',
    component: 'Backdrop',
    requestId: 'backdrop',
    surface: 'desktop',
    props: { scene, plugin: 'cctheme', glass: { blur: 14, opacity: 0.42 } },
  }) as const

// The engine beneath: a clock, the store, the theme, toasts and the log.
// `refuse`: a set that fails at the call, for an Error (the hook that throws it is skipped, and nothing else beneath
// answers theme.set in a test, so the call throws as refuseStyle's does), or that the app answers as not drawn, for a
// reason; neither is on the record. `onSet`: what happens elsewhere once a set is drawn. `onWrite`: what happens
// elsewhere once a value is written. `refuseRead` and `refuseWrite`: a read or a write of the store that fails, for the
// reason given.
type WorldOptions = {
  refuseStyle?: boolean
  now?: number
  refuse?: (call: SetCall) => Error | string | undefined
  onSet?: (call: SetCall) => void
  onWrite?: (key: string, value: unknown) => void
  refuseRead?: (key: string) => string | undefined
  refuseWrite?: (key: string) => string | undefined
}

// What 2.1.326 answers a theme with a style, word for word: its own refusal of an attribute it does not know. Denied
// with it, the plugin is refused as that build refuses it. (A test hook that throws is skipped instead, and the call
// is answered "no implementation", which no build says to a style.)
const STYLE_REFUSAL = 'theme.set does not know the attribute "style": this build takes backdrop, overrideColorScheme, colors (host check)'

function world(on: On, options: WorldOptions = {}) {
  const sets: SetCall[] = []
  const toasts: string[] = []
  const logs: string[] = []
  // the lines of the log the transcript shows: those not for the debug log alone
  const notices: string[] = []
  const opened: string[] = []
  // the command, each time it is registered
  const described: string[] = []
  const kept = new Map<string, unknown>()
  const clock = mock.clock(on, { now: options.now ?? at(12) })

  on('command.register', (_, e) => {
    described.push((e as { description: string }).description)

    return { value: { command: 'cctheme' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    const call = e as SetCall

    if (options.refuseStyle === true && call.style !== undefined) {
      return { deny: STYLE_REFUSAL }
    }
    // the style probe's own set is no part of the record
    if (call.backdrop === undefined && JSON.stringify(call.style) === PROBE_STYLE) {
      return { value: { isDrawn: true, requestId: 'style-probe' } }
    }
    const refusal = options.refuse?.(call)

    if (refusal instanceof Error) {
      throw refusal
    }
    if (refusal !== undefined) {
      return { value: { isDrawn: false, reason: refusal } }
    }
    sets.push(call)
    options.onSet?.(call)

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('store.get', (_, e) => {
    const { key } = e as { key: string }
    const refusal = options.refuseRead?.(key)

    return refusal === undefined ? { value: kept.get(key) } : { deny: refusal }
  })
  on('store.set', (_, e) => {
    const { key, value } = e as { key: string; value: unknown }
    const refusal = options.refuseWrite?.(key)

    if (refusal !== undefined) {
      return { deny: refusal }
    }
    kept.set(key, value)
    options.onWrite?.(key, value)

    return { value: undefined }
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  on('ui.log', (_, e) => {
    logs.push(e.text)
    if ((e as { to?: string }).to !== 'debug') {
      notices.push(e.text)
    }

    return { value: undefined }
  })
  on('ui.open', (_, e) => {
    opened.push(e.id)

    return { value: { isPlaced: true } }
  })

  return { sets, toasts, logs, notices, opened, described, kept, clock }
}

// Every value of a style, its leaves counted as the app counts them.
const leaves = (value: unknown): number =>
  typeof value === 'object' && value !== null ? Object.values(value).reduce<number>((sum, each) => sum + leaves(each), 0) : 1

const COLOR = /^(#[0-9a-f]{6}|rgba\(\d{1,3}, \d{1,3}, \d{1,3}, (0|1|0\.\d{1,3})\)|text-primary)$/

// Whether the engine under test takes a theme's `style`, which the cards need. A build older than that refuses the
// whole set at the call, as the oldest Claude Code this plugin supports (2.1.326, which the CI runs too) does: there
// the plugin keeps the setting and draws no cards, with VEIL_ON in their place, and the tests hold it to that instead.
// Asked at session start by a plugin of its own beside the one under test, with the least style there is, so neither
// the plugin's cards nor its fallback can decide it. An inline plugin runs apart from this file: it answers in the
// log, and the engine beneath leaves its set off the record (PROBE_STYLE).
const PROBE_STYLE = JSON.stringify({ Text: { color: '#000000' } })

const STYLE_PROBE: TestOptions = {
  plugins: [
    {
      name: 'style-probe',
      register: on => {
        on('session.start', async ($, e, next) => {
          try {
            await $.theme.set({ style: { Text: { color: '#000000' } } })
            $.ui.log('style-probe: takes style')
          } catch {
            $.ui.log('style-probe: refuses style')
          }

          return next(e)
        })
      },
    },
  ],
}

// The probe's answer, once the session started: it must have asked, once.
function engineTakesStyle(logs: string[]): boolean {
  const said = logs.filter(line => line.startsWith('style-probe: '))

  expect(said.length).toBe(1)

  return said[0] === 'style-probe: takes style'
}

test('the cards: every look at every level is in the ranges the app takes, and its words read on anything behind them', () => {
  for (const look of Object.values(LOOKS)) {
    for (const level of CARD_LEVELS) {
      const style = cardStyle(look, level) as Record<string, Record<string, unknown>>
      const alpha = CARD_ALPHA[level]
      const text = JSON.stringify(style)
      const where = `${look.id} ${level}`

      expect([where, text.length < 65_536, leaves(style) < 1500]).toEqual([where, true, true])
      for (const [part, rule] of Object.entries(style)) {
        const box = rule as {
          radius?: number
          paddingX?: number
          paddingY?: number
          shadow?: { x: number; y: number; blur: number; color: string }
          fill?: { vector: { viewBox: number; slice: number; paths: { d: string; color: string }[] } }
          color?: string
          backgroundColor?: string
        }

        expect([where, part, (box.radius ?? 0) >= 0 && (box.radius ?? 0) <= 64]).toEqual([where, part, true])
        for (const pad of [box.paddingX ?? 0, box.paddingY ?? 0]) {
          expect([where, part, pad >= 0 && pad <= 48]).toEqual([where, part, true])
        }
        if (box.shadow !== undefined) {
          const { x, y, blur } = box.shadow
          expect([where, part, Math.abs(x) <= 16 && Math.abs(y) <= 16 && blur >= 0 && blur <= 32]).toEqual([where, part, true])
          expect(COLOR.test(box.shadow.color)).toBe(true)
        }
        if (box.fill !== undefined) {
          const { viewBox, slice, paths } = box.fill.vector
          expect(viewBox >= 1 && viewBox <= 256 && slice <= 48 && slice * 2 < viewBox).toBe(true)
          expect(paths.length >= 1 && paths.length <= 64).toBe(true)
          for (const path of paths) {
            expect(path.d.length <= 16_384 && /^[MLHVZ0-9 .-]+$/.test(path.d)).toBe(true)
            expect(COLOR.test(path.color)).toBe(true)
          }
        }
        for (const color of [box.color, box.backgroundColor]) {
          expect(color === undefined || COLOR.test(color)).toBe(true)
        }
      }
      // Claude's words and the person's on their cards, over black or over white: over 4.5:1, so the app keeps
      // the look's own text colour; a tool row, a little thinner, over 3:1
      const slip = mix(look.paper, look.accent, 0.07)
      expect([where, worstOn(look.ink, look.paper, alpha) >= 4.5, worstOn(look.ink, slip, alpha) >= 4.5, worstOn(look.ink, look.paper, alpha * 0.9) >= 3]).toEqual([
        where,
        true,
        true,
        true,
      ])
      // the folded corner is a colour of the sheet's drawing, so behind the words as the app counts it: over 4.5:1 too
      expect([where, worstOn(look.ink, foldColor(look), foldAlpha(alpha)) >= 4.5]).toEqual([where, true])
      // the headings in the second ink: on the paper over 4.5:1, on the card over anything over 3:1
      const heading = headingInk(look, alpha)
      expect([where, contrast(heading, look.paper) >= 4.5, worstOn(heading, look.paper, alpha) >= 3]).toEqual([where, true, true])
      // headings stand in either kind of message: on the folded corner and on the person's slip too, over 3:1
      expect([where, worstOn(heading, foldColor(look), foldAlpha(alpha)) >= 3, worstOn(heading, slip, alpha) >= 3]).toEqual([where, true, true])
      expect((style.Heading as { color: string }).color).toBe(heading)
      // the cards are cut from the look's own paper
      expect(cardColor(look, level)).toContain(`, ${CARD_ALPHA[level]})`)
    }
  }
})

test('/cctheme 文字底: on at 中 from the start, the veil clear; a level by name; 关 takes the cards away and leaves the veil as it is; an engine without style keeps the setting, under VEIL_ON', STYLE_PROBE, async ($, on) => {
  const { sets, kept, logs } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  // the cards as set, and as they should be: none on an engine without style, with VEIL_ON in their place
  const styleSet = () => (sets.at(-1)?.style === undefined ? undefined : JSON.stringify(sets.at(-1)?.style))
  const cards = (look: Look, level: CardLevel) => (hasStyle ? JSON.stringify(cardStyle(look, level)) : undefined)
  const underCards = hasStyle ? DEFAULT_VEIL : VEIL_ON
  const opacity = () => sets.at(-1)?.backdrop?.glass?.opacity
  // nothing kept: 中, and the veil clear
  expect(DEFAULT_VEIL).toBe(0)
  expect([kept.get('card'), styleSet(), opacity()]).toEqual([undefined, cards(LOOKS.afternoon!, 'medium'), underCards])

  // none switches it: off, then on again at 中
  const waits = (name: string) => `文字底：${name}，已记住。这个版本的桌面版还不支持文字底，更新后生效。`
  expect((await $.command.run(typed('文字底'))).text).toBe('文字底：关。')
  expect([kept.get('card'), styleSet(), opacity()]).toEqual(['off', undefined, DEFAULT_VEIL])
  expect((await $.command.run(typed('文字底'))).text).toBe(hasStyle ? '文字底：中。' : waits('中'))
  expect([kept.get('card'), styleSet(), opacity()]).toEqual(['medium', cards(LOOKS.afternoon!, 'medium'), underCards])
  // a level by name, said as the others are, and any look shown after keeps the cards, cut from its own paper
  expect((await $.command.run(typed('文字底 深'))).text).toBe(hasStyle ? '文字底：深。' : waits('深'))
  expect(kept.get('card')).toBe('dense')
  await $.command.run(typed('night'))
  expect(styleSet()).toEqual(cards(LOOKS.night!, 'dense'))
  // a veil the person sets is theirs, cards or none
  await $.command.run(typed('遮罩 30'))
  expect([opacity(), sets.at(-1)?.style !== undefined]).toEqual([0.3, hasStyle])
  expect((await $.command.run(typed('文字底 关'))).text).toBe('文字底：关。')
  expect([kept.get('card'), sets.at(-1)?.style, opacity()]).toEqual(['off', undefined, 0.3])
  // and with none of the person's, the cards come and go and the veil stays clear (VEIL_ON in their place where
  // the engine draws none)
  kept.delete('veil')
  await $.command.run(typed('文字底 浅'))
  expect(opacity()).toBe(underCards)
  expect((await $.command.run(typed('文字底 关'))).text).toBe('文字底：关。')
  expect(opacity()).toBe(DEFAULT_VEIL)
  // a word it does not know changes nothing
  expect((await $.command.run(typed('文字底 很深'))).text).toBe('「很深」看不懂：写「浅」「中」「深」或「关」。')
  expect(kept.get('card')).toBe('off')
  // and the list says what it is
  expect((await $.command.run(typed('list'))).text).toContain('\n文字底　关\n')
  await $.command.run(typed('文字底 开'))
  expect((await $.command.run(typed('list'))).text).toContain('\n文字底　中\n')
  // the levels' English names do the same, after either name of the command
  await $.command.run(typed('文字底 dense'))
  expect(kept.get('card')).toBe('dense')
  expect((await $.command.run(typed('list'))).text).toContain('\n文字底　深\n')
  await $.command.run(typed('paper faint'))
  expect(kept.get('card')).toBe('faint')
  // and the names an older build took as well, 淡 and 浓 among them, change nothing
  for (const word of ['淡', '浓', '薄', '厚', '默认', 'thin', 'solid', 'normal']) {
    expect([word, (await $.command.run(typed(`文字底 ${word}`))).text, kept.get('card')]).toEqual([word, `「${word}」看不懂：写「浅」「中」「深」或「关」。`, 'faint'])
  }
  // 重置 takes it back to 中, the veil clear
  await $.command.run(typed('遮罩 30'))
  await $.command.run(typed('重置'))
  const after = LOOKS[sets.at(-1)?.backdrop?.scene ?? '']!
  expect([kept.get('card'), kept.get('veil'), styleSet(), opacity()]).toEqual([null, null, cards(after, 'medium'), underCards])
})

test('an app that takes no style is set without the cards, said once in the log, and the cards wait', async ($, on) => {
  const { sets, kept, logs, notices } = world(on, { refuseStyle: true })
  kept.set('look', 'afternoon')
  // 文字底 is on at 中 from the start: the app refuses the look with it, so the look is set again without the cards,
  // under VEIL_ON in their place: the words are not left bare on the painting
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect([sets.at(-1)?.backdrop?.scene, sets.at(-1)?.style, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual(['afternoon', undefined, VEIL_ON])
  // said once, in the debug log alone: the person never asked for the cards, so no notice in the transcript
  expect(logs.filter(line => line.includes('不支持文字底')).length).toBe(1)
  expect(notices).toEqual([])
  // a level chosen is kept, and said to wait
  const said = (await $.command.run(typed('文字底 深'))).text
  expect(said).toBe('文字底：深，已记住。这个版本的桌面版还不支持文字底，更新后生效。')
  expect(kept.get('card')).toBe('dense')
  // the next look is set at once without it, under the same veil, and nothing more is logged
  const before = sets.length
  await $.command.run(typed('night'))
  expect([sets.length, sets.at(-1)?.backdrop?.scene, sets.at(-1)?.style, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([before + 1, 'night', undefined, VEIL_ON])
  expect(logs.filter(line => line.includes('不支持文字底')).length).toBe(1)
  // turned off, it leaves the veil clear, as everywhere; a veil the person sets is theirs
  await $.command.run(typed('文字底 关'))
  expect([sets.at(-1)?.style, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([undefined, DEFAULT_VEIL])
  await $.command.run(typed('遮罩 30'))
  await $.command.run(typed('文字底 中'))
  expect([sets.at(-1)?.style, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual([undefined, 0.3])
  expect(logs.filter(line => line.includes('不支持文字底')).length).toBe(1)
  // the rows it would wrap are left as they are
  const row = await $.ui.mount({
    plugin: 'cctheme',
    surface: 'desktop',
    component: 'CommandOutput',
    props: { command: 'cctheme', args: 'list', text: 'CCTheme 主题：', isErrored: false },
  })
  expect(JSON.stringify(await row.find({ type: 'Box' }) ?? {})).not.toContain('backgroundColor')
  await row.unmount()
})

test('设置 has a 文字底 row: 关 浅 中 深, the one on marked; under the cards the row above the prompt is on the same paper', STYLE_PROBE, async ($, on) => {
  const { kept, logs } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const mountBand = (surface: 'desktop' | 'terminal' = 'desktop') => $.ui.mount({ plugin: 'cctheme', surface, component: 'AbovePrompt', props: BAND })

  let band = await mountBand()
  await band.press({ key: 'panel' })
  await band.unmount()
  band = await mountBand()
  // 中 from the start
  expect((await band.find({ key: 'card-medium' }))?.props.dimColor).toBe(false)
  expect((await band.find({ key: 'card-off' }))?.props.dimColor).toBe(true)
  await band.press({ key: 'card-faint' })
  expect(kept.get('card')).toBe('faint')
  await band.unmount()
  band = await mountBand()
  expect((await band.find({ key: 'card-faint' }))?.props.dimColor).toBe(false)
  expect((await band.find({ key: 'card-off' }))?.props.dimColor).toBe(true)
  // on the paper where the engine draws the cards; where it draws none, the row is as it was
  const root = JSON.stringify(await band.find({ type: 'Box' }))
  expect(root.includes(cardColor(LOOKS.afternoon!, 'faint'))).toBe(hasStyle)
  expect(root.includes('rgba(')).toBe(hasStyle)
  await band.press({ key: 'card-dense' })
  expect(kept.get('card')).toBe('dense')
  await band.press({ key: 'card-off' })
  expect(kept.get('card')).toBe('off')
  await band.unmount()
  // off, 关 is marked and the row is as it was
  band = await mountBand()
  expect((await band.find({ key: 'card-off' }))?.props.dimColor).toBe(false)
  expect((await band.find({ key: 'card-medium' }))?.props.dimColor).toBe(true)
  expect(JSON.stringify(await band.find({ type: 'Box' }))).not.toContain('rgba(')
  await band.unmount()
  // the terminal draws no cards: its row is as it was
  await $.command.run(typed('文字底 中'))
  band = await mountBand('terminal')
  expect(JSON.stringify(await band.find({ type: 'Box' }))).not.toContain('rgba(')
  await band.unmount()
})

test('a phone draws no paper: under 文字底, with no veil set, its picture lies under VEIL_ON in the look\'s tint and the desktop stays clear; its veil row reads and steps from what it shows', STYLE_PROBE, async ($, on) => {
  const { sets, kept, logs } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const rect = `<rect width="100%" height="100%" fill="${veilTint(LOOKS.afternoon!)}" opacity="${VEIL_ON}"/>`
  const picture = async (surface: 'desktop' | 'mobile') => {
    const drawn = await $.ui.mount({
      plugin: 'cctheme',
      component: 'Backdrop',
      requestId: 'backdrop',
      surface,
      props: { scene: 'afternoon', plugin: 'cctheme', glass: { blur: 14, opacity: VEIL_ON } },
    })
    const source = String((await drawn.find({ type: 'Svg' }))?.props.source ?? '')
    await drawn.unmount()

    return source
  }
  // whether the veil is laid in the phone's picture and in the desktop's; and the glass, which is every screen's
  const laid = async () => [(await picture('mobile')).includes(rect), (await picture('desktop')).includes(rect)]
  const opacity = () => sets.at(-1)?.backdrop?.glass?.opacity
  const mountBand = (surface: 'desktop' | 'mobile') => $.ui.mount({ plugin: 'cctheme', surface, component: 'AbovePrompt', props: BAND })

  // nothing kept: 中, no veil set. The glass stays clear for the desktop's paper and the phone's picture is laid
  // under VEIL_ON; an engine without style has VEIL_ON in the glass already, so nothing more is laid
  expect(await picture('mobile')).toContain('</g>')
  expect([await laid(), opacity()]).toEqual([[hasStyle, false], hasStyle ? DEFAULT_VEIL : VEIL_ON])
  // the list names one veil: phones draw no backdrop yet, so it says nothing of theirs
  const listed = (await $.command.run(typed('list'))).text
  expect(listed).toContain(hasStyle ? '\n遮罩　0%\n' : '\n遮罩　42%\n')
  expect(listed).not.toContain('手机')

  // the veil row on a phone says what the phone shows, and a step goes from there, kept for every screen
  let band = await mountBand('mobile')
  await band.press({ key: 'panel' })
  await band.unmount()
  band = await mountBand('mobile')
  expect(JSON.stringify(await band.find({ type: 'Box' }))).toContain('"42%"')
  await band.press({ key: 'denser' })
  expect([kept.get('veil'), opacity(), await laid()]).toEqual([0.52, 0.52, [false, false]])
  await band.unmount()
  // on the desktop it goes from the glass
  kept.delete('veil')
  await $.command.run(typed('文字底 中'))
  expect([opacity(), await laid()]).toEqual([hasStyle ? DEFAULT_VEIL : VEIL_ON, [hasStyle, false]])
  band = await mountBand('desktop')
  expect(JSON.stringify(await band.find({ type: 'Box' }))).toContain(hasStyle ? '"0%"' : '"42%"')
  await band.press({ key: 'denser' })
  expect(kept.get('veil')).toBe(hasStyle ? 0.1 : 0.52)
  await band.unmount()

  // a veil the person sets is theirs on a phone too, 0 as well: nothing is laid
  await $.command.run(typed('遮罩 0'))
  expect([opacity(), await laid()]).toEqual([0, [false, false]])
  // 文字底 关 with no veil set: no paper anywhere, and none stood in for on the phone
  kept.delete('veil')
  await $.command.run(typed('文字底 关'))
  expect([opacity(), await laid()]).toEqual([DEFAULT_VEIL, [false, false]])
  expect((await $.command.run(typed('list'))).text).toContain('\n遮罩　0%\n')
  // and on again, the phone's veil with it
  await $.command.run(typed('文字底 中'))
  expect(await laid()).toEqual([hasStyle, false])
})

test('under the cards a command\'s output and a summary of the model\'s words are laid on the paper, on the desktop alone', STYLE_PROBE, async ($, on) => {
  const { kept, logs } = world(on)
  kept.set('look', 'night')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const output = (surface: 'desktop' | 'terminal') =>
    $.ui.mount({ plugin: 'cctheme', surface, component: 'CommandOutput', props: { command: 'cost', args: '', text: 'Total cost: $0.00', isErrored: false } })
  const summary = (isSummary: boolean) =>
    $.ui.mount({
      plugin: 'cctheme',
      surface: 'desktop',
      component: 'AssistantMessage',
      props: { text: 'Read two files', isFirstOfReply: false, ...(isSummary ? { isSummary: true as const } : {}) },
    })
  const paperOf = async (drawn: { find: (q: { type: string }) => Promise<unknown> }) => JSON.stringify((await drawn.find({ type: 'Box' })) ?? {})

  // at 中 from the start, on the paper where the engine draws the cards
  const first = await output('desktop')
  expect((await paperOf(first)).includes(cardColor(LOOKS.night!, 'medium'))).toBe(hasStyle)
  await first.unmount()
  // off: nothing is wrapped
  await $.command.run(typed('文字底 关'))
  const off = await output('desktop')
  expect(await paperOf(off)).not.toContain('rgba(')
  await off.unmount()

  await $.command.run(typed('文字底 深'))
  const paper = cardColor(LOOKS.night!, 'dense')
  // on the paper where the engine draws the cards; where it draws none, left as they are
  const onDesktop = await output('desktop')
  expect((await paperOf(onDesktop)).includes(paper)).toBe(hasStyle)
  await onDesktop.unmount()
  const inTerminal = await output('terminal')
  expect(await paperOf(inTerminal)).not.toContain('rgba(')
  await inTerminal.unmount()
  const isSummary = await summary(true)
  expect((await paperOf(isSummary)).includes(paper)).toBe(hasStyle)
  await isSummary.unmount()
  // a run of words is the style's own card: left to the app
  const words = await summary(false)
  expect(await paperOf(words)).not.toContain('rgba(')
  await words.unmount()
})

test('the gallery\'s painting is the look itself cut to its painted square, whole, with nothing past it', () => {
  for (const look of Object.values(LOOKS)) {
    const square = squareSvg(look)
    const still = squareSvg(look, true)
    const box = /<svg class="pic"[^>]*viewBox="([\d.]+) 0 ([\d.]+) ([\d.]+)"/.exec(square)

    expect([look.id, box !== null, square.length <= LIMIT, still.length <= LIMIT]).toEqual([look.id, true, true, true])
    // the square: as tall as the picture, at its left end or its right
    expect(box![2]).toBe(box![3])
    expect(Number(box![1])).toBe(look.side === 'right' ? 0 : 3072 - Number(box![3]))
    // no fade towards a column the gallery does not have, and nothing drawn past the square
    expect(square.includes('mask="url(#mx)"')).toBe(false)
    expect(square).toContain('overflow="hidden"')
    expect(/animation/.test(still)).toBe(false)
  }
})

test('the gallery\'s list: each part of the day in order, every look once; its labels say when auto shows a look', () => {
  const parts = bySlot(Object.values(LOOKS))
  const listed = parts.flatMap(part => part.looks.map(look => look.id))

  expect([...listed].sort()).toEqual(Object.keys(LOOKS).sort())
  expect(parts.map(part => part.slot)).toEqual(SLOTS.filter(slot => parts.some(part => part.slot === slot)))
  expect(whenWords(LOOKS.afternoon!)).toBe('白天 · 全年')
  for (const look of Object.values(LOOKS)) {
    expect(whenWords(look).startsWith(['清晨', '白天', '黄昏', '夜晚', '深夜'][SLOTS.indexOf(look.when.slot)]!)).toBe(true)
  }
  const ids = ['a', 'b', 'c']
  expect([stepLook(ids, 'a', -1), stepLook(ids, 'c', 1), stepLook(ids, 'b', 1), stepLook(ids, 'x', 1)]).toEqual(['c', 'a', 'c', 'a'])
})

test('/cctheme 图库 opens the gallery on the look on screen; its list picks, 试看 shows a look for a while, 换上 keeps it', async ($, on) => {
  const { sets, kept, opened, clock, toasts } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene

  expect((await $.command.run(typed('图库'))).text).toBe('图库开了。')
  expect(opened).toEqual([GALLERY])
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const exhibit = async () => (await pane.find({ type: 'Svg' }))?.props as { source: string; width: number } | undefined
  expect((await exhibit())?.source).toBe(squareSvg(LOOKS.afternoon!))
  expect((await exhibit())?.width).toBe(EXHIBIT)
  expect(await pane.find({ type: 'Text', text: '正在显示 · 已固定' })).toBeDefined()
  // 试看 on the look already on screen tries nothing: it says so, and nothing is drawn or on trial
  const before = sets.length
  await pane.press({ key: 'g-try' })
  expect([toasts.at(-1), sets.length, scene()]).toEqual([`「${LOOKS.afternoon!.title}」就是现在这套。`, before, 'afternoon'])
  const calm = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await calm.find({ key: 'trial-end' })).toBeUndefined()
  await calm.unmount()

  // a name in the list puts that look on show, with its id and its Chinese name, the two names /cctheme takes;
  // ‹ and › step through the list
  await pane.press({ key: 'g-night' })
  expect((await exhibit())?.source).toBe(squareSvg(LOOKS.night!))
  expect(await pane.find({ type: 'Text', text: `也可以叫：${LOOKS.night!.name}` })).toBeDefined()
  const ids = Object.keys(LOOKS)
  await pane.press({ key: 'g-next' })
  expect((await exhibit())?.source).toBe(squareSvg(LOOKS[ids[(ids.indexOf('night') + 1) % ids.length]!]!))
  await pane.press({ key: 'g-prev' })

  // 试看: night behind the conversation for a few seconds, nothing kept, then afternoon again
  await pane.press({ key: 'g-try' })
  expect([scene(), kept.get('look')]).toEqual(['night', 'afternoon'])
  expect(toasts.at(-1)).toBe(`试看「${LOOKS.night!.title}」${TRY_SECONDS} 秒。`)
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await band.find({ type: 'Text', text: `试看 · ${LOOKS.night!.title}` })).toBeDefined()
  await band.unmount()
  await clock.advance(TRY_SECONDS * 1000 - 100)
  expect(scene()).toBe('night')
  await clock.advance(200)
  expect(scene()).toBe('afternoon')

  // 换上 keeps it, as /cctheme <name> does
  await pane.press({ key: 'g-pin' })
  expect([scene(), kept.get('look')]).toEqual(['night', 'night'])
  await pane.unmount()

  // in the terminal, the label and the list alone; minimized to a widget, the look on screen at a glance
  const terminal = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(JSON.stringify(await terminal.find({ type: 'Box' }))).not.toContain('"Svg"')
  expect(await terminal.find({ key: 'g-afternoon' })).toBeDefined()
  await terminal.unmount()
  const widget = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, placement: 'widget' } })
  expect(((await widget.find({ type: 'Svg' }))?.props as { width: number }).width).toBe(120)
  expect(await widget.find({ key: 'g-try' })).toBeUndefined()
  await widget.unmount()
})

test('the band\'s 图库 button and the right-click menu open the gallery', async ($, on) => {
  const { kept, opened } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  await band.press({ key: 'gallery' })
  await band.unmount()
  const menu = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'ContextMenu', props: {} })
  await menu.press({ key: 'gallery' })
  await menu.unmount()
  expect(opened).toEqual([GALLERY, GALLERY])
})

test('the gallery\'s 试看 ends at the row\'s 结束试看 or when a look is chosen, and 位置\'s arrows move the look on trial', async ($, on) => {
  const { sets, kept, toasts } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene
  const mountBand = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })

  await $.command.run(typed('图库'))
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'g-night' })
  await pane.press({ key: 'g-try' })
  expect([scene(), kept.get('look')]).toEqual(['night', 'afternoon'])

  // 结束试看: the look kept comes back before the trial's time is up
  let band = await mountBand()
  await band.press({ key: 'trial-end' })
  expect(toasts.at(-1)).toBe(`试看结束，回到「${LOOKS.afternoon!.title}」。`)
  expect(scene()).toBe('afternoon')
  expect(await band.find({ key: 'trial-end' })).toBeUndefined()
  await band.unmount()

  // a look chosen ends a trial too
  await pane.press({ key: 'g-try' })
  expect(scene()).toBe('night')
  await $.command.run(typed('snow'))
  band = await mountBand()
  expect([scene(), await band.find({ key: 'trial-end' })]).toEqual(['snow', undefined])
  expect(await band.find({ type: 'Text', text: LOOKS.snow!.title })).toBeDefined()
  await band.unmount()

  // 位置's arrows move what is seen: dusk, painted on the left, on trial over afternoon, painted on the right, moves
  // right on the screen as a left look does, in towards the column
  await $.command.run(typed('afternoon'))
  await pane.press({ key: 'g-dusk' })
  await pane.press({ key: 'g-try' })
  band = await mountBand()
  await band.press({ key: 'panel' })
  await band.press({ key: 'painting-right' })
  expect(kept.get('paintingNudge')).toBe(-40)
  expect(await band.find({ type: 'Text', text: '右 40px' })).toBeDefined()
  await band.unmount()
  await pane.unmount()
})

// Every session follows what another one changes. The store is one for all of them; a write marks it (REV_KEY)
// and each session looks at the mark every two seconds. Without it, two sessions could show different looks, and the
// desktop app, which holds one light or dark for a page, would draw one of them in the other's colours.
test('what another session changes is followed here within two seconds and set once; a trial here stays through it', STYLE_PROBE, async ($, on) => {
  const { sets, kept, logs, clock } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const scene = () => sets.at(-1)?.backdrop?.scene
  const opacity = () => sets.at(-1)?.backdrop?.glass?.opacity
  // another session's write, as its own leaves the store: the value, then a mark of that session's
  let marks = 0
  const elsewhere = (key: string, value: unknown) => {
    kept.set(key, value)
    marks += 1
    kept.set('rev', `elsewhere-${marks}`)
  }
  expect(scene()).toBe('afternoon')

  // a look pinned there is shown here at the next look, two seconds on at most, and set once
  elsewhere('look', 'night')
  await clock.advance(1000)
  expect(scene()).toBe('afternoon')
  await clock.advance(1000)
  expect(scene()).toBe('night')
  const settled = sets.length
  await clock.advance(10_000)
  expect(sets.length).toBe(settled)

  // 文字底 there: the look here is set again without its cards, then again with them (VEIL_ON in their place where
  // the engine draws none)
  elsewhere('card', 'off')
  await clock.advance(2000)
  expect([sets.length, sets.at(-1)?.style, opacity()]).toEqual([settled + 1, undefined, DEFAULT_VEIL])
  elsewhere('card', 'dense')
  await clock.advance(2000)
  expect(sets.length).toBe(settled + 2)
  expect([sets.at(-1)?.style !== undefined, opacity()]).toEqual(hasStyle ? [true, DEFAULT_VEIL] : [false, VEIL_ON])
  // a setting that changes no theme (her height) asks the app for nothing
  elsewhere('tall', 300)
  await clock.advance(2000)
  expect(sets.length).toBe(settled + 2)

  // a change made here is not followed a second time here
  await $.command.run(typed('snow'))
  const own = sets.length
  await clock.advance(4000)
  expect([scene(), sets.length]).toEqual(['snow', own])

  // one made there and not yet seen when this session wrote (her height: no theme of its own) is still followed
  elsewhere('look', 'rain')
  await $.command.run(typed('Q版 300'))
  expect(scene()).toBe('snow')
  await clock.advance(2000)
  expect(scene()).toBe('rain')
  // and a command here that draws the look reads the store's at once
  elsewhere('look', 'dusk')
  await $.command.run(typed('遮罩 30'))
  expect([scene(), opacity()]).toEqual(['dusk', 0.3])

  // a trial here keeps the screen through a change there, drawn with it; at its end, the look chosen now
  await $.command.run(typed('图库'))
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'g-night' })
  await pane.press({ key: 'g-try' })
  await pane.unmount()
  expect(scene()).toBe('night')
  elsewhere('veil', 0.6)
  elsewhere('look', 'code')
  await clock.advance(2000)
  expect([scene(), opacity()]).toEqual(['night', 0.6])
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  await band.press({ key: 'trial-end' })
  await band.unmount()
  expect([scene(), opacity()]).toEqual(['code', 0.6])
})

test('a change another session makes while this one starts is followed, not taken as seen', async ($, on) => {
  // the other session writes as this one sets its first look: after this session read the store, before it watches
  let isFirst = true
  const { sets, kept, clock } = world(on, {
    onSet: () => {
      if (isFirst) {
        isFirst = false
        kept.set('look', 'night')
        kept.set('rev', 'elsewhere-1')
      }
    },
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.at(-1)?.backdrop?.scene).toBe('afternoon')
  await clock.advance(2000)
  expect(sets.at(-1)?.backdrop?.scene).toBe('night')
})

test('a session whose first look fails still keeps its clocks: it says why, asks again thirty seconds on, then at waits twice as long up to ten minutes, and the look comes once the app takes it', async ($, on) => {
  let isFailing = true
  // the times the app was asked: a try with the cards that fails is followed at once by one without them
  const tries = new Set<number>()
  const { sets, kept, logs, notices, clock } = world(on, {
    refuse: () => {
      tries.add(clock.now())

      return isFailing ? new Error('theme.set: failed') : undefined
    },
  })
  const start = clock.now()
  const since = () => [...tries].map(time => (time - start) / 1000)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(0)
  expect(logs.filter(line => line.startsWith('CCTheme: ')).length).toBe(1)
  // asked again at waits of 30 s, 60, 120, 240 and 480: each failure in the log, the transcript told only the first
  await clock.advance(10 * 60_000)
  expect(since()).toEqual([0, 30, 60, 120, 240, 480])
  expect([sets.length, logs.filter(line => line.startsWith('CCTheme: ')).length, notices.length]).toEqual([0, 6, 1])
  // the app takes themes again: the look comes at the next try, ten minutes after the last, and once
  isFailing = false
  await clock.advance(6 * 60_000)
  expect([since().at(-1), sets.length, sets.at(-1)?.backdrop?.scene]).toEqual([960, 1, 'afternoon'])
  await clock.advance(10 * 60_000)
  expect([since().at(-1), sets.length]).toEqual([960, 1])
  // and what another session changes is followed as in any other session
  kept.set('look', 'night')
  kept.set('rev', 'elsewhere-1')
  await clock.advance(2000)
  expect(sets.at(-1)?.backdrop?.scene).toBe('night')
})

test('a look another session chose, which the app here refuses, is asked for again: thirty seconds on, then at waits twice as long, until it is drawn', async ($, on) => {
  let isRefusing = false
  const tries = new Set<number>()
  const { sets, kept, clock } = world(on, {
    refuse: () => {
      tries.add(clock.now())

      return isRefusing ? 'the theme was cleared' : undefined
    },
  })
  const start = clock.now()
  const since = () => [...tries].map(time => (time - start) / 1000)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  // the other session's night, followed two seconds on and refused here: asked for again, not left as seen
  isRefusing = true
  kept.set('look', 'night')
  kept.set('rev', 'elsewhere-1')
  tries.clear()
  await clock.advance(10 * 60_000)
  expect(since()).toEqual([2, 30, 60, 120, 240, 480])
  expect(sets.at(-1)?.backdrop?.scene).toBe('afternoon')
  isRefusing = false
  await clock.advance(6 * 60_000)
  expect([since().at(-1), sets.at(-1)?.backdrop?.scene]).toEqual([960, 'night'])
  await clock.advance(20 * 60_000)
  expect(since().at(-1)).toBe(960)
})

test('a change another session makes between this one\'s reading the mark and writing its own is followed within thirty seconds; this session\'s own writes are never taken for one', async ($, on) => {
  let isCutIn = false
  const { sets, kept, clock } = world(on, {
    // the other session writes its look and its mark while this one writes 菜单, whose mark then takes the place of
    // the other's: the mark alone never shows this session the change
    onWrite: key => {
      if (isCutIn && key === 'menu') {
        isCutIn = false
        kept.set('look', 'night')
        kept.set('rev', 'elsewhere-1')
      }
    },
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  // its own writes, and the whole store read twice since: nothing is set again
  await $.command.run(typed('菜单 关'))
  await $.command.run(typed('遮罩 30'))
  const own = sets.length
  await clock.advance(60_000)
  expect(sets.length).toBe(own)
  isCutIn = true
  await $.command.run(typed('菜单 开'))
  expect([kept.get('look'), kept.get('rev') === 'elsewhere-1']).toEqual(['night', false])
  await clock.advance(2000)
  expect([sets.length, sets.at(-1)?.backdrop?.scene]).toEqual([own, 'afternoon'])
  // the whole store, read within thirty seconds, has it
  await clock.advance(28_000)
  expect([sets.length, sets.at(-1)?.backdrop?.scene]).toEqual([own + 1, 'night'])
  await clock.advance(60_000)
  expect(sets.length).toBe(own + 1)
})

test('a change another session makes while this one writes the pick it rolled at start is followed within thirty seconds, though this one\'s mark took the place of the other\'s', async ($, on) => {
  let isCutIn = true
  const { sets, kept, clock } = world(on, {
    // the other session pins night, and marks it, as this one writes its pick: this one's mark then takes the place of
    // the other's, so the mark alone never shows it the change
    onWrite: key => {
      if (isCutIn && key === 'pick') {
        isCutIn = false
        kept.set('look', 'night')
        kept.set('rev', 'elsewhere-1')
      }
    },
  })
  kept.set('met', true)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  // auto, at noon: a look of the day, rolled and drawn; the store has night, and not the other's mark
  const rolled = sets.at(-1)?.backdrop?.scene
  expect([isCutIn, kept.get('look'), kept.get('rev') === 'elsewhere-1', rolled === 'night']).toEqual([false, 'night', false, false])
  await clock.advance(2000)
  expect(sets.at(-1)?.backdrop?.scene).toBe(rolled)
  // the whole store, read within thirty seconds, has it; then nothing more is set
  await clock.advance(28_000)
  expect(sets.at(-1)?.backdrop?.scene).toBe('night')
  const settled = sets.length
  await clock.advance(20 * 60_000)
  expect(sets.length).toBe(settled)
})

test('a change another session makes while this one writes that it has met the person, once its first backdrop is drawn, is followed within thirty seconds', async ($, on) => {
  let isCutIn = true
  const { sets, kept, clock } = world(on, {
    onWrite: key => {
      if (isCutIn && key === 'met') {
        isCutIn = false
        kept.set('look', 'night')
        kept.set('rev', 'elsewhere-1')
      }
    },
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await (await $.ui.mount(backdrop('afternoon'))).unmount()
  await clock.advance(2000)
  expect([isCutIn, sets.at(-1)?.backdrop?.scene, kept.get('look')]).toEqual([false, 'afternoon', 'night'])
  await clock.advance(28_000)
  expect(sets.at(-1)?.backdrop?.scene).toBe('night')
  const settled = sets.length
  await clock.advance(20 * 60_000)
  expect(sets.length).toBe(settled)
})

test('a follow that fails part way is not taken as done: a failed read is tried again whole thirty seconds on; a set that keeps failing, at waits twice as long up to ten minutes, said once', async ($, on) => {
  // the store fails one read: the look's second after another session's change, when the follow has read the whole
  // store and goes on to choose the look
  let looksRead: number | undefined
  let isSnowFailing = false
  const tries = new Set<number>()
  const { sets, kept, notices, clock } = world(on, {
    refuseRead: key => {
      if (key !== 'look' || looksRead === undefined) {
        return undefined
      }
      looksRead += 1

      return looksRead === 2 ? 'the store could not be read' : undefined
    },
    refuse: call => {
      if (call.backdrop?.scene !== 'snow') {
        return undefined
      }
      tries.add(clock.now())

      return isSnowFailing ? new Error('theme.set: failed') : undefined
    },
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = () => sets.at(-1)?.backdrop?.scene
  expect([scene(), notices.length]).toEqual(['afternoon', 0])

  looksRead = 0
  kept.set('look', 'night')
  kept.set('rev', 'elsewhere-1')
  await clock.advance(2000)
  expect([scene(), notices.length, looksRead]).toEqual(['afternoon', 1, 2])
  // not taken in: the look at the whole store finds it, but it waits its thirty seconds, then all of it is done again
  await clock.advance(28_000)
  expect(scene()).toBe('afternoon')
  await clock.advance(2000)
  expect(scene()).toBe('night')
  looksRead = undefined

  // a set that fails at the call, for another session's snow: tried at waits that double up to ten minutes, the
  // transcript told once
  isSnowFailing = true
  const start = clock.now()
  kept.set('look', 'snow')
  kept.set('rev', 'elsewhere-2')
  await clock.advance(500_000)
  expect([...tries].map(time => (time - start) / 1000)).toEqual([2, 32, 92, 212, 452])
  expect([scene(), notices.length]).toEqual(['night', 2])
  // the app takes it again: snow at the next try, and no more
  isSnowFailing = false
  await clock.advance(440_000)
  expect([[...tries].map(time => (time - start) / 1000).at(-1), scene()]).toEqual([932, 'snow'])
  const settled = sets.length
  await clock.advance(20 * 60_000)
  expect(sets.length).toBe(settled)
})

// What Claude Code answers every read and write of a store file it cannot make sense of, word for word but for the
// folder (2.1.326 and 2.1.354).
const STORE_PATH = 'C:\\Users\\someone\\.claude\\plugins\\store\\cctheme_claude-code-theme-0123456789ab.json'
const DAMAGED = `cctheme@claude-code-theme: store file ${STORE_PATH} is malformed (JSON Parse error: Unexpected EOF)`
const DAMAGED_SAYS = {
  zh: 'CCTheme 的设置文件坏了，读不出来，改了也存不下。删掉这个文件就能恢复，设置回到默认：',
  en: "CCTheme's settings file is damaged: it can't be read, and changes can't be kept. Delete this file to fix it; the settings go back to the defaults:",
}

test('a store that cannot be read as the session starts costs neither the look, nor the row, nor /cctheme: they are there on the default settings, why is said once with the way out, and the store is followed as soon as it can be read', async ($, on) => {
  let isDamaged = true
  const refusal = () => (isDamaged ? DAMAGED : undefined)
  const { sets, toasts, notices, described, kept, clock } = world(on, { refuseRead: refusal, refuseWrite: refusal })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  // what the file held, which the session cannot know
  kept.set('look', 'code')
  kept.set('lang', 'en')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  // auto, at noon: a look of the day; the picture and the row are drawn, and the command is there
  const first = scene()
  expect([LOOKS[first]?.when.slot, sets.length, described.length]).toEqual(['day', 1, 1])
  const picture = await $.ui.mount(backdrop(first))
  expect(await picture.find({ type: 'Svg' })).toBeDefined()
  await picture.unmount()
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await band.find({ key: 'random' })).toBeDefined()

  // one failed read is let pass; at the next, two seconds on, it is said: in both languages, since the one chosen is
  // in the store, and once, however long it lasts
  const says = `${DAMAGED_SAYS.zh}\n${DAMAGED_SAYS.en}\n${STORE_PATH}`
  expect([notices, toasts]).toEqual([[], []])
  await clock.advance(2000)
  expect([notices, toasts]).toEqual([[says], [says]])
  await clock.advance(3 * 60_000)
  expect([notices.length, toasts.length, sets.length]).toEqual([1, 1, 1])

  // the list says it before the rest; a command and a press that would keep something say it in place of doing nothing
  const list = (await $.command.run(typed(''))).text ?? ''
  expect([list.startsWith(`${says}\n\n`), list.includes('● auto')]).toEqual([true, true])
  expect((await $.command.run(typed('snow'))).text).toBe(says)
  await band.press({ key: 'random' })
  expect([toasts.length, toasts.at(-1), scene(), kept.get('look')]).toEqual([2, says, first, 'code'])
  await band.unmount()

  // it can be read again: all of it is followed within two seconds, the language too, and changes are kept
  isDamaged = false
  await clock.advance(2000)
  expect([scene(), described.length]).toEqual(['code', 2])
  expect(((await $.command.run(typed('list'))).text ?? '').startsWith('CCTheme looks:')).toBe(true)
  await $.command.run(typed('snow'))
  expect([scene(), kept.get('look')]).toEqual(['snow', 'snow'])
})

test('a store that can no longer be read leaves a session as it was: its look, its settings and its language stay, one failed read is not said, and a file deleted starts anew on the defaults', async ($, on) => {
  let failing = 0
  const refusal = () => {
    failing -= 1

    return failing >= 0 ? DAMAGED : undefined
  }
  // five minutes before the day's looks give way to the dusk's
  const { sets, toasts, notices, kept, clock } = world(on, { refuseRead: refusal, now: at(15, 55) })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const drawn = async () => {
    const mounted = await $.ui.mount(backdrop('code'))
    const svg = JSON.stringify(await mounted.find({ type: 'Svg' }))

    await mounted.unmount()

    return svg
  }
  for (const [key, value] of Object.entries({ look: 'code', lang: 'en', chibiNudge: 60, tall: 300, met: true })) {
    kept.set(key, value)
  }
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const before = await drawn()

  // a file busy for a moment: nothing is said, and nothing changes
  failing = 1
  await clock.advance(4000)
  expect([notices, toasts, sets.length, (await drawn()) === before]).toEqual([[], [], 1, true])

  // damaged for good: said once, in the language chosen; the look pinned stays past the end of the part of the day, the
  // picture is still drawn, and the settings are as they were
  failing = Infinity
  const says = `${DAMAGED_SAYS.en}\n${STORE_PATH}`
  await clock.advance(4000)
  expect([notices, toasts, (await drawn()) === before]).toEqual([[says], [says], true])
  await clock.advance(10 * 60_000)
  expect([notices.length, toasts.length, scene(), sets.length, (await drawn()).length > 100_000]).toEqual([1, 1, 'code', 1, true])
  const list = (await $.command.run(typed(''))).text ?? ''
  expect([list.startsWith(`${says}\n\nCCTheme looks:`), list.includes('● code'), list.includes('on, 300 px tall')]).toEqual([true, true, true])

  // deleted, as the note says: the defaults, within two seconds and with no new session: auto, at dusk by now
  kept.clear()
  failing = 0
  await clock.advance(2000)
  expect([LOOKS[scene()]?.when.slot, (kept.get('pick') as { id: string }).id === scene()]).toEqual(['dusk', true])
  expect(((await $.command.run(typed(''))).text ?? '').startsWith('CCTheme 主题：')).toBe(true)
})

test('a pick the store does not take is shown all the same, and rolled the same at the next look; a command or a press that fails says why', async ($, on) => {
  let isLocked = true
  let isFailing = false
  const { sets, toasts, notices, kept, clock } = world(on, {
    // what Claude Code answers a write while other sessions write
    refuseWrite: () => (isLocked ? 'cctheme@claude-code-theme: $.store.set failed: Lock file is already being held' : undefined),
    refuse: () => (isFailing ? new Error('theme.set: failed') : undefined),
  })
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const first = scene()
  expect([LOOKS[first]?.when.slot, kept.get('pick'), notices]).toEqual(['day', undefined, []])
  isLocked = false
  await clock.advance(10 * 60_000)
  expect([sets.length, (kept.get('pick') as { id: string }).id]).toEqual([1, first])

  // the write a press makes
  isLocked = true
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  await band.press({ key: 'order' })
  expect(toasts.length).toBe(1)
  expect(toasts[0]!.startsWith('没做成：')).toBe(true)
  expect(toasts[0]!).toContain('Lock file is already being held')
  isLocked = false
  // a theme.set that fails at the call
  isFailing = true
  expect(((await $.command.run(typed('snow'))).text ?? '').startsWith('没做成：')).toBe(true)
  isFailing = false
  await band.press({ key: 'order' })
  expect(toasts.at(-1)!.startsWith('下一套：')).toBe(true)
  await band.unmount()
})

test('a set that fails with the cards and without them is not taken for an app without style: it is said, and the cards come with the next look', STYLE_PROBE, async ($, on) => {
  let isFailing = false
  const { sets, kept, logs, clock } = world(on, { refuse: () => (isFailing ? new Error('theme.set: failed') : undefined) })
  kept.set('look', 'afternoon')
  kept.set('card', 'medium')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const noStyleLines = () => logs.filter(line => line.includes('不支持文字底')).length
  const failures = () => logs.filter(line => line.startsWith('CCTheme: ') && !line.includes('不支持文字底')).length
  expect([sets.at(-1)?.style !== undefined, noStyleLines(), failures()]).toEqual([hasStyle, hasStyle ? 0 : 1, 0])

  // failed with the cards and without them: nothing is set, the error is said, and the cards are not given up
  isFailing = true
  kept.set('look', 'night')
  kept.set('rev', 'elsewhere-1')
  await clock.advance(2000)
  expect([sets.at(-1)?.backdrop?.scene, failures(), noStyleLines()]).toEqual(['afternoon', 1, hasStyle ? 0 : 1])
  // once the app takes themes again, the next look comes with its cards wherever the engine draws them
  isFailing = false
  kept.set('look', 'snow')
  kept.set('rev', 'elsewhere-2')
  await clock.advance(2000)
  expect([sets.at(-1)?.backdrop?.scene, sets.at(-1)?.style !== undefined, noStyleLines()]).toEqual(['snow', hasStyle, hasStyle ? 0 : 1])
})

test('a set that fails once with the cards, for a reason other than the build\'s, goes without them that once: they are asked for again, the veil comes back clear, and nothing is said of the build', STYLE_PROBE, async ($, on) => {
  let isFailing = false
  const { sets, kept, logs, clock } = world(on, {
    refuse: call => (isFailing && call.style !== undefined ? new Error('theme.set: failed') : undefined),
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const noStyleLines = () => logs.filter(line => line.includes('不支持文字底')).length
  // a command's output, on the paper or not
  const onPaper = async () => {
    const row = await $.ui.mount({
      plugin: 'cctheme',
      surface: 'desktop',
      component: 'CommandOutput',
      props: { command: 'cctheme', args: 'list', text: 'CCTheme 主题：', isErrored: false },
    })
    const box = JSON.stringify((await row.find({ type: 'Box' })) ?? {})
    await row.unmount()

    return box.includes('backgroundColor')
  }
  expect([sets.at(-1)?.style !== undefined, await onPaper()]).toEqual([hasStyle, hasStyle])

  // the set with the cards fails: the look comes without them, under VEIL_ON, and no row is laid on paper
  isFailing = true
  await $.command.run(typed('night'))
  expect([sets.at(-1)?.backdrop?.scene, sets.at(-1)?.style, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual(['night', undefined, VEIL_ON])
  expect([await onPaper(), noStyleLines()]).toEqual([false, hasStyle ? 0 : 1])
  // the app takes them again: within thirty seconds the look has its cards, with the veil clear, where the engine
  // draws them; an engine without style is left as it is
  isFailing = false
  const before = sets.length
  await clock.advance(30_000)
  expect(sets.length).toBe(hasStyle ? before + 1 : before)
  expect([sets.at(-1)?.backdrop?.scene, sets.at(-1)?.style !== undefined, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual(['night', hasStyle, hasStyle ? DEFAULT_VEIL : VEIL_ON])
  expect([await onPaper(), noStyleLines()]).toEqual([hasStyle, hasStyle ? 0 : 1])
  // 文字底 says the build lacks them only where it does
  expect(((await $.command.run(typed('文字底 深'))).text ?? '').includes('不支持')).toBe(!hasStyle)
})

test('a second trial the app refuses ends the first one too: the look chosen comes back at once, and nothing is left to time', async ($, on) => {
  const { sets, kept, toasts, clock } = world(on, {
    refuse: call => (call.backdrop?.scene === 'night' ? 'the theme was cleared' : undefined),
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run(typed('图库'))
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'g-snow' })
  await pane.press({ key: 'g-try' })
  expect(sets.at(-1)?.backdrop?.scene).toBe('snow')
  // night refused while snow is on trial: snow is over too, and afternoon is set again, not left to snow's timer
  await pane.press({ key: 'g-night' })
  await pane.press({ key: 'g-try' })
  expect(toasts.at(-1)).toBe('试看不了：the theme was cleared')
  expect(sets.at(-1)?.backdrop?.scene).toBe('afternoon')
  expect(await pane.find({ type: 'Text', text: '正在试看' })).toBeUndefined()
  await pane.unmount()
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await band.find({ key: 'trial-end' })).toBeUndefined()
  await band.unmount()
  const after = sets.length
  await clock.advance((TRY_SECONDS + 1) * 1000)
  expect(sets.length).toBe(after)
})

test('a trial the app refuses leaves nothing on trial', async ($, on) => {
  const { sets, kept, toasts } = world(on, {
    refuse: call => (call.backdrop?.scene === 'night' ? 'the theme was cleared' : undefined),
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await $.command.run(typed('图库'))
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'g-night' })
  await pane.press({ key: 'g-try' })
  expect(toasts.at(-1)).toBe('试看不了：the theme was cleared')
  // nothing is on trial: the gallery does not say 正在试看, the row names the look with no 结束试看, and the veil
  // draws the look, not the trial again
  expect(await pane.find({ type: 'Text', text: '正在试看' })).toBeUndefined()
  await pane.unmount()
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  expect(await band.find({ key: 'trial-end' })).toBeUndefined()
  expect(await band.find({ type: 'Text', text: LOOKS.afternoon!.title })).toBeDefined()
  await band.unmount()
  await $.command.run(typed('遮罩 30'))
  expect([sets.at(-1)?.backdrop?.scene, sets.at(-1)?.backdrop?.glass?.opacity]).toEqual(['afternoon', 0.3])
})

test('a trial the app refuses while the demo runs ends the demo all the same: the look chosen now comes back at once, one another session chose meanwhile too', async ($, on) => {
  const { sets, kept, toasts, clock } = world(on, {
    refuse: call => (call.backdrop?.scene === 'code' ? 'the theme was cleared' : undefined),
  })
  const ids = Object.keys(LOOKS)
  const scene = () => sets.at(-1)?.backdrop?.scene
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run(typed('轮播 3'))
  expect(scene()).toBe(ids[0])
  // another session pins night: the demo keeps the screen
  kept.set('look', 'night')
  kept.set('rev', 'elsewhere-1')
  await clock.advance(2000)
  expect(scene()).toBe(ids[0])

  await $.command.run(typed('图库'))
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'g-code' })
  await pane.press({ key: 'g-try' })
  await pane.unmount()
  expect([toasts.at(-1), scene()]).toEqual(['试看不了：the theme was cleared', 'night'])
  // nothing goes on: no step of the demo, no trial to end
  const settled = sets.length
  await clock.advance(10 * 60_000)
  expect(sets.length).toBe(settled)
})

test('whether the rows lie on the paper follows only a set that stands: a trial refused with and without the cards takes nothing from the look on screen, and one refused outright gives back nothing it lacks', STYLE_PROBE, async ($, on) => {
  let isNightFailing = false
  const { sets, kept, logs, toasts, clock } = world(on, {
    refuse: call => {
      const scene = call.backdrop?.scene

      if (scene === 'code') {
        return call.style !== undefined ? new Error('theme.set: failed') : 'the theme was cleared'
      }
      if (scene === 'rain') {
        return 'the theme was cleared'
      }

      return isNightFailing && scene === 'night' && call.style !== undefined ? new Error('theme.set: failed') : undefined
    },
  })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const scene = () => sets.at(-1)?.backdrop?.scene
  const onPaper = async () => {
    const row = await $.ui.mount({
      plugin: 'cctheme',
      surface: 'desktop',
      component: 'CommandOutput',
      props: { command: 'cctheme', args: 'list', text: 'CCTheme 主题：', isErrored: false },
    })
    const box = JSON.stringify((await row.find({ type: 'Box' })) ?? {})
    await row.unmount()

    return box.includes('backgroundColor')
  }
  const tryOut = async (id: string) => {
    await $.command.run(typed('图库'))
    const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
    await pane.press({ key: `g-${id}` })
    await pane.press({ key: 'g-try' })
    await pane.unmount()
  }
  expect([scene(), await onPaper()]).toEqual(['afternoon', hasStyle])

  // code fails with the cards and is refused without them: afternoon is on screen as it was, its rows on the paper, and
  // nothing is owed
  await tryOut('code')
  expect([toasts.at(-1), scene(), await onPaper()]).toEqual(['试看不了：the theme was cleared', 'afternoon', hasStyle])
  let settled = sets.length
  await clock.advance(10 * 60_000)
  expect([sets.length, await onPaper()]).toEqual([settled, hasStyle])

  // night goes without its cards once: no row on the paper; a trial of rain, refused outright, gives none back
  isNightFailing = true
  await $.command.run(typed('night'))
  expect([scene(), sets.at(-1)?.style, await onPaper()]).toEqual(['night', undefined, false])
  await tryOut('rain')
  expect([toasts.at(-1), scene(), await onPaper()]).toEqual(['试看不了：the theme was cleared', 'night', false])
  // the cards come once the app takes them, within thirty seconds, where the engine draws them
  isNightFailing = false
  settled = sets.length
  await clock.advance(30_000)
  expect([sets.length, scene(), await onPaper()]).toEqual([hasStyle ? settled + 1 : settled, 'night', hasStyle])
})

test('a trial or the demo that ends as the store fails a read gives the screen back all the same: the look chosen is asked for again within thirty seconds, and a look pinned meanwhile stands', async ($, on) => {
  let failsNextLook = false
  const { sets, kept, notices, clock } = world(on, {
    // the store fails the next read of the look, once: here, the look chosen as a trial or the demo ends
    refuseRead: key => {
      if (key !== 'look' || !failsNextLook) {
        return undefined
      }
      failsNextLook = false

      return 'the store could not be read'
    },
  })
  const ids = Object.keys(LOOKS)
  const scene = () => sets.at(-1)?.backdrop?.scene
  const tryOut = async (id: string) => {
    await $.command.run(typed('图库'))
    const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
    await pane.press({ key: `g-${id}` })
    await pane.press({ key: 'g-try' })
    await pane.unmount()
  }
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const start = clock.now()
  const until = (seconds: number) => clock.advance(start + seconds * 1000 - clock.now())

  // a trial of night, at its end: night stays for now, and it is said; the look chosen is back within thirty seconds
  await tryOut('night')
  await until(TRY_SECONDS - 0.1)
  failsNextLook = true
  await until(TRY_SECONDS)
  expect([failsNextLook, scene(), notices.length]).toEqual([false, 'night', 1])
  await until(30)
  expect(scene()).toBe('afternoon')

  // the demo, at its end: its last look stays for now, and it is said; the look chosen is back within thirty seconds
  await $.command.run(typed('轮播 2'))
  const end = 30 + ids.length * 2
  await until(end - 0.1)
  expect(scene()).toBe(ids.at(-1))
  failsNextLook = true
  await until(end)
  expect([failsNextLook, scene(), notices.length]).toEqual([false, ids.at(-1), 2])
  await until(90)
  expect(scene()).toBe('afternoon')

  // a look pinned while the screen is owed stands: nothing is asked for over it, then or later
  await tryOut('night')
  await until(90 + TRY_SECONDS - 0.1)
  failsNextLook = true
  await until(90 + TRY_SECONDS)
  expect([failsNextLook, scene()]).toEqual([false, 'night'])
  await $.command.run(typed('snow'))
  const settled = sets.length
  await until(90 + 20 * 60)
  expect([sets.length, scene()]).toEqual([settled, 'snow'])
})

test('文字底 关 the app does not draw is only kept: the rows, and the row above the prompt, keep the paper the screen still has until a theme without it stands', STYLE_PROBE, async ($, on) => {
  let isRefusing = false
  const { sets, kept, logs, clock } = world(on, { refuse: () => (isRefusing ? 'the theme was cleared' : undefined) })
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const onPaper = async () => {
    const row = await $.ui.mount({
      plugin: 'cctheme',
      surface: 'desktop',
      component: 'CommandOutput',
      props: { command: 'cctheme', args: 'list', text: 'CCTheme 主题：', isErrored: false },
    })
    const box = JSON.stringify((await row.find({ type: 'Box' })) ?? {})
    await row.unmount()

    return box.includes('backgroundColor')
  }
  const bandOnPaper = async () => {
    const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
    const root = JSON.stringify(await band.find({ type: 'Box' }))
    await band.unmount()

    return root.includes('rgba(')
  }
  expect([await onPaper(), await bandOnPaper()]).toEqual([hasStyle, hasStyle])

  isRefusing = true
  const said = (await $.command.run(typed('文字底 关'))).text
  expect([said, kept.get('card')]).toEqual(['文字底：关，已记住，但这里不显示主题：the theme was cleared', 'off'])
  expect([await onPaper(), await bandOnPaper()]).toEqual([hasStyle, hasStyle])
  // the app takes themes again: within thirty seconds the look comes without the cards, and the rows with it
  isRefusing = false
  await clock.advance(30_000)
  expect([sets.at(-1)?.style, await onPaper(), await bandOnPaper()]).toEqual([undefined, false, false])
})

test('a press that changes nothing sends nothing: the veil at 0 % or 100 %, Q 版 at either end with her shown, an arrow at the end of its reach', STYLE_PROBE, async ($, on) => {
  const { sets, kept, logs } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasStyle = engineTakesStyle(logs)
  const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  await band.press({ key: 'panel' })
  const row = async () => JSON.stringify(await band.find({ type: 'Box' }))
  // pressed three times over: no theme is set, the store and its mark for the other sessions stay, and so does the row
  const changesNothing = async (key: string) => {
    const before = [sets.length, [...kept.entries()], await row()]

    for (let press = 0; press < 3; press += 1) {
      await band.press({ key })
    }
    expect([sets.length, [...kept.entries()], await row()]).toEqual(before)
  }

  // the veil as it starts, clear where the engine draws the paper, and as the person set it
  if (hasStyle) {
    await changesNothing('clearer')
    expect(kept.has('veil')).toBe(false)
  }
  await $.command.run(typed('遮罩 0'))
  await changesNothing('clearer')
  // a step that changes the veil sets the theme, once a step
  const count = sets.length
  await band.press({ key: 'denser' })
  await band.press({ key: 'clearer' })
  expect([kept.get('veil'), sets.length]).toEqual([0, count + 2])
  await $.command.run(typed('遮罩 100'))
  await changesNothing('denser')

  await $.command.run(typed('Q版 120'))
  await changesNothing('smaller')
  await $.command.run(typed('Q版 480'))
  await changesNothing('bigger')
  // put away, a press at the end still shows her again
  await $.command.run(typed('Q版 关'))
  await band.press({ key: 'bigger' })
  expect([kept.get('chibi'), kept.get('tall')]).toEqual([true, 480])

  await $.command.run(typed('位置 人物 1200'))
  await changesNothing('painting-right')
  await $.command.run(typed('位置 人物 -1200'))
  await changesNothing('painting-left')
  await band.unmount()
})
