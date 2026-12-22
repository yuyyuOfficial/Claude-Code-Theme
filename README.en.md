<p align="center">
  <img src="docs/images/hero.jpg" alt="CCTheme, the afternoon look: Claude-chan reading by a sunny window on the right, the chibi Claude standing in the gap on the left, petals and leaves drifting past" width="100%">
</p>

<h1 align="center">CCTheme</h1>

<p align="center">
  Painted, living backdrops for the <b>Claude desktop app's Code tab</b>.<br>
  25 Claude-chan paintings that follow the time of day and the season, and a chibi Claude who follows your session.
</p>

<p align="center">
  <a href="https://github.com/yuyyuOfficial/Claude-Code-Theme/releases"><img src="https://img.shields.io/badge/version-1.0.2-c2561f?style=flat" alt="Version 1.0.2"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Claude%20Code-%E2%89%A5%202.1.326-d97757?style=flat" alt="Claude Code 2.1.326 or later"></a>
  <a href="https://github.com/yuyyuOfficial/Claude-Code-Theme/actions/workflows/ci.yml"><img src="https://github.com/yuyyuOfficial/Claude-Code-Theme/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-2f6fb0?style=flat" alt="Code: MIT"></a>
  <a href="LICENSE-ART.md"><img src="https://img.shields.io/badge/art-CC%20BY--NC--SA%204.0-6b5340?style=flat" alt="Art: CC BY-NC-SA 4.0"></a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <b>English</b>
</p>

<p align="center">
  <a href="#highlights">Highlights</a> ·
  <a href="#the-looks">The looks</a> ·
  <a href="#chibi-claude">Chibi Claude</a> ·
  <a href="#install">Install</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#screens-and-windows">Screens</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#credits-and-licenses">Credits</a>
</p>

---

## Highlights

<table>
  <tr>
    <td width="62%" align="center"><img src="docs/images/scene-live.webp" alt="The autumn look: red maple leaves keep falling while the chibi sways gently on the left" width="100%"></td>
    <td width="38%" align="center"><img src="docs/images/chibi-live.webp" alt="The chibi Claude holding a teacup, breathing and blinking, her earrings and hair ends swinging" width="70%"></td>
  </tr>
  <tr>
    <td align="center"><sub>The drifting particles are the SVG's own CSS animations</sub></td>
    <td align="center"><sub>She breathes and blinks; her earrings, tassel and hair ends swing</sub></td>
  </tr>
</table>

- 🎨 **25 paintings that follow the clock**: a set each for morning, day, dusk, evening and late night, with cherry blossom, fireworks, autumn leaves, first snow and Christmas joining in their seasons.
- 🧸 **A chibi Claude who follows the session**: she thinks when you send a message, takes notes while Claude uses tools and looks pleased with herself when it answers; idle, she reads and has her tea, and late at night she nods off.
- 🌗 **The interface follows the painting**: each look brings its own colours and switches the app to light or dark.
- 📜 **Paper**: the messages are printed on the painting's own paper, so the words read without veiling the picture.
- 🖼 **A gallery**: see each painting large, try one for a few seconds, keep the one you like.
- 📐 **At home in any window**: the painting reaches the window's edge, and both she and the chibi can be moved.
- 🍃 **Quiet when you want it**: it follows the system's Reduce Motion, and a static mode plays no animation at all.
- 🌐 **English or Chinese**: `/cctheme lang en` puts every button, menu and reply in English.
- 🔒 **It only paints**: no network, no files, no commands, and it never touches a tool call.

## The looks

In the order auto mode walks through the day; a season in brackets means the look appears in that season only. Switch to any look with `/cctheme <id>`, for example `/cctheme garden`.

<table>
  <tr>
    <td align="center" width="20%"><img src="docs/images/gallery/garden.jpg" alt="Watering the balcony herbs"><br><sub><b>Balcony garden</b><br><code>garden</code> · morning</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/morning.jpg" alt="Breakfast in pajamas"><br><sub><b>Breakfast in pajamas</b><br><code>morning</code> · morning</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/ceramics.jpg" alt="Checking a celadon glaze"><br><sub><b>Celadon kiln</b><br><code>ceramics</code> · morning</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/frost.jpg" alt="Cocoa by a frosted window"><br><sub><b>Frosted window</b><br><code>frost</code> · morning (winter)</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/afternoon.jpg" alt="Reading by the window"><br><sub><b>Afternoon reading</b><br><code>afternoon</code> · day</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/rain.jpg" alt="Tea on a rainy day"><br><sub><b>Rainy-day tea</b><br><code>rain</code> · day</sub></td>
    <td align="center"><img src="docs/images/gallery/drizzle.jpg" alt="Blanket and warm tea"><br><sub><b>Blanket and tea</b><br><code>drizzle</code> · day</sub></td>
    <td align="center"><img src="docs/images/gallery/cafe.jpg" alt="Latte art at the cafe"><br><sub><b>Cafe shift</b><br><code>cafe</code> · day</sub></td>
    <td align="center"><img src="docs/images/gallery/spring.jpg" alt="Under the cherry tree"><br><sub><b>Cherry blossoms</b><br><code>spring</code> · day (spring)</sub></td>
    <td align="center"><img src="docs/images/gallery/iced.jpg" alt="Iced barley tea"><br><sub><b>Iced tea</b><br><code>iced</code> · day (summer)</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/autumn.jpg" alt="Red maples"><br><sub><b>Red maples</b><br><code>autumn</code> · day (autumn)</sub></td>
    <td align="center"><img src="docs/images/gallery/snow.jpg" alt="First snow"><br><sub><b>First snow</b><br><code>snow</code> · day (winter)</sub></td>
    <td align="center"><img src="docs/images/gallery/dusk.jpg" alt="After school at sunset"><br><sub><b>After school</b><br><code>dusk</code> · dusk</sub></td>
    <td align="center"><img src="docs/images/gallery/wisteria.jpg" alt="Under the wisteria"><br><sub><b>Wisteria</b><br><code>wisteria</code> · dusk (spring)</sub></td>
    <td align="center"><img src="docs/images/gallery/seaside.jpg" alt="Sea wall at sunset"><br><sub><b>Sea wall</b><br><code>seaside</code> · dusk (summer)</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/night.jpg" alt="Reading by the desk lamp"><br><sub><b>Desk lamp</b><br><code>night</code> · evening</sub></td>
    <td align="center"><img src="docs/images/gallery/rainnight.jpg" alt="Umbrella under a street lamp"><br><sub><b>Rainy night</b><br><code>rainnight</code> · evening</sub></td>
    <td align="center"><img src="docs/images/gallery/festival.jpg" alt="Summer festival fireworks"><br><sub><b>Fireworks festival</b><br><code>festival</code> · evening (summer)</sub></td>
    <td align="center"><img src="docs/images/gallery/moon.jpg" alt="Moon viewing"><br><sub><b>Moon viewing</b><br><code>moon</code> · evening (autumn)</sub></td>
    <td align="center"><img src="docs/images/gallery/kotatsu.jpg" alt="Mandarins at the kotatsu"><br><sub><b>Kotatsu</b><br><code>kotatsu</code> · evening (winter)</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/holiday.jpg" alt="Christmas tree"><br><sub><b>Christmas</b><br><code>holiday</code> · evening (winter)</sub></td>
    <td align="center"><img src="docs/images/gallery/code.jpg" alt="Debugging late at night"><br><sub><b>Late-night code</b><br><code>code</code> · late</sub></td>
    <td align="center"><img src="docs/images/gallery/detective.jpg" alt="Detective hunting a bug"><br><sub><b>Detective</b><br><code>detective</code> · late</sub></td>
    <td align="center"><img src="docs/images/gallery/doze.jpg" alt="Asleep over a book"><br><sub><b>Dozing off</b><br><code>doze</code> · late</sub></td>
    <td align="center"><img src="docs/images/gallery/stargaze.jpg" alt="Stargazing on the roof"><br><sub><b>Stargazing</b><br><code>stargaze</code> · late (summer)</sub></td>
  </tr>
</table>

<sub>Each tile is the square a look is pinned in at the default window size, shot from the SVG the plugin actually draws. The whole window, chibi included, is at the top of this page.</sub>

## Chibi Claude

<p align="center">
  <img src="docs/images/chibi-poses.png" alt="The chibi's six poses: reading, tea, thinking, taking notes, proud, sleepy" width="92%">
</p>

| Pose | When |
| --- | --- |
| 📖 `read` | Nothing going on |
| 🍵 `tea` | Idle, for 15 minutes in every 45 |
| 🤔 `think` | You sent a message and a turn began |
| ✒️ `write` | Claude started calling tools |
| 😌 `proud` | A turn was answered: for 40 seconds |
| 😪 `sleepy` | Idle between 23:00 and 5:00 |

- She minds the main conversation only: a subagent's turns don't change her pose.
- She stands in the gap across from the painting, 240 px tall by default, adjustable from 120 to 480 px (`/cctheme chibi 260`). The arrows in the settings' Position row move her anywhere.
- `/cctheme motion off`: she just reads, quietly.

## Install

**You need**

- The Claude desktop app, in a local session on the **Code tab** (mods don't run in WSL or SSH sessions).
- Its built-in Claude Code **2.1.326 or later** (type `/status` in the Code tab to see it). This release was tested on 2.1.326, 2.1.354 and 2.1.355.
- One theme mod at a time: the one set last wins.

**Option 1: let Claude install it**

In the Code tab, send Claude this message. It runs the install command in a terminal for you, and usually asks you to approve it first:

```text
Please run claude plugin install cctheme --marketplace yuyyuOfficial/Claude-Code-Theme in a terminal to install the CCTheme plugin
```

**Option 2: in a terminal**

```bash
claude plugin install cctheme --marketplace yuyyuOfficial/Claude-Code-Theme
```

It adds the marketplace first, then installs. If your `claude` is older and does not know `--marketplace`, use two steps:

```bash
claude plugin marketplace add yuyyuOfficial/Claude-Code-Theme
claude plugin install cctheme@claude-code-theme
```

**Option 3: in the desktop app's settings**

Open **Settings → Plugins**, use **Add** at the top right to add the marketplace `yuyyuOfficial/Claude-Code-Theme`, then search for `cctheme` and install it. Typing `/plugin` in the Code tab opens the same page, but it only searches marketplaces you have already added, so it cannot install in one step.

Then **quit the desktop app completely and open it again**, and start a new local session: the backdrop appears. The interface starts in Chinese: type `/cctheme lang en` to switch it to English, and `/cctheme` to see every look and your settings.

<details>
<summary><b>Update, disable, uninstall</b></summary>

```bash
# update (then restart the desktop app)
claude plugin update cctheme@claude-code-theme

# uninstall
claude plugin uninstall cctheme@claude-code-theme
claude plugin marketplace remove claude-code-theme
```

- To pause it, disable cctheme in the desktop app's **Settings → Plugins**, or run `claude plugin disable cctheme@claude-code-theme` in a terminal.
- If the colours stay after uninstalling: open **Settings** in the Code tab, search for `code appearance`, click **Remove colors**, and start a new session.
- Settings live in Claude Code's mod store (`~/.claude/plugins/store/`); `/cctheme reset` puts them all back to the defaults (the interface language stays).

</details>

## Usage

CCTheme's interface starts in Chinese. Type `/cctheme lang en` once, or press English in the last row of the settings, and every button, menu, reply and look title is in English, in every session; `/cctheme lang zh` switches back. This page uses the English labels.

### The button row

A row above the prompt:

```text
Afternoon reading   Auto  Random  Next  Previous          Gallery  Settings ▾  Hide
```

| Button | What it does |
| --- | --- |
| **Auto** | Changes the look with the part of the day (the default); press again for another pick from this part of the day |
| **Random** | A random look, pinned |
| **Next / Previous** | The next / previous look in the list |
| **Gallery** | Opens the gallery |
| **Settings ▾** | Range (all / light / dark), position, the chibi's size, the veil, paper, still / motion, language |
| **Hide** | Hides the row; bring it back with the right-click menu's **Show button row** or `/cctheme button on` |

The right-click menu has the same items. The look and the settings are shared by every session: change them in one, and the others usually follow within two seconds; when several change things at once, each session also checks everything every 30 seconds.

### Commands

| Command | What it does |
| --- | --- |
| `/cctheme` · `/cctheme list` | Every look, the part of the day and your settings |
| `/cctheme lang en`·`zh` | The interface in English or Chinese |
| `/cctheme <id>` | Pins a look: `/cctheme night`, `/cctheme spring` |
| `/cctheme auto` | Back to auto mode |
| `/cctheme random` · `next` · `previous` | As the buttons |
| `/cctheme range light`·`dark`·`all` | Random, Next and Previous choose only among light or dark looks (auto is not affected; see below) |
| `/cctheme chibi 260`·`off`·`on` | The chibi's height (120–480 px), or hide / show her |
| `/cctheme motion off`·`on` | Off: she just reads |
| `/cctheme still on`·`off` | No animation plays; the chibi still changes pose: add `/cctheme motion off` to hold her too |
| `/cctheme veil 20` | The veil over the conversation column (0–100 %, default 0) |
| `/cctheme paper on`·`faint`·`medium`·`dense`·`off` | Prints the messages on the painting's own paper (medium by default) |
| `/cctheme gallery` | Opens the gallery |
| `/cctheme position painting right`·`left`·`-80` · `/cctheme position chibi …` · `/cctheme position home` | Moves the painting or the chibi, as the settings' Position row does |
| `/cctheme cast …` | Whose paintings and whose chibi, chosen apart (see [Characters](#characters)) |
| `/cctheme tz -5`·`auto` | The time zone auto mode uses (an offset from UTC; it does not follow daylight saving time) |
| `/cctheme button off`·`on` · `/cctheme menu off`·`on` | Hide or show the button row / the right-click menu items |
| `/cctheme demo`, `/cctheme demo 3` | Shows every look in turn, for recordings: 6 s each, or a whole number of seconds from 2 to 60; again to stop |
| `/cctheme reset` | Every setting back to its default; the interface language stays |

<sub>Each command has one Chinese word as well, for example 列表, 自动, 随机, 下一套, 上一套, 范围 浅色, Q版 关, 动作 关, 静态 开, 遮罩 20, 文字底 开, 图库, 位置 人物 右, 位置 Q版 -40, 时区 +8, 轮播, 重置, 语言 中文.</sub>

### Auto mode

<p align="center">
  <img src="docs/images/day-cycle.jpg" alt="Five parts of a day: watering the balcony herbs, reading in the afternoon, after school at dusk, the desk lamp at night, stargazing late" width="100%">
</p>

| Part of the day | Hours | All year | Added in season |
| --- | --- | --- | --- |
| Morning | 5–9 | garden, morning, ceramics | winter: frost |
| Day | 9–16 | afternoon, rain, drizzle, cafe | spring: spring · summer: iced · autumn: autumn · winter: snow |
| Dusk | 16–19 | dusk | spring: wisteria · summer: seaside |
| Evening | 19–23 | night, rainnight | summer: festival · autumn: moon · winter: kotatsu, holiday |
| Late | 23–5 | code, detective, doze | summer: stargaze |

- **A new install starts in auto mode.** Pick a look, Random or Next and it is pinned; Auto or `/cctheme auto` brings auto back.
- **The time is the clock of the machine the session runs on.** The first time the desktop app draws the backdrop, a note shows the time the plugin read; if that is wrong (a cloud session runs on UTC), set your offset once: `/cctheme tz -5`.
- At the start of each part of the day it picks a look from that part's group and keeps it until the next; seasons are northern-hemisphere.
- **Range does not reach auto mode**: the looks of morning, day and dusk are all light, those of evening and late night all dark, and auto goes by the part of the day alone. For dark looks all day, use Random or pin one.

### Characters

Every look and every chibi carries a tag for who is drawn, and the two are chosen apart: `/cctheme cast theme <name>` shows only that character's looks, and `/cctheme cast chibi <name>` keeps that character's chibi whatever the look. Claude is the only one for now; the commands are ready for characters to come.

### Paper

The veil makes the words readable by laying a film over the whole painting; the paper does it the other way: the painting stays clear, and the words are printed on the look's own paper. Claude's replies are a sheet with a corner folded over and yours a small slip, each with a second ink a little off register underneath, as in a screen print.

- Three levels: faint, medium, dense; medium by default. The veil is 0 by default, so the whole painting shows.
- The desktop app alone draws the paper; the terminal is unchanged.

### Gallery

Open it with the Gallery button, Theme: Gallery in the right-click menu, or `/cctheme gallery`. On top is the look picked, drawn large with its label; below, every look by part of the day. Try puts it behind the conversation for 8 seconds, and Use keeps it.

## Screens and windows

<p align="center">
  <img src="docs/images/screens.webp" alt="One look on different screens: 16:9 with both panels open; a 1536 px wide laptop with both panels closed; 21:9 with the right panel closed, the painting reaching the window edge" width="100%">
</p>

- **Desktop**: the painting reaches the window's edge, on 2K, 4K and ultrawide screens too. In a window 1920 px wide or wider it looks right with the panels open or closed.
- **A laptop with its panels open**: her face or the chibi may end up under a panel. Move them clear with the arrows in the settings' Position row, and the place is kept; or close the panels.
- **Phones**: the Claude mobile app currently draws no plugin backdrop (in Claude Code's docs the backdrop is drawn on the desktop alone), so CCTheme doesn't show on a phone.

## How it works

For the curious: open a heading to read it.

<details>
<summary><b>Mods and themes</b></summary>

A Claude Code plugin can carry a **mod**: event handlers that run inside Claude Code's own process. The desktop app's Code tab lets a mod theme it: a backdrop drawn behind the conversation (`Backdrop`, since 2.1.319) and the UI palette with light or dark mode (since 2.1.324). CCTheme uses exactly these:

```text
session.start   → $.theme.set({ colors, backdrop })   this look's palette and backdrop
ui.render       → Backdrop      draws the backdrop: one Svg (painting + chibi)
                → AbovePrompt   the button row and quick settings
                → ContextMenu   the right-click menu items
turn.start / tool.call / turn.complete → the chibi's pose (watched only, passed on untouched)
command.run     → /cctheme
$.store / $.clock → remembers settings; checks the clock every 10 min and her pose every 5 s
```

</details>

<details>
<summary><b>One SVG, two styles</b></summary>

The app takes only a pure-vector `Svg` as a backdrop, **at most 131,072 characters** long. And in practice, as soon as a `Backdrop` holds two `Svg`s, the app treats the whole backdrop as a still picture and drops every animation. So the painting and the chibi have to share one SVG, and those 131,072 characters:

| Part | Characters |
| --- | --- |
| One painting (with its particles and their animation) | 98,270 – 101,888 |
| One chibi pose, held still | 24,506 – 25,090 |
| One chibi pose with its animation layer (lids, swinging earrings / tassel / hair ends) | 27,326 – 27,523 |
| The longest whole backdrop at the default settings | 129,528 when first drawn (snow, with the proud pose); 129,596 once its animations have run on, 1,476 to spare |

- Moved layouts and a taller chibi run a little longer; should a combination ever go over, that backdrop is drawn **without the chibi** rather than refused.
- Painting and chibi share one id space: her ids are upper case, the painting's lower case, and a test checks that no id is defined twice, so every `url(#id)` finds its own element.
- No shader on top: under a shader the app shows a capture of the SVG at about 85 % size, which softens the lines; a bare SVG is drawn at full size.

</details>

<details>
<summary><b>From a painting to a vector backdrop</b></summary>

1. **The master.** Each look starts as a finished 1536×1024 painting in a flat, screen-print style: few, large areas of colour, which trace well. She stands on one side; the scenery runs out on the other.
2. **Trace only what shows.** Only the 1024×1024 square on her side is traced, and towards the window's edge only as far out as a 1920×1031 window shows; each scene file says how far that is (`PAINTED`). The rest is one plain fill and costs no characters. Where a wider window would show more than that, the whole painting moves out, so what shows is always traced (unless moved with Position).
3. **Tracing.** The square is split into flat colour areas and vectorised into paths, spending the character budget by how visible each part is on screen. Her face lines are drawn as centre-line strokes so her features stay crisp.
4. **Fade and particles.** The picture fades into paper towards the conversation; petals, rain, snow, leaves and fireworks are CSS `@keyframes` animations inside the SVG.
5. **Palette.** `makeColors` builds the whole UI palette from the paper colour and a few accents, and the look declares itself light or dark.

Tracing is not fully automatic. A few steps take a person or an agent looking at the picture, by these rules:

- **Which side.** She need not be painted to one side on purpose: if she sits left of centre, the look is pinned on the left; right of centre, on the right.
- **Which face.** With several faces, a look pinned on the left takes the leftmost and one pinned on the right the rightmost. Placement goes by that face, so whoever is outermost is never cut off by the window's edge; better that someone nearer the middle ends up under the conversation.
- **Which region.** The window's outermost sides must not be left without background, or with one large flat colour. A landscape with nobody in it is traced from a region, and the agent picks the region by looking.
- **Particles.** What falls in this picture, its colour, how many and how fast, is decided by looking too.

> The tracer (make-look) will be developed as a project of its own: given a picture, an agent finds the face, picks the region and the particles, and traces it into a scene within the budget. It does not live in this repository, which holds finished looks only.

</details>

<details>
<summary><b>A style prompt for reference: let the painting save the characters</b></summary>

The character budget is settled when the master is painted; tracing only adds it up. In these 25 looks a backdrop is about 100,000 characters, of which the outlines of its colour areas take 75,730 – 81,000; a look is drawn with 293 – 431 paths, about 200 characters each. So every further patch of colour costs about 200 characters, and a gradient, a texture or a bush drawn leaf by leaf breaks into dozens of patches.

Below is a prompt put together from the way these masters are painted, as a reference for anyone painting their own. The characters it saves go back to the face and the silhouette, so the picture gets cheaper and crisper at once:

```text
Flat screen-print (silkscreen poster) anime illustration, 3:2 landscape, 1536x1024.

COLOUR  A limited palette, about a dozen flat colours, and one paper colour for the ground.
        Every area is one solid fill with a hard edge. No gradients, no airbrush, no soft
        shadows, no glow or bloom, no blur, no grain, no paper texture, no halftone dots.
LINE    Clean outlines of even weight in one dark colour, every shape closed. No sketch
        lines, no hatching. Hair is a few large locks, not loose strands.
LIGHT   Two tones per material at most: the base and one flat shadow shape. A highlight is
        a single flat shape, used sparingly. No rim light, no reflections.
DETAIL  Spend the detail on the face and the hands. Keep lace, patterns and accessories
        few and large. The background is large simple shapes without outlines, lighter
        and lower in contrast than the figure: no leaves drawn one by one, no bricks, no
        crowds, no lettering.
LAYOUT  One character, from the knees or the waist up, wholly inside the left 1024x1024
        square (or the right one), her face in the upper third of the picture. On the
        other side the scenery thins out into the flat paper colour. Nothing that matters
        in the lowest third.
LEAVE OUT  Falling or floating things (petals, snow, rain, leaves, sparks, steam): they
        are added afterwards as animation.
```

| What it asks | Where it saves | What it does for the picture |
| --- | --- | --- |
| Flat fills with hard edges, no gradients or textures | One colour, one outline; gradients and textures are cut into many small areas | Crisp at any zoom, clean areas |
| Lines of even weight, closed shapes | Every broken line and hatch stroke is a shape of its own | Unbroken outlines that stay clean when small |
| Two tones per material at most | One layer of shading less is one layer of outlines less | The precision saved goes to her features |
| A background of large shapes without outlines, low in contrast | Every small thing in a background is an area of its own | She stands out, and the conversation's column stays calm |
| The whole character inside the 1024×1024 square on one side | Past the square only the edge colours run on, at no cost | The whole budget goes to what can show on screen |
| Her face in the upper third, nothing that matters in the lowest third | The picture fades from about 58 % of its height down and is plain paper at about 96 %: detail painted there does not show | Her face is clear of the fade, always whole |
| Falling things left out of the master | Painted, they are still specks; added as animation they take about 5,200 – 10,900 characters a look | Petals, rain and snow that move |

A check before tracing: if her features and the outlines still read at a quarter of the size, the areas are large enough.

</details>

<details>
<summary><b>Placement: the SVG lays itself out</b></summary>

<p align="center">
  <img src="docs/images/layout.jpg" alt="Layout: a 215 px sidebar, the 760 px conversation column and a 264 px side panel; her face sits on the right gap's centre line, the chibi in the middle of the left gap" width="100%">
</p>

The backdrop SVG knows the window size (`vw`, `vh`) and nothing of the app's layout: the app hands a backdrop only the scene's name, the veil and the colour scheme, not whether its panels are open. So CCTheme lays out for both panels closed with the 760 px conversation column centred (where an open panel covers her, Position moves her clear), and writes every position as a CSS `calc()` over the window size:

- **The painting** is shifted so her face stands a set distance out from the column's edge (145.75 px for a look painted on the right, 194.75 px on the left: in a 1920 px window, the centre line of the gap with both panels open), within two bounds: where what is traced would not reach the window's edge (a window wider or flatter than 1920×1031) the painting moves out until it does, so the plain ground past it never shows; and her face keeps 100 px clear of the window's edge.
- **The chibi** stands across the column the same set distance out from its edge (in the middle of her gap, in a window too narrow for that). She is always drawn at the height set, neither scaled nor hidden: where her gap is narrower than she is, or she is moved towards the column, the conversation is drawn over her, and the window cuts off what leaves it. Her place is one `translate(max(…), calc(100vh - …))`, her half width and her height folded into its two lengths, the fewest characters it can take.
- **Nudges** (the settings' Position row): the painting's nudge is added to the shift worked out above, outside both its bounds; a nudged painting is drawn only up to its square, the edge colours past it masked into paper within 96 units (about 48 px); moved in, it first shows the strip of that square that was never traced, as plain ground. The chibi's nudge is added to her place just as freely, up to 5,000 px either way (enough to take her from her place out of a 7680 px window on either side; that far, the numbers written for her place stay four digits, so no backdrop is longer); 1,100 px in brings her to the like place across the column. Nudges are kept as out or in, so a look painted on the other side mirrors them.
- The tests check these bounds on 19 desktop windows (and each look's `PAINTED` against its shapes), and after nudges: the painting and the chibi each move by exactly the nudge, and the chibi keeps her size; where her gap is wider than she is, she stands wholly in it by default.

</details>

<details>
<summary><b>Animation: on one beat</b></summary>

- **Chibi Claude**: breathing (3.4 s), a slow sway from the feet (±0.6°, 9 s), one blink and then a double blink in every 9 s, earrings and tassel swinging ±5°, hair ends swaying ±2.5° every 3 s.
- **One beat.** The particles and each of her movements are CSS animations, played by the app's compositor. Played smooth as they were, sixty or seventy animations make the whole window draw a new frame at every screen refresh (60 a second on most screens) for as long as the session is open. Now every animation but the fireworks' three bursts (below) is stepped, all of them on one shared beat of 30 a second: what changes, changes together, and the window draws 30 frames a second; 15 when only she is moving. Each step is small: apart from rain, nothing is more than 3.3 px from where the smooth animation had it (steam and ripples, soft shapes both; 1.6 px for the rest), and no part of her moves a quarter of a pixel in a step. Rain falls its whole way in a second, so one beat is about a third of a raindrop's own length, much as rain looks on film.
- **How** (`hooks/pace.ts`). CSS `steps()` divides only the stretch between two keyframes, and its steps land on the beat only if that stretch starts on a beat and lasts a whole number of them. So at load each animation is rewritten for its own period: keyframes moved to the nearest beat, every property written at every keyframe, an eased stretch cut into three straight ones (five where something grows or shrinks), and each stretch given as many steps as it has beats. Keyframe percentages are written to six places: one a tenth of a millisecond off its beat is drawn in a frame of its own for the first seconds after a load.
- **Measured** (headless Chromium, software rendering: relative values only): 24 of the 25 looks go from 60 frames a second to 30, and the whole browser's processor time falls by 20–43 % (32 % at the median); with only chibi Claude moving, from 60 to 15, and by 55 %. The fireworks' three bursts stay smooth (rewriting them would take nearly 3,000 more characters, which do not fit), so that look draws 44–55 frames a second while they bloom, and saves only 7 %.
- **Rain no longer comes in bursts.** The tracer starts a scene's particles 7.5 s apart, which is nothing to a raindrop that falls in one second: the fifty-odd drops of a rain look fell together and faded out together, with one beat in every second when none showed, and most ripples opened at once. Now ten or more drops or ripples on one period take ten starts in turn, 1.1 s apart (a whole number of beats): a tenth of a second on from each other for a raindrop, exactly the time it takes to fade in, so as many show at every beat; about half a second for a ripple's five. The other particles start where they did. It costs each of the three rain looks about 215 characters.
- **A fifth less rain and snow.** Where 45 or more drops or flakes share a period, every fifth is left out: the three rain looks go from 56, 56 and 50 drops to 45, 45 and 40, and the snow look from 56 flakes to 45. The rain was too thick; the snow makes room for the rewrite of a still scene described below. A particle is about 85 characters, so each of the four looks is about 930 shorter. The flakes of the other winter looks (40 at most) are as traced.
- **A pose change no longer starts everything over.** The app draws a moving `Svg` in a frame of its own; when the `Svg` changes, the frame loads again and every animation in it starts from the beginning. Each pose change used to send the snow and the petals back to their starting places. Now a redraw moves every animation's start back by the time since the first draw, so the new picture goes on where the last one was, and a redraw with nothing changed gives the very same `Svg`, which loads nothing. Swapping the picture the same way in a browser: of the snow look's 66 flakes at the time, a jump of 48.6 px on average before, 15 of them appearing or vanishing; 0.9 px now, and none.
- Under the system's Reduce Motion (`prefers-reduced-motion: reduce`) she and every painting's particles hold still.
- Static mode strips every `@keyframes`, `animation` and `transition` rule from the SVG and leaves the particles where they rest; with no animation text at all, the app takes it for a still picture. The chibi still changes pose with the time and the session, each change a new drawing; `/cctheme motion off` keeps her reading.

</details>

## FAQ

<details>
<summary><b>It's installed, but there is no backdrop</b></summary>

1. **Quit** the desktop app completely (not just the window), reopen it, and start a new **local** session.
2. In `/plugin`, check that cctheme is enabled and shows "mod active" under its name.
3. Make sure no other theme mod is on.
4. Type `/cctheme afternoon`: if the app refuses to draw, the reply says why.
5. Check with `/status` that Claude Code is 2.1.326 or later.

</details>

<details>
<summary><b>With Reduce Motion on, some backdrops are blank</b></summary>

Wherever a scene has to be shown still, the app writes the SVG out again before drawing it, and past 131,072 characters it draws nothing. The plugin leaves the longest looks room to spare; if one is blank all the same, turn on static mode: `/cctheme still on`.

</details>

<details>
<summary><b>The backdrop moves a few seconds after the Position arrows</b></summary>

With Reduce Motion on and the like, the app gathers changes that come close together and draws them about five seconds later. Switching sessions or reloading draws them at once.

</details>

<details>
<summary><b>With the panels open, her face is covered</b></summary>

Move the painting clear with the arrows in the settings' Position row, and the place is kept; in a narrow window, closing the panels is better.

</details>

<details>
<summary><b>A strip of plain colour shows at the window's edge</b></summary>

- The painting was moved in with Position: nothing is painted where it moved away, so plain ground or paper shows. Press Home in the settings' Position row, or `/cctheme position painting home`.
- It was never moved: up to version 1.0.1 this could happen in very wide or flat windows (mostly on 2K, 4K and ultrawide screens). Update the plugin.

</details>

<details>
<summary><b>Chibi Claude is gone</b></summary>

- Moved out of the window: press Home in the settings' Position row.
- Hidden: `/cctheme chibi on`.
- Covered by the conversation in a narrow window: close the panels or widen the window.

</details>

<details>
<summary><b>Auto mode's look doesn't match the time</b></summary>

The plugin can only read the clock of the machine the session runs on. `/cctheme tz` shows the time it reads; if it is wrong, set your offset once with `/cctheme tz -5` (yours instead). A cloud session is where this happens most: its clock is UTC.

</details>

<details>
<summary><b>The conversation is hard to read</b></summary>

The paper is medium by default: take Dense if the words are still too faint, `/cctheme paper dense`. Or lay a veil over the painting: `/cctheme veil 40`.

</details>

<details>
<summary><b>The messages have no paper</b></summary>

- The desktop app is too old to take the theme's `style`: update it and the paper appears; until then a 42 % veil stands in for it, so the words never sit bare on the painting.
- With the system's increased contrast or an accessibility font on, the app draws the messages its own way.
- The terminal never shows the paper.

</details>

<details>
<summary><b>Two sessions, one dark and one light, and the colours are mixed up</b></summary>

Every session shares one look and usually follows a change within two seconds; when several sessions change things at once, each checks everything every 30 seconds, and a look the app can't draw yet is tried again later. If it still happens, press Auto in that session; a session open since before an update needs the desktop app quit and reopened.

</details>

<details>
<summary><b>Does it go online or read my files?</b></summary>

No. It only paints the backdrop: no network, no files, no commands, and it never changes a tool call. Mods are not sandboxed, so this is worth checking yourself: run `claude plugin validate plugins/cctheme`, and its `calls:` line lists every API it uses. See [SECURITY.md](SECURITY.md).

</details>

## Development

```text
.claude-plugin/marketplace.json   marketplace manifest (this repository is a marketplace)
plugins/cctheme/
├─ .claude-plugin/plugin.json      plugin manifest
├─ hooks/
│  ├─ register.tsx                 entry: the theme, /cctheme, button row, right-click menu, gallery, backdrop, the chibi's poses
│  ├─ looks.ts / extra-looks.ts    each look: palette, light or dark, part of the day and season, Chinese name
│  ├─ paper.ts                     the paper
│  ├─ gallery.ts                   the gallery
│  ├─ lang.ts                      the two languages, Chinese and English
│  ├─ chibi.ts                     the chibi: poses, motion, placement, joined into one SVG
│  ├─ pace.ts                      the beat: the animations on one shared 30-a-second step (the fireworks excepted)
│  ├─ shuffle.ts / schedule.ts     auto, random, next: parts of the day, seasons, range, characters
│  ├─ spec.ts                      the look types
│  ├─ scenes/*.ts                  the 25 paintings (generated: don't edit)
│  ├─ chibi/*.ts                   the chibi's six poses (generated: don't edit)
│  └─ make-colors.js               the palette generator, from Claude Code's plugin-authoring tools
├─ tests/                         tests
└─ tools/preview.ts                offline preview
docs/images/                       pictures for the README
```

```bash
cd plugins/cctheme
claude plugin validate .   # manifest, hooks and the APIs it calls
claude plugin test .       # tests: every look with every pose under the limit, placement on many screens, animation, commands, buttons…
```

Offline preview: see each look in a window without the desktop app (needs Node.js).

```bash
cd plugins/cctheme
npx -y esbuild@0.24.0 tools/preview.ts --bundle --format=esm --platform=node --outfile=../../.preview/preview.mjs
node ../../.preview/preview.mjs ../../.preview/out 1920 1031 tea
```

Then open `.preview/out/index.html` with any local web server.

To take part, please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Roadmap

- [ ] Open-source the make-look tracer: turn any picture into a new look (being refined)
- [ ] More scenes and seasonal looks
- [ ] Follow the panels by themselves, once the app tells mods whether they are open

## Credits and licenses

CCTheme stands on the shoulders of:

- **[bananaeat/xiaoke-look](https://github.com/bananaeat/xiaoke-look)**: the Claude-chan theme mod for Claude Code that inspired this project. The nine looks of `hooks/looks.ts`, and morning, afternoon, autumn and cafe, paint xiaoke-look's own scenes (drizzle grew out of its rainy-day tea); the placement that puts her face in the gap beside the conversation comes from it too. xiaoke-look's code is MIT; its artwork is for non-commercial use only.
- **[Jachan3113/xiaoke-plus](https://github.com/Jachan3113/xiaoke-plus)**: an extended xiaoke-look (MIT). Two things here started from it: boxes under the messages through the theme's `style` (here: each painting's own paper, a folded corner and a second ink), and a pane to browse the looks. The code here is this project's own; none was copied.
- **[lmy414/ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets)**: completed AI-chan character sheets. The chibi's original art was generated with its Claude-chan sheets as reference (CC BY-NC-SA 4.0).
- **[ZipZipPipe (胖次狐)](https://space.bilibili.com/4168597)**: the Claude-chan character design. All rights in the character remain with the original author.
- `hooks/make-colors.js` and `make-colors.d.ts` are copied unchanged from Claude Code's plugin-authoring tools (their header asks mods to copy them as they are) and are not covered by this repository's licenses.

**Licenses**

| What | License |
| --- | --- |
| Code: `register.tsx`, `looks.ts`, `extra-looks.ts`, `chibi.ts`, `paper.ts`, `gallery.ts`, `lang.ts`, `pace.ts`, `shuffle.ts`, `schedule.ts`, `spec.ts` in `plugins/cctheme`, the tests and tools | [MIT](LICENSE) |
| Art: the vector drawings in `hooks/scenes/` and `hooks/chibi/`, the pictures in `docs/images/`, the original paintings and chibi originals attached to the releases | [CC BY-NC-SA 4.0](LICENSE-ART.md) (attribution, **non-commercial**, share-alike) |

Full attributions and third-party notices: [NOTICE.md](NOTICE.md).

> [!NOTE]
> This is a **non-commercial fan work**. It is not affiliated with or endorsed by Anthropic; Claude is a trademark of Anthropic. **This project was built with heavy use of AI, so please bear that in mind.** The code and docs were written with a lot of help from AI, and the paintings and chibi originals were generated with AI image models, hand-picked, and traced into vectors. If you are an original author or rights holder and something here is not right, please [open an issue](https://github.com/yuyyuOfficial/Claude-Code-Theme/issues) and we will deal with it promptly.

<p align="center">
  <a href="https://star-history.com/#yuyyuOfficial/Claude-Code-Theme&Date">
    <img src="https://api.star-history.com/svg?repos=yuyyuOfficial/Claude-Code-Theme&type=Date" alt="Star history" width="70%">
  </a>
</p>

<p align="center"><sub>If she brightens your Code tab, a ⭐ helps others find her.</sub></p>
