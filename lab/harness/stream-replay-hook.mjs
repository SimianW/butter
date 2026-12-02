// The in-page half of stream-replay-live.mjs's replay, installed before ChatGPT's scripts
// (page.addInitScript(replayHook, REPLAY)): a fetch hook that answers the replay POST with the
// recorded stream (ids remapped) and ChatGPT's preparation POSTs locally, and throws on every other
// non-GET fetch to chatgpt.com (recorded as a denial); and a requestAnimationFrame wrapper that
// counts the callbacks that look like ChatGPT's stream smoother. Moved here unchanged from
// stream-replay-live.mjs.

export function replayHook(R) {
  if (window.__replay) return;
  const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
  const st = window.__replay = { done: false, started: 0, chunksSent: 0, denied: [], local: [], order: null };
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
    if (method === 'POST' && /^\/backend-api\/f\/conversation$/.test(u.pathname) && !st.started) {
      const raw = typeof init?.body === 'string' ? init.body : input instanceof Request ? await input.clone().text() : String(init?.body ?? '');
      const body = JSON.parse(raw);
      st.localInputId = body.messages?.[0]?.id ?? null;
      st.reqKeys = Object.keys(body);
      const map = new Map([[R.inputId, st.localInputId], [R.convId, body.conversation_id]]);
      const remap = txt => txt.replace(UUID, x => map.has(x) ? map.get(x) : (map.set(x, crypto.randomUUID()), map.get(x)));
      st.started = performance.now();
      const enc = new TextEncoder();
      const stream = new ReadableStream({ async start(c) {
        const t0 = performance.now();
        for (const [at, txt] of R.schedule) {
          const wait = at - (performance.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
          c.enqueue(enc.encode(remap(txt))); st.chunksSent++; st.lastChunkAt = performance.now(); st.firstChunkAt ??= st.lastChunkAt;
        }
        c.close(); st.done = true; st.endedAt = performance.now();
      } });
      return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream; charset=utf-8' } });
    }
    st.denied.push({ method, path: u.pathname });
    throw new TypeError('replay harness: non-GET request denied locally');
  };
  window.fetch = hook;
  st.hook = hook;

  // Which requestAnimationFrame callbacks look like ChatGPT's stream smoother, natively.
  const SMOOTHER = /^\(\)\s*=>\s*\{\s*this\.frame\s*=\s*void 0\s*,\s*this\.publish\(\)\s*;?\s*\}$/;
  const raf = window.requestAnimationFrame, fts = Function.prototype.toString;
  const R2 = window.__rafSeen = { exact: 0, exactTimes: [], publishLike: new Map(), total: 0 };
  window.requestAnimationFrame = function requestAnimationFrame(cb) {
    R2.total++;
    if (typeof cb === 'function') {
      let src = ''; try { src = fts.call(cb); } catch {}
      if (SMOOTHER.test(src)) { R2.exact++; if (R2.exactTimes.length < 5000) R2.exactTimes.push(performance.now()); }
      else if (/publish|flush/.test(src) && src.length < 300) R2.publishLike.set(src, (R2.publishLike.get(src) || 0) + 1);
    }
    return raf.call(window, cb);
  };
  st.rafHook = window.requestAnimationFrame;
}
