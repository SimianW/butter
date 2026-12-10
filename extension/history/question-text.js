// A question's shown text (#130), pure: the part of a stored user message that ChatGPT shows in
// its bubble. Shared by history/conversation-main.js (MAIN world, loaded before it) and node
// --test. No browser APIs here.
// A question sent with a selected or pasted block is stored as one string, the block then the
// typed text, and the page shows the block as a pill and only the typed text in the bubble. The
// rule follows ChatGPT's renderer (lab 2, 2026-12-09): `authoredPrompt ?? w(message)`.
// - authoredPrompt: when `metadata.codex_excel_authored_prompt_length` is a count no longer than
//   the text, the last that many characters. ChatGPT checks it with a schema we have not seen;
//   here a non-negative integer.
// - w: the trimmed text after the last "## My request:" or "## My request for Codex:" heading,
//   else the text unchanged. ChatGPT's `w` first tries a `<page-comment-context>` wrapper whose
//   parser we have not seen; that branch is left out, so such a message falls to the headings.
(() => {
  const REQUEST = /## My request(?: for Codex)?:/g;

  const authored = (text, metadata) => {
    const n = metadata?.codex_excel_authored_prompt_length;
    return Number.isInteger(n) && n >= 0 && n <= text.length
      ? text.slice(text.length - n)
      : undefined;
  };

  const afterRequest = (text) => {
    const parts = text.split(REQUEST);
    return parts.length <= 1 ? text : parts[parts.length - 1].trim();
  };

  // `text`: the message's text parts joined; `metadata`: the message's metadata, if any.
  const shown = (text, metadata) => authored(text, metadata) ?? afterRequest(text);

  globalThis.ButterQuestionText = { shown };
  if (typeof module !== 'undefined') module.exports = globalThis.ButterQuestionText;
})();
