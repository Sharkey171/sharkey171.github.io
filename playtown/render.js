// Renderer: surface materials, golden-hour sky, soft shadows and camera effects.
// Every texture is made by code on the device, so nothing needs downloading and it all works offline.
const { MATS, matId, tintFor, makeMat, U, R } = (() => {
  const T = THREE, V = (...a) => a.length === 4 ? new T.Vector4(...a) : a.length === 3 ? new T.Vector3(...a) : new T.Vector2(...a);
  // ---------- surfaces ----------
  // layer, tiles per metre, roughness, metal | bump, pattern strength, light-through (SSS), glow | natural tint, amount
  const LAY = ['smooth', 'skin', 'weave', 'wood', 'bark', 'turf', 'leaf', 'snow', 'cobble', 'plaster', 'shingle', 'brushed', 'strand', 'asphalt', 'sand', 'fur', 'ripple'];
  const M = {
    plastic: ['smooth', .5, .3, 0, .35, .35, .06, 0], gloss: ['smooth', .5, .06, 0, .05, .1, 0, 0], skin: ['skin', 2.2, .52, 0, .35, .3, .55, 0], fabric: ['weave', 2.6, .92, 0, .9, .9, .08, 0], hair: ['strand', 1.9, .4, 0, .75, .8, .18, 0], fur: ['fur', 1.4, .95, 0, 1.2, 1, .2, 0],
    paintwood: ['wood', .42, .36, 0, .45, .4, .02, 0], wood: ['wood', .42, .62, 0, 1, 1, 0, 0], bark: ['bark', .7, .95, 0, 1.6, 1.1, 0, 0, 0x6a4a33, .7], grass: ['turf', .3, .95, 0, 1.2, 1.1, .1, 0, 0x5f8f2c, .7], leaf: ['turf', 1.1, .62, 0, 1.3, 1.25, .5, 0, 0x4f7d2a, .55], leafcolour: ['leaf', .6, .6, 0, 1.4, 1.2, .5, 0, 0xb87a3a, .25],
    snow: ['snow', .28, .62, 0, .9, .5, .25, 0, 0xe9f0fb, 1], cobble: ['cobble', .36, .78, 0, 1.1, 1, 0, 0, 0xb09a80, .7], paintstone: ['cobble', .36, .7, 0, 1.1, .8, 0, 0], plaster: ['plaster', .55, .85, 0, .3, .4, 0, 0], shingle: ['shingle', .5, .66, 0, 1.5, 1, 0, 0], gold: ['brushed', .8, .26, .7, .3, .3, 0, .38], metal: ['brushed', .8, .34, .85, .4, .4, 0, 0], car: ['smooth', .4, .12, .25, .1, .15, 0, 0],
    rubber: ['asphalt', 1.5, .85, 0, .6, .5, 0, 0], asphalt: ['asphalt', .5, .86, 0, 1.2, 1, 0, 0, 0x45444a, .85], sand: ['sand', .35, .95, 0, 1, .8, .05, 0, 0xd8b684, .6], dirt: ['sand', .4, .95, 0, 1.6, 1.2, 0, 0, 0x7d5a3c, .6], water: ['ripple', .33, .04, 0, .8, .2, .15, 0, 0x1c8db8, .5], glass: ['smooth', .3, .05, .2, .05, .05, 0, .45, 0xffd9a0, .35], cloud: ['snow', .12, 1, 0, .4, .2, .6, 0], petal: ['smooth', 1, .55, 0, .2, .3, .55, 0], lamp: ['smooth', 1, .4, 0, 0, 0, 0, 3], bulb: ['smooth', 1, .2, 0, 0, 0, .2, 1.6], screen: ['smooth', 1, .1, 0, 0, 0, 0, 1.1]
  };
  const MATS = Object.keys(M), idx = Object.fromEntries(MATS.map((n, i) => [n, i]));
  const byHex = { 0x9b6238: 'bark', 0xb98552: 'dirt', 0x7ddc6f: 'grass', 0x86e07a: 'grass', 0x74d873: 'grass', 0xd3e6f7: 'snow', 0xffe3a1: 'sand', 0xfff3c4: 'sand', 0xffdf9e: 'cobble', 0xffeec7: 'cobble', 0xffe6b3: 'cobble', 0xe9dfff: 'cobble', 0xd8c39a: 'dirt', 0xf2b873: 'wood', 0xd9985a: 'wood', 0xc98a4b: 'wood', 0xffc21a: 'gold', 0xdfe6f5: 'metal', 0x35c4f2: 'water', 0x55cdf5: 'water', 0x9fe4ff: 'glass', 0xfff0b0: 'lamp', 0x211a35: 'gloss', 0x2d2845: 'rubber', 0x5fe0ff: 'screen', 0x46f0ff: 'bulb', 0xffc93d: 'hair', 0xf0a92a: 'hair' };
  const matId = (color, o, k) => idx[o.m || k.force || (typeof color === 'number' && byHex[color]) || k.m || 'plastic'];
  const tints = MATS.map(n => M[n][8] !== undefined && [new T.Color(M[n][8]), M[n][9]]), tintFor = (c, id) => tints[id] ? c.lerp(...tints[id]) : c;

  // ---------- textures: normal.xy, shade, roughness ----------
  function textures(S = 256) {
    const data = new Uint8Array(S * S * 4 * LAY.length), lat = new Float32Array(4096); let sd = 9; for (let i = 0; i < 4096; i++) { sd = sd * 16807 % 2147483647; lat[i] = sd / 2147483647; }
    const L = (x, y, px, py, s) => lat[(((x % px) + px) % px * 73 + ((y % py) + py) % py * 179 + s * 311) & 4095], sm = t => t * t * (3 - 2 * t), fr = Math.floor;
    const vn = (u, v, px, py, s) => { const x = u * px, y = v * py, i = fr(x), j = fr(y), a = sm(x - i), b = sm(y - j); return (L(i, j, px, py, s) * (1 - a) + L(i + 1, j, px, py, s) * a) * (1 - b) + (L(i, j + 1, px, py, s) * (1 - a) + L(i + 1, j + 1, px, py, s) * a) * b; };
    const fbm = (u, v, px, py, s, o = 4) => { let a = .5, t = 0; for (let i = 0; i < o; i++) { t += a * vn(u, v, px << i, py << i, s + i); a *= .5; } return t / (1 - a * 2 * .5); };
    const cell = (u, v, n, s) => { const x = u * n, y = v * n, i = fr(x), j = fr(y); let a = 9, b = 9, id = 0; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const cx = i + w + .15 + .7 * L(i + w, j + q, n, n, s), cy = j + q + .15 + .7 * L(i + w, j + q, n, n, s + 5), d = Math.hypot(cx - x, cy - y); if (d < a) { b = a; a = d; id = L(i + w, j + q, n, n, s + 9); } else if (d < b) b = d; } return [a, b - a, id]; };
    const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return sm(x); }, sin = Math.sin, PI2 = Math.PI * 2;
    // each returns [height, shade 0-1 (.5 neutral), roughness shift 0-1 (.5 neutral)] and has its own relief
    const F = {
      smooth: [1.2, (u, v) => { const n = fbm(u, v, 24, 24, 1), w = fbm(u, v, 3, 3, 2), sc = vn(u, v, 4, 96, 4); return [n * .25 + (sc > .86 ? -.12 : 0), .5 + (w - .5) * .22, .5 + (w - .5) * .7 + (sc > .84 ? .16 : 0)]; }],
      skin: [2, (u, v) => { const [a, b] = cell(u, v, 26, 3), w = fbm(u, v, 4, 4, 6); return [st(0, .3, b) * .3 + a * .12, .5 + (w - .5) * .3, .5 + (w - .5) * .5]; }],
      weave: [3, (u, v) => { const n = 28, x = u * n, y = v * n, i = fr(x), j = fr(y), a = x - i - .5, b = y - j - .5, o = (i + j) & 1, h = o ? (1 - a * a * 4) * (.75 + .25 * sin(b * 25)) : (1 - b * b * 4) * (.75 + .25 * sin(a * 25)); return [h * .6 + fbm(u, v, 8, 8, 2) * .2, .36 + h * .2 + (fbm(u, v, 5, 5, 8) - .5) * .2, .5]; }],
      wood: [2.4, (u, v) => { const w = fbm(u, v, 2, 3, 11), g = fbm(u + w * .06, v, 48, 3, 13), r = sin((u * 9 + w * 1.6) * PI2) * .5 + .5, p = Math.abs(((v * 0 + u * 2) % 1) - .5) > .488 ? 1 : 0; return [g * .5 + r * .16 - p * .9, .32 + g * .26 + r * .12 - p * .3, .4 + g * .25]; }],
      bark: [5, (u, v) => { const w = fbm(u, v, 4, 3, 21), [, b] = cell(u + w * .1, v * 1, 9, 22), g = fbm(u, v, 26, 5, 23), c = st(0, .32, b); return [c * .7 + g * .5, .16 + c * .24 + g * .22, .55]; }],
      turf: [4.5, (u, v) => { const a = fbm(u, v, 60, 14, 31, 3), b = fbm(u, v, 14, 60, 32, 3), c = fbm(u, v, 5, 5, 33), h = Math.max(a, b); return [h * .9 + c * .3, .02 + h * .5 + c * .36, .5]; }],
      leaf: [6, (u, v) => { const [a, b, i] = cell(u, v, 13, 41), h = 1 - a; return [h * .7 + i * .4, .1 + h * .3 + i * .3 + st(0, .15, b) * .08, .4 + i * .2]; }],
      snow: [2.2, (u, v) => { const n = fbm(u, v, 5, 5, 51), g = vn(u, v, 110, 110, 52); return [n * 1.1 + g * .16, .44 + n * .12, .35 + g * .35]; }],
      cobble: [5, (u, v) => { const [a, b, i] = cell(u, v, 7, 61), c = st(.02, .2, b), n = fbm(u, v, 20, 20, 62); return [c * .9 - a * .25 + n * .18, .14 + c * (.24 + i * .2) + n * .1, .75 - c * .3]; }],
      plaster: [3, (u, v) => { const n = fbm(u, v, 12, 12, 71, 5), w = fbm(u, v, 3, 3, 72); return [st(.35, .7, n) * .6 + n * .4, .42 + (w - .5) * .3 + (n - .5) * .16 + .08, .5]; }],
      shingle: [6, (u, v) => { const ny = 6, y = v * ny, j = fr(y), x = u * 6 + (j & 1) * .5, i = fr(x), fx = x - i, fy = y - j, id = L(i, j, 6, ny, 81), e = Math.min(fx, 1 - fx), c = st(0, .05, e), n = fbm(u, v, 24, 24, 82); return [c * (.35 + (1 - fy) * .8) + n * .14, .22 + c * .12 + id * .2 + n * .1 - (fy > .92 ? .12 : 0), .5]; }],
      brushed: [1, (u, v) => { const n = fbm(u, v, 3, 110, 91, 2), w = fbm(u, v, 4, 4, 92); return [n * .35, .44 + n * .12, .3 + w * .4]; }],
      strand: [3.4, (u, v) => { const w = fbm(u, v, 3, 2, 101), n = fbm(u + w * .05, v, 70, 2, 102, 3), c = sin((u * 12 + w) * PI2) * .5 + .5; return [n * .9 + c * .16, .16 + n * .56 + c * .1, .35 + n * .3]; }],
      asphalt: [3.6, (u, v) => { const [a, , i] = cell(u, v, 42, 111), w = fbm(u, v, 3, 3, 112); return [(1 - a) * .5 * (.5 + i * .5), .26 + i * .26 + (w - .5) * .3 + .06, .35 + w * .3]; }],
      sand: [3, (u, v) => { const n = vn(u, v, 100, 100, 121), w = fbm(u, v, 4, 4, 122), r = sin((v * 9 + w * 2) * PI2) * .5 + .5; return [n * .25 + r * .4 + w * .4, .34 + n * .14 + r * .08 + w * .16, .5]; }],
      fur: [4, (u, v) => { const w = fbm(u, v, 4, 4, 131), n = fbm(u + w * .12, v, 50, 9, 132, 3); return [n + w * .3, .12 + n * .56 + w * .16, .5]; }],
      ripple: [2.6, (u, v) => { const a = fbm(u, v, 5, 7, 141, 3), b = fbm(u, v, 9, 6, 142, 3); return [Math.abs(a - b) * 1.6 + a * .5, .5 + (a - .5) * .4, .5]; }]
    };
    const h = new Float32Array(S * S);
    LAY.forEach((name, l) => {
      const [relief, f] = F[name], o = l * S * S * 4;
      for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { const r = f(x / S, y / S); h[i] = r[0]; data[o + i * 4 + 2] = Math.min(255, Math.max(0, r[1] * 255)); data[o + i * 4 + 3] = Math.min(255, Math.max(0, r[2] * 255)); }
      const w = S - 1, k = relief * 4; for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i++) { const dx = (h[y * S + ((x - 1) & w)] - h[y * S + ((x + 1) & w)]) * k, dy = (h[((y - 1) & w) * S + x] - h[((y + 1) & w) * S + x]) * k, n = 1 / Math.sqrt(dx * dx + dy * dy + 1); data[o + i * 4] = (dx * n * .5 + .5) * 255; data[o + i * 4 + 1] = (dy * n * .5 + .5) * 255; }
    });
    const t = new T.DataArrayTexture(data, S, S, LAY.length); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  // ---------- shared values ----------
  const U = { uSurf: { value: textures() }, uA: { value: MATS.map(n => V(LAY.indexOf(M[n][0]), M[n][1], M[n][2], M[n][3])) }, uB: { value: MATS.map(n => V(M[n][4], M[n][5], M[n][6], M[n][7])) }, uTime: { value: 0 }, uMe: { value: V(0, 0, 0) }, uMask: { value: null }, uTaps: { value: 14 }, uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uGnd: { value: new T.Color() }, uGlow: { value: new T.Color(1.15, .5, .14) }, uSun: { value: V(0, 1, 0) }, uDisc: { value: 1 } };

  // Soft shadows that are crisp where things touch and blurrier further away
  T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', `uniform float uTaps;
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  float getShadow(sampler2D m,vec2 sz,float bias,float rad,vec4 c){
    c.xyz/=c.w;vec3 dX=dFdx(c.xyz),dY=dFdy(c.xyz);float det=dX.x*dY.y-dX.y*dY.x;vec2 gr=abs(det)>1e-12?clamp(vec2(dY.y*dX.z-dX.y*dY.z,dX.x*dY.z-dY.x*dX.z)/det,-3.,3.):vec2(0.);c.z+=bias;vec2 e=smoothstep(vec2(0.),vec2(.06),c.xy)*smoothstep(vec2(0.),vec2(.06),1.-c.xy);float edge=e.x*e.y;
    if(edge<=0.||c.z>1.)return 1.;
    float r0=ign(gl_FragCoord.xy)*6.2832,bs=0.,bn=0.;
    for(int i=0;i<6;i++){float f=(float(i)+.5)/6.,a=r0+float(i)*2.39996;vec2 q=vec2(cos(a),sin(a))*sqrt(f)*.007;float d=unpackRGBAToDepth(texture2D(m,c.xy+q));if(d<c.z+dot(gr,q)-.0008){bs+=d;bn++;}}
    if(bn<.5)return 1.;
    float pr=clamp((c.z-bs/bn)*.13,.0009,.008),s=0.;
    for(int i=0;i<16;i++){if(float(i)>=uTaps)break;float f=(float(i)+.5)/uTaps,a=r0+float(i)*2.39996;vec2 q=vec2(cos(a),sin(a))*sqrt(f)*pr;s+=step(c.z+dot(gr,q)-.0004,unpackRGBAToDepth(texture2D(m,c.xy+q)));}
    return mix(1.,s/uTaps,edge);}
  float getShadowOld(`);

  const NM = MATS.length;
  // kind: '' ordinary, 'LEAF' scattered leaves, 'GRASS' blades that follow the player
  function makeMat(kind = '', o = {}) {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: kind ? T.DoubleSide : T.FrontSide, ...o });
    if (kind) m.defines = { ...m.defines, [kind]: 1 };
    m.customProgramCacheKey = () => 'pt' + kind;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute float mat;varying vec3 vLP,vLN;flat varying float vMat;uniform float uTime;uniform vec3 uMe;
        #ifdef LEAF
        attribute vec4 iP,iQ;vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
        #endif
        #ifdef GRASS
        attribute vec4 iG;uniform sampler2D uMask;varying float vH;
        #endif`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        #ifdef LEAF
        objectNormal=normalize(qr(iQ,normalize(vec3(position.x*.8,.0,1.))));
        #endif
        #ifdef GRASS
        objectNormal=normalize(vec3(normal.x*.5,1.,normal.z*.5));
        #endif`)
        .replace('#include <begin_vertex>', `vec3 transformed=position;
        #ifdef LEAF
        transformed=iP.xyz+qr(iQ,position*iP.w);transformed+=vec3(sin(uTime*1.7+iP.x*1.3+iP.z),.4*sin(uTime*2.3+iP.z*2.),cos(uTime*1.4+iP.y*2.))*.035;
        #endif
        #ifdef GRASS
        {vec2 b=iG.xy*GL;vec2 p=b+GL*floor((uMe.xz-b)/GL+.5);vec4 mk=texture2D(uMask,vec2(p.x,-p.y)/160.+.5);float d=length(p-uMe.xz);
        float k=step(.5,mk.a)*(1.-smoothstep(GL*.38,GL*.5,d))*iG.w;float a=iG.z*6.2832,c=cos(a),s=sin(a);vec3 q=position*vec3(1.,k,1.)*step(.01,k);q.xz=mat2(c,s,-s,c)*q.xz;vH=position.y;
        float w=sin(uTime*1.6+p.x*.35+p.y*.25)+.5*sin(uTime*3.1+p.x*1.1);vec2 aw=(p-uMe.xz)/max(d,.1)*(1.-smoothstep(.3,1.1,d))*step(uMe.y,.8);
        q.xz+=(vec2(.07,.04)*w+aw*.4)*position.y*position.y*5.*k;q.y*=1.-.45*length(aw);transformed=vec3(p.x,0.,p.y)+q;}
        #endif
        vLP=transformed;vLN=objectNormal;vMat=mat;`);
      if (kind === 'GRASS') s.vertexShader = s.vertexShader.replace(/GL\b/g, '34.');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        precision highp sampler2DArray;varying vec3 vLP,vLN;flat varying float vMat;uniform sampler2DArray uSurf;uniform vec4 uA[${NM}],uB[${NM}];uniform float uTime;
        #if !defined(USE_NORMALMAP_OBJECTSPACE)
        uniform mat3 normalMatrix;
        #endif
        #ifdef GRASS
        varying float vH;
        #endif`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        int mi=int(vMat+.5);vec4 sA=uA[mi],sB=uB[mi];vec3 nL=normalize(vLN),bw=pow(abs(nL),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 sp=vLP*sA.y;if(sA.x>15.5)sp+=vec3(uTime*.05,0.,uTime*.03);
        #if defined(GRASS)||defined(LEAF)
        vec4 tY=vec4(.5);vec3 bump=vec3(0.);
        #else
        vec4 tX=texture(uSurf,vec3(sp.zy,sA.x)),tY=texture(uSurf,vec3(sp.xz,sA.x)),tZ=texture(uSurf,vec3(sp.xy,sA.x));
        vec3 bump=vec3(0.,tX.y-.5,tX.x-.5)*bw.x+vec3(tY.x-.5,0.,tY.y-.5)*bw.y+vec3(tZ.xy-.5,0.)*bw.z;tY=tX*bw.x+tY*bw.y+tZ*bw.z;
        if(sA.y<.4){float mac=texture(uSurf,vec3(vLP.xz*.031+vLP.y*.02,sA.x)).z;tY.z=mix(tY.z,tY.z*mac*2.2,.45);}
        #endif
        diffuseColor.rgb*=mix(1.,tY.z*2.,sB.y);
        #ifdef GRASS
        diffuseColor.rgb*=mix(.45,1.5,vH/.42);diffuseColor.rgb+=vec3(.05,.035,0.)*vH;
        #endif`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(sA.z+(tY.w-.5)*.45*step(.01,sB.y),.04,1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=sA.w;')
        .replace('#include <normal_fragment_maps>', `#ifdef LEAF
        normal=normalize(normal);
        #elif defined(GRASS)
        normal=normalize(normalMatrix*nL);
        #else
        normal=normalize(normalMatrix*normalize(nL+bump*2.*sB.x));
        #ifdef DOUBLE_SIDED
        normal*=faceDirection;
        #endif
        #endif`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*sB.w;')
        // light passing through skin, leaves, petals and snow
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS>0
        {vec3 L=directionalLights[0].direction,Lc=directionalLights[0].color*RECIPROCAL_PI;float nl=dot(normal,L),lit=dot(directLight.color,vec3(.333))/max(dot(directionalLights[0].color,vec3(.333)),.001);
        float thru=pow(saturate(dot(geometryViewDir,-normalize(L+normal*.4))),3.)*1.5+.35*saturate(-nl*.6+.4);float wrap=saturate((nl+.6)/1.6)-saturate(nl);
        vec3 deep=pow(max(diffuseColor.rgb,vec3(.002)),vec3(.75));if(mi==${idx.skin})deep*=vec3(1.25,.55,.4);
        reflectedLight.directDiffuse+=deep*Lc*sB.z*(thru*mix(.3,1.,lit)+wrap*.7*mix(.35,1.,lit));}
        #endif`);
    };
    return m;
  }

  // ---------- sky ----------
  const SKY = `uniform vec3 uTop,uHor,uGnd,uGlow,uSun;uniform float uTime,uDisc;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float cl(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
  vec3 base(vec3 d){float y=max(d.y,0.),s=max(dot(d,uSun),0.);vec3 mid=mix(uHor,uTop,.5)*vec3(1.12,.86,1.02);float k=smoothstep(-.02,.6,y);vec3 c=mix(mix(uHor,mid,smoothstep(0.,.42,k)),uTop,smoothstep(.22,.9,k));return c+uGlow*(pow(s,5.)*.3+pow(s,36.)*.7);}
  vec3 skyCol(vec3 d){vec3 c=base(d);float s=max(dot(d,uSun),0.);
    if(d.y>.015){vec2 p=d.xz/(d.y+.16)*1.15+uTime*.006;float n=cl(p),q=cl(p+uSun.xz*.22),k=smoothstep(.46,.78,n)*smoothstep(.015,.2,d.y);vec3 lit=mix(uTop*.6+uHor*.35,uHor*1.25+uGlow*(.35+pow(s,4.)),clamp(.55+(n-q)*3.2,0.,1.));c=mix(c,lit,k*.85);}
    c+=uGlow*uDisc*(smoothstep(.9993,.9998,s)*30.+pow(s,900.)*3.);return mix(c,uGnd,smoothstep(0.,-.12,d.y));}`;
  const pick = (...n) => Object.fromEntries(n.map(k => [k, U[k]])), skyU = pick('uTop', 'uHor', 'uGnd', 'uGlow', 'uSun', 'uTime', 'uDisc');
  const skyMesh = new T.Mesh(new T.SphereGeometry(200, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}', fragmentShader: SKY + 'varying vec3 d;void main(){gl_FragColor=vec4(skyCol(normalize(d)),1.);}' })); skyMesh.frustumCulled = false; skyMesh.renderOrder = -1;
  // sea: moving waves that mirror the sky, with sun glitter
  const sea = new T.Mesh(new T.CircleGeometry(290, 64), new T.ShaderMaterial({ uniforms: { ...skyU, ...pick('uSurf') }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'precision highp sampler2DArray;uniform sampler2DArray uSurf;' + SKY + `varying vec3 w;void main(){vec3 v=normalize(cameraPosition-w);float D=length(cameraPosition-w);
    vec2 a=texture(uSurf,vec3(w.xz*.045+uTime*.012,16.)).xy+texture(uSurf,vec3(w.zx*.11-uTime*.02,16.)).xy-1.;vec3 n=normalize(vec3(a.x,1.5+D*.012,a.y));
    vec3 r=reflect(-v,n);r.y=abs(r.y);float f=min(.03+.97*pow(1.-max(dot(n,v),0.),5.),.62);vec3 deep=mix(vec3(.01,.13,.2),vec3(.02,.27,.31),max(dot(n,v),0.));
    vec3 h=normalize(v+uSun);float sp=pow(max(dot(n,h),0.),260.)*9.;gl_FragColor=vec4(mix(deep,skyCol(normalize(r+vec3(0.,.03,0.))),f)+uGlow*sp,1.);}` })); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.6;

  // ---------- camera effects ----------
  const R = { sky: skyMesh, sea, tier: 3, exposure: 1, fog: .006, sunDir: V(0, 1, 0) };
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const quad = new T.Mesh(tri), qs = new T.Scene(), qc = new T.Camera(); quad.frustumCulled = false; qs.add(quad);
  const pass = (u, f) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const u = x => ({ value: x }), PI = u(new T.Matrix4()), IVP = u(new T.Matrix4()), PVP = u(new T.Matrix4()), tD = u(null), px = u(V(0, 0)), EYE = u(V(0, 0, 0));
  const VP = 'uniform mat4 PI;uniform sampler2D tD;vec3 vp(vec2 q){vec4 p=PI*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return p.xyz/p.w;}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
  const VPS = 'uniform vec2 px;' + VP.replace('vec3 vp(vec2 q){', 'vec3 vp(vec2 q){q=(floor(q/px)+.5)*px;'); // sample exact depth pixels
  const pAO = pass({ PI, tD, px, asp: u(1) }, VPS + `uniform float asp;void main(){vec2 v0=(floor(v/px)+.5)*px;vec3 p=vp(v0);if(p.z<-70.){gl_FragColor=vec4(1.,1.,0.,1.);return;}
    vec3 r=vp(v0+vec2(px.x,0.))-p,l=p-vp(v0-vec2(px.x,0.)),t=vp(v0+vec2(0.,px.y))-p,b=p-vp(v0-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
    float rad=min(1.05*asp/-p.z,.22),a0=ign(gl_FragCoord.xy)*6.2832,o=0.;for(int i=0;i<11;i++){float f=(float(i)+.6)/11.,a=a0+float(i)*2.39996;vec3 d=vp(v+vec2(cos(a),sin(a)*1.4)*f*rad)-p;float q=dot(d,d);o+=max(dot(d,n)-.02-.004*-p.z,0.)/(q+.06)*max(0.,1.-q/1.3);}
    gl_FragColor=vec4(clamp(1.-o*2.1/11.,0.,1.),0.,0.,1.);}`);
  const pBl = pass({ PI, tD, tA: u(null), px }, VPS + `uniform sampler2D tA;void main(){float z=vp(v).z,s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=v+(vec2(x,y)+.5)*px*2.;float k=max(.0001,1.-abs(vp(q).z-z)*2.5/(1.+.05*-z));s+=texture2D(tA,q).x*k;w+=k;}gl_FragColor=vec4(s/w);}`);
  // contact shade + fog that glows towards the sun
  const pCo = pass({ PI, tD, tC: u(null), tA: u(null), ao: u(1), fog: u(.006), IVP, EYE, uHor: U.uHor, uTop: U.uTop, uGlow: U.uGlow, uSun: U.uSun }, VP + `uniform sampler2D tC,tA;uniform float ao,fog;uniform mat4 IVP;uniform vec3 EYE,uHor,uTop,uGlow,uSun;void main(){vec3 c=min(texture2D(tC,v).rgb,vec3(60.));float z=texture2D(tD,v).x;
    if(z<1.){vec4 w=IVP*vec4(vec3(v,z)*2.-1.,1.);vec3 d=w.xyz/w.w-EYE;float l=length(d);d/=l;float a=mix(1.,texture2D(tA,v).x,ao),lum=dot(c,vec3(.3,.6,.1));vec3 tint=mix(vec3(a),vec3(a,a*a*.4+a*.6,a*a*.5+a*.5),.35);c*=mix(tint,vec3(1.),smoothstep(.7,2.4,lum)*.75);
      float y0=EYE.y,y1=y0+d.y*l,hf=exp(-max(min(y0,y1),0.)*.06),f=1.-exp(-pow(l*fog,1.25)*hf);float s=max(dot(d,uSun),0.);vec3 fc=mix(uHor,uTop,.3)*.85+uGlow*(pow(s,4.)*.42+pow(s,24.)*.4);c=mix(c,fc,clamp(f,0.,.93));}
    gl_FragColor=vec4(c,1.);}`);
  const pDn = pass({ t: u(null), px: u(V(0, 0)), th: u(0) }, 'uniform sampler2D t;uniform vec2 px;uniform float th;vec3 g(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);c=c/(1.+max(l-6.,0.)*.12);}return c;}void main(){gl_FragColor=vec4(g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625,1.);}');
  const pUp = pass({ t: u(null), px: u(V(0, 0)), k: u(1) }, 'uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*2.;s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/16.*k,1.);}'); pUp.blending = T.AdditiveBlending; pUp.transparent = true;
  // motion blur (camera movement, never the player), bloom, ACES film curve
  const pFi = pass({ PI, tD, tC: u(null), tB: u(null), IVP, PVP, mb: u(0), near: u(9), bl: u(.5), ex: u(1), seed: u(0) }, VP + `uniform sampler2D tC,tB;uniform mat4 IVP,PVP;uniform float mb,near,bl,ex,seed;
    vec3 aces(vec3 c){c*=ex/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
    void main(){vec3 c;if(mb>0.){float z=texture2D(tD,v).x;vec4 w=IVP*vec4(vec3(v,z)*2.-1.,1.);w/=w.w;vec4 q=PVP*w;vec2 m=(v-(q.xy/q.w*.5+.5))*mb;float l=length(m);m*=min(1.,.03/max(l,1e-5))*smoothstep(near+.6,near+4.,-vp(v).z);c=vec3(0.);float j=ign(gl_FragCoord.xy)-.5;for(int i=0;i<7;i++)c+=texture2D(tC,v+m*((float(i)+j)/7.-.45)).rgb;c/=7.;}else c=texture2D(tC,v).rgb;
    c+=texture2D(tB,v).rgb*bl;vec2 e=v-.5;c*=1.-dot(e,e)*.55;c=aces(c);float g=dot(c,vec3(.2126,.7152,.0722));c=clamp(mix(vec3(g),c,1.2),0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(ign(gl_FragCoord.xy+seed)-.5)/170.,1.);}`);
  const pAA = pass({ t: u(null), px }, `uniform sampler2D t;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}void main(){vec3 M=texture2D(t,v).rgb;float a=L(texture2D(t,v+vec2(-1.,-1.)*px).rgb),b=L(texture2D(t,v+vec2(1.,-1.)*px).rgb),c=L(texture2D(t,v+vec2(-1.,1.)*px).rgb),d=L(texture2D(t,v+px).rgb),m=L(M),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));
    if(hi-lo<max(.03,hi*.09)){gl_FragColor=vec4(M,1.);return;}vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078),k=1./(min(abs(g.x),abs(g.y))+r);g=clamp(g*k,-8.,8.)*px;vec3 A=.5*(texture2D(t,v+g*(1./3.-.5)).rgb+texture2D(t,v+g*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,v-g*.5).rgb+texture2D(t,v+g*.5).rgb);float q=L(B);gl_FragColor=vec4(q<lo||q>hi?A:B,1.);}`);
  let ren, rt = {}, W = 0, H = 0, grass, maskRT, envRT; const HF = { type: T.HalfFloatType, depthBuffer: false }, prev = new T.Matrix4(), cur = new T.Matrix4(); let fresh = true;
  const run = (m, to) => { quad.material = m; ren.setRenderTarget(to); ren.render(qs, qc); };
  const TIERS = [{ ratio: .8, taps: 5, grass: 0, map: 1024 }, { ratio: 1, taps: 8, grass: .2, map: 1024 }, { ratio: 1.25, taps: 11, grass: .42, map: 2048, ao: 1 }, { ratio: 1.6, taps: 15, grass: .69, map: 2048, ao: 1, mb: 1 }, { ratio: 2, taps: 16, grass: 1, map: 2048, ao: 1, mb: 1 }];
  R.init = (r, sun) => { ren = r; R.sun = sun; ren.shadowMap.type = T.PCFShadowMap; ren.info.autoReset = true; };
  R.setTier = n => { R.tier = n; const t = TIERS[n]; ren.setPixelRatio(Math.min(devicePixelRatio || 1, t.ratio)); U.uTaps.value = t.taps; if (R.sun.shadow.mapSize.x !== t.map) { R.sun.shadow.mapSize.set(t.map, t.map); R.sun.shadow.map?.dispose(); R.sun.shadow.map = null; } if (grass) grass.geometry.instanceCount = GN * t.grass | 0; };
  R.size = () => {
    const s = ren.getDrawingBufferSize(V(0, 0)); if (s.x === W && s.y === H) return; W = s.x; H = s.y; Object.values(rt).forEach(x => x.dispose()); const h = n => Math.max(2, Math.round(n)), mk = (w, q, o) => new T.WebGLRenderTarget(h(w), h(q), o);
    rt = { a: mk(W, H, { type: T.HalfFloatType, depthTexture: new T.DepthTexture(h(W), h(H), T.UnsignedIntType) }), b: mk(W, H, HF), o1: mk(W / 2, H / 2, { depthBuffer: false }), o2: mk(W / 2, H / 2, { depthBuffer: false }), l: mk(W, H, { depthBuffer: false }) }; for (let i = 0; i < 5; i++) rt['m' + i] = mk(W / (2 << i), H / (2 << i), HF); tD.value = rt.a.depthTexture; px.value.set(1 / W, 1 / H); fresh = true;
  };
  // Golden hour: each place keeps a hint of its own colour in a warm evening sky
  const envScene = new T.Scene(), envSky = new T.Mesh(skyMesh.geometry, skyMesh.material); envSky.frustumCulled = false; envScene.add(envSky);
  R.light = (scene, { sky: [a, b], sun = [-.7, .38, .5], fog = .006, open, exposure = 1 }) => {
    U.uTop.value.set(a).lerp(new T.Color(0x1f6fd0), .72); U.uHor.value.set(b).lerp(new T.Color(0xff9e4a), .66); U.uGnd.value.copy(open ? U.uHor.value : new T.Color(0x6d5a45)); R.sunDir.set(...sun).normalize(); U.uSun.value.copy(R.sunDir); R.fog = fog; R.exposure = exposure;
    U.uDisc.value = 0; const g = new T.PMREMGenerator(ren); envRT?.dispose(); envRT = g.fromScene(envScene, .02, .1, 500); g.dispose(); scene.environment = envRT.texture; U.uDisc.value = 1; fresh = true;
  };
  // grass: thousands of blades around the player, only where the ground is really grass
  const GN = 16000; const maskMat = new T.ShaderMaterial({ vertexShader: 'attribute float mat;attribute vec3 color;varying vec3 c;flat varying float m;void main(){c=color;m=mat;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 c;flat varying float m;void main(){gl_FragColor=vec4(c,abs(m-${idx.grass}.)<.5?1.:0.);}` });
  R.ground = (g, scene) => {
    if (!grass) {
      const P = [], N = [], I = []; for (let b = 0; b < 6; b++) { const a = b * 2.4, x = Math.sin(a) * .16 * (b ? 1 : 0), z = Math.cos(a) * .16 * (b ? 1 : 0), c = Math.cos(a * 1.7), s = Math.sin(a * 1.7), h = .24 + (b * 37 % 10) * .017, o = P.length / 3; for (const [w, y, l] of [[-.028, 0, 0], [.028, 0, 0], [-.02, .55, .05], [.02, .55, .05], [0, 1, .15]]) { P.push(x + w * c + l * s, y * h, z - w * s + l * c); N.push(s, .6, c); } I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4); }
      const q = new T.InstancedBufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); q.setIndex(I); const G = new Float32Array(GN * 4), C = new Float32Array(GN * 3), MM = new Float32Array(GN).fill(idx.grass), c = new T.Color(); let sd = 5; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < GN; i++) { G.set([r(), r(), r(), .55 + r() * .75], i * 4); c.set(0x5f8a26).lerp(new T.Color(0xb3a548), r() * .5); c.toArray(C, i * 3); } q.setAttribute('iG', new T.InstancedBufferAttribute(G, 4)); q.setAttribute('color', new T.InstancedBufferAttribute(C, 3)); q.setAttribute('mat', new T.InstancedBufferAttribute(MM, 1));
      grass = new T.Mesh(q, makeMat('GRASS')); grass.frustumCulled = false; grass.receiveShadow = true; maskRT = new T.WebGLRenderTarget(1024, 1024, { magFilter: T.NearestFilter, minFilter: T.NearestFilter }); U.uMask.value = maskRT.texture; q.instanceCount = GN * TIERS[R.tier].grass | 0;
    }
    if (grass.parent !== scene) scene.add(grass); if (!g) { grass.visible = false; return; }
    const sc = new T.Scene(), cm = new T.OrthographicCamera(-80, 80, 80, -80, .01, 4), par = g.parent, hid = []; cm.position.set(0, .7, 0); cm.up.set(0, 0, -1); cm.lookAt(0, -5, 0); g.traverse(o => { if (o !== g && o.isMesh && (!o.geometry.attributes.mat || o.geometry.isInstancedBufferGeometry)) { if (o.visible) hid.push(o); o.visible = false; } }); g.updateMatrixWorld(true); sc.add(g); sc.overrideMaterial = maskMat; const col = ren.getClearColor(new T.Color()), al = ren.getClearAlpha(); ren.setClearColor(0, 0); ren.setRenderTarget(maskRT); ren.clear(); ren.render(sc, cm); ren.setRenderTarget(null); ren.setClearColor(col, al); hid.forEach(o => o.visible = true); if (par) par.add(g); else sc.remove(g); grass.visible = true;
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  R.render = (scene, cam, dt, near) => {
    const t = TIERS[R.tier]; R.size(); cam.updateMatrixWorld(); ren.setRenderTarget(rt.a); ren.clear(); ren.render(scene, cam); PI.value.copy(cam.projectionMatrixInverse); cur.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); IVP.value.copy(cur).invert(); EYE.value.copy(cam.position); PVP.value.copy(fresh ? cur : prev); prev.copy(cur);
    if (t.ao) { pAO.uniforms.asp.value = cam.projectionMatrix.elements[0] * .5; run(pAO, rt.o1); pBl.uniforms.tA.value = rt.o1.texture; run(pBl, rt.o2); }
    const c = pCo.uniforms; c.tC.value = rt.a.texture; c.tA.value = rt.o2.texture; c.ao.value = t.ao ? 1 : 0; c.fog.value = R.fog; run(pCo, rt.b);
    let s = rt.b; for (let i = 0; i < 5; i++) { const d = rt['m' + i]; pDn.uniforms.t.value = s.texture; pDn.uniforms.px.value.set(1 / s.width, 1 / s.height); pDn.uniforms.th.value = i ? 0 : 1.15; run(pDn, d); s = d; }
    const ac = ren.autoClear; ren.autoClear = false; for (let i = 4; i > 0; i--) { const a = rt['m' + i]; pUp.uniforms.t.value = a.texture; pUp.uniforms.px.value.set(1 / a.width, 1 / a.height); pUp.uniforms.k.value = .85; run(pUp, rt['m' + (i - 1)]); } ren.autoClear = ac;
    const f = pFi.uniforms; f.tC.value = rt.b.texture; f.tB.value = rt.m0.texture; f.bl.value = .16; f.mb.value = t.mb && !calm && !fresh && dt > 0 ? Math.min(.6, .5 * (1 / 60) / dt + .1) : 0; f.near.value = near; f.ex.value = R.exposure; f.seed.value = (f.seed.value + 5.3) % 97; run(pFi, rt.l); pAA.uniforms.t.value = rt.l.texture; run(pAA, null); fresh = false;
  };
  R.cut = () => fresh = true;
  return { MATS, matId, tintFor, makeMat, U, R };
})();
