// The lab browser's Butter, for live runs that open the extension's own pages.
import { createHash } from 'node:crypto';

// The id Chromium gives an unpacked extension: the SHA-256 of its path, first 32 hex digits mapped
// to a-p.
export const extensionId = (dir) =>
  [...createHash('sha256').update(dir).digest('hex').slice(0, 32)].map((h) => String.fromCharCode(97 + parseInt(h, 16))).join('');
