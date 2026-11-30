// The recorded stream for the long-frame harness (#195): its replay schedule and the in-page fetch
// hook that answers ChatGPT's send locally, so nothing reaches OpenAI. Adapted from
// stream-replay-live.mjs (its replayHook and schedule, which that script does not export), with
// `lf:` user-timing marks at the local fetch match, the first chunk, the `message_stream_complete`
// chunk and EOF, a count of matched submits, and no requestAnimationFrame wrapper.
//
//   const R = loadReplay(file);                 // { replay, chunks, terminalAtMs, lastAtMs }
//   await page.addInitScript(replayHook, R.replay);
//   await page.evaluate(replaySelfTest)         // 'local' when the hook answers
import fs from 'node:fs';

const GAP_CAP = 1500; // ms: long pauses in the recording are cut to this, as stream-replay-live.mjs does

export function loadReplay(file) {
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  const s0 = rec.streams.find((x) => /\/f\/conversation/.test(x.url));
  if (!s0) throw Error('the recording has no /f/conversation stream');
  const body = JSON.parse(s0.reqBody);
  const schedule = [];
  let t = 300, prev = s0.chunks[0][0];
  for (const [ct, txt] of s0.chunks) { t += Math.min(GAP_CAP, ct - prev); prev = ct; schedule.push([Math.round(t), txt]); }
  const terminal = schedule.findIndex(([, txt]) => txt.includes('"message_stream_complete"'));
  if (terminal < 0) throw Error('the recording has no message_stream_complete chunk');
  return {
    replay: { inputId: body.messages[0].id, convId: body.conversation_id, schedule, terminal },
    chunks: schedule.length, terminalAtMs: schedule[terminal][0], lastAtMs: schedule.at(-1)[0],
  };
}

// In the page, before ChatGPT's scripts (an init script). Answers the replay POST and ChatGPT's
// preparation POSTs locally; throws on every other non-GET fetch to chatgpt.com (counted as denied).
export function replayHook(R) {
  if (window.__replay) return;
  const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
  const st = (window.__replay = { submits: 0, started: 0, done: false, chunksSent: 0, denied: [], local: [], marks: {} });
  const mark = (name) => { const m = performance.mark(`lf:${name}`); st.marks[name] = Math.round(m.startTime * 10) / 10; };
  const native = window.fetch;
  const LOCAL = ['/backend-api/conversation/init', '/backend-api/f/conversation/prepare', '/backend-api/sentinel/chat-requirements/prepare', '/backend-api/sentinel/chat-requirements', '/__replay_selftest'];
  const hook = async function (input, init) {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const u = new URL(url, location.href);
    if (['GET', 'HEAD', 'OPTIONS'].includes(method) || !(u.hostname === 'chatgpt.com' || u.hostname.endsWith('.chatgpt.com'))) return native.apply(this, arguments);
    if (LOCAL.includes(u.pathname)) {
      st.local.push(u.pathname);
      const body = u.pathname.includes('sentinel') ? { token: 'local-replay-only', persona: 'chatgpt-paid', proofofwork: { required: false }, turnstile: { required: false }, arkose: { required: false } }
        : u.pathname === '/__replay_selftest' ? { replay: 'local' } : {};
      return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (method === 'POST' && /^\/backend-api\/f\/conversation$/.test(u.pathname)) {
      st.submits++;
      if (st.started) { st.denied.push({ method, path: u.pathname }); throw new TypeError('replay harness: second submit denied locally'); }
      st.started = performance.now();
      mark('fetch-match');
      const raw = typeof init?.body === 'string' ? init.body : input instanceof Request ? await input.clone().text() : String(init?.body ?? '');
      const body = JSON.parse(raw);
      const map = new Map([[R.inputId, body.messages?.[0]?.id ?? null], [R.convId, body.conversation_id]]);
      const remap = (txt) => txt.replace(UUID, (x) => (map.has(x) ? map.get(x) : (map.set(x, crypto.randomUUID()), map.get(x))));
      const enc = new TextEncoder();
      const stream = new ReadableStream({
        async start(c) {
          const t0 = performance.now();
          for (let i = 0; i < R.schedule.length; i++) {
            const [at, txt] = R.schedule[i];
            const wait = at - (performance.now() - t0);
            if (wait > 0) await new Promise((r) => setTimeout(r, wait));
            c.enqueue(enc.encode(remap(txt)));
            st.chunksSent++;
            if (i === 0) mark('first-chunk');
            if (i === R.terminal) mark('terminal-chunk');
          }
          c.close();
          st.done = true;
          mark('eof');
        },
      });
      return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream; charset=utf-8' } });
    }
    st.denied.push({ method, path: u.pathname });
    throw new TypeError('replay harness: non-GET request denied locally');
  };
  window.fetch = hook;
  st.hook = hook;
}

// In the page: a POST to the path only the hook answers. 'local' when the hook is in the chain.
export async function replaySelfTest() {
  try {
    const r = await fetch('/__replay_selftest', { method: 'POST', body: '{}' });
    return (await r.json()).replay;
  } catch {
    return 'threw';
  }
}

// In the page: the hook's state without its function, and whether it is window.fetch.
export function replayState() {
  const R = window.__replay;
  if (!R) return null;
  return { submits: R.submits, started: R.started, done: R.done, chunksSent: R.chunksSent, denied: R.denied.length, deniedPaths: [...new Set(R.denied.map((d) => `${d.method} ${d.path.replace(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, '<id>')}`))], local: R.local.length, marks: R.marks, outer: window.fetch === R.hook };
}
