import { DurableObject } from 'cloudflare:workers';
import { newKeys, send } from './push.js';
const KEY = /^[0-9a-f]{32}$/, ROLE = /^(dad|kid)$/, RING_MS = 60000, REPEAT_MS = 6000;
const HOSTS = /(^|\.)(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default {
  async fetch(req, env) {
    const u = new URL(req.url), q = u.searchParams;
    if (u.pathname.startsWith('/api/')) {
      const k = q.get('k') || '', r = q.get('r') || '';
      if (!KEY.test(k) || !ROLE.test(r)) return json({ error: 'bad link' }, 400);
      const from = req.headers.get('origin');
      if (from && from !== u.origin) return json({ error: 'wrong site' }, 403);
      return env.LINE.get(env.LINE.idFromName(k)).fetch(req);
    }
    const r = ['dad', 'kid'].find(x => KEY.test(q.get(x) || '')), me = r ? `/?${r}=${q.get(r)}` : '/';
    if (u.pathname === '/manifest.webmanifest') return new Response(JSON.stringify({
      name: 'Call Daddy', short_name: 'Call Daddy', id: '/', start_url: me, scope: '/', display: 'standalone', background_color: '#ffd23f', theme_color: '#ffd23f',
      icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
    }), { headers: { 'content-type': 'application/manifest+json' } });
    if (u.pathname === '/') {
      const page = await (await env.ASSETS.fetch(new URL('/index.html', u))).text();
      return new Response(page.replace('/manifest.webmanifest', '/manifest.webmanifest' + me.slice(1)), { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
    }
    return env.ASSETS.fetch(req);
  },
};

// One Line per family: holds who is connected, the current call and the alert subscriptions.
export class Line extends DurableObject {
  socks = new Map(); call = null;
  async keys() { let k = await this.ctx.storage.get('keys'); if (!k) { k = await newKeys(); await this.ctx.storage.put('keys', k); } return k; }
  tell(ws, m) { try { ws?.send(JSON.stringify(m)); } catch {} }
  all(m, role) { for (const [ws, r] of this.socks) if (!role || r === role) this.tell(ws, m); }
  async fetch(req) {
    const u = new URL(req.url), r = u.searchParams.get('r');
    await this.ctx.storage.put('origin', u.origin);
    if (u.pathname === '/api/ws') {
      if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'websocket only' }, 426);
      const [client, ws] = Object.values(new WebSocketPair());
      ws.accept(); this.socks.set(ws, r);
      ws.addEventListener('message', e => { let m; try { m = JSON.parse(e.data); } catch { return; } this.message(ws, r, m); });
      const gone = () => { if (!this.socks.delete(ws)) return; const c = this.call; if (c && (c.a === ws || c.b === ws)) c.b ? this.call = null : this.end(c.id); };
      ws.addEventListener('close', gone); ws.addEventListener('error', gone);
      const c = this.call; if (c && !c.b && c.from !== r) this.tell(ws, { t: 'ring', id: c.id });
      return new Response(null, { status: 101, webSocket: client });
    }
    if (u.pathname === '/api/key') return json({ key: (await this.keys()).pub });
    if (u.pathname === '/api/sub' && req.method === 'POST') {
      const s = await req.json().catch(() => null); let host;
      try { const e = new URL(s.endpoint); if (e.protocol === 'https:' || this.env.TEST) host = e.hostname; } catch {}
      if (!host || !(HOSTS.test(host) || this.env.TEST) || !s.keys?.p256dh || !s.keys?.auth) return json({ error: 'This browser cannot receive call alerts' }, 400);
      const old = (await this.ctx.storage.get('subs-' + r)) || [];
      await this.ctx.storage.put('subs-' + r, [...old.filter(x => x.endpoint !== s.endpoint), { endpoint: s.endpoint, keys: s.keys }].slice(-3));
      return json({ ok: true });
    }
    if (u.pathname === '/api/test' && req.method === 'POST') {
      if (!(await this.ctx.storage.get('subs-' + r))?.length) return json({ error: 'Turn on ringing first' }, 409);
      await this.ctx.storage.put('test', r); await this.ctx.storage.setAlarm(Date.now() + 10000);
      return json({ ok: true });
    }
    return json({ error: 'not found' }, 404);
  }
  async alarm() { const r = await this.ctx.storage.get('test'); if (r) { await this.ctx.storage.delete('test'); await this.alert(r, { title: 'Test ring', body: 'This is how a call will sound.' }); } }
  async alert(r, data) {
    const name = 'subs-' + r, subs = (await this.ctx.storage.get(name)) || [], keys = await this.keys(), subject = await this.ctx.storage.get('origin');
    const dead = [];
    await Promise.all(subs.map(async s => { try { const x = await send(s, keys, subject, data); if (x.status === 404 || x.status === 410) dead.push(s.endpoint); else if (!x.ok) console.log('alert failed', x.status, await x.text()); } catch (e) { console.log('alert failed', e.message); } }));
    if (dead.length) await this.ctx.storage.put(name, ((await this.ctx.storage.get(name)) || []).filter(s => !dead.includes(s.endpoint)));
  }
  end(id, why) { if (this.call?.id === id) { clearInterval(this.call.timer); this.call = null; } this.all({ t: 'end', id, why }); }
  message(ws, r, m) {
    const c = this.call;
    if (m.t === 'ping') return this.tell(ws, { t: 'pong' });
    if (m.t === 'call' && typeof m.id === 'string' && KEY.test(m.id)) {
      // Both called at once: the second caller is told to pick up the first call.
      if (c && !c.b && c.from !== r) return this.tell(ws, { t: 'ring', id: c.id, cross: true });
      if (c) this.end(c.id);
      const to = r === 'dad' ? 'kid' : 'dad', n = this.call = { id: m.id, from: r, a: ws, b: null, at: Date.now() };
      const go = () => this.ctx.waitUntil(this.alert(to, r === 'dad' ? { title: 'Daddy is calling!', body: 'Tap to answer' } : { title: 'The iPad is calling!', body: 'Tap to answer' }));
      this.all({ t: 'ring', id: n.id }, to); go();
      n.timer = setInterval(() => Date.now() - n.at > RING_MS ? this.end(n.id, 'timeout') : go(), REPEAT_MS);
    } else if (!c || m.id !== c.id) { if (m.t === 'take') this.tell(ws, { t: 'end', id: m.id }); }
    else if (m.t === 'take' && c.from !== r) {
      if (c.b) return this.tell(ws, { t: 'end', id: m.id });
      c.b = ws; clearInterval(c.timer); this.all({ t: 'taken', id: c.id });
    } else if (m.t === 'end') this.end(c.id, m.why === 'busy' ? 'busy' : undefined);
    else if (m.t === 'sig' && c.b && (ws === c.a || ws === c.b)) this.tell(ws === c.a ? c.b : c.a, { t: 'sig', id: c.id, d: m.d });
  }
}
