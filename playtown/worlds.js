// Worlds: each function builds one place and returns how it behaves
const now = new Date(), XMAS = (now.getMonth() === 11) || (now.getMonth() === 0 && now.getDate() <= 6);
const near = (a, x, z) => Math.hypot(a.x - x, a.z - z);
const P = {
  tree(k, x, z, s = 1, c = pick([0x3cc468, 0x2fae5e, 0x67d25a])) { k.box(x, 0, z, .5 * s, 1.5 * s, .5 * s, 0x9b6238, { r: .1, solid: 1 }); k.box(x, 1.2 * s, z, 2.3 * s, 1.5 * s, 2.3 * s, c, { r: .35, m: 'leaf' }); k.box(x, 2.4 * s, z, 1.6 * s, 1.1 * s, 1.6 * s, new T.Color(c).offsetHSL(.01, 0, .05), { r: .3, m: 'leaf' }); k.leafy(x, 1.2 * s, z, 2.35 * s, 1.5 * s, 2.35 * s, c, P.few ? 130 : 420).leafy(x, 2.4 * s, z, 1.65 * s, 1.1 * s, 1.65 * s, c, P.few ? 70 : 220); if (XMAS) k.box(x, 3.4 * s, z, 1.3 * s, .22, 1.3 * s, 0xffffff, { r: .1, m: 'snow' }); },
  bush(k, x, z, s = 1, c = 0x43c96a) { k.box(x, 0, z, 1.9 * s, 1.5 * s, 1.1 * s, c, { r: .4, solid: 1, m: 'leaf' }); k.leafy(x, 0, z, 1.95 * s, 1.5 * s, 1.15 * s, c, 420, .24); for (let i = 0; i < 4; i++) k.add(sph(.12, 8, 6), RAINBOW[(i * 3 + (x | 0) + 70) % 7], x + (i - 1.5) * .42 * s, .5 * s + (i % 2) * .5, z + .55 * s); },
  house(k, x, z, c, roof, face = 1) {
    k.box(x, 0, z, 5, 3.2, 4.4, c, { r: .15, solid: 1, m: 'plaster' }); k.box(x, 3.1, z, 5.6, .5, 5, roof, { r: .15, m: 'shingle' }); k.box(x, 3.55, z, 4.2, .6, 3.8, roof, { r: .15, m: 'shingle' }); k.box(x, 4.1, z, 2.7, .55, 2.5, roof, { r: .15, m: 'shingle' }); k.box(x + 1.4, 3.9, z - .5, .6, 1.4, .6, 0xffffff, { m: 'plaster' });
    k.box(x, 0, z + face * 2.2, 1.2, 2.1, .2, 0xffffff); k.box(x, .05, z + face * 2.27, .95, 1.9, .2, roof, { m: 'paintwood' }); k.add(sph(.08), 0xffd02e, x + .3, 1, z + face * 2.4);
    for (const s of [-1, 1]) { k.box(x + s * 1.6, 1.15, z + face * 2.2, 1.1, 1.1, .16, 0xffffff); k.box(x + s * 1.6, 1.25, z + face * 2.25, .9, .9, .16, 0x9fe4ff, { r: .05 }); k.box(x + s * 1.6, .85, z + face * 2.4, 1.2, .3, .35, 0xff8a2b, { r: .08 }); }
    if (XMAS) k.box(x, 4.6, z, 2.5, .18, 2.3, 0xffffff, { m: 'snow' });
  },
  lamp(k, x, z) { k.box(x, 0, z, .22, 2.8, .22, 0x4a3f7a, { solid: 1 }); k.add(sph(.36), 0xfff0b0, x, 3, z); },
  island(k, r, c, sand = 0xffe3a1) { k.add(cyl(r, r + 1.5, 2, 48), sand, 0, -1.25, 0); k.add(cyl(r - 1.6, r - 1.4, 1, 48), c, 0, -.5, 0); k.solid(0, -3, 0, r * 2 + 4, 3, r * 2 + 4); },
  cloud(k, x, y, z, s = 1) { if (!P.puffy) return; k.use('cloud'); k.box(x, y, z, 5 * s, 1.6 * s, 2.4 * s, 0xffffff, { r: .7 }); k.box(x + .5 * s, y + .8 * s, z, 2.6 * s, 1.7 * s, 2 * s, 0xffffff, { r: .7 }); k.use(null); }
};
const icons = {
  climb(k) { RAINBOW.slice(0, 4).forEach((c, i) => k.box(-1.05 + i * .7, 0, 0, .7, .5 + i * .45, .8, c)); k.add(star(), 0xffd02e, 1.05, 2.4, 0, { s: .9 }); },
  puzzle(k) { k.box(-.9, 0, 0, .9, .9, .9, 0xff4d5e); k.add(sph(.55), 0x2fa8ff, .2, .55, 0); k.add(cyl(0, .55, 1.1, 4), 0xffd02e, 1.2, .55, 0); k.add(star(), 0x3ecf6b, 0, 1.65, 0); },
  house(k) { k.box(0, 0, 0, 1.7, 1.2, 1.4, 0xff9ac9); k.add(cyl(0, 1.45, 1, 4), 0x8a5cff, 0, 1.7, 0, { ry: Math.PI / 4 }); k.box(0, 0, .68, .45, .8, .12, 0xffffff); },
  seek(k) { k.add(tor(.65, .14), 0xffd02e, -.1, 1.35, 0); k.add(sph(.6), 0xbfefff, -.1, 1.35, 0, { sz: .15 }); k.box(.62, .1, 0, .26, 1, .26, 0xff4d5e, { rz: .75 }); },
  race(k) { kartShape(k, 0xff4d5e, 0xffd02e); },
  dress(k) { k.box(0, 0, 0, 1.1, 1.1, .6, 0xff6bc1, { r: .14 }); for (const s of [-1, 1]) k.box(s * .72, .5, 0, .6, .5, .5, 0xff6bc1, { r: .14, rz: s * .5 }); k.add(star(), 0xffd02e, 0, .55, .3, { s: .55 }); k.add(cyl(.5, .45, .3, 20), 0xffc21a, 0, 1.65, 0); for (let i = 0; i < 6; i++) k.add(cyl(0, .15, .35, 6), 0xffc21a, Math.sin(i * 1.047) * .42, 1.95, Math.cos(i * 1.047) * .42); }
};
function kartShape(k, c, c2) { k.use('car'); k.box(0, .22, 0, 1.2, .42, 2.1, c, { r: .16 }); k.box(0, .3, 1.05, 1.0, .3, .5, c2, { r: .12 }); k.box(0, .6, -.75, .9, .7, .25, c2, { r: .1 }); k.box(0, .55, -1.1, 1.4, .14, .4, c2); for (const x of [-.72, .72]) for (const z of [-.7, .75]) { k.add(cyl(.36, .36, .34, 14), 0x2d2845, x, .36, z, { rz: Math.PI / 2 }); k.add(cyl(.17, .17, .38, 10), 0xffffff, x, .36, z, { rz: Math.PI / 2 }); } k.add(tor(.2, .05), 0x2d2845, 0, .92, .35, { rx: -.6 }); }
const PLACES = [
  { id: 'town', name: 'Town', c: 0x22b8c9, tip: 'Welcome to town! Walk into a rainbow door to play a game.' },
  { id: 'climb', name: 'Rainbow Climb', c: 0xff4d5e, tip: 'Jump up the rainbow blocks, all the way to the big star!' },
  { id: 'puzzle', name: 'Puzzle Pads', c: 0x8a5cff, tip: '' },
  { id: 'house', name: 'My House', c: 0xff6bc1, tip: '' },
  { id: 'seek', name: 'Hide and Seek', c: 0x3ecf6b, tip: 'Your friends are hiding! Can you find all five?' },
  { id: 'race', name: 'Kart Race', c: 0xff9430, tip: 'Ready, steady, go! Slide your thumb left and right to steer.' }
];
// Coins lying about; when=seconds until they come back (0 = never)
function coins(group, list, when = 0) {
  const g = cached('coin', () => { const k = new Kit(); k.add(cyl(.36, .36, .1, 20), 0xffc21a, 0, 0, 0, { rx: Math.PI / 2 }); k.add(star(), 0xfff0a0, 0, 0, 0, { s: .42 }); const m = k.mesh(); return m.geometry; });
  const all = list.map(([x, y, z]) => { const m = new T.Mesh(g, solidMat); m.position.set(x, y, z); group.add(m); return { m, y, off: 0 }; });
  return (dt, t, p) => { for (const c of all) { if (c.off > 0) { c.off -= dt; if (c.off <= 0 && when) c.m.visible = true; continue; } if (!c.m.visible) continue; c.m.rotation.y = t * 2.6; c.m.position.y = c.y + Math.sin(t * 3 + c.m.position.x) * .1; const q = c.m.position; if (Math.hypot(q.x - p.x, q.z - p.z) < 1 && Math.abs(q.y - p.y - .9) < 1.4) { c.m.visible = false; c.off = when || 1e9; G.coin(1, q); } } };
}
class Friend { // a computer-controlled pal
  constructor(group, x, z, look, name) { this.av = new Avatar(look || randomLook()); this.g = this.av.g; this.g.position.set(x, 0, z); this.name = name; this.to = null; this.wait = rand(0, 3); this.mode = 'walk'; group.add(this.g); }
  go(dt, x, z, sp) { const p = this.g.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .15) { this.av.pose(dt, 0, this.mode); return true; } const s = Math.min(sp, d / dt); p.x += dx / d * s * dt; p.z += dz / d * s * dt; this.turn(dt, Math.atan2(dx, dz)); this.av.pose(dt, sp, 'walk'); }
  turn(dt, a) { let d = a - this.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.g.rotation.y += d * Math.min(1, dt * 9); }
}
const W = {};

W.town = () => {
  const g = new T.Group(), k = new Kit(), R = 40; P.island(k, R, XMAS ? 0xd3e6f7 : 0x7ddc6f);
  k.add(cyl(9.5, 9.5, .12, 40), 0xffdf9e, 0, .03, 0); k.add(cyl(7.6, 7.6, .12, 40), 0xffeec7, 0, .06, 0);
  const spin = [], doors = [], games = [...PLACES.slice(1), { id: 'dress', name: 'Dress Up', c: 0x22b8c9 }];
  games.forEach((pl, i) => {
    const a = [-1.5, -.95, -.42, .42, .95, 1.5][i], x = Math.sin(a) * 21, z = -Math.cos(a) * 21 + 2, d = new T.Group(); d.position.set(x, 0, z); d.rotation.y = -a;
    for (let j = 1; j < 9; j++) { const q = j / 9; k.box(x * q, .0, (z) * q, 2.3, .1, 1.7, j % 2 ? pl.c : 0xffffff, { r: .05, ry: -a, m: 'paintstone' }); }
    d.add(make(q => { for (let b = 0; b < 3; b++) q.add(tor(2.35 + b * .34, .19, Math.PI), RAINBOW[[0, 2, 4][b]], 0, 1.4, 0); for (const s of [-1, 1]) q.box(s * 2.7, 0, 0, 1.25, 1.5, 1, pl.c); }));
    const glow = make(q => q.add(cyl(2.2, 2.2, .1, 36), pl.c, 0, 1.4, -.1, { rx: Math.PI / 2 }).add(cyl(1.6, 1.6, .1, 36), new T.Color(pl.c).lerp(new T.Color(0xffffff), .45), 0, 1.4, -.05, { rx: Math.PI / 2 }).add(cyl(.9, .9, .1, 36), 0xffffff, 0, 1.4, 0, { rx: Math.PI / 2 }), 1); d.add(glow);
    const ic = make(icons[pl.id]); ic.position.y = 5; d.add(ic); spin.push(ic);
    const sg = textPlane(pl.name, 4.6, 1, '#' + new T.Color(pl.c).getHexString()); sg.position.set(0, 4.55, .3); d.add(sg);
    g.add(d); doors.push({ x, z, id: pl.id });
  });
  // middle of town
  if (XMAS) {
    k.box(0, 0, 0, 1, 1.6, 1, 0x9b6238, { solid: 1 }); for (let i = 0; i < 4; i++) k.add(cyl(.35, 3.1 - i * .65, 2.4, 20), [0x1f9e55, 0x27b061][i % 2], 0, 2.4 + i * 1.5, 0, { m: 'leaf' }); for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) { const rr = (3.1 - i * .65) * (1 - j / 10), a = 0; k.leafy(0, 1.2 + i * 1.5 + j * .22, 0, rr * 1.5, .25, rr * 1.5, 0x1f9e55, 60 - j * 5, .3); }
    for (let i = 0; i < 46; i++) { const h = i / 46, a = i * 1.15, r = 2.35 * (1 - h) + .3; k.add(sph(.2, 14, 10), RAINBOW[i % 7], Math.sin(a) * r, 1.6 + h * 6, Math.cos(a) * r, { m: i % 3 ? 'gloss' : 'bulb' }); } k.solid(0, 0, 0, 3.4, 5, 3.4);
    const st = make(q => q.add(star(), 0xffd02e, 0, 0, 0, { s: 1.7 }), 1); st.position.y = 8.9; g.add(st); spin.push(st);
    [[-3, 2.6, 0xff4d5e, 0xffd02e], [3, 2.4, 0x3b82ff, 0xffffff], [-3.4, -1.6, 0x8a5cff, 0xff9ac9], [2.8, -2.4, 0x3ecf6b, 0xff4d5e]].forEach(([x, z, c, c2]) => { k.box(x, 0, z, 1.3, 1.1, 1.3, c, { solid: 1 }); k.box(x, 0, z, .3, 1.15, 1.36, c2); k.box(x, 0, z, 1.36, 1.15, .3, c2); });
  } else { k.add(cyl(3.2, 3.4, .8, 28), 0xffffff, 0, .4, 0); k.add(cyl(2.8, 2.8, .1, 28), 0x55cdf5, 0, .8, 0); k.box(0, .5, 0, .9, 2, .9, 0xffffff); k.add(cyl(1.5, 1.2, .3, 20), 0xffffff, 0, 2.4, 0); k.add(star(), 0xffd02e, 0, 3.2, 0); k.solid(0, 0, 0, 5.4, 1, 5.4); }
  const pads = [[-9, 13, 0xff6bc1], [0, 17, 0x2fa8ff], [9, 13, 0xffd02e]].map(([x, z, c]) => { k.add(cyl(1.6, 1.8, .5, 26), c, x, .25, z); k.add(cyl(1.25, 1.25, .12, 26), 0x33305a, x, .5, z); const s = k.solid(x, 0, z, 2.6, .55, 2.6, { bounce: 17 }); return s; });
  P.house(k, -27, 12, 0xffb3d1, 0xe8436f); P.house(k, 27, 12, 0xbfe3ff, 0x3b82ff); P.house(k, -20, 25, 0xfff0a8, 0xff8a2b, -1); P.house(k, 20, 25, 0xd9c9ff, 0x7b4dff, -1);
  const r = seeded(7); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * .1, q = 34 + r() * 3; P.tree(k, Math.sin(a) * q, Math.cos(a) * q, .9 + r() * .6); }
  for (const [x, z] of [[-8, 6], [8, 6], [-8, -7], [8, -7]]) P.lamp(k, x, z);
  for (let i = 0; i < 40; i++) { const a = r() * TAU, q = 11 + r() * 20, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z < 2) continue; k.add(cyl(.03, .03, .35, 5), 0x2f9e4f, x, .17, z); k.add(sph(.14, 8, 6), RAINBOW[i % 7], x, .4, z, { m: 'petal' }); }
  for (let i = 0; i < 9; i++) P.cloud(k, Math.sin(i * .7) * 62, 13 + i % 3 * 4, -Math.cos(i * .7) * 62, 1.3);
  g.add(k.mesh());
  const pals = Array.from({ length: 5 }, (_, i) => new Friend(g, rand(-9, 9), 8 + rand(0, 6), null, NAMES[i])); let chat = 6;
  const cs = coins(g, [...Array(10)].map((_, i) => [Math.sin(i * .628) * 12, 1, Math.cos(i * .628) * 12]).concat([[-9, 5, 13], [0, 5, 17], [9, 5, 13]]), 25);
  return {
    sun: [-.66, .3, -.68], fog: .007,
    g, solids: k.solids, sky: XMAS ? [0x3f8be8, 0xd8f1ff] : [0x2f9bf0, 0xc9f3ff], spawn: [0, 0, 11], bound: R - 2.5, water: 1, pals,
    update(dt, t, p) {
      spin.forEach((s, i) => s.rotation.y = t * .8 + i); cs(dt, t, p);
      for (const d of doors) if (near(p, d.x, d.z) < 1.7 && p.y < 2.5) { G.go(d.id); return; }
      chat -= dt;
      for (const f of pals) {
        const d = near(p, f.g.position.x, f.g.position.z);
        if (G.dancing && d < 12) { f.av.pose(dt, 0, 'dance'); f.turn(dt, Math.atan2(p.x - f.g.position.x, p.z - f.g.position.z)); continue; }
        if (d < 2.6) { f.turn(dt, Math.atan2(p.x - f.g.position.x, p.z - f.g.position.z)); f.av.pose(dt, 0, 'wave'); if (chat < 0) { chat = 14; say(pick(['Hi ' + PLAYER + '! I am ' + f.name + '.', 'Hello ' + PLAYER + '! Want to dance?', 'Hi ' + PLAYER + '! I love your outfit!', 'Let\'s play a game, ' + PLAYER + '!']), true); } continue; }
        if (!f.to) { f.av.pose(dt, 0); if ((f.wait -= dt) < 0) { const a = rand(0, TAU), q = rand(6, 15); f.to = [Math.sin(a) * q, Math.cos(a) * q]; } }
        else { const fx = f.g.position.x, fz = f.g.position.z; if (f.go(dt, ...f.to, 2.6) || (Math.hypot(fx, fz) < 5 && Math.hypot(f.g.position.x, f.g.position.z) < Math.hypot(fx, fz))) { f.to = null; f.wait = rand(1, 4); } }
      }
    }
  };
};

W.climb = () => {
  P.puffy = true; const lv = save.climb, r = seeded(lv * 97 + 5), g = new T.Group(), k = new Kit(), solids = k.solids, live = [], cl = [], n = Math.min(12 + lv * 2, 34);
  k.box(0, -1, 0, 7, 1, 6, 0x7ddc6f, { solid: 1, oneway: 1, r: .3 }); k.box(0, -2.4, 0, 5, 1.6, 4, 0xb98552, { r: .5 });
  let x = 0, y = 0, z = -3, bounced = false; const gapMax = Math.min(1.1 + lv * .12, 2.1), size = Math.max(2.3, 3.2 - lv * .1);
  for (let i = 0; i < n; i++) {
    const c = RAINBOW[i % 7], flag = i % 6 === 5, roll = r(); let type = 'still';
    if (!flag && i > 1) { if (roll < .2) type = 'bounce'; else if (roll < .2 + Math.min(.1 + lv * .04, .3)) type = 'move'; else if (lv > 2 && roll > .84) type = 'fall'; }
    if (bounced) type = 'still';
    const s = flag ? 4 : size, gap = .8 + r() * (gapMax - .8); z -= gap + s / 2; x = clamp(x + (r() - .5) * 3, -7, 7); y += bounced ? 3.2 : .25 + r() * .75; bounced = type === 'bounce';
    if (type === 'still' || type === 'bounce') {
      k.box(x, y - .6, z, s, .6, s, c, { r: .16, m: 'paintwood' }); k.box(x, y - .02, z, s * .72, .05, s * .72, new T.Color(c).lerp(new T.Color(0xffffff), .35), { r: .02 }); k.solid(x, y - .6, z, s, .6, s, { oneway: 1, bounce: type === 'bounce' ? 14.5 : 0 });
      if (type === 'bounce') { k.add(cyl(s * .4, s * .4, .16, 24), 0x33305a, x, y + .04, z); k.add(cyl(s * .22, s * .22, .2, 24), 0xffffff, x, y + .05, z); }
      if (flag) { k.box(x + 1.5, y, z - 1.4, .14, 2.4, .14, 0xffffff); k.box(x + 2, y + 1.5, z - 1.4, .95, .7, .08, 0xffd02e, { r: .04 }); }
    } else {
      const m = make(q => { q.use('paintwood').box(0, -.6, 0, s, .6, s, c, { r: .16 }); if (type === 'move') for (const sx of [-1, 1]) q.add(cyl(0, .38, .6, 3), 0xffffff, sx * s * .26, .03, 0, { rz: -sx * Math.PI / 2, sz: .2 }); else for (let a = -1; a < 2; a++) q.box(a * s * .28, -.02, 0, .12, .05, s * .7, 0xffffff, { r: .02, ry: .5 }); });
      m.position.set(x, y, z); g.add(m); live.push({ m, s: k.solid(x, y - .6, z, s, .6, s, { oneway: 1 }), x, y, w: s, type, ph: r() * TAU, t: 0 });
    }
    if (i % 2) cl.push([x, y + 1, z]); z -= s / 2;
  }
  z -= 4.4; y += .5; k.box(x, y - 1, z, 8, 1, 7, 0xffd02e, { solid: 1, oneway: 1, r: .3 }); RAINBOW.forEach((c, i) => k.add(tor(5.2 - i * .4, .21, Math.PI), c, x, y, z - 3));
  const goal = make(q => q.add(star(), 0xffc21a, 0, 0, 0, { s: 2.2 })), gx = x, gy = y, gz = z; goal.position.set(x, y + 2, z); g.add(goal);
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; P.cloud(k, s * (13 + r() * 22), r() * (y + 8) - 6, 5 - r() * (-z + 20), .8 + r()); }
  const base = [0, 0, 1]; let last = base, done = false; const cs = coins(g, cl); g.add(k.mesh());
  P.puffy = false; return {
    sun: [.62, .4, -.62], fog: .0045, open: 1,
    g, solids, sky: [0x5a6bff, 0xffd3ec], spawn: base, yaw: 0, killY: -7, goalText: 'Level ' + lv, len: -gz,
    update(dt, t, p, me) {
      cs(dt, t, p); goal.rotation.y = t * 1.6;
      for (const l of live) {
        if (l.type === 'move') { const nx = l.x + Math.sin(t * .9 + l.ph) * 1.7; l.s.dx = nx - l.m.position.x; l.m.position.x = nx; l.s.x0 = nx - l.w / 2; l.s.x1 = nx + l.w / 2; }
        else if (l.t > 0) { l.t += dt; if (l.t < 1.1) l.m.position.x = l.x + Math.sin(l.t * 50) * .05; else if (l.t < 3.2) { l.s.off = true; l.m.position.y -= dt * 9; } else { l.t = 0; l.s.off = false; l.m.position.set(l.x, l.y, l.m.position.z); } }
        else if (me.on === l.s) l.t = .01;
      }
      const o = me.on; if (o && !live.some(l => l.s === o)) last = [(o.x0 + o.x1) / 2, o.y1, (o.z0 + o.z1) / 2];
      if (p.y < last[1] - 5) { me.p.set(last[0], last[1] + .5, last[2]); me.v.set(0, 0, 0); Snd.fx('oops'); G.bits.burst(me.p, 14, 4); say(pick(['Whoops! Try again!', 'Nearly! Have another go!', 'You can do it!']), true); }
      G.progress(clamp(-p.z / -gz, 0, 1));
      if (!done && Math.hypot(p.x - gx, p.z - gz) < 2 && p.y > gy - .3) { done = true; save.climb++; G.win(10 + Math.min(lv, 10), 'You climbed the rainbow!'); }
    }
  };
};

const SH = {
  cube: (k, c) => k.box(0, -.45, 0, .9, .9, .9, c), ball: (k, c) => k.add(sph(.55, 22, 16), c), cone: (k, c) => k.add(cyl(0, .6, 1.1, 24), c), star: (k, c) => k.add(star(), c, 0, 0, 0, { s: 1.2 }), heart: (k, c) => k.add(heart(), c, 0, 0, 0, { s: 1.1 }), ring: (k, c) => k.add(tor(.4, .18), c),
};
const SN = { cube: 'cube', ball: 'ball', cone: 'cone', star: 'star', heart: 'heart', ring: 'ring' }, PCOL = [[0xff4d5e, 'red'], [0x2f8fff, 'blue'], [0xffd02e, 'yellow'], [0x34c868, 'green'], [0x8a5cff, 'purple'], [0xff8a2b, 'orange']];
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function question(lv, i) {
  const ks = shuffle(Object.keys(SH)), cs = shuffle(PCOL), th = j => ({ k: ks[j], c: cs[j][0], s: 1 }), num = n => ({ n, c: 0x3b2a78 });
  const wrongs = (n, lo) => shuffle([n - 2, n - 1, n + 1, n + 2].filter(v => v >= lo)).slice(0, 2);
  const kinds = lv < 2 ? ['pattern', 'count', 'odd', 'big', 'pattern'] : lv < 4 ? ['pattern', 'next', 'odd', 'add', 'pattern'] : ['pattern', 'add', 'next', 'take', 'pattern'], kind = kinds[i % 5];
  if (kind === 'pattern') { const sets = [['01', '01'], ['001', '011'], ['012', '0112'], ['0122', '0012']][Math.min(lv - 1, 3)], pt = pick(sets), len = Math.max(pt.length + 2, 5), seq = [...Array(len)].map((_, j) => +pt[j % pt.length]), a = +pt[len % pt.length]; return { say: 'What comes next?', wall: [...seq.map(th), { n: '?', c: 0xff4d5e }], opts: shuffle([0, 1, 2]).map(j => ({ ...th(j), ok: j === a })) }; }
  if (kind === 'count') { const n = 2 + (Math.random() * (lv > 1 ? 7 : 5) | 0); return { say: 'How many ' + SN[ks[0]] + 's can you see?', wall: Array(n).fill(th(0)), opts: shuffle([n, ...wrongs(n, 1)]).map(v => ({ ...num(v), ok: v === n })) }; }
  if (kind === 'odd') { const o = Math.random() * 3 | 0; const byShape = lv > 1 && Math.random() < .5; return { say: 'Jump on the one that is different!', wall: [], opts: [0, 1, 2].map(j => ({ k: byShape && j === o ? ks[1] : ks[0], c: !byShape && j === o ? cs[1][0] : cs[0][0], s: 1, ok: j === o })) }; }
  if (kind === 'big') { const big = Math.random() < .5, z = shuffle([.6, 1, 1.5]), want = big ? 1.5 : .6; return { say: big ? 'Which one is the biggest?' : 'Which one is the smallest?', wall: [], opts: z.map(s => ({ ...th(0), s, ok: s === want })) }; }
  if (kind === 'next') { const a = 1 + (Math.random() * (lv < 4 ? 5 : 8) | 0); return { say: NUM[a] + ', ' + NUM[a + 1] + ', ' + NUM[a + 2] + '. What comes next?', wall: [num(a), num(a + 1), num(a + 2), { n: '?', c: 0xff4d5e }], opts: shuffle([a + 3, ...shuffle([a, a + 1, a + 2, a + 4]).slice(0, 2)]).map(v => ({ ...num(v), ok: v === a + 3 })) }; }
  if (kind === 'take') { const a = 3 + (Math.random() * 4 | 0), b = 1 + (Math.random() * 2 | 0); return { say: 'There are ' + NUM[a] + ' ' + SN[ks[0]] + 's. ' + NUM[b] + (b > 1 ? ' go' : ' goes') + ' away. How many are left?', wall: [...Array(a - b).fill(th(0)), ...Array(b).fill({ ...th(0), c: 0xd9d4ea, s: .6 })], opts: shuffle([a - b, ...wrongs(a - b, 0)]).map(v => ({ ...num(v), ok: v === a - b })) }; }
  const a = 1 + (Math.random() * 3 | 0), b = 1 + (Math.random() * (lv < 4 ? 2 : 4) | 0), n = a + b; return { say: NUM[a] + ' and ' + NUM[b] + ' more. How many altogether?', wall: [...Array(a).fill(th(0)), { n: '+', c: 0x3b2a78 }, ...Array(b).fill(th(1))], opts: shuffle([n, ...wrongs(n, 1)]).map(v => ({ ...num(v), ok: v === n })) };
}
W.puzzle = () => {
  const g = new T.Group(), k = new Kit(), lv = 1 + save.puzzle;
  P.island(k, 21, 0x7ddc6f, 0xfff3c4); k.add(cyl(11.5, 11.5, .1, 40), 0xe9dfff, 0, .04, -2);
  k.box(0, 0, -10.5, 17, 9, 1, 0xffffff, { solid: 1, r: .4, m: 'paintwood' }); k.box(0, 3.3, -9.95, 15.8, 5.1, .2, 0xfff6d6, { r: .1, m: 'plaster' }); for (const s of [-1, 1]) { k.box(s * 9.4, 0, -10.5, 1.7, 9.4, 1.7, 0x8a5cff, { solid: 1 }); k.add(sph(1.05), 0xffd02e, s * 9.4, 10.2, -10.5); }
  for (let i = 0; i < 12; i++) { const a = .75 + i / 11 * (TAU - 1.5) + Math.PI; P.tree(k, Math.sin(a) * 17.5, Math.cos(a) * 17.5, 1.1, RAINBOW[i % 7]); }
  const px = [-5, 0, 5], base = [0xff9ac9, 0xffe07a, 0x8fe3ff]; px.forEach((x, i) => { k.add(cyl(1.9, 2.1, .3, 32), base[i], x, .15, -4.2); k.add(cyl(1.5, 1.5, .1, 32), 0xffffff, x, .3, -4.2); k.solid(x, 0, -4.2, 3.2, .33, 3.2); });
  for (let i = 0; i < 6; i++) P.cloud(k, (i - 2.5) * 18, 10 + i % 2 * 5, -42, 1.4); g.add(k.mesh());
  let q, objs = [], round = 0, armed = false, busy = 0, hint = 0;
  const thing = (o, sc) => { let m; if (o.n !== undefined) { m = textPlane(String(o.n), 1.7, 1.7, null, '#' + new T.Color(o.c).getHexString(), 380); } else { m = new T.Group(); const w = make(kk => SH[o.k](kk, o.c)); m.add(w); if (o.k !== 'ball') w.rotation.y = .35; } m.scale.setScalar((o.s || 1) * sc); m.userData.s = (o.s || 1) * sc; return m; };
  function ask() {
    objs.forEach(o => { dispose(o.m); g.remove(o.m); }); objs = []; q = question(lv, round); hint = 0; const n = q.wall.length, rows = n > 7 ? 2 : 1, per = Math.ceil(n / rows), gap = Math.min(2.5, 14 / per);
    q.wall.forEach((o, i) => { const row = i / per | 0, c = Math.min(per, n - row * per), m = thing(o, Math.min(1.35, gap / 1.35)); m.position.set((i % per - (c - 1) / 2) * gap, (rows > 1 ? 7.1 - row * 2.4 : 5.9), -9.2); g.add(m); objs.push({ m, wall: 1 }); });
    if (!n) { const m = textPlane('?', 5, 5, null, '#8a5cff', 420); m.position.set(0, 5.9, -9.3); g.add(m); objs.push({ m }); }
    q.opts.forEach((o, i) => { const m = thing(o, 1.25); m.position.set(px[i], 2.3, -4.6); g.add(m); objs.push({ m, opt: i }); }); say(q.say); G.dots(round, 5); G.replay = () => say(q.say); G.ask(q.say);
  }
  return {
    sun: [-.62, .55, .72], fog: .006,
    g, solids: k.solids, sky: [0x7a5cff, 0xffd9f2], spawn: [0, 0, 4], yaw: 0, bound: 19, water: 1, goalText: 'Level ' + lv, dist: 12, high: 1.7,
    start: ask, _ans: () => q.opts.findIndex(o => o.ok),
    update(dt, t, p, me) {
      hint += dt; for (const o of objs) if (o.opt !== undefined) { const good = q.opts[o.opt]?.ok && hint > 14; o.m.position.y = 2.3 + Math.sin(t * (good ? 7 : 2.2) + o.opt) * (good ? .3 : .12); if (q.opts[o.opt]?.n === undefined) o.m.rotation.y = Math.sin(t + o.opt) * .4; }
      const on = me.on ? px.findIndex(x => Math.abs(p.x - x) < 1.6 && Math.abs(p.z + 4.2) < 1.6) : -1; if (busy > 0) { busy -= dt; if (busy <= 0 && round < 5) ask(); return; }
      if (on < 0) { armed = true; return; } if (!armed) return; armed = false; const o = objs.find(v => v.opt === on); if (!o || !o.m.visible) return;
      if (q.opts[on].ok) { round++; G.dots(round, 5); G.bits.burst(o.m.position, 50); Snd.fx('yes'); G.cheer(1.2); G.coin(2, o.m.position); if (round >= 5) { save.puzzle++; busy = 99; G.win(12, 'Puzzle superstar!'); } else { busy = 1.7; say(pick(['Yes! Well done!', 'Brilliant!', 'You got it!', 'Super clever!'])); } }
      else { Snd.fx('oops'); o.m.visible = false; say(pick(['Not that one. Try another!', 'Good try! Pick again.'])); }
    }
  };
};

const HOUSE = [['a floor', 5], ['walls', 6], ['a roof', 8], ['a bed', 8], ['a sofa and telly', 10], ['a garden', 10], ['a trampoline', 12], ['a swimming pool', 14], ['a slide', 16], ['a disco floor', 18], ['a pet castle', 20], ['a giant rainbow', 25]];
W.house = () => {
  const g = new T.Group(), k = new Kit(), solids = k.solids, X = 0, Z = -7; P.island(k, 30, 0x86e07a); k.box(0, 0, 5, 3, .08, 16, 0xffe6b3, { r: .03 }); k.box(0, .01, Z, 13, .06, 11, 0xd8c39a, { r: .02 });
  const r = seeded(21); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P.tree(k, Math.sin(a) * 25.5, Math.cos(a) * 25.5, 1 + r() * .5); } for (let i = 0; i < 6; i++) P.cloud(k, (i - 2.5) * 20, 15 + i % 2 * 5, -50, 1.5); g.add(k.mesh());
  const trees = [[-7, 7], [7, 7], [-11, 2.5], [11, 2.5], [-6, 13], [6, 13]].map(([x, z]) => { const m = make(q => { q.box(0, 0, 0, .5, 1.6, .5, 0x9b6238); q.box(0, 1.3, 0, 2.5, 1.6, 2.5, 0x23b5a0, { r: .4, m: 'leaf' }); q.box(0, 2.6, 0, 1.6, .9, 1.6, 0x35cdb5, { r: .3, m: 'leaf' }); q.leafy(0, 1.3, 0, 2.55, 1.6, 2.55, 0x2f9e78, 480).leafy(0, 2.6, 0, 1.65, .9, 1.65, 0x35a585, 230); }); m.position.set(x, 0, z); g.add(m); const f = make(q => { for (const [a, b, c] of [[1.2, 1.9, .5], [-.5, 2.3, 1.2], [.3, 1.7, 1.25], [-1.2, 2, -.3], [.4, 2.2, -1.2]]) q.add(sph(.25, 10, 8), 0xffc21a, a, b, c); }); m.add(f); k.solid(x, 0, z, .6, 3, .6); return { x, z, m, f, t: 0 }; });
  const pops = [], anim = []; let roof, walls, disco, btn, bi = -1, lastNo = 0;
  let regrow = 0; const put = (f, pop, glow) => { const q = new Kit(); q.solids = solids; q.use('paintwood'); regrow = 1; f(q); const m = q.mesh(glow); g.add(m); if (pop) pops.push({ m, t: 0 }); return m; };
  const B = [
    (n) => put(q => { q.box(X, 0, Z, 12.6, .22, 10.6, 0xf2b873, { solid: 1, r: .06 }); for (let i = 0; i < 6; i++) q.box(X, .19, Z - 4.3 + i * 1.72, 12.3, .05, .08, 0xd9985a, { r: .01 }); }, n),
    (n) => { const c = 0xffa9cf, H = 3.6; walls = [[put(q => q.box(X, 0, Z - 5.2, 12.6, H, .4, c, { solid: 1, m: 'plaster' }), n), () => cam.position.z < Z - 5], ...[-1, 1].map(s => [put(q => q.box(X + s * 6.1, 0, Z, .4, H, 10.6, c, { solid: 1, m: 'plaster' }), n), () => cam.position.x * s > 6]), [put(q => { for (const s of [-1, 1]) { q.box(X + s * 4, 0, Z + 5.2, 4.6, H, .4, c, { solid: 1, m: 'plaster' }); q.box(X + s * 4, 1.2, Z + 5.22, 2.2, 1.5, .5, 0xffffff); q.box(X + s * 4, 1.35, Z + 5.24, 1.9, 1.2, .55, 0x9fe4ff, { r: .05 }); } q.box(X, 3, Z + 5.2, 3.6, .6, .4, 0xffffff); }, n), () => cam.position.z > Z + 5]]; },
    (n) => roof = put(q => { for (let i = 0; i < 5; i++) q.box(X, 3.6 + i * .62, Z, 13.8 - i * 2.4, .66, 11.8 - i * 2.1, [0x7b4dff, 0x8d63ff][i % 2], { r: .16, m: 'shingle' }); q.box(X + 3, 4.6, Z - 1.5, 1, 2.6, 1, 0xff9430); }, n),
    (n) => put(q => { q.box(X - 4.3, .2, Z - 3.2, 2.4, .6, 3.4, 0xffffff, { solid: 1 }); q.box(X - 4.3, .6, Z - 2.7, 2.3, .4, 2.4, 0x3b82ff, { r: .15, m: 'fabric' }); q.box(X - 4.3, .75, Z - 4.4, 1.7, .35, .8, 0xffffff, { r: .15, m: 'fabric' }); q.box(X - 4.3, .2, Z - 4.95, 2.5, 1.7, .25, 0xffcc22); q.add(heart(), 0xff4d5e, X - 4.3, 1.5, Z - 4.8, { s: .7 }); }, n),
    (n) => put(q => { q.box(X + 4.4, .2, Z - .2, 1.3, .65, 3.2, 0x3ecf6b, { solid: 1, r: .2, m: 'fabric' }); q.box(X + 5.2, .2, Z - .2, .5, 1.4, 3.3, 0x34b85e, { r: .2, m: 'fabric' }); q.box(X + 3, .2, Z - 4.7, 2.8, .6, .6, 0xffffff, { solid: 1 }); q.box(X + 3, .9, Z - 4.8, 2.6, 1.5, .15, 0x33305a); q.box(X + 3, 1, Z - 4.72, 2.35, 1.28, .12, 0x5fe0ff, { r: .03 }); q.add(star(), 0xffd02e, X + 3, 1.65, Z - 4.65, { s: .7 }); q.add(cyl(1.4, 1.4, .06, 24), 0xffe07a, X + 1.2, .24, Z, { m: 'fabric' }); }, n),
    (n) => put(q => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { q.box(X + s * (3 + i * .95), 0, Z + 7.4, .3, 1, .16, 0xffffff); if (i % 2) { q.add(cyl(.05, .05, .8, 6), 0x2f9e4f, X + s * (3 + i * .95), .4, Z + 6.5); q.add(sph(.3, 10, 8), RAINBOW[i], X + s * (3 + i * .95), .95, Z + 6.5); q.add(sph(.13, 8, 6), 0xffffff, X + s * (3 + i * .95), .97, Z + 6.77); } } for (const s of [-1, 1]) q.box(X + s * 5.4, .45, Z + 7.4, 5.4, .14, .1, 0xffffff); }, n),
    (n) => put(q => { q.add(tor(1.9, .2), 0x3b82ff, 13, .75, -4, { rx: Math.PI / 2 }); q.add(cyl(1.8, 1.8, .1, 28), 0x33305a, 13, .72, -4); for (let i = 0; i < 6; i++) q.add(cyl(.1, .1, .75, 8), 0xffcc22, 13 + Math.sin(i * 1.047) * 1.9, .37, -4 + Math.cos(i * 1.047) * 1.9); q.solid(13, 0, -4, 3.2, .78, 3.2, { bounce: 18 }); }, n),
    (n) => put(q => { q.box(-13, 0, -5, 7, .5, .6, 0xffffff, { solid: 1 }); q.box(-13, 0, -12, 7, .5, .6, 0xffffff, { solid: 1 }); q.box(-16.3, 0, -8.5, .6, .5, 7.4, 0xffffff, { solid: 1 }); q.box(-9.7, 0, -8.5, .6, .5, 7.4, 0xffffff, { solid: 1 }); q.box(-13, 0, -8.5, 6.2, .3, 6.6, 0x35c4f2, { r: .05 }); q.box(-14.5, .3, -9.5, .8, .5, 1, 0xffd02e, { r: .2 }); q.box(-14.5, .7, -9.1, .5, .5, .5, 0xffd02e, { r: .18 }); q.box(-14.5, .8, -8.8, .25, .12, .25, 0xff8a2b); q.add(tor(.6, .2), 0xff4d9d, -11.5, .4, -7.5, { rx: Math.PI / 2 }); }, n),
    (n) => put(q => { for (let i = 0; i < 8; i++) q.box(15, 0, -20 + i * .8 + 1.6, 1.9, 3.6 - i * .45, .8, i % 2 ? 0xffcc22 : 0xff8a2b, { solid: 1 }); q.box(15, 0, -20, 2.4, 3.6, 2.4, 0x8a5cff, { solid: 1 }); q.box(12.1, 1.55, -20, 5.2, .22, 1.5, 0xff4d5e, { rz: .72, r: .08 }); for (let i = 0; i < 14; i++) q.solid(13.7 - i * .3, 0, -20, .3, 3.5 - i * .25, 1.5); }, n),
    (n) => { disco = []; for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) { const m = put(q => q.box(-14.4 + x * 1.5, .02, 1 + z * 1.5 - 1, 1.4, .1, 1.4, RAINBOW[(x + z) % 7], { r: .04 }), n, 1); disco.push(m); } },
    (n) => put(q => { q.box(-1, 0, -20, 4, 2.2, 3, 0xc9b8ff, { solid: 1 }); for (const s of [-1, 1]) { q.add(cyl(1, 1, 3.4, 18), 0xe3d9ff, -1 + s * 2.3, 1.7, -19.2); q.add(cyl(0, 1.3, 1.6, 18), 0xff6bc1, -1 + s * 2.3, 4.2, -19.2); } q.box(-1, 0, -18.5, 1.2, 1.4, .15, 0x4a3f7a, { r: .07 }); q.add(heart(), 0xff4d5e, -1, 2.9, -19); }, n),
    (n) => put(q => RAINBOW.forEach((c, i) => q.add(tor(19 - i * .9, .48, Math.PI), c, 0, -1, -22)), n)
  ];
  const cost = () => HOUSE[save.house]?.[1];
  const spots = [[0, 4], [0, 4], [0, 4], [-2.6, -6], [2.2, -6], [4, 3], [10, -1], [-9, -2], [12, -15], [-10, 6], [-1, -15.5], [0, 5]];
  function button() {
    if (btn) { dispose(btn); g.remove(btn); btn = null; } bi = save.house; if (!HOUSE[bi]) { G.dots(12, 12); G.ask('Your house is finished!'); G.replay = () => say('Your house is finished! It is beautiful!'); return; }
    btn = new T.Group(); const [x, z] = spots[bi]; btn.position.set(x, bi > 2 && bi < 5 ? .22 : 0, z);
    btn.add(make(q => { q.add(cyl(1.3, 1.5, .25, 28), 0x18a957, 0, .12, 0); q.add(cyl(1.1, 1.1, .1, 28), 0x5cf08f, 0, .25, 0); }));
    const s = textPlane(String(cost()), 1.9, 1.1, '#ffc21a', '#3b2a78', 200); s.position.y = 2.7; btn.add(s); btn.userData.s = s; const a = make(q => q.add(cyl(.5, 0, .8, 4), 0x18a957), 1); a.position.y = 1.6; btn.add(a); btn.userData.a = a; g.add(btn); G.dots(bi, 12);
    const m = 'Next is ' + HOUSE[bi][0] + '. Shake the golden trees to get ' + cost() + ' coins, then step on the green button!'; G.replay = () => say(m); G.ask('Next: ' + HOUSE[bi][0]); 
  }
  for (let i = 0; i < save.house; i++) B[i](false);
  return {
    sun: [-.72, .4, .5], fog: .006,
    g, solids, sky: [0x37a6f5, 0xfff0c9], spawn: [0, 0, 11], bound: 23.5, water: 1, start() { button(); G.replay(); },
    update(dt, t, p, me) {
      for (let i = pops.length; i--;) { const o = pops[i]; o.t += dt * 1.7; const e = Math.min(o.t, 1), s = e >= 1 ? 1 : 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2; o.m.scale.y = Math.max(.01, s); if (e >= 1) pops.splice(i, 1); }
      const inside = Math.abs(p.x - X) < 6.6 && Math.abs(p.z - Z) < 6; if (roof) roof.visible = !inside; if (walls) for (const [m, blocks] of walls) m.visible = !(inside && blocks());
      if (disco) { disco.forEach((m, i) => m.visible = (i * 5 + (t * 4 | 0)) % 7 > 1); if (Math.abs(p.x + 12.1) < 3 && Math.abs(p.z - 2.2) < 3 && G.stickLen < .1) G.dance(.3); }
      for (const tr of trees) { if (tr.t > 0) { tr.t -= dt; tr.m.rotation.z = tr.t > 5.4 ? Math.sin(tr.t * 40) * .06 : 0; tr.f.scale.setScalar(tr.t > 0 ? clamp(1 - tr.t / 5, .01, 1) : 1); } else if (near(p, tr.x, tr.z) < 2.3) { tr.t = 6; Snd.fx('pop'); G.coin(3, new T.Vector3(tr.x, 2, tr.z)); } }
      if (regrow && !pops.length) { regrow = 0; R.ground(g, G.scene); }
      if (btn) {
        btn.userData.a.position.y = 1.6 + Math.sin(t * 5) * .15; btn.userData.s.rotation.y = G.yaw; const ok = save.coins >= cost(); btn.userData.a.visible = ok;
        if (near(p, btn.position.x, btn.position.z) < 1.35 && p.y < 1.2) {
          if (ok) { const i = save.house; G.spend(cost()); save.house++; G.keep(); B[i](true); G.bits.burst(new T.Vector3(p.x, 2, p.z), 70, 9); Snd.fx('win'); G.cheer(1.5); 
            for (const s of solids) if (!s.off && me.hit(s) && s.y1 > p.y + .5) { me.p.set(0, 0, 6); break; }
            button(); if (save.house >= 12) G.win(30, 'You built your dream house!'); else say('Hooray! You built ' + HOUSE[i][0] + '! Next is ' + HOUSE[save.house][0] + '.'); }
          else if (t - lastNo > 6) { lastNo = t; const n = cost() - save.coins; say('You need ' + n + ' more coin' + (n > 1 ? 's' : '') + '. Shake the golden trees!'); Snd.fx('oops'); }
        }
      }
    }
  };
};

W.seek = () => {
  const g = new T.Group(), k = new Kit(), R = 34; P.island(k, R, 0x74d873); k.add(cyl(4, 4, .1, 30), 0xffe6b3, 0, .04, 6); const spots = [];
  const hide = (x, z, ox, oz) => spots.push([x + ox, z + oz]);
  [[-10, 0], [9, -3], [-3, -9], [14, 10], [-16, 12], [2, 20], [-20, -8]].forEach(([x, z], i) => { P.bush(k, x, z, 1.3, [0x43c96a, 0x2fb58a, 0x8ad14b][i % 3]); hide(x, z, 0, -1.3); });
  P.house(k, -14, -18, 0xffb3d1, 0xe8436f); hide(-14, -18, 0, -3); P.house(k, 14, -18, 0xbfe3ff, 0x3b82ff); hide(14, -18, 3.4, -1); P.house(k, 24, 0, 0xfff0a8, 0xff8a2b); hide(24, 0, 0, -3);
  [[4, -22, 0xffc93d], [-24, 4, 0xffc93d], [8, 14, 0xffc93d], [-8, 22, 0xffc93d]].forEach(([x, z, c]) => { k.add(cyl(1.3, 1.3, 2, 20), c, x, 1.3, z, { rz: Math.PI / 2 }); k.add(cyl(.9, .9, 2.06, 20), 0xf0a92a, x, 1.3, z, { rz: Math.PI / 2 }); k.solid(x, 0, z, 2, 2.5, 2.4); hide(x, z, 0, -1.9); });
  [[-6, 9], [19, -9], [0, -15], [20, 18]].forEach(([x, z]) => { k.box(x, 0, z, 1.8, 1.8, 1.8, 0xc98a4b, { solid: 1, r: .08 }); k.box(x, .75, z, 1.86, .3, 1.86, 0xffffff); hide(x, z, .1, -1.5); });
  const r = seeded(11); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; P.tree(k, Math.sin(a) * (R - 4.5), Math.cos(a) * (R - 4.5), 1 + r() * .5); } for (let i = 0; i < 6; i++) P.cloud(k, (i - 2.5) * 20, 14 + i % 2 * 5, -52, 1.5); g.add(k.mesh());
  const names = shuffle(NAMES), pals = shuffle(spots).slice(0, 5).map(([x, z], i) => Object.assign(new Friend(g, x, z, null, names[i]), { gig: rand(3, 9) })); pals.forEach(f => f.g.rotation.y = Math.PI);
  const arrow = make(q => { q.add(cyl(0, .4, .8, 4), 0xff4d9d, 0, 0, .5, { rx: Math.PI / 2 }); q.box(0, -.12, -.15, .3, .24, .8, 0xff4d9d); }, 1); arrow.visible = false; g.add(arrow); const trail = [], beam = make(q => q.add(cyl(.9, .9, 30, 16), 0xfff2a0), 1); beam.material = new T.MeshBasicMaterial({ color: 0xffe14d, transparent: true, opacity: .3, depthWrite: false }); beam.visible = false; g.add(beam);
  let found = 0, idle = 0, done = 0;
  return {
    sun: [.4, .27, -.87], fog: .009,
    g, solids: k.solids, sky: [0x2f9bf0, 0xd6ffe6], spawn: [0, 0, 7], bound: R - 6, water: 1, pals, start() { G.dots(0, 5); G.ask('Find 5 friends'); G.replay = () => say(found < 5 ? (5 - found) + ' more to find. Follow the pink arrow!' : 'You found everyone!'); },
    update(dt, t, p, me) {
      idle += dt; if (!trail.length || p.distanceTo(trail[0]) > .25) { trail.unshift(p.clone()); trail.length = Math.min(trail.length, 60); }
      let best = null, bd = 99, n = 0;
      for (const f of pals) {
        const q = f.g.position;
        if (f.found) { const s = trail[Math.min(trail.length - 1, 4 + f.found * 4)] || p; if (done) { f.g.visible = true; f.av.pose(dt, 0, 'cheer'); continue; } f.go(dt, s.x, s.z, 8.2); f.g.visible = cam.position.distanceTo(q) > 4.5; q.y = lerp(q.y, s.y, Math.min(1, dt * 12)); continue; }
        const d = near(p, q.x, q.z); f.av.pose(dt, 0, Math.sin(t * .8 + q.x) > .6 ? 'wave' : ''); if ((f.gig -= dt) < 0) { f.gig = rand(6, 11); if (d < 16) Snd.fx('giggle'); q.y = 0; }
        if (d < 2.5) { f.found = ++found; idle = 0; G.dots(found, 5); G.bits.burst(new T.Vector3(q.x, 2, q.z), 45); Snd.fx('yes'); G.coin(2, new T.Vector3(q.x, 2, q.z)); G.cheer(1); say(found < 5 ? 'You found ' + f.name + '! ' + NUM[5 - found] + ' to go.' : 'You found ' + f.name + '!'); if (found === 5) { done = 1; save.seek++; setTimeout(() => G.win(12, 'You found everyone!'), 1300); } }
        else if (d < bd) { bd = d; best = f; }
      }
      arrow.visible = beam.visible = !!best && idle > 9; if (arrow.visible) { const a = Math.atan2(best.g.position.x - p.x, best.g.position.z - p.z), o = 1.6 + Math.sin(t * 6) * .2; arrow.position.set(p.x + Math.sin(a) * o, p.y + .4, p.z + Math.cos(a) * o); arrow.rotation.y = a; beam.position.set(best.g.position.x, 14, best.g.position.z); }
    }
  };
};

const roadMat = makeMat('', { side: T.DoubleSide }); roadMat.customProgramCacheKey = () => 'ptroad';
W.race = () => {
  P.few = true; const g = new T.Group(), k = new Kit(), WID = 6.2, lv = save.race; const shape = [[[0, 40], [34, 34], [46, 6], [26, -10], [34, -38], [4, -48], [-14, -26], [-40, -34], [-50, -4], [-28, 10], [-34, 34]], [[0, 44], [30, 40], [50, 18], [44, -14], [16, -16], [12, -44], [-22, -48], [-46, -26], [-24, -4], [-46, 20], [-28, 42]], [[0, 36], [38, 40], [52, 10], [30, -4], [48, -34], [18, -50], [-8, -30], [-34, -48], [-54, -18], [-34, 4], [-48, 30], [-24, 44]]][lv % 3];
  const cv = new T.CatmullRomCurve3(shape.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'catmullrom', .5), N = 420, pts = cv.getSpacedPoints(N).slice(0, N), LEN = cv.getLength(), tan = pts.map((p, i) => pts[(i + 1) % N].clone().sub(pts[(i + N - 1) % N]).normalize());
  const at = (s, lat, out) => { const f = ((s / LEN) % 1 + 1) % 1 * N, i = f | 0, q = f - i, a = pts[i], b = pts[(i + 1) % N], ta = tan[i], tb = tan[(i + 1) % N], tx = lerp(ta.x, tb.x, q), tz = lerp(ta.z, tb.z, q); out.x = lerp(a.x, b.x, q) - tz * lat; out.z = lerp(a.z, b.z, q) + tx * lat; out.a = Math.atan2(tx, tz); return out; };
  P.island(k, 76, 0x7ddc6f);
  const ribbon = (w0, w1, y, col, stripe) => { const pos = [], c = [], id = [], mt = new Float32Array(N * 2).fill(matId(0, { m: stripe ? 'plaster' : 'asphalt' }, {})); for (let i = 0; i < N; i++) { const p = pts[i], t = tan[i], cc = new T.Color(stripe ? (i >> 2) % 2 ? stripe : col : 0x57555c); for (const w of [w0, w1]) { pos.push(p.x - t.z * w, y, p.z + t.x * w); cc.toArray(c, c.length); } const a = i * 2, b = (i + 1) % N * 2; id.push(a, a + 1, b, b, a + 1, b + 1); } const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.setAttribute('color', new T.Float32BufferAttribute(c, 3)); gg.setAttribute('mat', new T.BufferAttribute(mt, 1)); gg.setIndex(id); gg.computeVertexNormals(); const n = gg.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); const m = new T.Mesh(gg, roadMat); m.receiveShadow = true; m.userData.own = true; g.add(m); };
  ribbon(-WID, WID, .06, 0x6a6690); ribbon(-WID - .7, -WID, .09, 0xffffff, 0xff4d5e); ribbon(WID, WID + .7, .09, 0xffffff, 0xff4d5e);
  const o = {}, r = seeded(33 + lv); const clear = (x, z, d) => pts.every(p => Math.hypot(p.x - x, p.z - z) > d);
  for (let i = 0; i < 110; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 72, x = Math.sin(a) * q, z = Math.cos(a) * q; if (clear(x, z, 9.5)) P.tree(k, x, z, 1 + r() * .7, pick([0x3cc468, 0x2fae5e, 0x9ab83a, 0xffb347])); } P.few = false;
  [[0, 0], [-60, 12], [58, -22], [10, 60], [-10, -64]].forEach(([x, z], i) => { if (clear(x, z, 11)) P.house(k, x, z, [0xffb3d1, 0xbfe3ff, 0xfff0a8, 0xd9c9ff, 0xffd0b0][i], RAINBOW[i]); });
  for (let i = 0; i < 10; i++) P.cloud(k, Math.sin(i * .63) * 105, 22 + i % 3 * 6, Math.cos(i * .63) * 105, 2.2);
  at(0, 0, o); { const cs = Math.cos(o.a), sn = Math.sin(o.a); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const l = -5.6 + i * 1.02, f = j * 1; k.box(o.x + cs * l + sn * f, .05, o.z - sn * l + cs * f, 1, .08, 1, (i + j) % 2 ? 0x2d2845 : 0xffffff, { ry: o.a, r: .02 }); } for (const s of [-1, 1]) k.box(o.x + cs * s * 7.6, 0, o.z - sn * s * 7.6, .8, 6, .8, 0xff4d5e, { ry: o.a }); k.box(o.x, 5.6, o.z, 16, 1.6, .7, 0xffd02e, { ry: o.a }); const s = textPlane(PLAYER ? 'GO ' + PLAYER.toUpperCase() + ' GO' : 'GO GO GO', 9, 1.3, null, '#3b2a78', 60); s.position.set(o.x - sn * .42, 6.4, o.z - cs * .42); s.rotation.y = o.a + Math.PI; g.add(s); }
  // boosts, puddles, colour gates
  const boosts = [.12, .33, .55, .83].map((f, i) => { const s = f * LEN, l = [-2.5, 2.5, 0, -2][i]; at(s, l, o); for (let j = 0; j < 3; j++) { const x = o.x + Math.sin(o.a) * j * 1.1, z = o.z + Math.cos(o.a) * j * 1.1; for (const q of [-1, 1]) k.box(x + Math.cos(o.a) * q * .55, .06, z - Math.sin(o.a) * q * .55, 1.5, .08, .5, 0x46f0ff, { ry: o.a + q * .6, r: .03 }); } return { s, l }; });
  const gates = [.24, .7].map((f, gi) => { const two = shuffle(PCOL).slice(0, 2), s = f * LEN, grp = new T.Group(); const arcs = [-3.1, 3.1].map((l, i) => { at(s, l, o); const m = make(q => { q.add(tor(2.5, .32, Math.PI), two[i][0], 0, 0, 0); q.add(sph(.5), two[i][0], -2.5, .2, 0); q.add(sph(.5), two[i][0], 2.5, .2, 0); }); m.position.set(o.x, .1, o.z); m.rotation.y = o.a; grp.add(m); return m; }); g.add(grp); return { s, two, want: Math.random() * 2 | 0, said: -1, passed: -1 }; });
  const cl = []; for (let i = 0; i < 24; i++) { at((i / 24 + .03) * LEN, Math.sin(i * 1.7) * 3.4, o); cl.push([o.x, 1.1, o.z]); } const cs = coins(g, cl, 16); g.add(k.mesh());
  const kart = (c, c2) => { const m = new T.Group(); m.add(make(q => kartShape(q, c, c2))); g.add(m); return m; };
  const mine = kart(save.look.top === 0xffffff ? 0xff6bc1 : save.look.top, 0xffd02e), rivals = [[0x3b82ff, 0xffffff], [0x3ecf6b, 0xffd02e], [0x8a5cff, 0xff9ac9]].map(([a, b], i) => { const m = kart(a, b), av = new Avatar(randomLook()); av.g.position.set(0, .1, -.25); av.g.scale.setScalar(.85); m.add(av.g); return { m, av, s: 5 + i * 2.6, l: [-3, 3, -.5][i], w: rand(0, 9), base: [14.6, 14.1, 13.6][i] }; });
  let s = 1, lat = 0, v = 0, boost = 0, count = 3.6, last = 4, lean = 0, laps = 2, done = 0, place = 1; const q = {};
  const seat = () => { at(s, lat, q); mine.position.set(q.x, boost > 0 ? .06 : 0, q.z); mine.rotation.set(0, q.a - lean * .28, lean * .05); };
  return {
    sun: [-.6, .36, -.7], fog: .0065,
    g, solids: [], sky: [0x2f9bf0, 0xffeccb], kart: mine, spawn: [0, 0, 0], start() { G.ask('Lap 1 of 2'); G.replay = () => { }; seat(); }, _s: () => ({ s, LEN, place }),
    update(dt, t, p, me) {
      if (count > 0) { count -= dt; const n = Math.ceil(count - .6); if (n !== last && n >= 0) { last = n; G.big(n > 0 ? String(n) : 'GO!'); Snd.tone(n > 0 ? 440 : 880, 0, n > 0 ? .18 : .5, 'square', .08); } }
      const go = count <= .6, steer = G.stick.x; boost -= dt; const top = done ? 7 : boost > 0 ? 25 : 16.5; v = go ? lerp(v, top, dt * (boost > 0 ? 4 : 1.3)) : 0; lean = lerp(lean, steer, Math.min(1, dt * 8));
      lat = clamp(lat + steer * dt * 9 * Math.min(1, v / 10), -WID + .9, WID - .9); const s0 = s; s += v * dt;
      const mod = a => ((a % LEN) + LEN) % LEN, crossed = a => { const d0 = mod(a - s0), d1 = v * dt; return d0 < d1 && d1 > 0; };
      if (!done) {
        for (const b of boosts) if (Math.abs(lat - b.l) < 1.9 && crossed(b.s)) { boost = 1.4; Snd.fx('boost'); G.bits.burst(mine.position, 14, 4); }
        for (const ga of gates) { const d = mod(ga.s - s), lap = s / LEN | 0; if (d < 52 && d > 20 && ga.said !== lap) { ga.said = lap; ga.want = Math.random() * 2 | 0; const [c, nm] = ga.two[ga.want]; say('Drive through the ' + nm + ' gate!'); G.big(nm, c); } if (crossed(ga.s)) { if ((lat < 0 ? 0 : 1) === ga.want) { boost = 1.6; G.coin(3, mine.position); Snd.fx('yes'); G.bits.burst(mine.position, 40); } else Snd.fx('oops'); } }
        const lap = (s / LEN | 0) + 1; G.ask('Lap ' + Math.min(lap, laps) + ' of ' + laps); G.progress(clamp(s / LEN / laps, 0, 1));
      }
      place = 1; for (const b of rivals) { if (go) { const gap = b.s - s; b.s += (b.base + (gap > 14 ? -4 : gap < -22 ? 3.5 : 0)) * dt * (done ? .6 : 1); } b.w += dt; if (b.s > s) place++; at(b.s, b.l + Math.sin(b.w * .6) * 1.1, q); b.m.position.set(q.x, 0, q.z); b.m.rotation.y = q.a; b.av.pose(dt, 0, 'sit'); }
      seat(); at(s, lat, q); me.p.set(q.x, .12, q.z); me.face = q.a - lean * .28; G.kartYaw = q.a + Math.PI; cs(dt, t, me.p);
      if (!done && s >= LEN * laps) { done = place; save.race++; G.win([15, 12, 10, 10][place - 1], ['First place! You won the race!', 'Second place! So fast!', 'Third place! Great driving!', 'You finished the race!'][place - 1]); }
    }
  };
};
