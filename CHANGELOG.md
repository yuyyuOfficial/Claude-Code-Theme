# Changelog / 更新记录

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [1.0.2] - 2026-12-22

### Fixed / 修复

- In very wide or flat windows (mostly on 2K, 4K and ultrawide screens) every painting reaches the window's edge. Most
  looks could leave a strip of plain colour there, her hair or the window frame cut off in a straight line. In other
  windows the paintings stay where they were. If you moved the painting out to hide the strip, press Home in the
  settings' Position row. / 在很宽或很扁的窗口里（多见于 2K、4K、超宽屏），每套画都铺到窗口边。以前大多数主题在那里
  可能露出一条底色，头发、窗框被一条竖线切断。别的窗口里，画的位置不变。如果你为了藏住那条底色把人物往外挪过，
  按设置面板「位置」一行的「归位」。

## [1.0.1] - 2026-12-22

### Changed / 变更

- Sessions start up to a second sooner: each look is worked out when it is first shown. /
  会话启动最多快约一秒：每套主题用到时才计算。
- Drawing Claude's replies no longer calls the plugin. / 绘制 Claude 的回复时不再调用插件。

### Fixed / 修复

- Changing the range during the demo no longer stops it or replaces the pinned look. /
  轮播时改「范围」，不再打断轮播，也不再换掉固定的主题。
- The first-run note about the time waits for the backdrop and stays 20 seconds; `claude -p` no longer uses it up. /
  首次的时间提示等背景画出来才弹，停留 20 秒；`claude -p` 不会再把它用掉。
- A damaged settings file no longer makes the plugin disappear: it starts on the defaults and says which file to
  delete. / 设置文件损坏时插件不再整个消失：先用默认设置，并说明要删哪个文件。
- A button or a command that fails says why. / 按钮或命令没做成时会说明原因。

## [1.0.0] - 2026-12-18

### Added / 新增

- 25 Claude-chan paintings for the Claude desktop app's Code tab, traced into pure vector and drawn at full size. Auto
  mode picks them by the part of the day (morning, day, dusk, evening, late night) and by the season. /
  25 幅 Claude 娘插画，描摹成纯矢量，按原尺寸绘制；自动模式按时段（清晨、白天、黄昏、夜晚、深夜）和季节挑选。
- A chibi Claude in the other gap, in six poses that follow the session: she thinks when you send a message, takes
  notes while Claude runs tools, is pleased with herself when a turn is answered, and reads, has her tea or nods off
  when idle. / 另一侧空隙里的 Q 版 Claude，六个动作跟着会话走：你发消息时思考，跑工具时记笔记，一轮答完得意一会儿，
  闲着时看书、喝茶、打瞌睡。
- Placement for windows from 16:9 to 32:9. The painting and the chibi can each be moved with the arrows in the
  settings, and the place is kept. / 16:9 到 32:9 的窗口都摆得好；人物和 Q 版 Claude 可以分别用设置里的箭头挪动，
  位置会记下来。
- A palette for each look, which also switches the app to the look's light or dark mode; 文字底 (paper), at medium by
  default, prints the messages on the painting's own paper, so no veil is laid over the painting. /
  每套主题自带界面配色，并切换桌面端的深浅模式；文字底（默认「中」）把消息印在画自己的纸上，画上不用再蒙遮罩。
- A gallery pane, a button row above the prompt, right-click menu items and the `/cctheme` command, with one Chinese
  and one English word for each setting and each look. Every open session follows the same look and settings. /
  图库面板、输入框上方的按钮栏、右键菜单和 `/cctheme` 命令（每项设置、每套主题都是一个中文名、一个英文名）；
  开着的会话都跟着同一套主题和设置。
- An English interface: `/cctheme lang en`, or English in the last row of the settings, puts every button, menu, reply
  and look title in English; Chinese stays the default. / 英文界面：`/cctheme lang en` 或设置最后一行选 English，
  按钮、菜单、回复和主题名都换成英文；默认仍是中文。
- The animations step on one shared beat of 30 a second (the fireworks' three bursts stay smooth). The system's
  Reduce Motion is followed, and a static mode plays no animation. / 动画踩在每秒 30 次的同一个节拍上（烟花祭的三组
  烟花保持平滑）；跟随系统的「减少动态」，也有不放动画的静态模式。
- `tools/preview.ts` shows every look in a window offline, without the desktop app. / `tools/preview.ts`
  不开桌面应用，也能离线看每套主题在窗口里的样子。

[1.0.2]: https://github.com/yuyyuOfficial/Claude-Code-Theme/releases/tag/v1.0.2
[1.0.1]: https://github.com/yuyyuOfficial/Claude-Code-Theme/releases/tag/v1.0.1
[1.0.0]: https://github.com/yuyyuOfficial/Claude-Code-Theme/releases/tag/v1.0.0
