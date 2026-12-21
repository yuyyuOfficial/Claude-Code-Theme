import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { POSES } from '../hooks/chibi'
import { GALLERY } from '../hooks/gallery'
import { EN_WORDS, ZH_WORDS } from '../hooks/lang'
import { LOOKS } from '../hooks/looks'

// The English interface (lang.ts): /cctheme lang en, /cctheme 语言 中文, or the 设置 panel's last row. Chinese is the
// default and stores nothing; English is kept as 'en', for every session. In English nothing this mod draws or says
// is in Chinese, but for the language row's way back, 中文, named in its own words for whoever reads Chinese. And the order buttons are named alike in both: 下一套 and 上一套, Next and Previous.

type SetCall = {
  backdrop?: { scene?: string }
  colors?: { label?: string }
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
    title: 'CCTheme · Gallery',
    isFocused: true,
    bodyColumns: 100,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const backdrop = (surface: 'desktop' | 'mobile', scene: string) =>
  ({
    plugin: 'cctheme',
    component: 'Backdrop',
    requestId: 'backdrop',
    surface,
    props: { scene, plugin: 'cctheme', glass: { blur: 14, opacity: 0.42 } },
  }) as const

// The engine beneath: a clock, the store, the theme, toasts, the log, the gallery's pane and the command's
// description as registered, each time. `refusing`: while true, the app answers a theme as not drawn here.
function world(on: On, now = at(12)) {
  const sets: SetCall[] = []
  const toasts: string[] = []
  const logs: string[] = []
  const described: string[] = []
  const kept = new Map<string, unknown>()
  const clock = mock.clock(on, { now })
  const app = { refusing: false }

  on('command.register', (_, e) => {
    described.push((e as { description: string }).description)

    return { value: { command: 'cctheme' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    if (app.refusing) {
      return { value: { isDrawn: false, reason: 'no theme is drawn here' } }
    }
    sets.push(e as SetCall)

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('store.get', (_, e) => ({ value: kept.get((e as { key: string }).key) }))
  on('store.set', (_, e) => {
    const { key, value } = e as { key: string; value: unknown }
    kept.set(key, value)

    return { value: undefined }
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  on('ui.log', (_, e) => {
    logs.push(e.text)

    return { value: undefined }
  })
  on('ui.open', () => ({ value: { isPlaced: true } }))

  return { sets, toasts, logs, described, kept, clock, app }
}

const HAN = /[一-鿿]/

type El = { type?: string; props?: Record<string, unknown>; children?: unknown[] }

// What a drawn tree shows a person, in order: its texts and the words its elements carry for one (a button's label,
// a picture's alt). The language row's choice 中文 is left out with `skip`, a way back meant to be read in Chinese.
function shown(node: unknown, out: string[] = [], skip = 'lang-zh'): string[] {
  if (typeof node === 'string') {
    out.push(node)

    return out
  }
  if (node === null || typeof node !== 'object') {
    return out
  }
  const { props = {}, children = [] } = node as El

  if (props.key === skip) {
    return out
  }
  for (const name of ['label', 'alt']) {
    if (typeof props[name] === 'string') {
      out.push(props[name])
    }
  }
  for (const child of children) {
    shown(child, out, skip)
  }

  return out
}

// The texts alone a tree draws, in order: a menu row's name, then its hint.
function texts(node: unknown, out: string[] = []): string[] {
  if (typeof node === 'string') {
    out.push(node)
  } else if (node !== null && typeof node === 'object') {
    for (const child of (node as El).children ?? []) {
      texts(child, out)
    }
  }

  return out
}

// Whatever of `texts` is in Chinese.
const chinese = (texts: string[]) => texts.filter(text => HAN.test(text))

// How wide a tree is drawn in the terminal, in cells: a CJK or full-width character takes two, anything else one; a
// Box's steps across are 1 (xs, sm), 2 (md) and 3 (lg) cells; a fixed width is that width, a least one at least it.
const GAP: Record<string, number> = { xs: 1, sm: 1, md: 2, lg: 3, xl: 4 }
const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/
const cells = (text: string) => [...text].reduce((sum, char) => sum + (WIDE.test(char) ? 2 : 1), 0)

function width(node: unknown): number {
  if (typeof node === 'string') {
    return cells(node)
  }
  const { type, props = {}, children = [] } = node as El
  const kids = children.filter(kid => kid !== null && kid !== undefined && kid !== false && kid !== '')
  const inner =
    type === 'Button' && kids.length === 0
      ? cells(String(props.label))
      : props.flexDirection === 'column'
        ? Math.max(0, ...kids.map(width))
        : kids.reduce<number>((sum, kid) => sum + width(kid), 0) + (GAP[String(props.columnGap)] ?? 0) * Math.max(0, kids.length - 1)

  if (typeof props.width === 'number') {
    return props.width
  }

  return typeof props.minWidth === 'number' ? Math.max(props.minWidth, inner) : inner
}

// A settings row's label: the first words it shows.
const labelOf = (row: unknown): string => shown(row, [], '')[0] ?? ''

// The 设置 panel opened, once, on a row `mount` draws: it stays open for every row drawn after.
type Handle = {
  find(query: { key: string }): Promise<unknown>
  press(query: { key: string }): Promise<unknown>
  unmount(): Promise<unknown>
}

async function openPanel(mount: () => Promise<Handle>) {
  const band = await mount()

  if ((await band.find({ key: 'tone-all' })) === undefined) {
    await band.press({ key: 'panel' })
  }
  await band.unmount()
}

test('/cctheme lang en and /cctheme 语言 中文 switch the language for every session, kept as en or as nothing, and say so in the language chosen', async ($, on) => {
  const { kept, sets, described, toasts } = world(on)
  kept.set('look', 'night')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const run = async (args: string) => (await $.command.run(typed(args))).text ?? ''

  // Chinese by default, with nothing stored; the palette's name and the command's description in Chinese
  expect(kept.has('lang')).toBe(false)
  expect(sets.at(-1)?.colors?.label).toBe(`CCTheme · ${LOOKS.night!.title}`)
  expect(described).toHaveLength(1)
  expect(described[0]!.startsWith('CCTheme 主题（English: /cctheme lang en）：')).toBe(true)

  expect(await run('lang en')).toBe('The interface is in English now. Back to Chinese: /cctheme lang zh')
  expect(kept.get('lang')).toBe('en')
  // the look is drawn again at once, its palette named in English, and the command described in English
  expect(sets.at(-1)?.colors?.label).toBe(`CCTheme · ${LOOKS.night!.en.title}`)
  expect(described.at(-1)!.startsWith('CCTheme looks (Chinese: /cctheme lang zh): ')).toBe(true)
  expect(HAN.test(described.at(-1)!)).toBe(false)
  expect(await run('night')).toBe('Now “Desk lamp”, pinned.')

  expect(await run('语言 中文')).toBe('界面换成中文了。English: /cctheme lang en')
  expect(kept.get('lang') ?? null).toBe(null)
  expect(sets.at(-1)?.colors?.label).toBe(`CCTheme · ${LOOKS.night!.title}`)
  expect(described.at(-1)).toBe(described[0])

  // the word for either language, after either of the command's names, in any case
  for (const name of ['语言', 'lang', 'Lang']) {
    for (const word of [...EN_WORDS, 'EN']) {
      await run(`${name} ${word}`)
      expect(`${name} ${word} -> ${String(kept.get('lang'))}`).toBe(`${name} ${word} -> en`)
    }
    for (const word of [...ZH_WORDS, 'ZH']) {
      await run(`${name} ${word}`)
      expect(`${name} ${word} -> ${String(kept.get('lang') ?? null)}`).toBe(`${name} ${word} -> null`)
    }
  }
  // one word each way: language, english, 英语, chinese, cn and 汉语, which an older build took as well, change nothing
  const others = [['language en', null], ['lang english', null], ['语言 英语', null], ['lang chinese', 'en'], ['lang cn', 'en'], ['语言 汉语', 'en']] as const
  for (const [said, from] of others) {
    kept.set('lang', from)
    await run(said)
    expect(`${said} -> ${String(kept.get('lang') ?? null)}`).toBe(`${said} -> ${String(from)}`)
  }
  kept.set('lang', null)

  // nothing after it, or a word it does not know: which language is on, and the way to the other, in both languages,
  // the one on first; nothing changes
  expect((await run('语言')).split('\n')).toEqual([
    '语言：中文。换成英文：/cctheme 语言 英文',
    'Language: Chinese. For English: /cctheme lang en',
  ])
  await run('lang en')
  expect((await run('lang fr')).split('\n')).toEqual([
    'Can\'t make sense of “fr”. Language: English. For Chinese: /cctheme lang zh',
    '「fr」看不懂。语言：英文。换成中文：/cctheme 语言 中文',
  ])
  expect(kept.get('lang')).toBe('en')

  // the 设置 panel's last row: Language (语言 in Chinese), then 中文 and English, the one on marked; a press switches as the
  // command does, and says so in a toast
  const mountBand = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  await openPanel(mountBand)
  let band = await mountBand()
  expect(await band.find({ type: 'Text', text: 'Language' })).toBeDefined()
  expect([(await band.find({ key: 'lang-zh' }))?.props.label, (await band.find({ key: 'lang-en' }))?.props.label]).toEqual(['中文', 'English'])
  expect([(await band.find({ key: 'lang-zh' }))?.props.dimColor, (await band.find({ key: 'lang-en' }))?.props.dimColor]).toEqual([true, false])
  expect(JSON.stringify(await band.find({ key: 'lang-en' }))).toContain('"color":"claude"')
  await band.press({ key: 'lang-zh' })
  expect(kept.get('lang') ?? null).toBe(null)
  expect(toasts.at(-1)).toBe('界面换成中文了。English: /cctheme lang en')
  await band.unmount()
  band = await mountBand()
  expect(await band.find({ type: 'Text', text: '语言' })).toBeDefined()
  expect([(await band.find({ key: 'lang-zh' }))?.props.dimColor, (await band.find({ key: 'lang-en' }))?.props.dimColor]).toEqual([false, true])
  await band.press({ key: 'lang-en' })
  expect(kept.get('lang')).toBe('en')
  expect(toasts.at(-1)).toBe('The interface is in English now. Back to Chinese: /cctheme lang zh')
  await band.unmount()
})

test('another session\'s change of language is followed here within two seconds: the palette\'s name, the description, the row and the replies', async ($, on) => {
  const { kept, sets, described, clock } = world(on)
  kept.set('look', 'night')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  let marks = 0
  // another session's write, as its own leaves the store: the value, then a mark of that session's
  const elsewhere = (key: string, value: unknown) => {
    kept.set(key, value)
    marks += 1
    kept.set('rev', `elsewhere-${marks}`)
  }
  const autoLabel = async () => {
    const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
    const label = (await band.find({ key: 'auto' }))?.props.label

    await band.unmount()

    return label
  }

  expect(await autoLabel()).toBe('自动')
  elsewhere('lang', 'en')
  await clock.advance(1000)
  expect(sets.at(-1)?.colors?.label).toBe(`CCTheme · ${LOOKS.night!.title}`)
  await clock.advance(1000)
  expect(sets.at(-1)?.colors?.label).toBe(`CCTheme · ${LOOKS.night!.en.title}`)
  expect(described.at(-1)!.startsWith('CCTheme looks')).toBe(true)
  expect(await autoLabel()).toBe('Auto')
  expect(((await $.command.run(typed(''))).text ?? '').split('\n')[0]).toBe('CCTheme looks:')

  // drawn here in the new language before the mark is looked at, it is still described again at that look
  elsewhere('lang', null)
  expect(await autoLabel()).toBe('自动')
  await clock.advance(2000)
  expect(described.at(-1)!.startsWith('CCTheme 主题')).toBe(true)
  expect(sets.at(-1)?.colors?.label).toBe(`CCTheme · ${LOOKS.night!.title}`)
  expect(((await $.command.run(typed(''))).text ?? '').split('\n')[0]).toBe('CCTheme 主题：')
})

test('/cctheme 重置 puts every setting back but the language, and says that it stays', async ($, on) => {
  const { kept } = world(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const run = async (args: string) => (await $.command.run(typed(args))).text ?? ''

  await run('lang en')
  await run('veil 20')
  await run('range dark')
  await run('chibi 300')
  const reply = await run('reset')

  expect(kept.get('lang')).toBe('en')
  expect(['veil', 'tone', 'tall'].map(key => kept.get(key) ?? null)).toEqual([null, null, null])
  expect(reply).toBe('Everything is back to its default; the language stays.')

  await run('语言 中文')
  await run('遮罩 20')
  const zh = await run('重置')

  expect(kept.get('lang') ?? null).toBe(null)
  expect(kept.get('veil') ?? null).toBe(null)
  expect(zh).toBe('都回到默认了，界面语言不变。')
})

test('the order buttons are 下一套 and 上一套, Next and Previous, on the row and in the menu; typed, those names step through the list and no older word does, and 随机 stays random', async ($, on) => {
  const { kept, sets, toasts } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const run = async (args: string) => (await $.command.run(typed(args))).text ?? ''
  const ids = Object.keys(LOOKS)
  const scene = () => sets.at(-1)?.backdrop?.scene ?? ''
  const after = (id: string, step: number) => ids[(ids.indexOf(id) + step + ids.length) % ids.length]!

  // the row's buttons and the menu's rows, in each language; a menu row's hint says more than its name
  const names = [
    { code: 'zh', next: '下一套', previous: '上一套', menuNext: '主题：下一套', menuPrevious: '主题：上一套' },
    { code: 'en', next: 'Next', previous: 'Previous', menuNext: 'Theme: Next', menuPrevious: 'Theme: Previous' },
  ]

  for (const { code, next, previous, menuNext, menuPrevious } of names) {
    kept.set('lang', code === 'en' ? 'en' : null)
    for (const surface of ['desktop', 'terminal', 'mobile'] as const) {
      const band = await $.ui.mount({ plugin: 'cctheme', surface, component: 'AbovePrompt', props: BAND })

      expect([(await band.find({ key: 'order' }))?.props.label, (await band.find({ key: 'reverse' }))?.props.label]).toEqual([next, previous])
      await band.unmount()
    }
    for (const tone of [null, 'light'] as const) {
      kept.set('tone', tone)
      const menu = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'ContextMenu', props: {} })

      for (const [key, name, button] of [['order', menuNext, next], ['reverse', menuPrevious, previous]] as const) {
        const row = texts(await menu.find({ key }))

        expect(row[0]).toBe(name)
        const hint = row.slice(1).join('')

        expect([name, hint.length > 0, hint.includes(button)]).toEqual([name, true, false])
      }
      await menu.unmount()
    }
    kept.set('tone', null)
  }

  // typed, in Chinese: the buttons' names, in either language and any case, go on in the list's order, or back; 随机
  // still picks at random
  kept.set('lang', null)
  for (const word of ['下一套', 'next', 'NEXT']) {
    const before = scene()
    const reply = await run(word)

    expect([word, scene(), kept.get('look')]).toEqual([word, after(before, 1), after(before, 1)])
    expect([word, reply]).toEqual([word, `下一套：第 ${ids.indexOf(scene()) + 1}/${ids.length} 套「${LOOKS[scene()]!.title}」，已固定。`])
  }
  for (const word of ['上一套', 'previous', 'Previous']) {
    const before = scene()
    const reply = await run(word)

    expect([word, scene(), kept.get('look')]).toEqual([word, after(before, -1), after(before, -1)])
    expect([word, reply]).toEqual([word, `上一套：第 ${ids.indexOf(scene()) + 1}/${ids.length} 套「${LOOKS[scene()]!.title}」，已固定。`])
  }
  for (const word of ['随机', 'random', 'RANDOM']) {
    const reply = await run(word)

    expect([word, reply]).toEqual([word, `随机：换成「${LOOKS[scene()]!.title}」，已固定。`])
  }
  // the words an older build took as well are not commands now: no look is called that, and nothing moves
  for (const word of ['顺序', '按顺序', 'order', '倒序', '逆序', 'reverse', 'prev', '换一套', 'shuffle']) {
    const before = [scene(), kept.get('look')]
    const reply = await run(word)

    expect([word, scene(), kept.get('look'), reply]).toEqual([word, ...before, `没有叫「${word}」的主题或设置，/cctheme 列表 看全部。`])
  }
  for (const [said, word] of [['下一套 上', '上'], ['next back', 'back'], ['下一套 跳', '跳']] as const) {
    const before = [scene(), kept.get('look')]
    const reply = await run(said)

    expect([said, scene(), kept.get('look'), reply]).toEqual([said, ...before, `「${word}」看不懂：下一套、上一套后面不用写别的。`])
  }

  // and in English, the same words with the answers in English
  kept.set('lang', 'en')
  let before = scene()
  expect(await run('next')).toBe(`Next: ${ids.indexOf(after(before, 1)) + 1} of ${ids.length}, “${LOOKS[after(before, 1)]!.en.title}”, pinned.`)
  before = scene()
  expect(await run('上一套')).toBe(`Previous: ${ids.indexOf(after(before, -1)) + 1} of ${ids.length}, “${LOOKS[after(before, -1)]!.en.title}”, pinned.`)
  const random = await run('random')
  expect(random).toBe(`Random: now “${LOOKS[scene()]!.en.title}”, pinned.`)
  expect(await run('next sideways')).toBe('Can\'t make sense of “sideways”: next and previous take nothing after them.')

  // the step's toast names the button pressed, 下一套 or 上一套, Next or Previous
  for (const code of ['zh', 'en'] as const) {
    kept.set('lang', code === 'en' ? 'en' : null)
    const band = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })

    before = scene()
    await band.press({ key: 'order' })
    expect(toasts.at(-1)).toBe(
      code === 'en'
        ? `Next: ${ids.indexOf(after(before, 1)) + 1} of ${ids.length}, “${LOOKS[after(before, 1)]!.en.title}”, pinned.`
        : `下一套：第 ${ids.indexOf(after(before, 1)) + 1}/${ids.length} 套「${LOOKS[after(before, 1)]!.title}」，已固定。`,
    )
    before = scene()
    await band.press({ key: 'reverse' })
    expect(toasts.at(-1)!.startsWith(code === 'en' ? `Previous: ${ids.indexOf(after(before, -1)) + 1} of ` : `上一套：第 ${ids.indexOf(after(before, -1)) + 1}/`)).toBe(true)
    await band.unmount()
  }
})

test('in English nothing drawn is in Chinese but the language row\'s two words: the row and its settings, the menu, the gallery and its widget, a trial, the backdrop', async ($, on) => {
  const { kept } = world(on)
  kept.set('look', 'afternoon')
  kept.set('lang', 'en')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const drawn = async (surface: 'desktop' | 'terminal' | 'mobile', component: 'AbovePrompt' | 'ContextMenu') => {
    const handle = await $.ui.mount({ plugin: 'cctheme', surface, component, props: component === 'AbovePrompt' ? BAND : {} })
    const tree = await handle.find({ type: 'Box' })

    await handle.unmount()

    return shown(tree)
  }

  // the row with 设置 open, in each state its rows can be in
  await openPanel(() => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND }))
  const states: Array<Record<string, unknown>> = [
    {},
    { paintingNudge: 40, chibiNudge: -20, tone: 'dark', card: 'faint', still: true, motion: false },
    { paintingNudge: -1200, chibiNudge: 600, tall: 480, chibi: false, veil: 1, card: 'dense', tone: 'light' },
    { cast: 'gemini', who: 'claude', look: 'auto' },
  ]

  for (const state of states) {
    for (const [key, value] of Object.entries(state)) {
      kept.set(key, value)
    }
    for (const surface of ['desktop', 'terminal', 'mobile'] as const) {
      const words = await drawn(surface, 'AbovePrompt')

      expect([JSON.stringify(state), surface, chinese(words)]).toEqual([JSON.stringify(state), surface, []])
      // the language row is there, its label and both choices
      expect(words.includes('Language') && words.includes('English')).toBe(true)
    }
    for (const key of Object.keys(state)) {
      kept.delete(key)
    }
  }
  kept.set('look', 'afternoon')

  // the right-click menu, its theme rows, and the one row left while the row is hidden
  expect(chinese(await drawn('desktop', 'ContextMenu'))).toEqual([])
  kept.set('tone', 'dark')
  expect(chinese(await drawn('desktop', 'ContextMenu'))).toEqual([])
  kept.delete('tone')
  kept.set('button', false)
  const hidden = await drawn('desktop', 'ContextMenu')
  expect(chinese(hidden)).toEqual([])
  expect(hidden).toContain('Show button row')
  kept.delete('button')

  // the gallery, docked on every surface and as a widget, on the look shown and on another; then during a trial,
  // which the row and the widget say too
  await $.command.run(typed('gallery'))
  const pane = async (surface: 'desktop' | 'terminal' | 'mobile', placement: 'dock' | 'widget' = 'dock') => {
    const handle = await $.ui.mount({ ...PANE, surface, props: { ...PANE.props, placement } })
    const words = shown(await handle.find({ type: 'Box' }))

    await handle.unmount()

    return words
  }
  for (const surface of ['desktop', 'terminal', 'mobile'] as const) {
    expect([surface, chinese(await pane(surface))]).toEqual([surface, []])
  }
  expect(chinese(await pane('desktop', 'widget'))).toEqual([])
  const gallery = await $.ui.mount({ ...PANE, surface: 'desktop' })
  // a look's Chinese name is not shown in English: its id, on the line under the title, is the name to type
  await gallery.press({ key: 'g-code' })
  const code = shown(await gallery.find({ type: 'Box' }))
  expect(chinese(code)).toEqual([])
  expect([code.some(text => text.startsWith('code · dark · ')), code.some(text => /also called/i.test(text))]).toEqual([true, false])
  await gallery.press({ key: 'g-night' })
  await gallery.press({ key: 'g-try' })
  const trying = shown(await gallery.find({ type: 'Box' }))
  expect([chinese(trying), trying.includes('Trying now')]).toEqual([[], true])
  await gallery.unmount()
  expect(chinese(await pane('desktop', 'widget'))).toEqual([])
  expect(await pane('desktop', 'widget')).toContain(`Trying · ${LOOKS.night!.en.title}`)
  for (const surface of ['desktop', 'terminal', 'mobile'] as const) {
    const words = await drawn(surface, 'AbovePrompt')

    expect([surface, chinese(words), words.includes(`Trying · ${LOOKS.night!.en.title}`), words.includes('End try')]).toEqual([surface, [], true, true])
  }

  // the backdrop's words: the look's own, and what she is doing, in English
  for (const surface of ['desktop', 'mobile'] as const) {
    const handle = await $.ui.mount(backdrop(surface, 'afternoon'))
    const alt = String((await handle.find({ type: 'Svg' }))?.props.alt)

    await handle.unmount()
    expect([surface, HAN.test(alt), alt.startsWith(LOOKS.afternoon!.en.alt)]).toEqual([surface, false, true])
    if (surface === 'desktop') {
      expect(Object.values(POSES).some(pose => alt === `${LOOKS.afternoon!.en.alt}. ${pose.says.en}`)).toBe(true)
    }
  }
  // and in Chinese, all of it: the picture and what she is doing
  kept.delete('lang')
  const handle = await $.ui.mount(backdrop('desktop', 'afternoon'))
  const alt = String((await handle.find({ type: 'Svg' }))?.props.alt)
  await handle.unmount()
  expect(Object.values(POSES).some(pose => alt === `${LOOKS.afternoon!.alt}。${pose.says.zh}`)).toBe(true)
})

test('every picture is said in both languages: a Chinese alt for the Chinese interface, an English one with no Chinese in it for the English, in the gallery and its widget as on the backdrop', async ($, on) => {
  for (const look of Object.values(LOOKS)) {
    expect([look.id, look.alt.startsWith('Claude 娘'), HAN.test(look.alt), HAN.test(look.en.alt), look.en.alt.startsWith('Claude-chan ')])
      .toEqual([look.id, true, true, false, true])
  }
  const { kept, clock } = world(on)
  kept.set('look', 'night')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const alts = async (placement: 'dock' | 'widget') => {
    const handle = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, placement } })
    const alt = String((await handle.find({ type: 'Svg' }))?.props.alt)

    await handle.unmount()

    return alt
  }
  await $.command.run(typed('图库'))
  expect([await alts('dock'), await alts('widget')]).toEqual([LOOKS.night!.alt, LOOKS.night!.alt])
  kept.set('lang', 'en')
  kept.set('rev', 'elsewhere-1')
  await clock.advance(2000)
  expect([await alts('dock'), await alts('widget')]).toEqual([LOOKS.night!.en.alt, LOOKS.night!.en.alt])
})

test('in English every reply, toast and log line is in English, whatever is asked and pressed', async ($, on) => {
  const { kept, toasts, logs, app, clock } = world(on)
  // a first session in English: its first word, once the backdrop is drawn, is English too
  kept.set('lang', 'en')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await (await $.ui.mount(backdrop('desktop', 'night'))).unmount()
  await clock.advance(2000)
  expect(toasts).toHaveLength(1)
  expect(toasts[0]!.startsWith('CCTheme follows the time of day: it is 12:00 on 1 December (UTC')).toBe(true)
  expect(toasts[0]!.endsWith('), Day in winter. If that is wrong, set your time zone: /cctheme tz +8')).toBe(true)
  const replies: Array<[string, string]> = []
  const run = async (args: string) => {
    const text = (await $.command.run(typed(args))).text ?? ''

    replies.push([args, text])

    return text
  }

  for (const args of [
    '', 'list', 'auto', 'random', 'next', 'previous', 'next back', 'next sideways',
    'night', 'spring', 'holiday', 'nowhere', 'sakura',
    'range', 'range light', 'range dark', 'range all', 'range grey', 'range all',
    'paper', 'paper faint', 'paper dense', 'paper off', 'paper thick', 'paper',
    'veil', 'veil 20', 'veil 200', 'veil 0', 'veil 42',
    'chibi', 'chibi on', 'chibi 300', 'chibi 999', 'chibi maybe', 'chibi off', 'chibi on',
    'cast', 'cast theme claude', 'cast chibi claude', 'cast chibi gemini', 'cast chibi follow', 'cast theme all', 'cast chibi nobody', 'cast nobody x', 'cast theme gemini',
    'motion', 'motion on', 'motion maybe', 'still on', 'still off', 'still maybe',
    'button off', 'button on', 'button maybe', 'menu off', 'button off', 'button on', 'menu on', 'menu maybe',
    'sidebar on', 'panel off',
    'position', 'position painting', 'position painting right', 'position chibi -60', 'position chibi left', 'position chibi',
    'position chibi 9999', 'position chibi somewhere', 'position painting home', 'position home', 'position somewhere',
    'tz', 'tz +8', 'tz 99', 'tz auto',
    'gallery', 'demo', 'demo', 'demo 1', 'demo 5', 'night', 'lang en', 'reset',
  ]) {
    await run(args)
  }

  // the presses, each with its toast: the row, 设置, the menu, the gallery's
  const mountBand = () => $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'AbovePrompt', props: BAND })
  let band = await mountBand()
  for (const key of ['auto', 'random', 'order', 'reverse']) {
    await band.press({ key })
  }
  await band.unmount()
  await openPanel(mountBand)
  band = await mountBand()
  for (const key of ['tone-light', 'tone-dark', 'tone-all', 'card-faint', 'card-dense', 'card-off', 'painting-right', 'chibi-left', 'nudge-home', 'bigger', 'chibi', 'clearer', 'still', 'motion', 'lang-en']) {
    if ((await band.find({ key })) !== undefined) {
      await band.press({ key })
    }
  }
  await band.unmount()
  // a look other than night on screen, so that 试看 on night starts a trial: the presses above pick at random
  // (随机, and the range of dark looks), and may have left night up, which 试看 only says is on now
  await run('spring')
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'g-night' })
  await pane.press({ key: 'g-try' })
  band = await mountBand()
  await band.press({ key: 'trial-end' })
  await band.unmount()
  await pane.press({ key: 'g-pin' })
  await pane.unmount()
  band = await mountBand()
  await band.press({ key: 'hide' })
  await band.unmount()
  const menu = await $.ui.mount({ plugin: 'cctheme', surface: 'desktop', component: 'ContextMenu', props: {} })
  await menu.press({ key: 'bar' })
  await menu.unmount()
  await run('reset')

  // a look the app does not draw here: what each way of choosing one says then, and the row
  app.refusing = true
  for (const args of ['night', 'random', 'next', 'auto', 'range dark', 'paper dense', 'demo', 'demo']) {
    await run(args)
  }
  band = await mountBand()
  const refusedRow = shown(await band.find({ type: 'Box' }))
  expect(refusedRow.some(text => text.startsWith('Not shown · '))).toBe(true)
  expect(chinese(refusedRow)).toEqual([])
  await band.unmount()
  app.refusing = false

  // each command above is one it takes: only nowhere, sakura (spring's old alias), and sidebar and panel, which an
  // older build took, are no look or setting
  expect(replies.filter(([, text]) => text.startsWith('There is no look or setting called')).map(([args]) => args)).toEqual(['nowhere', 'sakura', 'sidebar on', 'panel off'])
  expect(replies.filter(([, text]) => HAN.test(text))).toEqual([])
  expect(toasts.filter(text => HAN.test(text))).toEqual([])
  expect(logs.filter(text => HAN.test(text))).toEqual([])
  // every reply was heard, and said something
  expect(replies.filter(([, text]) => text.trim() === '')).toEqual([])
})

test('the English list: each look\'s id and English title, no Chinese name even when listed in full, and the way back to Chinese last', async ($, on) => {
  const { kept } = world(on)
  kept.set('look', 'code')
  kept.set('lang', 'en')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const lines = ((await $.command.run(typed('list'))).text ?? '').split('\n')

  const lineOf = (id: string) => lines.find(line => line.slice(2).startsWith(`${id.padEnd(10)} `)) ?? ''

  expect(lines[0]).toBe('CCTheme looks:')
  for (const look of Object.values(LOOKS)) {
    expect(lineOf(look.id).startsWith(`${look.id === 'code' ? '●' : '○'} ${look.id.padEnd(10)} ${look.en.title} (${look.mode}, `)).toBe(true)
  }
  // the id is the English name: no Chinese name is added, and the list in full is the list
  expect(lines.filter(line => /also called|也可以叫/.test(line))).toEqual([])
  expect(lines).toEqual(((await $.command.run(typed(''))).text ?? '').split('\n'))
  expect(lines.at(-1)).toBe('Chinese: /cctheme lang zh')
})

test('in Chinese the way to English is said: a line of the first-run note, the list\'s last line, the description\'s start', async ($, on) => {
  const { toasts, described, clock } = world(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await (await $.ui.mount(backdrop('desktop', 'night'))).unmount()
  await clock.advance(2000)

  expect(toasts).toHaveLength(1)
  expect(toasts[0]!.startsWith('CCTheme 跟着时间换主题，现在按 12 月 1 日 12:00')).toBe(true)
  expect(toasts[0]!.split('\n').at(-1)).toBe('English: /cctheme lang en')
  for (const args of ['', 'list']) {
    expect(((await $.command.run(typed(args))).text ?? '').split('\n').at(-1)).toBe('English: /cctheme lang en')
  }
  expect(described[0]!.startsWith('CCTheme 主题（English: /cctheme lang en）')).toBe(true)
})

test('in Chinese a reply, a toast or the description names each command by its Chinese word: only the way to English is in English', async ($, on) => {
  const { toasts, described, clock } = world(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  // the first-run note among them
  await (await $.ui.mount(backdrop('desktop', 'night'))).unmount()
  await clock.advance(2000)
  expect(toasts).toHaveLength(1)
  const said: string[] = []

  for (const args of [
    '', '列表', '自动', '随机', '下一套', '上一套', '下一套 跳', 'night', '没有这个',
    '范围', '范围 紫色', '范围 深色', '范围 全部', '文字底', '文字底 很深', '文字底 关', '遮罩', '遮罩 200',
    'Q版', 'Q版 999', 'Q版 也许', '角色', '角色 主题 谁', '角色 谁 x', '角色 主题 deepseek', '角色 Q版 gemini',
    '动作 也许', '静态 也许', '按钮 也许', '菜单 也许', '按钮 关', '按钮 开', '菜单 关', '按钮 关', '按钮 开', '菜单 开',
    '位置', '位置 天空', '位置 人物', '位置 人物 远', '位置 人物 9999', '位置 Q版 右', '位置 归位',
    '时区', '时区 99', '时区 +8', '时区 自动', '图库', '轮播', '轮播', '轮播 1', '语言', '语言 法语', '重置',
  ]) {
    said.push((await $.command.run(typed(args))).text ?? '')
  }
  // a command word in English, in a Chinese line; the way to English, said for one who cannot read Chinese, is left out
  const english = [
    'list', 'auto', 'random', 'next', 'previous', 'range', 'paper', 'veil', 'chibi', 'cast', 'motion', 'still', 'button',
    'menu', 'position', 'tz', 'gallery', 'demo', 'reset', 'lang', 'theme', 'follow', 'home', 'painting', 'left', 'right',
    'light', 'dark', 'all', 'on', 'off', 'faint', 'medium', 'dense',
  ]
  const slips = [...said, ...toasts, ...described]
    .flatMap(text => text.split('\n'))
    .filter(line => HAN.test(line))
    .filter(line => [...line.replaceAll('English: /cctheme lang en', '').matchAll(/\/cctheme ([^，。；：（）、]*)/g)]
      .some(([, rest]) => rest!.split(/[\s|]+/).some(word => english.includes(word.toLowerCase()))))

  expect(said.length).toBeGreaterThan(50)
  expect(slips).toEqual([])
})

test('设置 in English: each row no wider than in Chinese; Paper and Picture, whose words cannot be, no wider than the widest Chinese row', async ($, on) => {
  const { kept } = world(on)
  kept.set('look', 'afternoon')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await openPanel(() => $.ui.mount({ plugin: 'cctheme', surface: 'terminal', component: 'AbovePrompt', props: BAND }))
  // each row of the panel by its label, as wide as the terminal draws it
  const rows = async () => {
    const band = await $.ui.mount({ plugin: 'cctheme', surface: 'terminal', component: 'AbovePrompt', props: BAND })
    const tree = (await band.find({ type: 'Box' })) as El

    await band.unmount()
    const panel = (tree.children ?? [])[1] as El

    return (panel.children ?? []).map(row => ({ label: labelOf(row), width: width(row) }))
  }
  const ROWS = ['Range', 'Position', 'Chibi', 'Veil', 'Paper', 'Picture', 'Language']
  const states: Array<Record<string, unknown>> = [
    {},
    { paintingNudge: 40, chibiNudge: -20 },
    { paintingNudge: -1200, chibiNudge: 600, tall: 480 },
    { chibi: false, veil: 1, card: 'dense', still: true, motion: false, tone: 'dark' },
  ]

  for (const state of states) {
    for (const [key, value] of Object.entries(state)) {
      kept.set(key, value)
    }
    kept.delete('lang')
    const zh = await rows()
    kept.set('lang', 'en')
    const en = await rows()

    expect(en.map(row => row.label)).toEqual(ROWS)
    expect(zh.map(row => row.label)).toEqual(['范围', '位置', 'Q 版', '遮罩', '文字底', '画面', '语言'])
    const widest = Math.max(...zh.map(row => row.width))

    for (const [index, label] of ROWS.entries()) {
      const bound = label === 'Paper' || label === 'Picture' ? widest : zh[index]!.width

      expect([JSON.stringify(state), label, en[index]!.width <= bound]).toEqual([JSON.stringify(state), label, true])
    }
    // the widest Chinese row is 位置, which has as many buttons as any row and more space between them
    expect(zh[1]!.width).toBe(widest)
    for (const key of Object.keys(state)) {
      kept.delete(key)
    }
  }
})

// Every word of /cctheme is taken in any letter case: a command, a look's id, what follows them, a character's name
// and the Q of Q版. Each run below starts from the same store, the look on screen named first: in UPPER case, in Title
// case and in aLtErNaTiNg case it says, keeps and draws what it does in lower case.
test('a command is the same in any letter case: UPPER, Title and mixed case say, keep and draw what lower case does', { timeoutMs: 30_000 }, async ($, on) => {
  const { kept, sets } = world(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const start = new Map(kept)
  const light = Object.values(LOOKS).find(look => look.mode === 'light')!.id
  const dark = Object.values(LOOKS).find(look => look.mode === 'dark')!.id
  // what a run said, what it kept (but the mark of the last write, new at every write) and the look it drew last
  const run = async (commands: string[]) => {
    kept.clear()
    for (const [key, value] of start) {
      kept.set(key, value)
    }
    const said: string[] = []

    for (const args of commands) {
      said.push((await $.command.run(typed(args))).text ?? '')
    }

    return { said, kept: JSON.stringify([...kept].filter(([key]) => key !== 'rev').sort(([a], [b]) => a.localeCompare(b))), drawn: sets.at(-1)?.backdrop?.scene }
  }
  const cases: Record<string, (args: string) => string> = {
    upper: args => args.toUpperCase(),
    title: args => args.replace(/(^|\s)([a-z])/g, (_, space: string, letter: string) => `${space}${letter.toUpperCase()}`),
    mixed: args => [...args].map((letter, i) => (i % 2 === 0 ? letter.toLowerCase() : letter.toUpperCase())).join(''),
  }
  // the runs, each led by the look to have on screen; none picks a look at random (自动 and 随机, below, or a range or
  // a character that leaves the look on screen), which would differ from run to run
  const runs = [
    ['night'], ['spring'], [light, 'list'], [light, 'next'], [light, 'previous'],
    [light, 'range'], [light, 'range light'], [dark, 'range dark'], [dark, 'range all'],
    [light, 'paper'], [light, 'paper faint'], [light, 'paper medium'], [light, 'paper dense'], [light, 'paper off'], [light, 'paper off', 'paper on'],
    [light, 'veil'], [light, 'veil 20'], [light, 'veil 20%'],
    [light, 'chibi'], [light, 'chibi off'], [light, 'chibi off', 'chibi on'], [light, 'chibi 300'], [light, 'chibi 300px'],
    [light, 'cast'], [light, 'cast theme claude'], [light, 'cast theme all'], [light, 'cast chibi chatgpt'], [light, 'cast chibi gemini'],
    [light, 'cast chibi deepseek'], [light, 'cast chibi claude'], [light, 'cast chibi follow'],
    [light, 'motion'], [light, 'motion off'], [light, 'still on'], [light, 'still on', 'still off'],
    [light, 'button off'], [light, 'button off', 'button on'], [light, 'menu off'], [light, 'menu off', 'menu on'],
    [light, 'position'], [light, 'position painting'], [light, 'position painting right'], [light, 'position painting left'],
    [light, 'position chibi 60'], [light, 'position chibi 60px'], [light, 'position chibi 60', 'position chibi home'], [light, 'position chibi 60', 'position home'],
    [light, 'tz'], [light, 'tz +8'], [light, 'tz utc+8'], [light, 'tz gmt-5:30'], [light, 'tz +8', 'tz auto'],
    [light, 'gallery'], [light, 'demo 5', 'demo'], [light, 'lang'], [light, 'lang en'], [light, 'lang en', 'lang zh'], [light, 'veil 20', 'reset'],
    [light, 'q版'], [light, 'q版 关'], [light, 'q版 关', 'q版 开'], [light, 'q 版 300'], [light, 'q版 claude 关'],
    [light, '位置 q版 右'], [light, '角色 q版 chatgpt'], [light, '角色 q版 chatgpt', '角色 q版 跟随'],
  ]

  for (const commands of runs) {
    const lower = await run(commands)

    // each is a command it takes, in lower case
    expect([commands, lower.said.filter(text => /看不懂|没有叫|不是|不在|Can't make sense|There is no|is not/.test(text))]).toEqual([commands, []])
    for (const [name, write] of Object.entries(cases)) {
      const written = commands.map(write)

      expect([name, written, await run(written)]).toEqual([name, written, lower])
    }
  }
  expect(runs.length).toBeGreaterThan(60)
  // 自动 and 随机 pick at random: in any case, each picks and keeps as it does
  for (const write of [(args: string) => args, ...Object.values(cases)]) {
    const auto = await run([light, write('auto')])

    expect([write('auto'), auto.said[1]!.startsWith('自动：换成「'), kept.get('look')]).toEqual([write('auto'), true, 'auto'])
    const random = await run([light, write('random')])

    expect([write('random'), random.said[1]!.startsWith('随机：换成「'), Object.hasOwn(LOOKS, kept.get('look') as string)]).toEqual([write('random'), true, true])
  }
})
