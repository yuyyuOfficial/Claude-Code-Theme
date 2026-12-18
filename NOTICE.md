# Notices and attributions / 出处与第三方声明

CCTheme is a non-commercial fan work. It is not affiliated with or endorsed by Anthropic. Claude is a trademark of
Anthropic.
CCTheme 是非商业的粉丝作品，与 Anthropic 没有关联，也未获其认可。Claude 是 Anthropic 的商标。

## Character design / 角色设计

**Claude-chan (Claude 娘) is a character designed by ZipZipPipe (胖次狐)**: <https://space.bilibili.com/4168597>.
All rights in the character remain with the original author. Every painting and chibi pose in this project is fan art
of that design.
Claude 娘的角色设计来自 ZipZipPipe（胖次狐）。角色形象的权利归原作者所有；本项目的插画与 Q 版都是这一设计的同人创作。

## bananaeat/xiaoke-look

<https://github.com/bananaeat/xiaoke-look>, the Claude-chan theme mod this project grew from.
本项目的灵感来源。

- The nine looks in `plugins/cctheme/hooks/looks.ts` (rain, dusk, night, code, detective, spring, festival, snow,
  holiday) and four in `extra-looks.ts` (morning, afternoon, autumn, cafe) depict xiaoke-look's scenes, with its ids,
  titles and several aliases; `drizzle` is a further painting of its rainy-day tea. The paintings themselves were made
  anew for this project.
  `looks.ts` 里的九套和 `extra-looks.ts` 里的四套画的是 xiaoke-look 的场景，沿用它的 id、标题和部分别名；`drizzle` 是它雨天喝茶那一幕的又一幅。画本身都是为本项目重新画的。
- The placement that moves the painting so her face sits in the gap beside the conversation (`faceShift` in
  `plugins/cctheme/hooks/chibi.ts`) follows xiaoke-look's.
  把插画平移、让脸落在对话栏旁空隙里的摆位方法（`chibi.ts` 的 `faceShift`）沿用了 xiaoke-look 的做法。
- xiaoke-look's code is MIT-licensed; its notice is reproduced below. Its artwork is shared for non-commercial use
  only, which this project's artwork license keeps.
  xiaoke-look 的代码是 MIT 许可，许可声明附在下面；它的美术只许非商业使用，本项目的美术许可也保留这一点。

```text
MIT License

Copyright (c) 2026 bananaeat

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The artwork in illustrations/ and docs/ and the drawings in hooks/scenes/ are
not covered by this license: it is fan art of a character designed by
ZipZipPipe, shared for non-commercial use only.
```

## Jachan3113/xiaoke-plus

<https://github.com/Jachan3113/xiaoke-plus>, an extended xiaoke-look (MIT). Two things here started from its ideas:
boxes under the messages through the theme's `style` (here each painting's own paper, with a folded corner and a second
ink: `plugins/cctheme/hooks/paper.ts`), and a pane to browse the looks (`hooks/gallery.ts`). No code of it was copied;
this project's are written anew.
文字底和图库面板受它的思路启发；代码是本项目重新写的，没有照搬。

## lmy414/ai-chan-sheets

<https://github.com/lmy414/ai-chan-sheets>, completed AI-chan character sheets, licensed CC BY-NC-SA 4.0
(<https://creativecommons.org/licenses/by-nc-sa/4.0/>).
AI 娘设定图补全，CC BY-NC-SA 4.0。

- The chibi originals (attached to the releases) were generated with an AI image model using its Claude-chan sheets as
  reference; the vector poses in `plugins/cctheme/hooks/chibi/` were traced from those originals. These are new
  drawings, not copies of the sheets, and are shared under the same license, CC BY-NC-SA 4.0.
- Q 版 Claude 的原画（见 Release 附件）由 AI 图像模型参考其中的 Claude 娘设定图生成，`hooks/chibi/` 的矢量动作由原画描摹而来。
  这些是新画的作品，并非设定图的复制，按相同协议 CC BY-NC-SA 4.0 共享。

## AI-generated artwork / AI 生成的美术

The 25 master paintings and the chibi originals were generated with AI image models, hand-picked, and traced into
vector drawings for the plugin.
25 张母图和 Q 版原画由 AI 图像模型生成，经人工挑选后描摹成插件里的矢量图。

## Claude Code plugin-authoring tools

`plugins/cctheme/hooks/make-colors.js` and `plugins/cctheme/hooks/make-colors.d.ts` are copied unchanged from the
plugin-authoring tools that ship with Claude Code, whose header asks mods to copy the file into their hooks folder and
leave it as it is. They are not covered by this repository's licenses and remain under Anthropic's terms.
这两个文件原样取自 Claude Code 自带的 plugin-authoring 工具（文件头要求 mod 原样复制使用），不在本仓库的授权范围内，仍适用 Anthropic 的条款。

## Takedown / 删除请求

If you are an original author or rights holder and believe something here should not be shared, please open an issue
at <https://github.com/yuyyuOfficial/Claude-Code-Theme/issues>; it will be removed promptly.
如果原作者或权利方认为这里有不应分享的内容，请提 Issue，我们会尽快删除。
