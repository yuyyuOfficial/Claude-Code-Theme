# Security / 安全

Claude Code mods run inside Claude Code's own process without a sandbox, so it matters what a mod can do.
Claude Code 的 mod 在 Claude Code 自己的进程里运行，没有沙箱，所以一个 mod 能做什么很重要。

## What CCTheme does / CCTheme 做什么

- It calls only these mod APIs: `$.clock`, `$.command.register`, `$.store`, `$.theme.set`, and `$.ui` (`invalidate`,
  `log`, `open`, `resolve`, `toast`). Check it yourself: `claude plugin validate plugins/cctheme` prints them on its
  `calls:` line, with the function each is called from.
- It does not use the network, read or write files, run commands, or read environment variables or secrets.
- It watches `turn.start`, `tool.call` and `turn.complete` only to change the chibi's pose, and passes every event on
  unchanged. It never blocks, edits or approves a tool call. These events carry your prompt, the tool's input and
  Claude's answer; the plugin looks only at whose turn it is and how it ended.
- It is asked to draw a command's output, and the summaries of Claude's words between two tool calls, to lay the
  painting's paper under them, and passes their text on unchanged. Drawing Claude's replies or your messages does not
  call it: their paper comes with the theme.
- Its settings are stored in Claude Code's own mod store.

只调用上面列出的 mods 接口；不联网、不读写文件、不执行命令，也不读环境变量和密钥。`turn.start`、`tool.call`、`turn.complete` 只用来让 Q 版 Claude 换动作，事件原样放行，从不拦截、修改或批准工具调用；这些事件带着你的消息、工具的参数和 Claude 的回答，插件只看是谁的回合、怎么结束的。命令的输出和两次工具调用之间的摘要，绘制时会经过插件，用来垫上画的纸，文字原样放行；绘制 Claude 的回复和你的消息不会调用它，它们的纸来自主题本身。设置存在 Claude Code 自己的 mod 存储里。可以自己核对：`claude plugin validate plugins/cctheme` 的 `calls:` 一行列出它用到的接口和调用它们的函数。

## Reporting a vulnerability / 报告漏洞

Please report security issues privately through GitHub's
[private vulnerability reporting](https://github.com/yuyyuOfficial/Claude-Code-Theme/security/advisories/new) rather
than in a public issue. You can expect a first reply within a week.
请通过 GitHub 的私密漏洞报告提交安全问题，不要发公开 Issue。一般一周内会有回复。

## Supported versions / 支持的版本

Only the latest release receives fixes. / 只修复最新版本。
