// The rail with its view drawn in ChatGPT's page, as when the extension's frames can't be used
// (extension/rail/frames.js): every test of test/rail.test.mjs and test/rail-side-chat.test.mjs again,
// over the same messages, without a frame.
process.env.BUTTER_RAIL_IN_PAGE = '1';
await import('./rail.test.mjs');
await import('./rail-side-chat.test.mjs');
