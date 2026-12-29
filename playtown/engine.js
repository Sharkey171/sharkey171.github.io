// Engine: geometry kit, characters, sound, speech, particles, input, physics
// The player's first name comes from the link (…/playtown/#Name), stays on the device and is not stored in this code
const PLAYER = (() => { const ok = s => (s || '').replace(/[^\p{L}' -]/gu, '').trim().slice(0, 14); let n = ''; try { n = ok(decodeURIComponent(location.hash.slice(1))); if (n) localStorage.setItem('playtown-name', n); else n = ok(localStorage.getItem('playtown-name')); } catch { } return n || ok(window.PLAYER_NAME); })();
const TITLE = PLAYER ? PLAYER + (/s$/i.test(PLAYER) ? "' " : "'s ") + 'Playtown' : 'Playtown';
const T = THREE, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const pick = a => a[Math.random() * a.length | 0], rand = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seeded = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const RAINBOW = [0xff4d5e, 0xff9430, 0xffd02e, 0x3ecf6b, 0x2fa8ff, 0x8a5cff, 0xff6bc1];

// ---------- geometry ----------
const geoCache = {};
const cached = (k, f) => geoCache[k] || (geoCache[k] = f());
// Box with softly rounded edges, centred on the origin
function rbox(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  return cached(['b', w, h, d, r].map(v => v.toFixed ? v.toFixed(3) : v).join(), () => {
    const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal;
    const half = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      const c = [p.getX(i), p.getY(i), p.getZ(i)];
      v.set(...c.map(q => Math.abs(q) > .4 ? q : 0)).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
      p.setXYZ(i, Math.sign(c[0]) * half[0] + v.x * r, Math.sign(c[1]) * half[1] + v.y * r, Math.sign(c[2]) * half[2] + v.z * r);
    }
    return g;
  });
}
const sph = (r, a = 14, b = 10) => cached('s' + r + a, () => new T.SphereGeometry(r, a, b));
const cyl = (a, b, h, s = 18) => cached(['c', a, b, h, s].join(), () => new T.CylinderGeometry(a, b, h, s));
const tor = (r, t, arc = TAU) => cached(['t', r, t, arc].join(), () => new T.TorusGeometry(r, t, 10, 28, arc));
function extr(key, draw, depth) {
  return cached('x' + key + depth, () => { const s = new T.Shape(); draw(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 10 }); g.center(); return g; });
}
const star = () => extr('star', s => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .27 : .56; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); }, .16);
const heart = () => extr('heart', s => { s.moveTo(0, -.5); s.bezierCurveTo(-.95, .1, -.5, .75, 0, .3); s.bezierCurveTo(.5, .75, .95, .1, 0, -.5); }, .16);

const solidMat = makeMat(), leafMat = makeMat('LEAF');
const glowMat = new T.MeshBasicMaterial({ vertexColors: true, color: new T.Color(1.5, 1.5, 1.5) });
// Kit collects coloured shapes and bakes them into one mesh, so big scenes stay quick on an iPad
class Kit {
  constructor() { this.parts = []; this.solids = []; this.leaves = []; }
  use(m, force) { this.m = m; this.force = force ? m : null; return this; } // surface for the shapes that follow
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1));
    const id = matId(color, o, this); this.parts.push({ geo, m, id, c: tintFor(new T.Color(color), id) }); return this;
  }
  // scatter real leaves over a box-shaped hedge or tree top
  leafy(x, y, z, w, h, d, color, n, size = .32) {
    const id = matId(0, { m: 'leaf' }, this), q = new T.Quaternion(), e = new T.Vector3(), Z = new T.Vector3(0, 0, 1), up = new T.Vector3(); const A = [h * d, h * d, w * d, w * d * .3, w * h, w * h], tot = A.reduce((a, b) => a + b);
    for (let i = 0; i < n; i++) { let r = Math.random() * tot, f = 0; while ((r -= A[f]) > 0 && f < 5) f++; const a = Math.random() - .5, b = Math.random() - .5, s = f % 2 ? -1 : 1, p = f < 2 ? [s * .5, a, b] : f < 4 ? [a, s * .5, b] : [a, b, s * .5]; e.set(f < 2 ? s : 0, f > 1 && f < 4 ? s : 0, f > 3 ? s : 0).add(up.set(rand(-1.3, 1.3), rand(-.6, 1.3), rand(-1.3, 1.3))).normalize(); q.setFromUnitVectors(Z, e); q.multiply(new T.Quaternion().setFromAxisAngle(Z, rand(0, TAU)));
      const k = 1.03 - .15 * (Math.abs(a) + Math.abs(b)); this.leaves.push({ p: [x + p[0] * w * k, y + h / 2 + p[1] * h * k, z + p[2] * d * k, size * rand(.7, 1.3)], q: q.toArray(), c: tintFor(new T.Color(color), id).multiplyScalar(rand(.75, 1.35)) }); }
    return this;
  }
  // y is the bottom of the box
  box(x, y, z, w, h, d, color, o = {}) {
    this.add(rbox(w, h, d, o.r ?? Math.min(.14, h / 2.2)), color, x, y + h / 2, z, o);
    if (o.solid) this.solid(x, y, z, w, h, d, o);
    return this;
  }
  solid(x, y, z, w, h, d, o = {}) { const s = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2, dx: 0, dy: 0, dz: 0, bounce: o.bounce, oneway: o.oneway }; this.solids.push(s); return s; }
  mesh(glow) {
    let nv = 0, ni = 0;
    for (const { geo } of this.parts) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), A = new Float32Array(nv), I = new Uint32Array(ni), v = new T.Vector3(), nm = new T.Matrix3();
    let o = 0, q = 0;
    for (const { geo, m, c, id } of this.parts) {
      const p = geo.attributes.position, n = geo.attributes.normal; nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, (o + i) * 3);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, (o + i) * 3);
        c.toArray(C, (o + i) * 3); A[o + i] = id;
      }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) I[q++] = geo.index.getX(i) + o; else for (let i = 0; i < p.count; i++) I[q++] = i + o;
      o += p.count;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('mat', new T.BufferAttribute(A, 1)); g.setIndex(new T.BufferAttribute(I, 1));
    const mesh = new T.Mesh(g, glow ? glowMat : solidMat); mesh.castShadow = mesh.receiveShadow = !glow; mesh.userData.own = true;
    if (this.leaves.length) {
      const L = this.leaves, n = L.length, q = new T.InstancedBufferGeometry(), at = (k, w) => { const f = new Float32Array(n * w); return [f, new T.InstancedBufferAttribute(f, w), k]; };
      q.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .34, .5, .1, 0, 1, 0, -.34, .5, .1], 3)); q.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
      const [p, pa] = at('', 4), [r, ra] = at('', 4), [c, ca] = at('', 3), [m, ma] = at('', 1); L.forEach((l, i) => { p.set(l.p, i * 4); r.set(l.q, i * 4); l.c.toArray(c, i * 3); m[i] = matId(0, { m: 'leaf' }, this); }); q.setAttribute('iP', pa); q.setAttribute('iQ', ra); q.setAttribute('color', ca); q.setAttribute('mat', ma);
      const lm = new T.Mesh(q, leafMat); lm.frustumCulled = false; lm.receiveShadow = true; lm.userData.own = true; mesh.add(lm);
    }
    return mesh;
  }
}
const make = (f, glow) => { const k = new Kit(); f(k); return k.mesh(glow); };
function textPlane(text, w, h, bg, fg = '#fff', font = 90) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512 * h / w; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect ? x.roundRect(6, 6, 500, c.height - 12, 44) : x.rect(0, 0, 512, c.height); x.fill(); }
  x.fillStyle = fg; x.font = `${font}px "Lilita One","Arial Rounded MT Bold",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, c.height / 2 + font * .04, 480);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide })); m.userData.own = true; return m;
}

// ---------- characters ----------
const SKINS = [0xffdcc0, 0xf5bf95, 0xd99a6c, 0xa86f48, 0x74482e, 0x8fd6ff];
const COLS = [0xff4d5e, 0xff8a2b, 0xffcc22, 0x3cc76a, 0x22b8c9, 0x3b82ff, 0x8a5cff, 0xff6bc1, 0xffffff, 0x33305a];
const HAIRC = [0x4a2c1c, 0x1f1b2a, 0x9a5a2c, 0xf2c14e, 0xe0632f, 0xff7ac8, 0x5b8cff, 0x8a5cff];
const HAIR = {
  short(k, c) { k.box(0, .52, -.05, .92, .34, .88, c, { r: .16 }); k.box(0, .1, -.36, .9, .6, .24, c, { r: .1 }); k.box(-.16, .55, .36, .5, .2, .18, c, { r: .08, rz: .15 }); },
  long(k, c) { HAIR.short(k, c); k.box(0, -.45, -.4, .94, 1.1, .26, c, { r: .12 }); k.box(-.44, -.2, -.08, .16, .95, .5, c, { r: .08 }); k.box(.44, -.2, -.08, .16, .95, .5, c, { r: .08 }); },
  buns(k, c) { HAIR.short(k, c); k.add(sph(.27), c, -.42, .92, -.05); k.add(sph(.27), c, .42, .92, -.05); },
  pony(k, c) { HAIR.short(k, c); k.box(0, .5, -.6, .26, .26, .3, 0xff6bc1, { r: .1 }); k.box(0, -.25, -.74, .34, .9, .3, c, { r: .14, rx: .15 }); },
  curly(k, c) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, back = Math.cos(a) < .3; k.add(sph(.22, 10, 8), c, Math.sin(a) * .42, .62 - (back ? .1 : 0), Math.cos(a) * .4); if (back) k.add(sph(.22, 10, 8), c, Math.sin(a) * .46, .25, Math.cos(a) * .4 - .05); } k.add(sph(.45), c, 0, .6, -.03); },
  spiky(k, c) { HAIR.short(k, c); for (const [x, z, r] of [[-.3, .2, .3], [0, .28, 0], [.3, .2, -.3], [-.25, -.2, .3], [.25, -.2, -.3], [0, -.1, 0]]) k.add(cyl(0, .17, .42, 8), c, x, .98, z, { rz: r }); }
};
const HATS = {
  none() { }, bow(k) { k.add(sph(.2), 0xff4d9d, -.2, .98, .15, { sx: 1.1, sz: .6 }); k.add(sph(.2), 0xff4d9d, .2, .98, .15, { sx: 1.1, sz: .6 }); k.add(sph(.11), 0xffd02e, 0, .98, .22); },
  cap(k) { k.box(0, .72, -.03, .98, .32, .94, 0x2f7bff, { r: .15 }); k.box(0, .7, .58, .8, .1, .42, 0xffcc22, { r: .05 }); },
  party(k) { k.add(cyl(.02, .36, .8, 20), 0x22c3d6, 0, 1.18, 0); k.add(tor(.27, .05), 0xffd02e, 0, .98, 0, { rx: Math.PI / 2 }); k.add(tor(.15, .05), 0xff6bc1, 0, 1.25, 0, { rx: Math.PI / 2 }); k.add(sph(.13), 0xff4d5e, 0, 1.6, 0); },
  flower(k) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.add(sph(.15, 10, 8), RAINBOW[i % 7], Math.sin(a) * .46, .78, Math.cos(a) * .46); } },
  cat(k) { for (const s of [-1, 1]) { k.add(cyl(0, .22, .4, 4), 0x33305a, s * .3, 1, 0); k.add(cyl(0, .13, .26, 4), 0xff9ac9, s * .3, .97, .08); } },
  bunny(k) { for (const s of [-1, 1]) { k.box(s * .2, .8, 0, .22, .85, .16, 0xffffff, { r: .08, rz: -s * .12 }); k.box(s * .2, .9, .06, .11, .6, .1, 0xffa9cf, { r: .05, rz: -s * .12 }); } },
  crown(k) { k.add(cyl(.42, .4, .26, 20), 0xffc21a, 0, .92, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(cyl(0, .13, .3, 6), 0xffc21a, Math.sin(a) * .36, 1.18, Math.cos(a) * .36); k.add(sph(.07, 8, 6), RAINBOW[i], Math.sin(a) * .36, 1.36, Math.cos(a) * .36); } },
  unicorn(k) { k.add(cyl(.01, .13, .7, 10), 0xffe08a, 0, 1.12, .25, { rx: .25 }); [0xff6bc1, 0x8a5cff, 0x2fa8ff, 0x3ecf6b].forEach((c, i) => k.add(sph(.2), c, 0, .85 - i * .2, -.2 - i * .11)); },
  space(k) { k.add(tor(.6, .09), 0xffffff, 0, .22, .08); k.box(-.56, .1, 0, .16, .4, .4, 0xff8a2b); k.box(.56, .1, 0, .16, .4, .4, 0xff8a2b); k.box(0, .7, -.05, 1.06, .2, .9, 0xffffff, { r: .1 }); },
  santa(k) { k.add(tor(.42, .13), 0xffffff, 0, .78, 0, { rx: Math.PI / 2 }); k.add(cyl(.08, .42, .75, 18), 0xf0303f, .06, 1.13, -.05, { rz: -.2 }); k.add(sph(.15), 0xffffff, .18, 1.52, -.05); }
};
const HATM = { flower: 'petal', crown: 'metal', space: 'plastic', unicorn: 'hair' };
const BACKS = {
  none() { }, bag(k) { k.box(0, .02, -.42, .6, .62, .3, 0xff8a2b, { r: .12 }); k.box(0, .06, -.6, .42, .26, .12, 0xffcc22, { r: .06 }); },
  cape(k) { k.box(0, -.42, -.36, .86, 1.12, .08, 0xf0303f, { r: .04, rx: .12 }); k.box(0, .6, -.2, .84, .12, .3, 0xffcc22); },
  wings(k) { for (const s of [-1, 1]) { k.add(sph(.42), 0xff8fd2, s * .55, .62, -.4, { sz: .14, sy: 1.25, rz: -s * .6 }); k.add(sph(.3), 0xa88bff, s * .5, .1, -.4, { sz: .14, rz: s * .6 }); k.add(sph(.14), 0xffffff, s * .6, .7, -.46, { sz: .3 }); } },
  jet(k) { for (const s of [-1, 1]) { k.add(cyl(.17, .17, .6), 0xdfe6f5, s * .2, .32, -.45); k.add(sph(.17), 0xff4d5e, s * .2, .62, -.45); k.add(cyl(.1, .02, .3), 0xffb020, s * .2, -.12, -.45); } }
};
const PETS = {
  none() { },
  puppy(k) { k.use('fur', 1); quad(k, 0xc98a4b, 0xf3dcb8); for (const s of [-1, 1]) k.box(s * .3, .52, .3, .13, .4, .2, 0x7a4a24, { r: .06 }); },
  kitty(k) { k.use('fur', 1); quad(k, 0xff9d3c, 0xffe3bd); for (const s of [-1, 1]) k.add(cyl(0, .13, .24, 4), 0xff9d3c, s * .18, 1.03, .3); },
  bunny(k) { k.use('fur', 1); quad(k, 0xffffff, 0xffe1ee); for (const s of [-1, 1]) k.box(s * .13, .88, .28, .13, .5, .1, 0xffffff, { r: .05 }); },
  penguin(k) { k.use('fur', 1); k.box(0, .05, 0, .55, .85, .48, 0x2c3560, { r: .2 }); k.box(0, .08, .12, .42, .52, .3, 0xffffff, { r: .14 }); eyes(k, .72, .25, .1); k.add(cyl(0, .1, .2, 8), 0xffa020, 0, .62, .32, { rx: Math.PI / 2 }); for (const s of [-1, 1]) { k.box(s * .32, .3, 0, .1, .42, .24, 0x2c3560, { r: .05, rz: s * .25 }); k.box(s * .14, 0, .1, .2, .08, .3, 0xffa020); } },
  robot(k) { k.use('metal'); k.box(0, .12, 0, .6, .45, .5, 0x9fb4d6, { r: .08 }); k.box(0, .58, .03, .7, .46, .55, 0xe8eefb, { r: .1 }); k.box(0, .66, .28, .54, .28, .08, 0x25305c, { r: .06 }); for (const s of [-1, 1]) { k.add(sph(.07, 8, 6), 0x46f0d0, s * .14, .81, .34); k.add(cyl(.13, .13, .12), 0x33305a, s * .26, .12, 0, { rz: Math.PI / 2 }); } k.add(cyl(.02, .02, .2, 6), 0x33305a, 0, 1.12, 0); k.add(sph(.08, 8, 6), 0xff4d5e, 0, 1.24, 0); },
  dragon(k) { k.use('skin', 1); quad(k, 0x46c96b, 0xfff0a8); for (const s of [-1, 1]) { k.add(sph(.3), 0x8a5cff, s * .42, .7, -.1, { sy: .8, sx: .9, sz: .2, rz: s * .5 }); k.add(cyl(0, .06, .2, 6), 0xffcc22, s * .15, 1.05, .25); } for (let i = 0; i < 3; i++) k.add(cyl(0, .09, .2, 4), 0xffcc22, 0, .67, .02 - i * .2); }
};
function eyes(k, y, z, x) { for (const s of [-1, 1]) { k.add(sph(.075, 10, 8), 0x211a35, s * x, y, z, { sz: .5, sy: 1.25, m: 'gloss' }); k.add(sph(.026, 6, 5), 0xffffff, s * x + .02, y + .035, z + .034, { m: 'bulb' }); } }
function quad(k, c, belly) { k.box(0, .16, -.08, .5, .44, .72, c, { r: .16 }); k.box(0, .46, .3, .58, .5, .46, c, { r: .16 }); k.box(0, .5, .5, .3, .2, .14, belly, { r: .07 }); eyes(k, .78, .53, .15); k.add(sph(.05, 8, 6), 0x33203a, 0, .67, .58, { m: 'gloss' }); for (const x of [-.16, .16]) for (const z of [-.32, .16]) k.box(x, 0, z, .16, .22, .16, belly, { r: .06 }); k.box(0, .42, -.5, .13, .38, .13, c, { r: .06, rx: -.4 }); }

const DEFAULT_LOOK = { skin: 0xffdcc0, hair: 'long', hairc: 0x9a5a2c, top: 0xff6bc1, legs: 0x3b82ff, skirt: false, hat: 'bow', back: 'none', pet: 'puppy' };
class Avatar {
  constructor(look) { this.g = new T.Group(); this.phase = 0; this.t = rand(0, 9); this.look = look; this.build(); }
  build() {
    const L = this.look; dispose(this.g); this.g.clear();
    const limb = (x, y, z, f) => { const p = new T.Group(); p.position.set(x, y, z); p.add(make(f)); this.g.add(p); return p; };
    this.legL = limb(-.2, .55, 0, k => { k.box(0, -.4, 0, .34, .44, .38, L.skirt ? L.skin : L.legs, { r: .08, m: L.skirt ? 'skin' : 'fabric' }); k.box(0, -.55, .05, .37, .2, .48, 0xffffff, { r: .08 }); });
    this.legR = limb(.2, .55, 0, k => { k.box(0, -.4, 0, .34, .44, .38, L.skirt ? L.skin : L.legs, { r: .08, m: L.skirt ? 'skin' : 'fabric' }); k.box(0, -.55, .05, .37, .2, .48, 0xffffff, { r: .08 }); });
    this.body = limb(0, .52, 0, k => {
      k.use('fabric', 1); k.box(0, 0, 0, .8, .7, .5, L.top, { r: .13 });
      if (L.skirt) k.add(cyl(.38, .62, .42, 16), L.legs, 0, .02, 0, { sz: .8 }); else k.box(0, -.04, 0, .78, .18, .48, L.legs, { r: .06 });
      k.add(star(), L.top === 0xffcc22 ? 0xff4d9d : 0xffe14d, 0, .42, .24, { s: .3, m: 'plastic' }); k.use(L.back === 'jet' ? 'metal' : L.back === 'wings' ? 'petal' : 'fabric');
      BACKS[L.back](k);
    });
    this.armL = limb(-.5, 1.12, 0, k => { k.box(0, -.34, 0, .25, .42, .3, L.top, { r: .1, m: 'fabric' }); k.box(0, -.56, 0, .23, .28, .27, L.skin, { r: .1, m: 'skin' }); });
    this.armR = limb(.5, 1.12, 0, k => { k.box(0, -.34, 0, .25, .42, .3, L.top, { r: .1, m: 'fabric' }); k.box(0, -.56, 0, .23, .28, .27, L.skin, { r: .1, m: 'skin' }); });
    this.head = limb(0, 1.22, 0, k => {
      k.box(0, 0, 0, .86, .78, .78, L.skin, { r: .2, m: 'skin' }); eyes(k, .4, .385, .19);
      k.add(tor(.13, .026, Math.PI), 0x8c3040, 0, .25, .385, { rx: Math.PI });
      for (const s of [-1, 1]) k.add(sph(.085, 8, 6), 0xff9c9c, s * .3, .25, .355, { sz: .4, sy: .7, m: 'skin' });
      k.use('hair', 1); HAIR[L.hair](k, L.hairc); k.use(HATM[L.hat] || 'fabric'); HATS[L.hat](k);
    });
  }
  // mode: walk | air | sit | dance | wave | cheer
  pose(dt, speed, mode) {
    this.t += dt; this.phase += dt * speed * 1.55; const s = Math.sin(this.phase), t = this.t, a = clamp(speed / 5, 0, 1);
    let ll = s * .85 * a, al = -s * .8 * a, ar = s * .8 * a, lz = 0, rz = 0, by = Math.abs(Math.cos(this.phase)) * .07 * a, hz = 0, ry = 0, lr = -ll;
    if (mode === 'air') { ll = .5; lr = -.4; al = ar = -2.6; } else if (mode === 'sit') { ll = lr = -1.45; al = ar = -1.1; by = 0; }
    else if (mode === 'dance') { const q = Math.sin(t * 9); al = -1.7 + q; ar = -1.7 - q; lz = -.5; rz = .5; by = Math.abs(q) * .16; hz = q * .18; ry = Math.sin(t * 4.5) * .5; ll = q * .4; lr = -q * .4; }
    else if (mode === 'wave') { ar = -2.8; rz = Math.sin(t * 11) * .35 + .2; } else if (mode === 'cheer') { al = ar = -2.9; lz = -.2; rz = .2; by = Math.abs(Math.sin(t * 8)) * .35; }
    else if (a < .05) { by = Math.sin(t * 2.4) * .015; al = ar = Math.sin(t * 2.4) * .05; }
    const k = Math.min(1, dt * 16), m = (o, p, v) => o[p] = lerp(o[p], v, k);
    m(this.legL.rotation, 'x', ll); m(this.legR.rotation, 'x', lr); m(this.armL.rotation, 'x', al); m(this.armR.rotation, 'x', ar); m(this.armL.rotation, 'z', lz - .06); m(this.armR.rotation, 'z', rz + .06);
    this.body.position.y = .52 + by; this.head.position.y = 1.22 + by * 1.1; this.armL.position.y = this.armR.position.y = 1.12 + by; m(this.head.rotation, 'z', hz); m(this.body.rotation, 'y', ry); this.head.rotation.y = ry * .4;
  }
}
const NAMES = ['Milo', 'Poppy', 'Otis', 'Juno', 'Pip', 'Lola', 'Finn', 'Wren', 'Teddy', 'Coco'];
const randomLook = () => ({ skin: pick(SKINS.slice(0, 5)), hair: pick(Object.keys(HAIR)), hairc: pick(HAIRC), top: pick(COLS), legs: pick(COLS), skirt: Math.random() < .3, hat: pick(['none', 'cap', 'party', 'bunny', 'cat', 'flower', 'none']), back: pick(['none', 'none', 'bag', 'cape']), pet: 'none' });
function dispose(o) { o.traverse(m => { if (m.userData.own) { m.geometry.dispose(); if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } } }); }

// ---------- sound and voice ----------
const Snd = {
  on: true, ctx: null,
  unlock() { try { if (!this.ctx) { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = this.ctx.createGain(); this.out.connect(this.ctx.destination); this.set(this.on); } if (this.ctx.state !== 'running') this.ctx.resume(); } catch { } },
  set(v) { this.on = v; if (this.out) this.out.gain.value = v ? .5 : 0; if (!v) try { speechSynthesis.cancel(); } catch { } },
  tone(f, at, len, type = 'triangle', vol = .25, to) {
    if (!this.ctx || !this.on) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len + .02);
  },
  fx(n) {
    const t = this.tone.bind(this);
    ({ jump: () => t(300, 0, .16, 'sine', .22, 620), coin: () => { t(988, 0, .07, 'square', .07); t(1319, .07, .2, 'square', .07); }, tap: () => t(660, 0, .08, 'sine', .2), boing: () => t(180, 0, .35, 'sine', .3, 800), pop: () => t(500, 0, .1, 'triangle', .25, 900), oops: () => { t(420, 0, .16, 'sine', .2, 300); t(330, .15, .22, 'sine', .2, 240); }, yes: () => [523, 659, 784, 1047].forEach((f, i) => t(f, i * .08, .25)), win: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => t(f, i * .12, .3, 'triangle', .28)), giggle: () => [900, 1100, 950, 1200].forEach((f, i) => t(f, i * .09, .08, 'sine', .12, f * 1.2)), boost: () => t(200, 0, .5, 'sawtooth', .1, 900) })[n]?.();
  },
  tune: 0, next: 0, step: 0,
  music(on) { // gentle made-up tune, different in each place
    if (!on || !this.ctx || !this.on || this.ctx.state !== 'running') { this.next = 0; return; }
    const c = this.ctx; if (!this.next || this.next < c.currentTime - 1) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .25) {
      const roots = [[0, 5, 7, 5], [0, 7, 9, 5], [0, 4, 5, 7], [0, 9, 5, 7]][this.tune % 4], i = this.step % 32, chord = roots[i >> 3], at = this.next - c.currentTime, hz = n => 261.63 * 2 ** (n / 12);
      if (i % 4 === 0) this.tone(hz(chord - 12), at, .45, 'sine', .13);
      const mel = [0, 4, 7, 4, 9, 7, 4, 2, 0, -1, 4, 7, 12, 9, -1, 7][(this.step * (this.tune % 3 ? 3 : 1) + this.tune) % 16];
      if (mel >= 0 && i % 2 === 0) this.tone(hz(chord % 5 + mel), at, .3, 'triangle', .055);
      this.step++; this.next += .19;
    }
  }
};
let voice = null; const findVoice = () => { try { const v = speechSynthesis.getVoices(); voice = v.find(x => x.lang === 'en-IE') || v.find(x => x.lang === 'en-GB') || v.find(x => /^en/.test(x.lang)) || null; } catch { } };
findVoice(); try { speechSynthesis.addEventListener('voiceschanged', findVoice); } catch { }
function say(text, polite) { if (!Snd.on) return; try { if (polite && speechSynthesis.speaking) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); if (voice) { u.voice = voice; u.lang = voice.lang; } u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u); } catch { } }

// ---------- confetti ----------
class Bits {
  constructor(scene, n = 240) { this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ life: 0, p: new T.Vector3(), v: new T.Vector3(), r: 0 })); this.m = new T.InstancedMesh(new T.BoxGeometry(.17, .17, .05), new T.MeshBasicMaterial(), n); this.m.frustumCulled = false; const z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, z); this.m.setColorAt(i, new T.Color(RAINBOW[i % 7])); } this.o = new T.Object3D(); scene.add(this.m); }
  burst(p, n = 40, up = 7) { for (let i = 0; i < n; i++) { const d = this.d[this.i++ % this.n]; d.life = rand(.8, 1.5); d.p.copy(p); d.v.set(rand(-4, 4), rand(up * .4, up), rand(-4, 4)); } }
  update(dt) { let any; this.d.forEach((d, i) => { if (d.life <= 0) return; any = 1; d.life -= dt; d.v.y -= 12 * dt; d.p.addScaledVector(d.v, dt); d.r += dt * 9; this.o.position.copy(d.p); this.o.rotation.set(d.r, d.r * .7, 0); this.o.scale.setScalar(clamp(d.life * 2, 0, 1)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); if (any) this.m.instanceMatrix.needsUpdate = true; }
}

// ---------- walking and jumping ----------
class Mover {
  constructor() { this.p = new T.Vector3(); this.v = new T.Vector3(); this.on = null; this.air = 0; this.want = 0; this.face = 0; this.R = .36; this.H = 1.8; }
  hit(s) { const p = this.p, R = this.R; return p.x + R > s.x0 && p.x - R < s.x1 && p.z + R > s.z0 && p.z - R < s.z1 && p.y + this.H > s.y0 && p.y < s.y1 - .001; }
  step(dt, mx, mz, solids) {
    const p = this.p, v = this.v, k = Math.min(1, dt * 12);
    v.x = lerp(v.x, mx, k); v.z = lerp(v.z, mz, k);
    if (this.on) { p.x += this.on.dx; p.z += this.on.dz; if (this.on.dy) p.y = this.on.y1; }
    for (const ax of ['x', 'z']) {
      p[ax] += v[ax] * dt;
      for (const s of solids) if (!s.off && !s.oneway && this.hit(s)) {
        if (s.y1 - p.y <= .5 && v.y <= .1) { p.y = s.y1; continue; }
        const lo = s[ax + '0'] - this.R, hi = s[ax + '1'] + this.R; p[ax] = p[ax] - lo < hi - p[ax] ? lo - .001 : hi + .001; v[ax] = 0;
      }
    }
    this.want -= dt; this.air += dt;
    if (this.want > 0 && this.air < .16) { v.y = 10.8; this.want = 0; this.air = 1; this.on = null; Snd.fx('jump'); }
    v.y = Math.max(-22, v.y - 25 * dt); const y0 = p.y; p.y += v.y * dt; let on = null;
    if (v.y <= 0) for (const s of solids) if (!s.off && p.x + this.R * .8 > s.x0 && p.x - this.R * .8 < s.x1 && p.z + this.R * .8 > s.z0 && p.z - this.R * .8 < s.z1 && y0 >= s.y1 - .12 && p.y <= s.y1 && (!on || s.y1 > on.y1)) on = s;
    if (v.y > 0) for (const s of solids) if (!s.off && !s.oneway && this.hit(s)) { v.y = 0; p.y = s.y0 - this.H - .01; }
    if (on) { p.y = on.y1; if (on.bounce) { v.y = on.bounce; on.hit = 1; on = null; this.air = 1; Snd.fx('boing'); } else { v.y = 0; this.air = 0; } }
    this.on = on;
    if (Math.hypot(mx, mz) > .3) { let d = Math.atan2(mx, mz) - this.face; d = Math.atan2(Math.sin(d), Math.cos(d)); this.face += d * Math.min(1, dt * 12); }
  }
  under(solids) { let y = -99; for (const s of solids) if (!s.off && this.p.x > s.x0 - .2 && this.p.x < s.x1 + .2 && this.p.z > s.z0 - .2 && this.p.z < s.z1 + .2 && s.y1 <= this.p.y + .3) y = Math.max(y, s.y1); return y; }
}
