# Install and settings

## From the Chrome Web Store

[Add to Chrome](https://chromewebstore.google.com/detail/butter-for-chatgpt/fedpfgnghhahjkkcdeepohabigdjfhif),
then reload any open chatgpt.com tabs. Store installs receive updates automatically; each update goes
through Google's review first, so the store can be a few days behind the latest GitHub release.

Works on Windows, macOS and Linux in Chrome, Edge, Brave, Arc and other Chromium browsers
(version 111 or later). Not in Safari or Firefox.

## Or install manually

1. Download `butter-<version>.zip` from the
   [releases page](https://github.com/SimianW/butter/releases) and unzip it. You get a
   `butter` folder; keep it somewhere permanent, Chrome loads it from there.
2. Open `chrome://extensions` (Edge: `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `butter` folder.
4. Reload any open chatgpt.com tabs.

For manual updates, download and unzip the new release, replace the installed folder, click the
reload icon on its extension card, then reload ChatGPT. Keep the folder at the same location.

## Settings

Click Butter's toolbar icon to open the popup. **Enable Butter** pauses or resumes the extension.
Switches control **Question rail**, **Bookmarks** and **Smoother streaming**.
Smoother streaming is best effort: when a ChatGPT update stops one of its speed-ups from matching,
the speed-up just stops, and its row shows no warning. Changes apply to all open ChatGPT tabs
immediately. Status shows whether Butter is working in this chat, partly working, paused, or waiting for a chat.
A feature warning appears only after a failure is observed; an unused feature has no warning.
The popup also lists Butter's keyboard shortcuts; **Change** opens Chrome's page for setting them.

Choose **English** or **中文** at the bottom; the question rail uses the same language. Until you
choose, Butter is in Chinese when your browser is, and in English otherwise. Switch and language
settings stay in your browser.

Earlier versions could save long-chat layouts and had a Smoother scrolling switch (a preview while
dragging the scrollbar); both are gone, and updating deletes the saved layouts and the settings of
both. See the [privacy policy](../PRIVACY.md).

Numeric settings live in `shared/config-main.js` inside the extension folder. After editing it, click the reload icon
on the extension card and reload the chatgpt.com tab.

| Setting | Default | What it does |
|---|---|---|
| `smoothMs` | `250` | How often ChatGPT may re-render the answer while it streams, in milliseconds. `0` turns the stream throttle off. |

## Turning it off

Turn off **Enable Butter** in the popup to pause every feature immediately. Turn it back
on to resume with your individual switch settings. You can also disable the extension on
`chrome://extensions` and reload the tab.
