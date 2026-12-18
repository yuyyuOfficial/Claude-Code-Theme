// The language the plugin's own text is in. Chinese is the default, and stays so until the person asks for English:
// /cctheme lang en (or 语言 英文), or the 设置 panel's last row. A mod cannot learn the person's language, so this is
// a switch, never a guess.
//
// Kept in the store under LANG_KEY, written as every other setting is (register.tsx: put), so every open session
// follows a change: 'en' for English, nothing for Chinese. Every text the plugin shows is written in both languages,
// the two side by side where it is used: say(lang, '中文', 'English'), or a { zh, en } pair in a table.
export type Lang = 'zh' | 'en'

export const LANG_KEY = 'lang'

// /cctheme 语言 …, /cctheme lang …, and the words for each language: one Chinese and one English, both working in
// either language.
export const LANG_WORDS = ['语言', 'lang']
export const EN_WORDS = ['英文', 'en']
export const ZH_WORDS = ['中文', 'zh']

// The 设置 row's two choices, each written in its own language in both, so anyone finds theirs.
export const LANG_NAMES: Record<Lang, string> = { zh: '中文', en: 'English' }

// The language a stored value stands for: English only when it says so.
export const langOf = (value: unknown): Lang => (value === 'en' ? 'en' : 'zh')

// A language as a person names one, in either language; undefined for anything else.
export function langSaid(word: string): Lang | undefined {
  const key = word.toLowerCase()

  return EN_WORDS.includes(key) ? 'en' : ZH_WORDS.includes(key) ? 'zh' : undefined
}

// One text in both languages, as a table keeps it.
export type Both = Record<Lang, string>

// The text in `lang`: the Chinese, or the English written beside it.
export const say = (lang: Lang, zh: string, en: string): string => (lang === 'en' ? en : zh)

// An English sentence that begins with a word written small elsewhere ("chibi Claude").
export const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)
