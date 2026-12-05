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
Switches control **Smoother streaming**, **Question rail**, **Ask in branch** and **Bookmarks**.
The **Experimental** row opens the Experimental page, with the unfinished features: **Smoother
scrolling** (drag preview and faster loading of earlier messages) and **Remember long-chat
layouts**, which needs Smoother scrolling. Changes apply to all open ChatGPT tabs immediately.
Choose **English** or **中文** at the top.

Saved layouts are optional: nothing is saved until you switch **Remember long-chat layouts** on in
the popup's Experimental page, which is your consent; switching it off deletes them. The popup
shows their storage use and a **Clear** action. What they hold, and for how long, is in
[layout storage data](layout-storage-data.md) and the [privacy policy](../PRIVACY.md).

Numeric settings, each described where it is set, live in `shared/config-main.js` inside the
extension folder. After editing it, click the reload icon on the extension card and reload the
chatgpt.com tab.

## Turning it off

Turn off **Enable Butter** in the popup to pause every optimization immediately. Turn it back
on to resume with your individual switch settings. You can also disable the extension on
`chrome://extensions` and reload the tab.
