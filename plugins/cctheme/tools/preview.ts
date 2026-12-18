// Writes preview pages: each look's backdrop as the desktop gets it (laid out
// for both panels closed), in a frame the size of a window, with the
// conversation's column over it, centred: its edges dashed so it can be seen,
// under the veil as it is by default (DEFAULT_VEIL, clear); then
// the same backdrop with both panels open, drawn opaque over it, as on a laptop:
// where they cover her face or the chibi, the 设置 panel's 位置 row moves them.
//
// usage (Node 24, from the mod folder):
//   npx -y esbuild@0.24.0 tools/preview.ts --bundle --format=esm --platform=node --outfile=<tmp>/preview.mjs
//   node <tmp>/preview.mjs <out folder> [width] [height] [pose]
// then open <out folder>/index.html in a browser.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { LEFT_WIDTH, POSES, RIGHT_WIDTH, sceneSvg, type Pose } from '../hooks/chibi'
import { DEFAULT_VEIL, LOOKS } from '../hooks/looks'

const [out = 'preview', w = '1600', h = '900', pose = 'tea'] = process.argv.slice(2)
const W = Number(w)
const H = Number(h)
const poses = Object.keys(POSES)
const isSize = (px: number) => Number.isFinite(px) && px > 0

// nothing is written for a window that is no size, or a pose she has not got
if (!isSize(W) || !isSize(H) || !poses.includes(pose)) {
  console.error([
    !isSize(W) || !isSize(H) ? `"${w}" x "${h}" is not a window size: width and height are positive numbers of px.` : `"${pose}" is not a pose: ${poses.join(', ')}.`,
    'usage: node preview.mjs <out folder> [width] [height] [pose]',
  ].join('\n'))
  process.exit(1)
}
const closed = { left: 0, right: 0 }
const open = { left: LEFT_WIDTH, right: RIGHT_WIDTH }
const T = 760
const colOpen = open.left + (W - open.left - open.right - T) / 2

mkdirSync(out, { recursive: true })
const cards: string[] = []

for (const look of Object.values(LOOKS)) {
  const { source, hasChibi } = sceneSvg(look, { surface: 'desktop', layout: closed, pose: pose as Pose })
  const panel = look.mode === 'dark' ? '#2a2733' : '#ece6dc'
  const veil = look.args.backdrop !== undefined && 'glass' in look.args.backdrop && look.args.backdrop.glass ? look.args.backdrop.glass : undefined
  const tint = veil === undefined ? 'transparent' : veil.tint
  const page = [
    '<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#888;font:12px sans-serif}',
    `.win{position:relative;width:${W}px;height:${H}px;overflow:hidden}iframe{border:0;width:${W}px;height:${H}px;display:block}`,
    `.p{position:absolute;top:0;bottom:0;background:${panel}}`,
    `.c{position:absolute;top:0;bottom:0;width:${T}px;box-sizing:border-box;border:1px dashed rgba(128,128,128,.7);border-top:0;border-bottom:0}`,
    `.c::before{content:"";position:absolute;inset:0;background:${tint};opacity:${DEFAULT_VEIL}}`,
    '</style>',
    `<p>${look.id} · ${look.title} · ${source.length} chars · chibi ${hasChibi ? 'yes' : 'NO'} · window ${W}×${H}</p>`,
    // as an SVG document of its own, as the app's sandboxed frame draws it
    `<div class="win"><iframe src="${look.id}.svg"></iframe><div class="c" style="left:${(W - T) / 2}px"></div></div>`,
    '<p>both panels open over the same backdrop</p>',
    `<div class="win"><iframe src="${look.id}.svg"></iframe>`,
    `<div class="p" style="left:0;width:${open.left}px"></div><div class="p" style="right:0;width:${open.right}px"></div><div class="c" style="left:${colOpen}px"></div></div>`,
  ].join('')
  writeFileSync(join(out, `${look.id}.svg`), source)
  writeFileSync(join(out, `${look.id}.html`), page)
  cards.push(`<li><a href="${look.id}.html">${look.id} · ${look.title}</a></li>`)
}
writeFileSync(join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><ul>${cards.join('')}</ul>`)
console.log(`wrote ${cards.length} pages to ${out}`)
