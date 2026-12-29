// Main: saving, menus, camera, controls and the game loop
const $ = i => document.getElementById(i), KEY = window.PLAYER_KEY || 'playtown-1';
const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M12 2.5 1.8 11.6a1 1 0 0 0 .7 1.7H5V20a1.5 1.5 0 0 0 1.5 1.5H10V15h4v6.5h3.5A1.5 1.5 0 0 0 19 20v-6.7h2.5a1 1 0 0 0 .7-1.7z"/></svg>',
  jump: '<svg viewBox="0 0 24 24"><path d="M12 2 3 11.500h5V21h8v-9.500h5z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 3.500v17a1 1 0 0 0 1.500.9l14-8.500a1 1 0 0 0 0-1.800l-14-8.500A1 1 0 0 0 5 3.500z"/></svg>',
  on: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>',
  off: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="m16 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>',
  dance: '<svg viewBox="0 0 24 24"><path d="M9 3v11.200A4 4 0 1 0 11.500 18V8l8-1.800v6A4 4 0 1 0 22 16V1z"/></svg>',
  shirt: '<svg viewBox="0 0 24 24"><path d="M8 2 1 6l2.500 5L6 10v12h12V10l2.500 1L23 6l-7-4a4 4 0 0 1-8 0z"/></svg>',
  tick: '<svg viewBox="0 0 24 24"><path d="m4 13 5.500 5.500L20.500 6" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const PRICE = { hat: { none: 0, bow: 0, cap: 10, flower: 12, party: 15, cat: 20, bunny: 25, space: 35, unicorn: 45, crown: 60, ...(XMAS ? { santa: 0 } : {}) }, back: { none: 0, bag: 10, cape: 25, wings: 40, jet: 60 }, pet: { none: 0, puppy: 0, kitty: 25, bunny: 30, penguin: 40, robot: 60, dragon: 80 } };
let save = { coins: 10, climb: 1, puzzle: 0, house: 0, seek: 0, race: 0, look: { ...DEFAULT_LOOK }, own: {}, sound: true };
function load(d) { if (!d) return; save = { ...save, ...d, look: { ...DEFAULT_LOOK, ...d.look } }; if (!HATS[save.look.hat]) save.look.hat = 'bow'; }
try { load(JSON.parse(localStorage.getItem(KEY))); } catch { }

const G = window.G = {
  stick: { x: 0, y: 0 }, stickLen: 0, yaw: 0, place: 'menu', cheerT: 0, danceT: 0, get dancing() { return this.danceT > 0; },
  keep() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } },
  show() { document.querySelectorAll('.coins').forEach(e => e.textContent = save.coins); },
  coin(n, at) { save.coins += n; Snd.fx('coin'); this.show(); this.keep(); if (at) for (let i = 0; i < Math.min(n, 4); i++) fly(at, i); },
  spend(n) { save.coins -= n; this.show(); this.keep(); },
  dots(n, of) { $('dots').innerHTML = '<i class="on"></i>'.repeat(n) + '<i></i>'.repeat(of - n); },
  progress(f) { $('prog').hidden = false; $('prog').firstChild.style.width = (f * 100).toFixed(1) + '%'; },
  ask(t) { if ($('ask').textContent !== t) $('ask').textContent = t; $('ask').hidden = !t; },
  big(t, c) { const b = $('bigmsg'); b.textContent = t; b.style.color = c ? '#' + new T.Color(c).getHexString() : '#fff'; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); },
  cheer(t) { this.cheerT = t; }, dance(t) { this.danceT = Math.max(this.danceT, t); },
  win(n, text) { const id = this.place; this.cheerT = 3.5; Snd.fx('win'); this.bits.burst(new T.Vector3(me.p.x, me.p.y + 2.5, me.p.z), 120, 10); save.coins += n; this.show(); this.keep(); say(text + ' You won ' + n + ' coins!'); setTimeout(() => { if (this.place !== id) return; $('win').querySelector('h2').textContent = text; $('won').textContent = '+' + n; $('win').hidden = false; }, 1700); },
  go(id) { go(id); }, replay: null
};
function fly(at, i) { const v = at.clone(); v.y += .6; v.project(cam); if (v.z > 1) return; const e = document.createElement('div'); e.className = 'fly'; e.style.left = (v.x + 1) / 2 * innerWidth + i * 14 + 'px'; e.style.top = (1 - v.y) / 2 * innerHeight + 'px'; document.body.append(e); const r = $('tr').getBoundingClientRect(), b = e.getBoundingClientRect(); setTimeout(() => e.style.transform = `translate(${r.left - b.left}px,${r.top + 10 - b.top}px) scale(.7)`, 30 + i * 70); setTimeout(() => e.remove(), 720 + i * 70); }

// ---------- renderer ----------
let ren; try { ren = new T.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { $('loadmsg').textContent = 'This device could not start the 3D picture. Close other apps and open the game again.'; throw e; }
ren.shadowMap.enabled = true;
const scene = G.scene = new T.Scene(), cam = new T.PerspectiveCamera(52, 1, .3, 400);
const sun = new T.DirectionalLight(0xffc58a, 7.2); scene.add(sun, sun.target, R.sky, R.sea); const sea = R.sea, sky = R.sky;
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
R.init(ren, sun); 
// 11-inch iPad Pros start on the sharpest level, everything else one below. A lower level found by the speed check
// is kept for the day, then one step higher is tried again (Low Power Mode can make a fast iPad look slow).
const BEST = navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) === 834 && Math.max(screen.width, screen.height) >= 1194 ? 4 : 3, DAY = new Date().toDateString();
let tier = BEST; try { const [q, day] = JSON.parse(localStorage.getItem('playtown-quality')) || [BEST, DAY]; tier = clamp(day === DAY ? q : q + 1, 0, BEST); } catch { } R.setTier(tier);
// keep the shadow grid still while the sun follows the player, so edges don't shimmer
const sx = new T.Vector3(), sy = new T.Vector3(), sp = new T.Vector3(); function aimSun(x, y, z) { const d = R.sunDir, g = 52 / sun.shadow.mapSize.x; sx.set(0, 1, 0).cross(d).normalize(); sy.copy(d).cross(sx); sp.set(x, y, z); const a = sp.dot(sx), b = sp.dot(sy); sp.addScaledVector(sx, Math.round(a / g) * g - a).addScaledVector(sy, Math.round(b / g) * g - b); sun.target.position.copy(sp); sun.position.copy(sp).addScaledVector(d, 60); }
const blob = new T.Mesh(new T.CircleGeometry(.5, 20), new T.MeshBasicMaterial({ color: 0x1d1440, transparent: true, opacity: .3, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
const snow = XMAS && (() => { const n = 500, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([rand(-26, 26), rand(0, 24), rand(-26, 26)], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .22, transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.arc(16, 16, 15, 0, 7); x.fill(); return new T.CanvasTexture(c); })() })); p.frustumCulled = false; scene.add(p); return p; })();
G.bits = new Bits(scene);
const me = new Mover(), av = new Avatar(save.look); scene.add(av.g);
let pet = null, petKind = ''; function setPet() { if (petKind === save.look.pet) return; petKind = save.look.pet; if (pet) { dispose(pet); scene.remove(pet); pet = null; } if (petKind !== 'none') { pet = new T.Group(); pet.add(make(PETS[petKind])); scene.add(pet); } }

// ---------- places ----------
let world = null, stage = null;
function sizeUp() { const w = innerWidth, h = innerHeight; ren.setSize(w, h, false); R.size(); R.cut(); cam.aspect = w / h; cam.fov = w < h ? (G.place === 'menu' ? 74 : 64) : 52; if (G.place === 'menu') { if (w > h) cam.setViewOffset(w, h, w * (dressing ? .29 : .32), 0, w, h); else cam.setViewOffset(w, h, 0, h * .2, w, h); } else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
let dressing = false; addEventListener('resize', sizeUp);
function clearWorld() { if (world) { scene.remove(world.g); dispose(world.g); world = null; } if (av.g.parent !== scene) { scene.add(av.g); av.g.scale.setScalar(1); } }
function menu() {
  clearWorld(); G.place = 'menu'; dressing = false; $('win').hidden = $('hud').hidden = $('wardrobe').hidden = true; $('menu').hidden = false;
  if (!stage) { P.puffy = true; const k = new Kit(); k.add(cyl(3.4, 3.7, .6, 40), 0xffd02e, 0, -.3, 0); k.add(cyl(2.9, 2.9, .06, 40), 0xfff0b0, 0, .01, 0, { m: 'paintwood' }); for (let i = 0; i < 9; i++) k.box((i - 4) * 5.5, -4, -13 - (i % 2) * 2, 5, 3 + [3, 5, 2, 6, 4, 7, 3, 5, 2][i], 4, RAINBOW[i % 7], { r: .4, m: 'paintwood' }); for (let i = 0; i < 5; i++) P.cloud(k, (i - 2) * 13, 7 + i % 2 * 3, -30, 1.5); stage = k.mesh(); P.puffy = false; }
  scene.add(stage); R.ground(null, scene); R.light(scene, { sky: [0x3f8be8, 0xbfe9ff], sun: [-.62, .42, .72], fog: .008, open: 1 }); sea.visible = false; me.p.set(0, .05, 0); me.v.set(0, 0, 0); G.menuSpin = .25; Snd.tune = 0; G.danceT = G.cheerT = 0; blob.visible = false; sizeUp(); G.show();
}
function go(id) {
  if (id === 'dress') { menu(); dress(); say('Let\'s dress up!'); return; }
  const pl = PLACES.find(p => p.id === id); clearWorld(); if (stage) scene.remove(stage); G.place = id; $('win').hidden = $('menu').hidden = $('wardrobe').hidden = true; $('hud').hidden = false; $('prog').hidden = true; $('bigmsg').classList.remove('go'); $('dots').innerHTML = ''; G.ask(''); G.cheerT = G.danceT = 0; resetStick();
  world = W[id](); scene.add(world.g); R.light(scene, world); R.ground(world.g, scene); sea.visible = !!world.water || id === 'race'; me.p.set(...world.spawn); me.v.set(0, 0, 0); me.on = null; me.air = 0; me.want = 0; me.face = Math.PI; G.yaw = world.yaw || 0; G.drag = 0; G.pitch = id === 'climb' || id === 'puzzle' ? .36 : .27; blob.visible = !world.kart;
  if (world.kart) { world.kart.add(av.g); av.g.position.set(0, .1, -.25); av.g.rotation.y = 0; av.g.scale.setScalar(.85); } $('jump').hidden = $('dance').hidden = !!world.kart; if (pet) pet.visible = !world.kart;
  if (pet) pet.position.set(me.p.x + 1.2, me.p.y, me.p.z + 1); G.replay = () => say(pl.tip); if (id === 'climb') G.ask(world.goalText); if (id === 'town') G.ask('Pick a rainbow door'); if (pl.tip) say(pl.tip); world.start?.(); Snd.tune = PLACES.indexOf(pl); G.snap = true; sizeUp(); G.show();
}

// ---------- menus ----------
document.querySelectorAll('#home,#whome').forEach(b => { b.innerHTML = I.home; b.onclick = () => { Snd.fx('tap'); menu(); say('Where shall we go?'); }; });
$('jump').innerHTML = I.jump; $('dance').innerHTML = I.dance; $('wnext').innerHTML = I.next; $('dress').innerHTML = I.shirt + 'Dress up'; $('wok').innerHTML = I.tick + 'Done';
$('wnext').onclick = () => go(G.place === 'house' ? 'town' : G.place); $('ask').onclick = () => G.replay?.();
$('dance').onclick = () => { G.danceT = 4; Snd.fx('yes'); };
document.querySelectorAll('.snd').forEach(b => b.onclick = () => { save.sound = !save.sound; Snd.set(save.sound); sndIcons(); G.keep(); });
function sndIcons() { document.querySelectorAll('.snd').forEach(b => b.innerHTML = save.sound ? I.on : I.off); }
$('cards').innerHTML = PLACES.map(p => `<button class="card" data-id="${p.id}" style="--c:#${new T.Color(p.c).getHexString()}"><img src="${p.id}.jpg" alt=""><span class="fat">${p.name}</span></button>`).join('');
$('cards').onclick = e => { const c = e.target.closest('.card'); if (c) { Snd.unlock(); Snd.fx('tap'); go(c.dataset.id); } };

// small pictures of each item, drawn once by the game itself
const pics = {}; let shot;
function pic(kind, id) {
  const key = kind + id + (kind === 'hair' ? save.look.hairc : ''); if (pics[key]) return pics[key];
  if (!shot) { const s = new T.Scene(); s.add(new T.HemisphereLight(0xffffff, 0xccbbdd, 2.6)); const l = new T.DirectionalLight(0xfff0dc, 2.6); l.position.set(3, 5, 6); s.add(l); shot = { s, c: new T.PerspectiveCamera(30, 1, .1, 50), rt: new T.WebGLRenderTarget(144, 144, { samples: 4, colorSpace: T.SRGBColorSpace }), cv: Object.assign(document.createElement('canvas'), { width: 144, height: 144 }) }; }
  const skin = 0xf0e2ff, m = make(k => { if (id === 'none') { k.add(tor(.5, .1), 0xc9bfe8, 0, .5, 0); k.box(0, .45, 0, 1, .15, .12, 0xc9bfe8, { rz: .8, r: .05 }); return; } if (kind === 'pet') PETS[id](k); else if (kind === 'back') { k.box(0, 0, 0, .8, .7, .5, skin, { r: .13 }); k.use('fabric'); BACKS[id](k); } else { k.box(0, 0, 0, .86, .78, .78, kind === 'skin' ? id : skin, { r: .2 }); if (kind !== 'hat') eyes(k, .4, .385, .19); if (kind === 'hair') { k.use('hair', 1); HAIR[id](k, save.look.hairc); } if (kind === 'hat') HATS[id](k); if (kind === 'top') k.add(star(), 0xffe14d); } });
  shot.s.add(m); const bx = new T.Box3().setFromObject(m), c = bx.getCenter(new T.Vector3()), r = bx.getSize(new T.Vector3()).length() * .5, d = r / Math.sin(.262) * .95, a = kind === 'back' && id !== 'none' ? 2.6 : .45; shot.c.position.set(c.x + Math.sin(a) * d, c.y + d * .25, c.z + Math.cos(a) * d); shot.c.lookAt(c);
  const sz = 144, buf = new Uint8Array(sz * sz * 4); ren.setRenderTarget(shot.rt); ren.setClearColor(0, 0); ren.clear(); ren.render(shot.s, shot.c); ren.readRenderTargetPixels(shot.rt, 0, 0, sz, sz, buf); ren.setRenderTarget(null); shot.s.remove(m); dispose(m);
  const x = shot.cv.getContext('2d'), im = x.createImageData(sz, sz); for (let y = 0; y < sz; y++) im.data.set(buf.subarray((sz - 1 - y) * sz * 4, (sz - y) * sz * 4), y * sz * 4); x.putImageData(im, 0, 0); return pics[key] = shot.cv.toDataURL();
}
const TABS = [['skin', () => pic('skin', save.look.skin), 'Pick your face'], ['hair', () => pic('hair', 'pony'), 'Pick your hair'], ['top', null, 'Pick your clothes'], ['hat', () => pic('hat', 'crown'), 'Pick a hat'], ['back', () => pic('back', 'wings'), 'Wings, capes and more'], ['pet', () => pic('pet', 'puppy'), 'Pick a pet']]; let tab = 'hair';
function dress() { dressing = true; $('menu').hidden = true; $('wardrobe').hidden = false; $('tabs').innerHTML = TABS.map(([id, p, n]) => `<button data-t="${id}" aria-label="${n}">${p ? `<img src="${p()}" alt="">` : I.shirt}</button>`).join(''); G.menuSpin = .25; sizeUp(); items(); }
function items() {
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab)); const L = save.look, hex = c => '#' + new T.Color(c).getHexString();
  const sw = (f, arr) => arr.map(c => `<button class="it sw" data-f="${f}" data-n="${c}" aria-label="colour" aria-pressed="${L[f] === c}" style="background:${hex(c)}"></button>`).join('');
  const it = (f, arr) => arr.map(v => { const p = PRICE[f]?.[v] || 0, own = !p || save.own[f + v]; return `<button class="it" data-f="${f}" data-v="${v}" aria-label="${v}" aria-pressed="${L[f] === v}"><img src="${pic(f, v)}" alt="">${own ? '' : `<em class="fat">${p}</em>`}</button>`; }).join('');
  $('items').innerHTML = tab === 'skin' ? sw('skin', SKINS) : tab === 'hair' ? sw('hairc', HAIRC) + '<hr>' + it('hair', Object.keys(HAIR)) : tab === 'top' ? sw('top', COLS) + '<hr>' + `<button class="it" data-f="skirt" data-b="0" aria-label="trousers" aria-pressed="${!L.skirt}"><svg viewBox="0 0 24 24"><path d="M6 2h12l2 20h-6L12 9l-2 13H4z"/></svg></button><button class="it" data-f="skirt" data-b="1" aria-label="skirt" aria-pressed="${!!L.skirt}"><svg viewBox="0 0 24 24"><path d="M8 4h8l6 15H2z"/></svg></button><hr>` + sw('legs', COLS) : it(tab, Object.keys(PRICE[tab]));
}
$('dress').onclick = () => { Snd.unlock(); Snd.fx('tap'); dress(); say('Let\'s dress up!'); };
$('wok').onclick = () => { Snd.fx('yes'); dressing = false; $('wardrobe').hidden = true; $('menu').hidden = false; G.cheer(1.5); sizeUp(); say('You look amazing!'); };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; $('items').scrollTop = 0; Snd.fx('tap'); items(); say(TABS.find(t => t[0] === tab)[2]); G.menuSpin = tab === 'back' ? 2.6 : .25; } };
$('items').onclick = e => {
  const b = e.target.closest('.it'); if (!b) return; const f = b.dataset.f, v = b.dataset.n ? +b.dataset.n : b.dataset.b ? b.dataset.b === '1' : b.dataset.v, p = PRICE[f]?.[v] || 0;
  if (p && !save.own[f + v]) { if (save.coins < p) { Snd.fx('oops'); const n = p - save.coins; say('You need ' + n + ' more coin' + (n > 1 ? 's' : '') + '. Play a game to win some!'); return; } save.own[f + v] = 1; G.spend(p); Snd.fx('win'); G.bits.burst(new T.Vector3(0, 2.4, .5), 60, 7); say('It\'s yours!'); G.cheer(1.4); } else Snd.fx('pop');
  save.look[f] = v; av.look = save.look; av.build(); setPet(); G.keep(); items();
};

// ---------- controls ----------
const keys = {}, cv = $('c'); let stickId = null, dragId = null, ox = 0, oy = 0, lx = 0, ly = 0; const knob = $('stick').firstChild;
function resetStick() { stickId = null; G.touch = null; knob.style.transform = ''; $('stick').style.cssText = ''; }
cv.addEventListener('pointerdown', e => {
  Snd.unlock(); if (G.place === 'menu') { dragId = e.pointerId; lx = e.clientX; return; }
  if (stickId === null && (world?.kart || e.clientX < innerWidth * .5)) { stickId = e.pointerId; ox = e.clientX; oy = e.clientY; const s = $('stick'), w = s.offsetWidth / 2; s.style.left = clamp(ox - w, 4, innerWidth) + 'px'; s.style.bottom = 'auto'; s.style.top = clamp(oy - w, 4, innerHeight - w * 2 - 4) + 'px'; G.touch = [0, 0]; }
  else if (dragId === null) { dragId = e.pointerId; lx = e.clientX; ly = e.clientY; }
});
addEventListener('pointermove', e => {
  if (e.pointerId === stickId) { let x = (e.clientX - ox) / 55, y = (oy - e.clientY) / 55; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } G.touch = l < .16 ? [0, 0] : [x, y]; knob.style.transform = `translate(${x * 46}px,${-y * 46}px)`; }
  else if (e.pointerId === dragId) { const d = e.clientX - lx; lx = e.clientX; if (G.place === 'menu') G.menuSpin += d * .012; else { G.yaw -= d * .006; G.pitch = clamp(G.pitch + (e.clientY - ly) * .004, .12, .95); ly = e.clientY; G.drag = 2.5; } }
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId === stickId) resetStick(); if (e.pointerId === dragId) dragId = null; Snd.unlock(); });
const jb = $('jump'); jb.addEventListener('pointerdown', e => { e.preventDefault(); Snd.unlock(); me.want = .16; G.danceT = 0; jb.classList.add('down'); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) jb.addEventListener(t, () => jb.classList.remove('down'));
addEventListener('keydown', e => { keys[e.code] = 1; if (e.code === 'Space' && G.place !== 'menu') { e.preventDefault(); if (!e.repeat) me.want = .16; } if (/Arrow/.test(e.code) && G.place !== 'menu') e.preventDefault(); }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; resetStick(); });
for (const t of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest('#items')) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { G.keep(); try { speechSynthesis.cancel(); Snd.ctx?.suspend(); } catch { } } else Snd.unlock(); });

// ---------- loop ----------
let t = 0, was = 0; const look = new T.Vector3(), eye = new T.Vector3(), aim = new T.Vector3();
function tick(dt) {
  t += dt; G.cheerT -= dt; G.danceT -= dt; G.drag -= dt;
  const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0), s = G.stick; if (G.touch) [s.x, s.y] = G.touch; else { const l = Math.hypot(kx, ky) || 1; s.x = kx / l; s.y = ky / l; } G.stickLen = Math.hypot(s.x, s.y); if (G.stickLen > .3 && G.danceT > 0 && G.danceT < 3.7) G.danceT = 0;
  if (G.place === 'menu') {
    av.g.position.set(0, .05, 0); av.g.rotation.y = lerp(av.g.rotation.y, G.menuSpin, Math.min(1, dt * 7)); av.pose(dt, 0, G.cheerT > 0 ? 'cheer' : t % 9 > 7 && !dressing ? 'wave' : ''); if (pet) { pet.visible = true; pet.position.set(1.05, .04 + Math.abs(Math.sin(t * 3)) * .1, 1.1); pet.rotation.y = -.2; }
    aim.set(0, 1.12, 0); eye.set(0, 1.9, 6.3); cam.position.copy(eye); cam.lookAt(aim); aimSun(0, 1, 0);
  } else if (world.kart) {
    world.update(dt, t, me.p, me); if (!world?.kart) return; av.pose(dt, 0, G.cheerT > 0 ? 'cheer' : 'sit'); const y = G.kartYaw; let d = y - G.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); G.yaw += G.snap ? d : d * Math.min(1, dt * 5);
    eye.set(me.p.x + Math.sin(G.yaw) * 7.6, 4.3, me.p.z + Math.cos(G.yaw) * 7.6); aim.set(me.p.x - Math.sin(G.yaw) * 5, 1.2, me.p.z - Math.cos(G.yaw) * 5); cam.position.copy(eye); cam.lookAt(aim); G.snap = false;
  } else {
    const fx = -Math.sin(G.yaw), fz = -Math.cos(G.yaw), sp = 6.8, stop = !$('win').hidden || G.cheerT > 2, mx = stop ? 0 : (fx * s.y - fz * s.x) * sp, mz = stop ? 0 : (fz * s.y + fx * s.x) * sp; me.step(dt, mx, mz, world.solids);
    if (world.bound) { const l = Math.hypot(me.p.x, me.p.z); if (l > world.bound) { me.p.x *= world.bound / l; me.p.z *= world.bound / l; } }
    const w = world; w.update(dt, t, me.p, me); if (world !== w) return; const v = Math.hypot(me.v.x, me.v.z), air = me.air > .14;
    if (world.yaw === undefined) { if (G.drag < 0) G.yaw -= s.x * dt * 1.35; } else if (G.drag < 0) G.yaw = lerp(G.yaw, world.yaw, dt * 2.5);
    av.g.position.copy(me.p); av.g.rotation.y = me.face; av.pose(dt, v, air ? 'air' : v < .5 && G.cheerT > 0 ? 'cheer' : v < .8 && G.danceT > 0 ? 'dance' : 'walk');
    const D = world.dist || 8.2, P2 = G.pitch; aim.set(me.p.x, me.p.y + 1.5 + (world.high || 0), me.p.z); if (G.snap) look.copy(aim); else { look.x = lerp(look.x, aim.x, Math.min(1, dt * 12)); look.z = lerp(look.z, aim.z, Math.min(1, dt * 12)); look.y = lerp(look.y, aim.y, Math.min(1, dt * 5)); } G.snap = false;
    cam.position.set(look.x + Math.sin(G.yaw) * Math.cos(P2) * D, look.y + Math.sin(P2) * D, look.z + Math.cos(G.yaw) * Math.cos(P2) * D); cam.lookAt(look);
    const gy = me.under(world.solids); blob.visible = gy > -50; blob.position.set(me.p.x, gy + .14, me.p.z); blob.scale.setScalar(clamp(1.15 - (me.p.y - gy) * .1, .4, 1.1));
    if (pet) { const q = pet.position, dx = me.p.x - q.x, dz = me.p.z - q.z, l = Math.hypot(dx, dz); if (l > 9 || Math.abs(me.p.y - q.y) > 7) q.set(me.p.x, me.p.y, me.p.z); else if (l > 1.6) { const m = Math.min(l - 1.6, dt * 9); q.x += dx / l * m; q.z += dz / l * m; } let a = Math.atan2(dx, dz) - pet.rotation.y; pet.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8); q.y = lerp(q.y, Math.max(gy, me.p.y - 3), Math.min(1, dt * 9)); pet.children[0].position.y = Math.abs(Math.sin(t * 9)) * (l > 1.7 ? .3 : .04); }
  }
  if (G.place !== 'menu') aimSun(me.p.x - Math.sin(G.yaw) * 9, me.p.y, me.p.z - Math.cos(G.yaw) * 9); U.uTime.value = t; U.uMe.value.copy(me.p); if (G.place === 'menu') U.uMe.value.set(0, -50, 0);
  sky.position.copy(cam.position); sea.position.x = me.p.x; sea.position.z = me.p.z;
  if (snow) { const on = ['menu', 'town', 'house', 'seek'].includes(G.place); snow.visible = on; if (on) { const a = snow.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1.4 + i % 5 * .25); if (y < 0) y += 24; a.setY(i, y); } a.needsUpdate = true; snow.position.set(me.p.x + Math.sin(t * .5), me.p.y - 1, me.p.z); } }
  G.bits.update(dt); Snd.music($('win').hidden);
}
// If the device is struggling, step the picture quality down until it runs smoothly, and remember that for next time
let slow = 0, frames = 0, warm = 0, span = 0;
function loop(ms) {
  requestAnimationFrame(loop); if (G.hold) return; const raw = (ms - was) / 1000; was = ms; const dt = clamp(raw, 0, .1); for (let left = dt; left > 1e-4;) { const d = Math.min(left, 1 / 40); tick(d); left -= d; } G.draw(dt);
  if (raw > 2) { warm = frames = slow = span = 0; return; } // the app was in the background
  if ((warm += raw) < 1.5) return; frames++; span += raw; if (raw > 1 / 42) slow++;
  if (frames >= 80 || (span > 3 && frames > 5)) { if (slow > frames * .6 && tier > 0) { R.setTier(--tier); sizeUp(); warm = 0; try { localStorage.setItem('playtown-quality', JSON.stringify([tier, DAY])); } catch { } } frames = slow = span = 0; }
}
G.tick = tick; G.draw = (dt = 0) => R.render(scene, cam, dt, world?.kart ? 10.5 : (world?.dist || 8.2) + .6); G.R = R; G.me = me; G.data = () => save; Object.defineProperty(G, 'world', { get: () => world });

// ---------- offline app ----------
document.title = TITLE; document.querySelectorAll('#load h1,#menu h1').forEach(h => h.textContent = TITLE);
const alone = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone, ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function tip(t, good) { $('tipt').textContent = t; $('tip').className = good ? 'good' : ''; $('tip').hidden = false; }
$('tipx').onclick = () => $('tip').hidden = true;
if (!window.PLAYER_KEY && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
  if (alone) { let seen; try { seen = localStorage.getItem('playtown-ready'); localStorage.setItem('playtown-ready', '1'); } catch { } if (!seen) { tip('Saved! This game now works with no internet.', true); setTimeout(() => $('tip').hidden = true, 9000); } navigator.storage?.persist?.().catch(() => { }); }
  else tip(ios ? 'Grown-ups: tap Share, then Add to Home Screen. Open it from there once and it works with no internet.' : 'Grown-ups: open the browser menu and choose Add to Home screen or Install. Then it works with no internet.');
}).catch(() => tip('This browser could not save the game for offline play.'));

function start(d) { load(d && d.save); av.look = save.look; av.build(); Snd.on = save.sound; sndIcons(); setPet(); menu(); $('load').hidden = true; requestAnimationFrame(m => { was = m; loop(m); }); }
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ save }));
const fonts = Promise.race([document.fonts?.load('40px "Lilita One"') || 0, new Promise(r => setTimeout(r, 1500))]).catch(() => { });
fonts.then(() => hot?.ready ? hot.ready(start) : start(hot?.data));
