<p align="center">
  <img src="docs/images/hero.jpg" alt="CCTheme：午后·窗边读书。右侧是捧书望向窗外的 Claude 娘插画，左侧空隙里站着 Q 版 Claude，空中飘着花瓣和落叶" width="100%">
</p>

<h1 align="center">CCTheme · Claude 娘主题</h1>

<p align="center">
  给 <b>Claude 桌面端 Code 标签页</b>的动态背景主题。<br>
  25 幅随时段与季节轮换的 Claude 娘插画，加上一个会跟着你的会话做事的 Q 版 Claude。
</p>

<p align="center">
  <a href="https://github.com/yuyyuOfficial/Claude-Code-Theme/releases"><img src="https://img.shields.io/badge/version-1.0.1-c2561f?style=flat" alt="版本 1.0.1"></a>
  <a href="#安装"><img src="https://img.shields.io/badge/Claude%20Code-%E2%89%A5%202.1.326-d97757?style=flat" alt="Claude Code 2.1.326 或更新"></a>
  <a href="https://github.com/yuyyuOfficial/Claude-Code-Theme/actions/workflows/ci.yml"><img src="https://github.com/yuyyuOfficial/Claude-Code-Theme/actions/workflows/ci.yml/badge.svg" alt="测试"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-2f6fb0?style=flat" alt="代码：MIT"></a>
  <a href="LICENSE-ART.md"><img src="https://img.shields.io/badge/art-CC%20BY--NC--SA%204.0-6b5340?style=flat" alt="美术：CC BY-NC-SA 4.0"></a>
</p>

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="#特色">特色</a> ·
  <a href="#画廊">画廊</a> ·
  <a href="#q-版-claude">Q 版 Claude</a> ·
  <a href="#安装">安装</a> ·
  <a href="#使用">使用</a> ·
  <a href="#屏幕与窗口">屏幕与窗口</a> ·
  <a href="#原理">原理</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="#致谢与授权">致谢与授权</a>
</p>

---

## 特色

<table>
  <tr>
    <td width="62%" align="center"><img src="docs/images/scene-live.webp" alt="秋日·红叶：红叶不断飘落，Q 版 Claude 在左侧轻轻摇晃" width="100%"></td>
    <td width="38%" align="center"><img src="docs/images/chibi-live.webp" alt="Q 版 Claude 端着茶杯，会呼吸、眨眼，耳坠和发梢在摆动" width="70%"></td>
  </tr>
  <tr>
    <td align="center"><sub>飘落物是 SVG 自带的 CSS 动画</sub></td>
    <td align="center"><sub>Q 版 Claude 会呼吸、眨眼，耳坠、流苏和发梢会摆动</sub></td>
  </tr>
</table>

- 🎨 **25 幅插画，跟着时间走**：清晨、白天、黄昏、夜晚、深夜各有一组，樱花、烟花、红叶、初雪和圣诞按季节加入。
- 🧸 **会跟着会话做事的 Q 版 Claude**：你发消息她思考，Claude 用工具她记笔记，答完她得意一会儿；闲着时看书喝茶，深夜打瞌睡。
- 🌗 **界面跟着画走**：每套主题自带配色，自动切换浅色或深色。
- 📜 **文字底**：消息印在这套画自己的纸上，不用把画蒙起来也看得清字。
- 🖼 **图库**：看大图，「试看」几秒，喜欢就「换上」。
- 📐 **什么窗口都合适**：画铺到窗口边，人物和 Q 版 Claude 都能挪。
- 🍃 **也可以很安静**：跟随系统的「减少动态」，还有不放任何动画的静态模式。
- 🌐 **中文或英文界面**：`/cctheme lang en` 把按钮、菜单和回复都换成英文。
- 🔒 **只画背景**：不联网、不读写文件、不执行命令，也不碰任何工具调用。

## 画廊

按自动模式里的时段排列，括号里是只在那个季节出现的主题。每套有两个名字，英文 id 和中文名：`/cctheme garden` 和 `/cctheme 浇花` 都直接切到这一套。

<table>
  <tr>
    <td align="center" width="20%"><img src="docs/images/gallery/garden.jpg" alt="清晨·阳台浇花"><br><sub><b>清晨·阳台浇花</b><br><code>garden</code> · <code>浇花</code> · 清晨</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/morning.jpg" alt="清晨·睡衣早餐"><br><sub><b>清晨·睡衣早餐</b><br><code>morning</code> · <code>早餐</code> · 清晨</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/ceramics.jpg" alt="晨窑·青瓷验釉"><br><sub><b>晨窑·青瓷验釉</b><br><code>ceramics</code> · <code>青瓷</code> · 清晨</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/frost.jpg" alt="冬晨·霜窗可可"><br><sub><b>冬晨·霜窗可可</b><br><code>frost</code> · <code>霜窗</code> · 清晨（冬）</sub></td>
    <td align="center" width="20%"><img src="docs/images/gallery/afternoon.jpg" alt="午后·窗边读书"><br><sub><b>午后·窗边读书</b><br><code>afternoon</code> · <code>午后</code> · 白天</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/rain.jpg" alt="雨天·窗边茶"><br><sub><b>雨天·窗边茶</b><br><code>rain</code> · <code>雨天</code> · 白天</sub></td>
    <td align="center"><img src="docs/images/gallery/drizzle.jpg" alt="雨天·毛毯热茶"><br><sub><b>雨天·毛毯热茶</b><br><code>drizzle</code> · <code>毛毯</code> · 白天</sub></td>
    <td align="center"><img src="docs/images/gallery/cafe.jpg" alt="咖啡店·打工"><br><sub><b>咖啡店·打工</b><br><code>cafe</code> · <code>咖啡店</code> · 白天</sub></td>
    <td align="center"><img src="docs/images/gallery/spring.jpg" alt="春日·樱花"><br><sub><b>春日·樱花</b><br><code>spring</code> · <code>樱花</code> · 白天（春）</sub></td>
    <td align="center"><img src="docs/images/gallery/iced.jpg" alt="夏日·午后冰饮"><br><sub><b>夏日·午后冰饮</b><br><code>iced</code> · <code>冰饮</code> · 白天（夏）</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/autumn.jpg" alt="秋日·红叶"><br><sub><b>秋日·红叶</b><br><code>autumn</code> · <code>红叶</code> · 白天（秋）</sub></td>
    <td align="center"><img src="docs/images/gallery/snow.jpg" alt="冬日·初雪"><br><sub><b>冬日·初雪</b><br><code>snow</code> · <code>初雪</code> · 白天（冬）</sub></td>
    <td align="center"><img src="docs/images/gallery/dusk.jpg" alt="黄昏·放学"><br><sub><b>黄昏·放学</b><br><code>dusk</code> · <code>黄昏</code> · 黄昏</sub></td>
    <td align="center"><img src="docs/images/gallery/wisteria.jpg" alt="春暮·紫藤"><br><sub><b>春暮·紫藤</b><br><code>wisteria</code> · <code>紫藤</code> · 黄昏（春）</sub></td>
    <td align="center"><img src="docs/images/gallery/seaside.jpg" alt="夏暮·海堤"><br><sub><b>夏暮·海堤</b><br><code>seaside</code> · <code>海堤</code> · 黄昏（夏）</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/night.jpg" alt="夜读·台灯"><br><sub><b>夜读·台灯</b><br><code>night</code> · <code>夜读</code> · 夜晚</sub></td>
    <td align="center"><img src="docs/images/gallery/rainnight.jpg" alt="雨夜·街灯伞下"><br><sub><b>雨夜·街灯伞下</b><br><code>rainnight</code> · <code>雨夜</code> · 夜晚</sub></td>
    <td align="center"><img src="docs/images/gallery/festival.jpg" alt="夏夜·烟花祭"><br><sub><b>夏夜·烟花祭</b><br><code>festival</code> · <code>烟花</code> · 夜晚（夏）</sub></td>
    <td align="center"><img src="docs/images/gallery/moon.jpg" alt="秋夜·赏月"><br><sub><b>秋夜·赏月</b><br><code>moon</code> · <code>赏月</code> · 夜晚（秋）</sub></td>
    <td align="center"><img src="docs/images/gallery/kotatsu.jpg" alt="冬夜·被炉蜜柑"><br><sub><b>冬夜·被炉蜜柑</b><br><code>kotatsu</code> · <code>被炉</code> · 夜晚（冬）</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/gallery/holiday.jpg" alt="圣诞·新年"><br><sub><b>圣诞·新年</b><br><code>holiday</code> · <code>圣诞</code> · 夜晚（冬）</sub></td>
    <td align="center"><img src="docs/images/gallery/code.jpg" alt="深夜·敲代码"><br><sub><b>深夜·敲代码</b><br><code>code</code> · <code>敲代码</code> · 深夜</sub></td>
    <td align="center"><img src="docs/images/gallery/detective.jpg" alt="深夜·侦探推理"><br><sub><b>深夜·侦探推理</b><br><code>detective</code> · <code>侦探</code> · 深夜</sub></td>
    <td align="center"><img src="docs/images/gallery/doze.jpg" alt="深夜·伏案小睡"><br><sub><b>深夜·伏案小睡</b><br><code>doze</code> · <code>小睡</code> · 深夜</sub></td>
    <td align="center"><img src="docs/images/gallery/stargaze.jpg" alt="深夜·屋顶观星"><br><sub><b>深夜·屋顶观星</b><br><code>stargaze</code> · <code>观星</code> · 深夜（夏）</sub></td>
  </tr>
</table>

<sub>画廊里是每套主题在默认窗口下钉住那一侧的方形区域，由插件实际生成的 SVG 截图而来。完整画面（含 Q 版 Claude）见页首。</sub>

## Q 版 Claude

<p align="center">
  <img src="docs/images/chibi-poses.png" alt="Q 版 Claude 的六个动作：看书、喝茶、思考、记笔记、得意、打瞌睡" width="92%">
</p>

| 动作 | 什么时候 |
| --- | --- |
| 📖 看书 `read` | 闲着的时候 |
| 🍵 喝茶 `tea` | 闲着时，每 45 分钟里有 15 分钟在喝茶 |
| 🤔 思考 `think` | 你发出消息、这一轮开始时 |
| ✒️ 记笔记 `write` | Claude 开始调用工具时 |
| 😌 得意 `proud` | 这一轮回答完，持续 40 秒 |
| 😪 打瞌睡 `sleepy` | 23:00–5:00 闲着的时候 |

- 她只看主对话：子代理（subagent）的动静不会让她换动作。
- 她站在插画对面的空隙里，默认高 240px，可以在 120–480px 之间调（`/cctheme Q版 260`）。用设置面板「位置」的箭头可以把她挪到任何地方。
- `/cctheme 动作 关`：她就一直安静地看书。

## 安装

**需要**

- Claude 桌面应用，在 **Code 标签页**的本地会话里使用（mods 不在 WSL 和 SSH 会话里运行）。
- 内置的 Claude Code **2.1.326 或更新**（在 Code 标签页输入 `/status` 查看）。本版本在 2.1.326、2.1.352 和 2.1.354 上测试过。
- 同一时间只开一个主题 mod，后设的会盖掉先设的。

**方法一：让 Claude 替你装**

在 Code 标签页把下面这句话发给 Claude，它会在终端里替你运行安装命令，运行前通常会先请你批准：

```text
请在终端里运行 claude plugin install cctheme --marketplace yuyyuOfficial/Claude-Code-Theme 帮我安装 CCTheme 插件
```

**方法二：在终端里**

```bash
claude plugin install cctheme --marketplace yuyyuOfficial/Claude-Code-Theme
```

这一句会先加入插件市场再安装。如果你的 `claude` 较旧、不认识 `--marketplace`，就分两步：

```bash
claude plugin marketplace add yuyyuOfficial/Claude-Code-Theme
claude plugin install cctheme@claude-code-theme
```

**方法三：在桌面应用的设置里**

打开**设置 → 插件**，用右上角的**添加**加入插件市场 `yuyyuOfficial/Claude-Code-Theme`，再搜索 `cctheme` 安装。在 Code 标签页输入 `/plugin` 也会打开这个页面，但它只搜已经加入的市场，不能一步装好。

装好后**完全退出并重新打开**桌面应用，再开一个新的本地会话，背景就会出现。输入 `/cctheme` 看看全部主题和当前设置。

<details>
<summary><b>更新、停用与卸载</b></summary>

```bash
# 更新到最新版本（之后重启桌面应用）
claude plugin update cctheme@claude-code-theme

# 卸载
claude plugin uninstall cctheme@claude-code-theme
claude plugin marketplace remove claude-code-theme
```

- 只想暂时停用：在桌面应用的**设置 → 插件**里停用 cctheme，或者在终端运行 `claude plugin disable cctheme@claude-code-theme`。
- 卸载后界面配色还留着：在 Code 标签页打开 **Settings**，搜索 `code appearance`，点 **Remove colors**，再开一个新会话。
- 设置存在 Claude Code 的 mod 存档里（`~/.claude/plugins/store/`），`/cctheme 重置` 把设置全部恢复默认（界面语言不变）。

</details>

## 使用

### 按钮栏

输入框上方一排：

```text
午后·窗边读书   自动  随机  下一套  上一套           图库  设置 ▾  隐藏
```

| 按钮 | 作用 |
| --- | --- |
| **自动** | 跟着时段自动换（默认）；再按一次，在这个时段里重新挑一套 |
| **随机** | 随机挑一套并固定 |
| **下一套 / 上一套** | 列表里的下一套 / 上一套 |
| **图库** | 打开图库 |
| **设置 ▾** | 范围（全部 / 仅浅色 / 仅深色）、位置、Q 版大小、遮罩、文字底、静态 / 动作、语言 |
| **隐藏** | 收起这一排；用右键菜单的「显示按钮栏」或 `/cctheme 按钮 开` 找回 |

右键菜单里也有同样的几项。主题和设置在所有会话里共用：在一个会话里改了，其它会话通常两秒内跟上；几个会话同时改的时候，每 30 秒还会整体核对一次。

### 命令

| 命令 | 作用 |
| --- | --- |
| `/cctheme`、`/cctheme 列表` | 列出全部主题、当前时段和设置 |
| `/cctheme 语言 英文`｜`中文` | 界面换成英文或中文 |
| `/cctheme <名字>` | 固定一套，写 id 或中文名：`/cctheme spring`、`/cctheme 樱花` |
| `/cctheme 自动` | 回到自动模式 |
| `/cctheme 随机`、`下一套`、`上一套` | 和按钮一样 |
| `/cctheme 范围 浅色`｜`深色`｜`全部` | 随机、下一套、上一套只在浅色或深色的主题里挑（自动模式不受影响，见下） |
| `/cctheme Q版 260`｜`关`｜`开` | Q 版 Claude 的高度（120–480px），或收起 / 放回 |
| `/cctheme 动作 关`｜`开` | 关掉后她一直看书 |
| `/cctheme 静态 开`｜`关` | 画面不放任何动画；Q 版仍会换姿势，要她也不动，再加 `/cctheme 动作 关` |
| `/cctheme 遮罩 20` | 对话栏遮罩的浓度（0–100%，默认 0） |
| `/cctheme 文字底 开`｜`浅`｜`中`｜`深`｜`关` | 把消息印在画自己的纸上（默认中） |
| `/cctheme 图库` | 打开图库 |
| `/cctheme 位置 人物 右`｜`左`｜`-80`、`/cctheme 位置 Q版 …`、`/cctheme 位置 归位` | 挪人物或 Q 版 Claude，和设置面板「位置」一样 |
| `/cctheme 角色 …` | 分开选主题里画的角色和 Q 版角色（见[角色](#角色)） |
| `/cctheme 时区 +8`｜`自动` | 自动模式用的时区（和 UTC 的时差，不跟夏令时变） |
| `/cctheme 按钮 关`｜`开`、`/cctheme 菜单 关`｜`开` | 收起或放回按钮栏 / 右键菜单里的几项 |
| `/cctheme 轮播`、`/cctheme 轮播 3` | 全部主题轮播一遍，录屏用：每套默认 6 秒，也可以写 2–60 的整秒数；再输一次停止 |
| `/cctheme 重置` | 设置全部恢复默认，界面语言不变 |

<sub>每个命令也有一个英文说法，例如 `list`、`auto`、`random`、`next`、`previous`、`range light`、`chibi off`、`motion off`、`still on`、`veil 20`、`paper on`、`gallery`、`position chibi -40`、`tz +8`、`demo`、`reset`、`lang en`。</sub>

### 自动模式

<p align="center">
  <img src="docs/images/day-cycle.jpg" alt="一天里的五个时段：清晨浇花、午后读书、黄昏放学、夜读、深夜观星" width="100%">
</p>

| 时段 | 时间 | 全年 | 当季加入 |
| --- | --- | --- | --- |
| 清晨 | 5–9 | 浇花、早餐、青瓷 | 冬：霜窗 |
| 白天 | 9–16 | 午后、雨天、毛毯、咖啡店 | 春：樱花　夏：冰饮　秋：红叶　冬：初雪 |
| 黄昏 | 16–19 | 黄昏 | 春：紫藤　夏：海堤 |
| 夜晚 | 19–23 | 夜读、雨夜 | 夏：烟花　秋：赏月　冬：被炉、圣诞 |
| 深夜 | 23–5 | 敲代码、侦探、小睡 | 夏：观星 |

- **新装好就是自动模式**。点了某一套、「随机」或「下一套」就固定下来，按「自动」或 `/cctheme 自动` 回来。
- **时间按会话所在机器的时钟算**。桌面端第一次画出背景时会弹一条提示，写明它读到的时间；不对的话（比如会话在云端，时钟是 UTC），用 `/cctheme 时区 +8` 设一次。
- 每个时段开始时从这一组里随机挑一套，一直用到下个时段；季节按北半球算。
- 「范围」管不到自动模式：清晨、白天、黄昏的画都是浅色，夜晚和深夜的都是深色，自动模式只看时段。想一直看深色，用「随机」或固定一套。

### 角色

每套主题和每个 Q 版角色都带一个「画的是谁」的标签，两者分开选：`/cctheme 角色 主题 <名字>` 只看这个角色的主题，`/cctheme 角色 Q版 <名字>` 换什么主题都站这个角色的 Q 版。现在只有 Claude 一位，这两条命令是给之后加入的角色准备的。

### 文字底

遮罩是把整幅画蒙上一层，让字看清；文字底换个办法：画不蒙，字印在这套画自己的纸上。Claude 的回复是一张折了角的纸，你的消息是一张小纸条，底下都错开印着第二道墨，像丝网印刷。

- 三档：浅 / 中 / 深，默认「中」；遮罩默认 0，整幅画透出来。
- 只有桌面端画文字底，终端不受影响。

### 图库

按按钮栏的「图库」、右键菜单的「主题：图库」或 `/cctheme 图库` 打开。上面是选中那一套的大图和说明，下面按时段列出全部主题；「试看」把它放到背景上 8 秒，「换上」就固定下来。

## 屏幕与窗口

<p align="center">
  <img src="docs/images/screens.webp" alt="同一套主题在不同屏幕上：16:9 侧栏都开；1536 宽的笔记本收起两侧栏；21:9 收起右栏，画铺到窗口边" width="100%">
</p>

- **桌面**：画会铺到窗口边，2K、4K 和超宽屏也一样。1920 宽及以上的窗口，侧栏开不开都好看。
- **笔记本开着侧栏**：脸或 Q 版 Claude 可能落到侧栏底下。用设置面板「位置」一行的箭头挪开，挪过的会记住；或者收起侧栏。
- **手机**：Claude 手机应用目前不画插件的背景（Claude Code 的文档里，背景只在桌面端画），所以手机上看不到 CCTheme。

## 原理

给好奇它是怎么做到的人看，点标题展开。

<details>
<summary><b>Mods 与主题</b></summary>

Claude Code 的插件可以带一个 **mod**：一组在 Claude Code 自己的进程里运行的事件处理函数。桌面应用的 Code 标签页允许 mod 设置主题：画在对话后面的背景（`Backdrop`，2.1.319 起），以及界面配色和浅色 / 深色（2.1.324 起）。CCTheme 用到的就是这几块：

```text
session.start   → $.theme.set({ colors, backdrop })   设好这一套的配色和背景
ui.render       → Backdrop      画背景：一张 Svg（插画 + Q 版 Claude）
                → AbovePrompt   输入框上方的按钮栏和设置面板
                → ContextMenu   右键菜单里的几项
turn.start / tool.call / turn.complete → Q 版 Claude 换动作（只观察，原样放行）
command.run     → /cctheme
$.store / $.clock → 记住设置；每 10 分钟看一次钟，每 5 秒看一次动作
```

</details>

<details>
<summary><b>一张 SVG，两种画风</b></summary>

桌面端的背景只收纯矢量的 `Svg`，而且**一张最多 131,072 个字符**。实测还发现：`Backdrop` 里只要有两个 `Svg`，桌面端就把整个背景当静止画处理，动画全部失效。所以插画和 Q 版 Claude 必须拼进同一张 SVG，共用这 131,072 个字符：

| 部分 | 字符数 |
| --- | --- |
| 一套插画（含飘落物和它们的动画） | 98,270 – 101,888 |
| Q 版 Claude 一个动作，静止 | 24,506 – 25,090 |
| Q 版 Claude 一个动作，带动画层（眨眼的眼皮、摆动的耳坠 / 流苏 / 发梢） | 27,326 – 27,523 |
| 默认设置下整张最长 | 首次绘制 129,528（初雪配叉腰）；动画续播后最长 129,596，离上限还剩 1,476 |

- 挪过位置、调大了 Q 版的组合会更长一些；万一某个组合超限，那一张就**不画 Q 版 Claude**，而不是整张背景被拒。
- 插画和 Q 版 Claude 共用一个 id 空间：Q 版 Claude 的 id 全用大写，插画的全用小写，测试会检查没有任何 id 重名，保证每个 `url(#id)` 都找到自己的元素。
- 不叠 Shader：在 Shader 下桌面端显示的是 SVG 缩到约 85% 的截图，线条会变软；只放一张 SVG 时按原尺寸直接画，最清楚。

</details>

<details>
<summary><b>从一幅画到一张矢量背景</b></summary>

1. **母图**：每套主题先画一张 1536×1024 的完整插画，丝网版画式的平涂风格，色块少而大，最适合描摹。她在画面的一侧，另一侧是延伸出去的景物。
2. **只描看得到的部分**：只描她那一侧的 1024×1024 方块；方块里靠窗口的一边，也只描到 1920×1031 的窗口看得见的地方，每套描到哪里写在场景文件的 `PAINTED` 里。再往外只铺一层底色，不花字符。窗口更宽、描过的部分铺不满时，整幅往外挪，所以露出来的都是描过的部分（没用「位置」挪过时）。
3. **描摹**：把方块分成平涂色块，矢量化成路径，在字符预算内按屏幕上的可见程度分配精度；脸部的线条单独处理成中心线描边，让五官保持清楚。
4. **淡出与飘落物**：画面朝对话栏一侧渐隐成纸色；花瓣、雨、雪、落叶、烟花等是 SVG 里的 CSS `@keyframes` 动画。
5. **配色**：用纸色和几种强调色通过 `makeColors` 生成整套界面配色，并标明这一套是浅色还是深色。

描摹不是全自动的，有几步要靠人或 agent 看图来定，规则是这样的：

- **钉哪一侧**：人物不必刻意画在一边，只要偏左就钉在左侧，偏右就钉在右侧。
- **取哪张脸**：画里有几张脸时，钉在左侧就取最左边那张，钉在右侧就取最右边那张。摆位是按这张脸算的，所以最靠外的人不会被裁到窗口外；宁可靠里的人被对话栏挡住。
- **取哪块区域**：窗口最外的两侧不能没有背景，也不能只剩一大片单色。没有人物的风景画，直接选一块区域描摹，选哪块由 agent 看画面决定。
- **飘落物**：这一张该飘什么、什么颜色、多少、多快，也是看图定的。

> 描图工具（make-look）会作为单独的项目开发：给它一张图，由 agent 找脸、选区、配飘落物，再描成符合预算的场景。它不放在这个仓库里，这里只放成品。

</details>

<details>
<summary><b>画风提示词参考：让画本身省字符</b></summary>

字符预算是在画母图的时候决定的，描摹只是把账算出来。这 25 套里，一套背景约 10 万字符，其中色块轮廓占 75,730 – 81,000；每套由 293 – 431 条路径画成，平均一条约 200 个字符。所以画面上每多一小块颜色，就多花约 200 个字符；一处渐变、一片纹理、一丛逐片画出的叶子，会碎成几十块。

下面是按这些母图的画法整理的一段提示词，给想自己画母图的人参考。它省下来的字符会回到脸和轮廓上，所以是又省又清楚：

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

| 写法 | 省在哪 | 画面上的效果 |
| --- | --- | --- |
| 平涂、硬边，不要渐变和纹理 | 一块颜色一条轮廓；渐变和纹理会被切成很多小块 | 放大不糊，色块干净 |
| 线条粗细一致、形状闭合 | 断线和排线每一段都是单独的形状 | 轮廓连贯，缩小后不毛 |
| 每种材质最多两个色阶 | 少一层明暗就少一层轮廓 | 省下的精度留给五官 |
| 背景用无描边的大色块、压低对比 | 背景里每一件细碎的东西都是单独的色块 | 人物更突出，对话栏下面也更安静 |
| 人物整个放在一侧的 1024×1024 方块里 | 方块外只用边缘色补，不花字符 | 预算全花在屏幕上露得出来的部分 |
| 脸放在上三分之一，下三分之一不放要紧的东西 | 画面从高度约 58% 往下渐隐，到约 96% 完全是纸色，画在那里的细节看不见 | 脸在渐隐之外，始终完整 |
| 飘落物不画进母图 | 画进去是静止的小碎块；由动画来加，每套只占约 5,200 – 10,900 个字符 | 花瓣、雨、雪是会动的 |

画完先自查：缩到四分之一大小还能看清五官和轮廓，就说明色块够大。

</details>

<details>
<summary><b>摆位：SVG 自己算</b></summary>

<p align="center">
  <img src="docs/images/layout.jpg" alt="布局示意：左栏 215px、对话栏 760px、右栏 264px；插画的脸对准右侧空隙的中线，Q 版 Claude 站在左侧空隙正中" width="100%">
</p>

背景 SVG 只知道窗口大小（`vw`、`vh`），不知道桌面端的布局：桌面端交给背景的只有场景名、遮罩和配色模式，不告诉 mod 侧栏开没开。所以 CCTheme 按两侧栏都收起、对话栏 760px 居中来摆（侧栏开着挡住了，就用「位置」挪开），并把每个位置写成窗口尺寸的 CSS `calc()`：

- **插画**：整张平移，让脸落在离对话栏边固定距离的地方（画在右侧的离对话栏 145.75px，画在左侧的 194.75px：1920 宽的窗口里，正好是两侧栏都展开时空隙的中线），再加两条界限：描过的部分不够铺到窗口边时（窗口比 1920×1031 更宽或更扁），整幅往外挪到铺满为止，外面的底色就不会露出来；但脸离窗口边至少留 100px。
- **Q 版 Claude**：站在对话栏另一边、离对话栏边同样固定的距离上（窗口窄到放不下时站在空隙正中）。她总是按设好的站高画，不缩放，也不隐藏：空隙比她窄、或被挪到对话栏那边时，对话栏就盖在她上面；出了窗口的部分被窗口裁掉。她的位置只有一个 `translate(max(…), calc(100vh - …))`，半个身宽和身高直接折进两个长度里，字符最省。
- **手动微调**（设置面板「位置」）：人物的挪动直接加在算好的平移上，不受上面两条界限约束；挪过的插画只画到她那个方块为止，方块外的补边色在 96 个单位（约 48px）内用遮罩淡成纸色；往里挪时，方块里没描的那一条底色会先露出来。Q 版 Claude 的挪动也直接加在她的位置上，左右各最多 5,000px（够她在 7680px 宽的窗口里从原位挪出任何一边；挪这么远，她位置里的数字仍是四位，背景不会变长），往里挪 1,100px 正好到对话栏另一边的对应位置。挪动按「朝外 / 朝里」存，画在另一侧的主题自动镜像。
- 测试在 19 种桌面窗口下检查这些界限（每套的 `PAINTED` 也和形状对过），也检查挪动之后：人物和 Q 版 Claude 都按挪动的距离平移，Q 版 Claude 的大小始终不变；空隙比她宽时，她默认整个站在空隙里。

</details>

<details>
<summary><b>动画：踩在同一个节拍上</b></summary>

- **Q 版 Claude**：呼吸（3.4 秒）、从脚下轻轻摇晃（±0.6°，9 秒）、每 9 秒里眨一次眼再连眨两次、耳坠和流苏摆动 ±5°、发梢每 3 秒摆向另一边 ±2.5°。
- **一个节拍**：飘落物和她的每一处摆动都是 CSS 动画，由桌面端的合成器播放。原样平滑播放时，六七十个动画会让整个窗口在屏幕每次刷新时都重画一帧（多数屏幕每秒 60 帧），会话开多久就画多久。现在除了烟花祭的三组烟花（见下），所有动画都改成「步进」，并且踩在同一个每秒 30 次的节拍上：同一拍里一起变，窗口每秒只画 30 帧；只有她在动时每秒 15 帧。每一步都很小：除了雨，任何东西离原来平滑播放的位置不超过 3.3px（热气和水波，本来就是晕开的形状；其余不超过 1.6px）；她身上任何一处每步不到四分之一像素。雨一秒钟落完全程，一拍大约是雨丝自身长度的三分之一，和电影里拍雨差不多。
- **怎么做到的**（`hooks/pace.ts`）：CSS 的 `steps()` 只能给「两个关键帧之间的一段」分步，而且只有这一段从整拍开始、长度是整数拍，它的每一步才落在拍子上。所以加载时把每个动画按它自己的周期重写一遍：关键帧挪到最近的整拍，每个属性在每个关键帧上都写出值，缓动的一段切成三段直线（放大缩小的切成五段），再给每一段配上和它拍数相等的步数。关键帧的百分比写到小数点后六位：有一个偏出节拍十分之一毫秒，加载后的头几秒它就会单独占一帧。
- **量出来的效果**（无头 Chromium、软件渲染，只能看相对值）：25 套里 24 套从每秒 60 帧降到 30 帧，浏览器整体的处理器时间少了 20%–43%（中位数 32%）；只有 Q 版 Claude 在动时从 60 帧降到 15 帧，少 55%。烟花祭的三组烟花保持平滑（重写它们要多花近 3,000 个字符，放不下），所以那一套在烟花绽放时是每秒 44–55 帧，处理器时间只少 7%。
- **雨不再一阵一阵**：描图工具给飘落物排的起点相隔 7.5 秒，对一秒落完的雨丝等于没排：一套雨景的五十多滴雨同时落下、同时淡出，每秒有一拍一滴都看不见，涟漪也大多同时张开。现在同一种周期的雨丝或涟漪满十个，就轮流发到十个起点上，相隔 1.1 秒（整数拍）：对雨丝是各差十分之一秒，正好是它淡入的时间，所以每一拍看得见的雨一样多；对五秒一圈的涟漪是各差半秒左右。其它飘落物的起点不变。三套雨景各多花约 215 个字符。
- **雨和雪少了五分之一**：同一种周期的雨丝或雪花满 45 个的，每五个去掉一个：三套雨景的雨丝从 56、56、50 滴减到 45、45、40 滴，「冬日·初雪」的雪花从 56 片减到 45 片。雨是嫌密；雪是为了给下面「静止显示」的重写留出余量。一个飘落物约 85 个字符，这四套各省下约 930 个。其它冬景的雪花（最多 40 片）不动。
- **换动作不再从头播**：桌面端把会动的 `Svg` 放在单独的框里画，`Svg` 的内容一变就整框重新加载，里面所有动画从头开始。以前她每换一次动作，雪花、花瓣就全部跳回起点。现在重画时把每个动画的起点往回拨「距第一次画过了多久」，新的一张接着上一张走；内容没变的重画给出一模一样的 `Svg`，不触发加载。在浏览器里按同样的方式换一张图实测：当时雪景的 66 片雪花，以前平均跳 48.6px、其中 15 片忽然出现或消失，现在平均 0.9px、没有一片跳变。
- 系统开了「减少动态」（`prefers-reduced-motion: reduce`）时，Q 版 Claude 和每套插画的飘落物都停住。
- 静态模式把 SVG 里所有 `@keyframes`、`animation`、`transition` 规则剥掉，飘落物停在原处；整张图没有任何动画文本，桌面端把它当静止画。Q 版 Claude 仍按时间和会话换姿势，每换一次重画一张；`/cctheme 动作 关` 让她一直看书。

</details>

## 常见问题

<details>
<summary><b>装好了，背景却没出现</b></summary>

1. **完全退出**桌面应用再打开（不只是关窗口），再开一个新的**本地**会话。
2. 在 `/plugin` 里确认 cctheme 已启用，名字下方写着 mod active。
3. 确认没有同时开着别的主题 mod。
4. 输入 `/cctheme afternoon`：桌面端拒绝绘制的话，回复里会写原因。
5. 用 `/status` 看 Claude Code 是不是 2.1.326 或更新。

</details>

<details>
<summary><b>开了系统的「减少动态」，有的背景是空白的</b></summary>

画面需要静止显示时，桌面端会把 SVG 重写一遍再画，超过 131,072 个字符就整张不画。插件已经给最长的几套留了余量；如果还是空白，打开静态模式：`/cctheme 静态 开`。

</details>

<details>
<summary><b>按了「位置」的箭头，背景过几秒才动</b></summary>

开着「减少动态」等情况下，桌面端会把连着的几下改动攒起来，约 5 秒后一起画。切换会话或刷新会马上画出来。

</details>

<details>
<summary><b>开着侧栏，脸被挡住了</b></summary>

用设置面板「位置」一行的箭头把人物挪开，挪过的会记住；窗口很窄时，最好收起侧栏。

</details>

<details>
<summary><b>窗口边露出一条纯色</b></summary>

- 用「位置」把人物往里挪过：挪开的地方没有画，露出底色或纸色。按「位置」一行的「归位」，或 `/cctheme 位置 人物 归位`。
- 没挪过也有：1.0.1 及更早的版本在很宽或很扁的窗口里（多见于 2K、4K、超宽屏）可能会这样，更新插件即可。

</details>

<details>
<summary><b>Q 版 Claude 不见了</b></summary>

- 挪出了窗口：按设置面板「位置」一行的「归位」。
- 被收起了：`/cctheme Q版 开`。
- 窗口太窄，被对话栏挡住：收起侧栏或把窗口拉宽。

</details>

<details>
<summary><b>自动换的主题和时间对不上</b></summary>

插件只能读会话所在机器的时钟。`/cctheme 时区` 看它读到的时间，不对就用 `/cctheme 时区 +8`（换成你的时区）设一次。云端会话最常见，那边是 UTC。

</details>

<details>
<summary><b>对话的字看不清</b></summary>

文字底默认是「中」，还看不清就换「深」：`/cctheme 文字底 深`。或者加一层遮罩：`/cctheme 遮罩 40`。

</details>

<details>
<summary><b>消息底下没有纸</b></summary>

- 桌面端太旧，不认主题的 `style`：更新 Claude 桌面应用后会自动出现；在那之前先用 42% 的遮罩代替，字不会直接压在画上。
- 开着系统的「提高对比度」或辅助字体时，桌面端按自己的样子画消息。
- 终端里本来就没有文字底。

</details>

<details>
<summary><b>两个会话一深一浅，颜色乱了</b></summary>

所有会话共用一套主题，换了主题通常两秒内都会跟上；几个会话同时改的时候，每 30 秒会整体核对一次，桌面端一时画不出的主题也会稍后再试。还乱的话，在那个会话里按一次「自动」；更新前就开着的会话，完全退出桌面应用再打开。

</details>

<details>
<summary><b>它会联网或读我的文件吗？</b></summary>

不会。它只画背景：不联网、不读写文件、不执行命令，也不改任何工具调用。mods 没有沙箱，所以值得自己核对：运行 `claude plugin validate plugins/cctheme`，输出里的 `calls:` 一行列出它用到的全部接口。详见 [SECURITY.md](SECURITY.md)。

</details>

## 开发

```text
.claude-plugin/marketplace.json   插件市场清单（这个仓库本身就是一个 marketplace）
plugins/cctheme/
├─ .claude-plugin/plugin.json      插件清单
├─ hooks/
│  ├─ register.tsx                 入口：主题、/cctheme、按钮栏、右键菜单、图库、背景、Q 版 Claude 的动作
│  ├─ looks.ts / extra-looks.ts    每套主题：配色、深浅、时段与季节、中文名
│  ├─ paper.ts                     文字底
│  ├─ gallery.ts                   图库
│  ├─ lang.ts                      界面语言：中文和英文
│  ├─ chibi.ts                     Q 版角色：动作、动效、摆位，拼成一张 SVG
│  ├─ pace.ts                      节拍：动画踩在同一个每秒 30 次的拍子上（烟花除外）
│  ├─ shuffle.ts / schedule.ts     自动、随机、下一套：时段、季节、范围、角色
│  ├─ spec.ts                      主题的类型定义
│  ├─ scenes/*.ts                  25 套插画（生成的，不要手改）
│  ├─ chibi/*.ts                   Q 版 Claude 六个动作（生成的，不要手改）
│  └─ make-colors.js               配色生成器，来自 Claude Code 的 plugin-authoring 工具
├─ tests/                         测试
└─ tools/preview.ts                离线预览
docs/images/                       README 用图
```

```bash
cd plugins/cctheme
claude plugin validate .   # 检查清单、hooks 和它调用的接口
claude plugin test .       # 跑测试：每套主题配每个动作都不超限、各种屏幕上的摆位、动画、命令、按钮……
```

离线预览：不开桌面应用也能看每套主题在窗口里的样子（需要 Node.js）。

```bash
cd plugins/cctheme
npx -y esbuild@0.24.0 tools/preview.ts --bundle --format=esm --platform=node --outfile=../../.preview/preview.mjs
node ../../.preview/preview.mjs ../../.preview/out 1920 1031 tea
```

然后用任意本地网页服务器打开 `.preview/out/index.html`。

想参与的话请先看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 路线图

- [ ] 开源 make-look 描图工具：用任意一张图做出一套新主题（正在优化）
- [ ] 更多场景与季节主题
- [ ] 桌面端开放侧栏状态后，自动适应侧栏开合

## 致谢与授权

CCTheme 站在这些作品的肩膀上：

- **[bananaeat/xiaoke-look](https://github.com/bananaeat/xiaoke-look)**：Claude Code 上的 Claude 娘主题 mod，本项目的灵感来源。`hooks/looks.ts` 的九套，以及清晨·睡衣早餐、午后·窗边读书、秋日·红叶、咖啡店·打工四套，画的是 xiaoke-look 原有的场景（雨天·毛毯热茶由它的「雨天·窗边茶」延伸而来）；把脸摆进对话栏旁空隙的摆位算法也源自它。xiaoke-look 的代码以 MIT 授权，插画仅限非商业用途。
- **[Jachan3113/xiaoke-plus](https://github.com/Jachan3113/xiaoke-plus)**：xiaoke-look 的增强版（MIT）。有两样东西受它启发：用主题的 `style` 给消息加底（本项目改成每套画自己的纸、折角和第二道墨），以及一个看主题的面板。代码是本项目自己写的，没有照搬。
- **[lmy414/ai-chan-sheets](https://github.com/lmy414/ai-chan-sheets)**：AI 娘设定图补全。Q 版 Claude 的原画在生成时参考了其中 Claude 娘的设定图（CC BY-NC-SA 4.0）。
- **[ZipZipPipe（胖次狐）](https://space.bilibili.com/4168597)**：Claude 娘的角色设计。角色形象的权利归原作者所有。
- `hooks/make-colors.js` 与 `make-colors.d.ts` 原样取自 Claude Code 的 plugin-authoring 工具（文件头要求 mod 原样复制使用），不在本仓库的授权范围内。

**授权**

| 内容 | 协议 |
| --- | --- |
| 代码：`plugins/cctheme` 下的 `register.tsx`、`looks.ts`、`extra-looks.ts`、`chibi.ts`、`paper.ts`、`gallery.ts`、`lang.ts`、`pace.ts`、`shuffle.ts`、`schedule.ts`、`spec.ts`、测试与工具 | [MIT](LICENSE) |
| 美术：`hooks/scenes/`、`hooks/chibi/` 里的矢量图，`docs/images/` 里的图片，Release 附件里的插画原图与 Q 版原画 | [CC BY-NC-SA 4.0](LICENSE-ART.md)（署名、**非商业**、相同方式共享） |

完整的出处与第三方声明见 [NOTICE.md](NOTICE.md)。

> [!NOTE]
> 这是一个**非商业的粉丝作品**，与 Anthropic 没有任何关联，也未获其认可。Claude 是 Anthropic 的商标。**本项目大量使用 AI 进行开发，请注意**。代码和文档大量借助 AI 编写，插画与 Q 版原画由 AI 图像模型生成，经人工挑选后描摹成矢量。如果原作者或权利方认为有任何不妥，请[提一个 Issue](https://github.com/yuyyuOfficial/Claude-Code-Theme/issues)，我们会尽快处理。

<p align="center">
  <a href="https://star-history.com/#yuyyuOfficial/Claude-Code-Theme&Date">
    <img src="https://api.star-history.com/svg?repos=yuyyuOfficial/Claude-Code-Theme&type=Date" alt="Star 曲线" width="70%">
  </a>
</p>

<p align="center"><sub>喜欢的话，点个 ⭐ 让更多人看到 Q 版 Claude 吧。</sub></p>
