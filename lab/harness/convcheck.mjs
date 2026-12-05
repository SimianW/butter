// Lists the user turns the server has for the chat at $CHAT, to check that benchmark replays never
// reached the server: `CHAT=<chat URL> node lab/harness/convcheck.mjs`. It attaches to lab 1's
// browser (CDP 9222), which needs a chatgpt.com tab open, reads the conversation through ChatGPT's
// backend API with the tab's session and prints its title and the first 20 characters of each user
// turn. Read-only: it sends nothing.
import { chromium } from 'playwright';
const b = await chromium.connectOverCDP('http://127.0.0.1:9222');
const p = b.contexts()[0].pages().find(x => x.url().startsWith('https://chatgpt.com'));
const r = await p.evaluate(async id => {
  const tok = (await (await fetch('/api/auth/session')).json()).accessToken;
  const c = await (await fetch('/backend-api/conversation/' + id, { headers: { authorization: 'Bearer ' + tok } })).json();
  const users = Object.values(c.mapping || {}).filter(n => n.message?.author?.role === 'user').map(n => (n.message.content.parts?.[0] || '').slice(0, 20));
  return { title: c.title, users };
}, process.env.CHAT.match(/\/c\/([^/?#]+)/)[1]);
console.log(r);
await b.close();
