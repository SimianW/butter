# Butter's palette

The custom properties at the top of `extension/popup/popup.css` are the implementation of record,
and the card shell on the ChatGPT page (`extension/consent/card.js`, the bookmark notice's card)
copies the tokens it uses from them. If this page and the stylesheet disagree, the stylesheet
wins. Fix the page. Regenerating the icons: `design/icon/REGENERATING.md`.

## The rail's bookmark dot

| Colour  | Light     | Dark      | Used for                                                                  |
| ------- | --------- | --------- | ------------------------------------------------------------------------- |
| `--dot` | `#d39e10` | `#e3c766` | the rail's bookmark dot (solid, or a 1 px ring when stale), card row dots |

The rail's own `--dot` (`extension/rail/style.js`) takes a deeper butter than `--butter` in the
light theme: `#d39e10` is 2.42:1 on ChatGPT's white page, where `#fbe07a` is 1.31:1. The dark theme
keeps the rail's butter, `#e3c766`, 9.68:1 on `#212121`. A resting tick, the page's ink at 40 %, is
2.67:1 on white and 3.36:1 on `#212121`.

## The marker

| Colour                | Light                   | Dark                     | Used for                                             |
| --------------------- | ----------------------- | ------------------------ | ---------------------------------------------------- |
| `--butter-marker`     | `rgb(251 224 122 / .5)` | `rgb(227 199 102 / .24)` | the lasting fill on bookmarked text and formulas     |
| `--butter-margin-dot` | `#d39e10`               | `#e3c766`                | the margin dot of a bookmark over several paragraphs |

Each theme's value is its own property in `extension/bookmarks/marker.css`, such as
`--butter-marker-light` and `--butter-marker-dark`. The fill is `--butter` made see-through. The
margin dot has the colours of the rail's bookmark dot.

## Tokens

| Token            | Light                   | Dark                     | Used for                                                                                |
| ---------------- | ----------------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `--paper`        | `#f6f1e3`               | `#1d1914`                | popup background, under the noise texture                                               |
| `--card`         | `#fffdf6`               | `#26211b`                | features card, paused master card, the notice's card                                   |
| `--ink`          | `#1b170f`               | `#ece3cf`                | titles, footer links, the clear question                                                |
| `--ink-2`        | `#5c5240`               | `#b3a78e`                | descriptions, icons, Clear, the shortcuts strip, the notice's body and Undo             |
| `--ink-3`        | `#776c58`               | `#948870`                | muted text: version label, paused rows, paused status, a shortcut not set; switch off outline and knob      |
| `--line`         | `rgb(27 23 15 / .16)`   | `rgb(236 227 207 / .14)` | card borders, the dev build's dashed tag and card, small buttons, segmented control, the notice's card border |
| `--hair`         | `rgb(27 23 15 / .10)`   | `rgb(236 227 207 / .09)` | dividers between rows                                                                   |
| `--edge`         | `#1b170f`               | `#4f4638`                | master card outline and hard shadow, switch on track, selected language segment (light) |
| `--butter`       | `#fbe07a`               | `#e3c766`                | master card on, switch knob on, selected segment text (light), the notice's Got it     |
| `--butter-deep`  | `#f2c23a`               | `#c9a53f`                | link underlines, dark-theme switch on track                                             |
| `--on-butter-2`  | `#4d3d10`               | `#3f3312`                | master card status line while on                                                        |
| `--on-butter-warn` | `#8f2611`             | `#8f2611`                | master card status line while only part of Butter works                                 |
| `--focus`        | `#1b170f`               | `#c9a53f`                | focus ring (on the dark theme's butter master card, `--paper`)                          |
| `--warn`         | `#b8321a`               | `#f0917a`                | fault text and icon, destructive Clear, the dev build's recording dot                   |
| `--warn-bg`      | `#ffe3d8`               | `#3d241b`                | destructive Clear background                                                            |
| `--track`        | `#e3dac3`               | `#3a3328`                | switch off track, the notice's Undo hover                                               |
| `--knob-shadow`  | `rgb(0 0 0 / .22)`      | `rgb(0 0 0 / .22)`       | the 1 px shadow of a switch knob that is on (its fill: `--butter`, dark theme `--paper`) |
| `--highlight`    | `rgb(255 255 255 / .7)` | `rgb(255 255 255 / .35)` | the master card's highlight bar                                                         |

## Type

The popup sets nothing below 11 px; the bookmark notice's title is 14 px.

## Contrast

WCAG 2 contrast ratios of the text pairs the product uses, computed from the token values above.
Semi-transparent tokens are composited on their background first. All text except the 26 px
wordmark is under 18.66 px, so every pair needs 4.5:1 for AA.

| Text on background            | Size and weight | Light | Dark  | AA   |
| ----------------------------- | --------------- | ----- | ----- | ---- |
| `--ink` on `--paper`          | 12 px / 700     | 15.82 | 13.70 | pass |
| `--ink` on `--card`           | 13 px / 700     | 17.54 | 12.51 | pass |
| `--ink-2` on `--paper`        | 12 px / 700     | 6.80  | 7.35  | pass |
| `--ink-2` on `--card`         | 12 px / 500     | 7.54  | 6.71  | pass |
| `--ink-3` on `--paper`        | 12 px / 700     | 4.57  | 5.01  | pass |
| `--ink-3` on `--card`         | 12 px / 500     | 5.07  | 4.57  | pass |
| `--warn` on `--card`          | 12 px / 600     | 5.88  | 6.87  | pass |
| `--warn` on `--warn-bg`       | 12 px / 700     | 4.91  | 6.16  | pass |
| dark ink on `--butter`        | 11–15 px / 700+ | 13.64 | 10.74 | pass |
| `--butter` on `--edge`        | 11 px / 700     | 13.64 | —     | pass |
| `--on-butter-2` on `--butter` | 12 px / 600     | 8.06  | 7.46  | pass |
| `--on-butter-warn` on `--butter` | 12 px / 700  | 6.54  | 5.15  | pass |
| `--ink-2` on `--track`        | 12 px / 700     | 5.51  | 5.25  | pass |

The parts of a control that show its state, and the focus ring, need 3:1:

| Part on background                    | Light | Dark  | AA   |
| ------------------------------------- | ----- | ----- | ---- |
| `--focus` on `--paper`                | 15.82 | 7.44  | pass |
| `--focus` on `--card`                 | 17.54 | 6.79  | pass |
| focus ring on the master's `--butter` | 13.64 | 10.51 | pass |
| switch off outline on `--card`        | 5.07  | 4.57  | pass |
| switch off knob on `--track`          | 3.71  | 3.57  | pass |

While Butter is paused the feature switches that are on show at half opacity, so the master switch
stands out; the pointer or the focus brings one back to full.

The muted ink has the least headroom (4.57 in two places). Darken it before reusing it on any
surface not listed here.
