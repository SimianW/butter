# <img src="extension/icons/icon-128.png" width="64" height="64" alt="Butter icon"> Butter for ChatGPT

English | [中文](README.zh-CN.md)

Read, navigate, and reuse your ChatGPT conversations.

Butter adds these to ChatGPT:

- A question rail with one tick per question, to preview a question and jump to it.
- Bookmarks on text you select in an answer.
- Ask in branch, which opens a new chat that quotes the text you selected.
- Keyboard shortcuts for bookmarks, Ask in branch, and a new chat in the current project.
- Lighter streaming, so long answers stream with less page lag.

## Install

**[Add to Chrome](https://chromewebstore.google.com/detail/butter-for-chatgpt/fedpfgnghhahjkkcdeepohabigdjfhif)** — install from the Chrome Web Store, then reload ChatGPT. Store updates go through Google's review, so the store can be a few days behind the latest [GitHub release](https://github.com/SimianW/butter/releases).

### Or install manually

1. Download the zip from [GitHub Releases](https://github.com/SimianW/butter/releases) and unzip it somewhere permanent.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked**, select the `butter` folder, then reload chatgpt.com.

Supports Chrome, Edge, Brave and Arc (Chromium 111+). Safari and Firefox are not supported.
[Install and settings →](docs/install.md)

Current version: **0.1.0-alpha.24** ([changelog](CHANGELOG.md)).

## Demo

![Side by side while a long answer streams: ChatGPT without the extension (left) and with Butter (right)](docs/media/demo-en.gif)

Left: ChatGPT as is. Right: with Butter. Same chat, same answer, same input.
[Full video](docs/media/demo-en.mp4). This demo is from an earlier build; the measurements below are newer.

## The difference

Measured on Linux Chromium without GPU acceleration, in a nine-question math chat, with one
recorded GPT-6.2 answer replayed into it. Each cell is the median of 3 runs per arm, with the range
in brackets. "With Butter" is the code after #272, which ships in the release after
0.1.0-alpha.24; alpha.24 still has the older speed-ups:

| | ChatGPT as is | With Butter |
|---|---|---|
| Total blocking, from Enter until 5 s after the answer ends | 9.0 s [8.8–9.5] | 5.9 s [5.9–6.0] |
| Longest frame, which was the Enter-key frame in every run | 2.4 s [2.4–2.4] | 2.4 s [2.4–2.4] |

These are lab results, not a promise for every computer. Total blocking adds up many short pauses,
not one continuous freeze. Sending in a long chat can still pause the page for about two seconds,
as it does without Butter, because ChatGPT's own script fills the frame after Enter.
[Method and per-run results →](docs/benchmarks.md)

## Features

### Smoother streaming

Butter reduces the work ChatGPT repeats as an answer arrives, so long answers stream with less page lag. It works out of the box, with no extra account.

### Question rail

A slim rail on the right has one tick per question. Hover to preview a question, click to jump, or use the keyboard.
[More about the rail →](docs/history-rail.md)

![Question rail and its hover card](docs/media/store/screenshot-3-1280x800.png)

### Bookmarks

Select text in an answer and click Bookmark, or press `Alt+Shift+M` (`Option+Shift+M` on a Mac), to mark the spot; a dot on the rail takes you back. Butter keeps the first three lines of each bookmark on this computer. The popup shows how many bookmarks it holds and their size, switches bookmarks off (keeping the saved ones) and clears them all.

### Ask in branch

Select text in an answer and click **Ask in branch**, or press `Alt+Shift+Q` (`Option+Shift+Q` on a Mac), to open the question box and branch off with your quote in a new chat.

### New chat in the current project

Press `Alt+Shift+O` (`Option+Shift+O` on a Mac) to start a new chat where you are: a new chat in the current project, a new Temporary Chat when you are in one, or a normal new chat anywhere else. You can customize Butter's shortcuts in `chrome://extensions/shortcuts`.

### The popup and its settings

Click Butter's toolbar icon to pause Butter, switch streaming, the question rail, Ask in branch or bookmarks on and off, see how much is saved and clear bookmarks, or choose English or Chinese. Changes apply to open ChatGPT tabs immediately.

![Butter's popup with its feature switches and privacy summary](docs/media/store/screenshot-5-1280x800.png)

## Privacy

Butter runs only on chatgpt.com, makes no network requests of its own, and has no server, analytics, tracking or ads. The only chat text it saves is the first three lines of each bookmark you make, kept in your browser until you delete it. Settings stay in your browser. Butter never reads passwords, sign-in tokens or cookies.
[Full privacy policy →](PRIVACY.md)

## FAQ

**Does it send my data anywhere?** No. All processing and storage stay in your browser.

**What if ChatGPT changes?** Butter checks for the parts of ChatGPT's page it relies on and stops helping when they are missing. If an update still causes problems, pause Butter from the popup's main switch and [open an issue](https://github.com/SimianW/butter/issues).

**How do I turn parts off?** Open the popup from Butter's toolbar icon. Use the individual switches, or pause Butter with the main switch.

## More

- [Install and settings](docs/install.md)
- [How it works](docs/how-it-works.md): implementation and known trade-offs
- [Benchmarks](docs/benchmarks.md): full results and method
- [Development](docs/development.md): repo layout and tests
- [Privacy policy](PRIVACY.md): what Butter reads, stores and sends

MIT license.
