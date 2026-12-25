# 年度总结模板

一个可以自己翻、自己打字、自己往下问的年度总结网页。里面全是占位文字和占位色块，把你的这一年交给 AI，让它填进去就行。

![预览](docs/preview.png)

> 如果你是 AI：先把整个仓库下载到用户的电脑上，读 [AGENTS.md](AGENTS.md)，照着做。直接用这里的代码填内容，不要自己重写一个网页。

## 怎么用

复制这个页面的网址，换到下面这段话里，发给你的 AI（Claude Code、Codex、Cursor 这类能读写电脑文件的都可以）：

> 帮我用这个模板做一份年度总结：（这里贴网址）
> 先读里面的 AGENTS.md，按里面的步骤下载、问我素材、填内容、放照片，最后打开给我看。

然后把日记、备忘录、照片给它，或者直接跟它聊。做完用电脑上的 Chrome 双击打开 `index.html`。

电脑上要有 Chrome。处理照片还要用到 Python，检查内容要用到 Node.js，AI 会告诉你缺哪个。不能下载和改文件的网页版聊天 AI 做不了。

不想用 AI 也可以：点右上角 Code → Download ZIP，打开 `content/content.js`，照着注释改。

## 还没写过年度总结

先用这两份指南，让 AI 陪你聊一遍，聊完再填进网页。单独拿去用也可以，不做网页也行。

- [AI 年度复盘方法与执行指南](AI年度复盘方法与执行指南.md)：回顾这一年
- [AI 年度规划方法与执行指南](AI年度规划方法与执行指南.md)：想想明年

## 先看这一条

**填好以后，不要把它放进公开的仓库。** 年度总结里有很多私人的事，也会写到别人。要存到 GitHub，请把仓库设成 Private。

内容只在你自己的电脑上，这个网页不联网、不上传任何东西。

## 里面有什么

- 开场的一问一答，和一年里最先想起的那一天
- 十二个月：照片墙、视频、全文，照片会跟着文字滑到那一天
- 今年的三个词
- 重新认识自己的几个问题，可以放 AI 和朋友的看法
- 留给明年的事
- 几封信
- 12 月 31 日，再问自己一遍

一整年的每一天都是一根刻度，写到过的那天会立起来。

## 怎么做到一模一样

**让 AI 下载这份代码来填内容，不要让它看着截图或说明重新写一个。** 动画、排版、声音都在代码里，直接用就是一样的；重写出来只会是像。

还有两件事会影响效果：

- 装上 MiSans 字体，见下面。
- 用电脑上的 Chrome 打开。电脑系统里开了「减少动态效果」的话，动画会变少。

## 字体

| 字体 | 用在哪 | 要不要自己装 |
| - | - | - |
| [MiSans](https://hyperos.mi.com/font/) | 所有中文，正文和大字都用偏细的字重 | 要。去官网免费下载，解压后把里面的字体都装上，再重新打开网页 |
| [Departure Mono](https://github.com/rektdeckard/departure-mono) | 像素风的英文、数字、日期、文件名 | 不用，已经放在 `fonts/` 里 |

没装 MiSans 也能看，会换成电脑自带的中文字体（Mac 是苹方，Windows 是微软雅黑），字形和粗细会有一点不一样。

## 动效

动效库是 [GSAP](https://gsap.com) 3.15.1，已经放在 `js/vendor/` 里，不用另外装，也不用联网。用到的插件：

| 插件 | 用在哪 |
| - | - |
| ScrambleText | 边框上的路径换字时，先乱一下再定下来 |
| ScrollTo | 长文和信滑到某一段 |
| CustomEase | 三条自己调的快慢曲线：`panel` `smooth` `pop` |

下面这些没有现成的库，是自己写的，在 `js/core.js` 和 `js/scenes.js` 里：

- 一整年的刻度，会变成目录、长文旁边的横线、信末尾的草（Canvas）
- 大字从一片乱字里慢慢定下来
- 输入框先出拼音再上屏，配真实的键盘录音
- 照片从色块长成缩略图，再长成大图，可以横着滑

没有用 React 之类的框架，也不用打包，就是普通的 HTML、CSS、JavaScript。

## 许可

模板的代码用 MIT 许可，可以随便用、随便改。用到的别人的东西：

| 名称 | 许可 |
| - | - |
| [GSAP](https://gsap.com) 动画库 | [GSAP 标准许可](https://gsap.com/standard-license)，免费 |
| [Departure Mono](https://github.com/rektdeckard/departure-mono) 像素字体，Helena Zhang | SIL OFL 1.1，见 `licenses/DepartureMono-OFL.txt` |
| [kbsim](https://github.com/tplai/kbsim) 键盘录音，Thomas Lai | MIT，见 `licenses/kbsim-MIT.txt` |
