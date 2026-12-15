# <img src="extension/icons/icon-128.png" width="64" height="64" alt="Butter 图标"> Butter for ChatGPT

[English](README.md) | 中文

在 ChatGPT 长对话里，轻松找到你要的地方。

Butter 为 ChatGPT 加上这些功能：

- 问题导航条，每个问题一个刻度，可以预览问题并跳转过去。
- 书签，标记你在回答里选中的文字。
- 在分支中问，打开一个引用所选文字的新对话。
- 快捷键，用于书签、在分支中问和在当前项目新建对话。
- 更轻的回答输出，长回答输出时页面更少卡顿。

## 安装

**[添加至 Chrome](https://chromewebstore.google.com/detail/butter-for-chatgpt/fedpfgnghhahjkkcdeepohabigdjfhif)** — 从 Chrome 应用商店安装，然后刷新 ChatGPT。商店更新要经过 Google 审核，可能比 [GitHub 最新版本](https://github.com/SimianW/butter/releases)晚几天。

### 或者手动安装

1. 从 [GitHub Releases](https://github.com/SimianW/butter/releases) 下载 zip，解压到一个不会删掉的位置。
2. 打开 `chrome://extensions`，开启 **开发者模式**。
3. 点击 **加载已解压的扩展程序**，选择 `butter` 文件夹，然后刷新 chatgpt.com。

支持 Chrome、Edge、Brave 和 Arc（Chromium 111 及以上），暂不支持 Safari 和 Firefox。
[安装与设置（英文）→](docs/install.md)

当前版本：**0.1.0-alpha.24**（[更新日志](CHANGELOG.md)）。

## 演示

![长回答输出时的左右对比：左边是原版 ChatGPT，右边装了 Butter](docs/media/demo-zh.gif)

左边：原版 ChatGPT。右边：装了 Butter。同一个对话、同一段回答、同样的操作。
[完整视频](docs/media/demo-zh.mp4)。演示录制于较早版本，下方的数据来自最新测试。

## 效果对比

测试环境为 Linux Chromium，无 GPU 加速。在一个有九个问题的数学对话里，回放同一段录制好的 GPT-6.2 回答。每格是每组 3 次运行的中位数，方括号内为范围。"装了 Butter"指 #272 之后的代码，会在 0.1.0-alpha.24 之后的版本发布；alpha.24 仍是旧的提速方式：

| | 原版 ChatGPT | 装了 Butter |
|---|---|---|
| 从按下 Enter 到回答结束后 5 秒，页面阻塞的总时长 | 9.0 秒 [8.8–9.5] | 5.9 秒 [5.9–6.0] |
| 最长的一帧（每次都是按下 Enter 后的那一帧） | 2.4 秒 [2.4–2.4] | 2.4 秒 [2.4–2.4] |

这些是实验室数据，不保证每台电脑都有相同效果。阻塞总时长是许多短暂停顿的总和，并非一次连续卡死。在长对话里发送消息时，页面仍可能停顿约两秒，不装 Butter 也一样，因为按下 Enter 后的那一帧由 ChatGPT 自己的脚本占满。
[测试方法与每次运行的结果（英文）→](docs/benchmarks.md)

## 功能

### 回答输出更流畅

Butter 减少 ChatGPT 在输出回答时反复进行的工作，让长回答输出时页面更少卡顿。装上即用，无需额外账号。

### 问题导航条

右侧一条细细的导航条，每个问题对应一个刻度。悬停预览问题，点击跳转，也可以用键盘操作。
[导航条详情（英文）→](docs/history-rail.md)

![问题导航条与悬停卡片（商店截图为英文）](docs/media/store/screenshot-3-1280x800.png)

### 书签

在回答里选中文字，点书签按钮或按 `Alt+Shift+M`（Mac 为 `Option+Shift+M`），就能标记位置；导航条上的圆点带你跳回来。Butter 把每个书签的前三行存在这台电脑上。弹窗里能看到保存了多少个书签、占多少空间，可以关闭书签（已保存的会保留），也可以全部清除。

### 在分支中问

在回答里选中文字，点 **在分支中问** 或按 `Alt+Shift+Q`（Mac 为 `Option+Shift+Q`），即可打开提问框，带着引用文字在新分支对话中追问。

### 在当前项目新建对话

按 `Alt+Shift+O`（Mac 为 `Option+Shift+O`）可在当前所在位置直接开始新对话：在项目内打开同项目新对话，在临时对话内打开新临时对话，其余场景打开普通新对话。所有快捷键均可在 `chrome://extensions/shortcuts` 中自定义。

### 弹窗与设置

点击 Butter 的工具栏图标，即可暂停 Butter，分别开关回答输出优化、问题导航条、在分支中问和书签，查看已保存的书签并清除，或切换中英文。设置会立即应用到已打开的 ChatGPT 标签页。

![Butter 弹窗中的功能开关与隐私说明（商店截图为英文）](docs/media/store/screenshot-5-1280x800.png)

## 隐私

Butter 只在 chatgpt.com 上运行，不自行发起网络请求，没有服务器、分析统计、追踪或广告。它保存的聊天文字只有你加的每个书签的前三行，存在浏览器本地，直到你删除。设置保存在浏览器本地。Butter 从不读取密码、登录令牌或 Cookie。
[完整隐私政策 →](PRIVACY.zh-CN.md)

## 常见问题

**会把我的数据发送到别处吗？** 不会。所有处理和存储都在你的浏览器内完成。

**ChatGPT 改版了怎么办？** Butter 会检查它依赖的页面结构，找不到时就停止优化。如果更新后仍然出现问题，可以用弹窗里的总开关暂停 Butter，并[提交 issue](https://github.com/SimianW/butter/issues)。

**怎样关闭部分功能？** 点击工具栏里的 Butter 图标，在弹窗中分别关闭各项功能，或用总开关暂停 Butter。

## 更多

- [安装与设置](docs/install.md)（英文）
- [工作原理](docs/how-it-works.md)（英文）：实现方式与已知取舍
- [性能测试](docs/benchmarks.md)（英文）：完整结果与测试方法
- [开发](docs/development.md)（英文）：仓库结构与测试
- [隐私政策](PRIVACY.zh-CN.md)：Butter 读取、存储和发送了什么

MIT 许可证。
