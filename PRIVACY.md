# Privacy policy

Butter for ChatGPT ("Butter") is a Chrome extension that helps you find your way around long
ChatGPT conversations, with a question rail and bookmarks, and makes long answers stream with less
page lag. This page explains what Butter reads, what it saves on your computer,
and what it sends.

**In short:** Butter runs only on `chatgpt.com` and works entirely inside your browser. It has no
server and sends nothing to anyone. The only chat text it saves to disk is the first three lines of
each **bookmark** you make, kept on this computer until you delete it.

## What Butter reads

Butter reads the following while a ChatGPT tab is open. It keeps this only in that tab's memory, until
you close or reload the tab; some of it can stay there while you move between chats in the same tab.
The raw ids are never written to disk, and neither is chat text, except the up to three lines of
each bookmark you make; what is written is listed under "What Butter saves". Nothing is sent.

- **The conversation on screen.** Question and answer text, and message and conversation ids, from
  the page and from the responses ChatGPT already loads. Butter uses them to draw the question rail
  and show previews on hover.
- **Your ChatGPT user id,** from a response ChatGPT already loads. Butter uses it only to keep the
  bookmarks of different ChatGPT accounts apart. It is turned into a one-way hash right away (see
  below), and the id itself is never saved.
- **How the chat is laid out on screen:** heights and positions of messages, fonts and widths.
- **The paragraph or text you bookmark.** When you bookmark, Butter reads where the bookmark is
  (the answer, the paragraph and the selected range) and its first three lines (see "Bookmarks"
  below).
- **Key presses, clicks and scrolling on ChatGPT.** Butter reacts to its shortcuts, and stops a
  jump of the question rail when you scroll. None of this is saved or sent.
- **Whether the tab in front is ChatGPT,** while Butter's popup is open, so that it can ask you to reload
  a tab that needs it. Chrome shows Butter the addresses of ChatGPT tabs only.

Butter never reads passwords, sign-in tokens, cookies or payment details, and it does not run on any
other website.

## What Butter saves on your computer

**1. Your settings,** in Chrome's extension storage (`chrome.storage.local`): the on/off switches
and the language.

**2. Feature status,** in Chrome's session storage (`chrome.storage.session`): which of the three
feature groups recently failed to work, so the popup can warn you. It contains no chat or account
information, and is cleared when that feature works again or when you quit Chrome.

**3. Bookmarks,** only when you make one, in Butter's own database in the extension (IndexedDB),
not in ChatGPT's site storage. For each bookmark, Butter saves:

- up to the first three lines, and at most 240 characters, of the text you chose: the paragraph you
  bookmarked or the text you selected. This is the only chat text Butter ever saves to disk;
- one-way SHA-256 hashes of your account id, the conversation id, and the message ids of the
  question and the answer, so each account sees only its own bookmarks and the raw ids are never
  saved;
- where it points: the question's number in the chat, the paragraph's number in the answer, the
  character range you selected in that paragraph, the length of its first line, and whether your
  selection ran on into later paragraphs;
- when the question was sent, and when you made the bookmark.

A hash cannot be turned back into the id it came from, but it is not encryption: it stays the same
for the same input, so it works as a label for that account, conversation or message.

Bookmarks stay until you delete them (the × on a bookmark in the rail's card, or **Clear** on the
Bookmarks row in Butter's popup) or remove Butter. They do not expire and are never uploaded.
Butter also keeps the ids of recent bookmark "clear" requests, which contain no chat or account
information, so that a retried clear never deletes a bookmark made after the first one went
through.

The **Bookmarks** switch in the popup turns bookmarks off: the Bookmark button, the shortcut and the
bookmarks in the question rail go, and nothing new is saved, but the bookmarks you already made are
kept and come back when you switch it on again. The Bookmarks row shows how many bookmarks Butter
holds and about how much space they take, for every ChatGPT account in this browser, whether the
switch is on or off; its **Clear** deletes all of them, for every account in this browser.
Butter also remembers in its settings that you dismissed the first-bookmark notice.

**Saved layouts are gone.** Earlier versions could save the layout of long chats ("Remember
long-chat layouts", off unless you switched it on). That feature is removed: updating Butter
deletes every saved layout and the settings that only it used. Bookmarks are kept.

## How to delete saved data

- **Clear** on the Bookmarks row in Butter's popup deletes all bookmarks, for every account in this
  browser. Switching Bookmarks off does not delete them.
- **The × on a bookmark** in the question rail's card deletes that bookmark.
- **Removing Butter** from Chrome deletes everything it saved, including bookmarks.

Clearing chatgpt.com's site data in Chrome does not delete bookmarks, because they are stored in the
extension, not on the site.

## What Butter sends

Nothing. Butter makes no network requests of its own, changes none of ChatGPT's, and has no
analytics, tracking or ads. It never changes or sends your messages.

## Sharing

Butter does not sell, share or transfer any data, because no data leaves your computer. Butter's use
of the information it handles complies with the Chrome Web Store User Data Policy, including the
Limited Use requirements.

## Changes to this policy

When Butter's data practices change, this page and its date are updated, and Butter tells you inside
the extension before the new practice starts.

## Contact

Questions: open an issue at <https://github.com/SimianW/butter/issues>.

Last updated: 2026-12-21.
