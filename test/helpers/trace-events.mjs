// Synthetic Chrome trace events for the long-frame trace model's tests (#195): a task or timeline
// event, a user-timing mark, a stack frame, and the sample sources. Times are microseconds, as in a
// real trace.
export const EXT = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop';
export const UUID = '12345678-90ab-4cde-8f01-23456789abcd'; // made up: no real id belongs in the repo
export const ASSET = 'https://cdn.oaistatic.com/assets/617936-3f9a1b2c.js';
export const S = 1_000_000; // one second in trace microseconds

// Events on the renderer main thread (pid 1, tid 1) unless `at` says otherwise.
export const X = (name, ts, dur, args = {}, at = {}) => ({
  name,
  ph: 'X',
  ts,
  dur,
  pid: 1,
  tid: 1,
  cat: 'devtools.timeline',
  args,
  ...at,
});
// A user-timing mark: `offsetMs` is the trace clock minus the page clock for its document.
export const mark = (name, ts, { offsetMs = 1000, nav = 'N1', detail } = {}) => ({
  name: `lf:${name}`,
  ph: 'I',
  ts,
  pid: 1,
  tid: 1,
  cat: 'blink.user_timing',
  args: {
    data: {
      startTime: ts / 1000 - offsetMs,
      navigationId: nav,
      ...(detail ? { detail: JSON.stringify(detail) } : {}),
    },
  },
});
export const frame = (functionName, url, lineNumber = 1, columnNumber = 2) => ({
  functionName,
  url,
  lineNumber,
  columnNumber,
});
export const completionMarks = [mark('in-progress-gone', 10 * S), mark('completion-end', 15 * S)];
