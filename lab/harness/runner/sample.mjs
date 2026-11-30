// Sampling while a step runs, for a harness that watches the page during it.

// Calls `sample(at)` every `everyMs` (at least once) until `until` settles, and resolves once it
// has resolved. When `until` rejects (the page closed, its script threw), the sampling ends there
// too and the rejection is thrown from here, to the caller's own error path: the loop must not go
// on waiting for a step that has failed, and the rejection must not end the process unhandled.
export async function sampleUntil(until, sample, everyMs) {
  let over = false;
  const finished = Promise.resolve(until).finally(() => (over = true));
  finished.catch(() => {}); // awaited after the loop; not an unhandled rejection until then
  while (!over) {
    const at = Date.now();
    await sample(at);
    await new Promise((r) => setTimeout(r, Math.max(0, everyMs - (Date.now() - at))));
  }
  await finished;
}
