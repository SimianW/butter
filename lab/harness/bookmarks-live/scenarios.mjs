// bookmarks-live's scenarios, in run order. Each one's description, which `--list` prints, and its
// precondition (needs.mjs) say what it checks and what it needs.
import { bookmarkParagraph, bookmarkSelection, jumpFromCard, loadFixture, messageIds } from './matrix.mjs';
import { listItem } from './list-item.mjs';
import { remove, resolve, unloadedKeyboard, unloadedRow } from './reload.mjs';

export const scenarios = [
  loadFixture,
  messageIds,
  bookmarkParagraph,
  bookmarkSelection,
  jumpFromCard,
  unloadedRow,
  unloadedKeyboard,
  resolve,
  remove,
  listItem,
];
