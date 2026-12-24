// 풍경 도구 — 추리마을과 광장이 같이 쓴다. 그림 파일 없이 코드로: 하늘·산·집·나무·가로등·꼬마전구·눈·연기
import * as THREE from 'three';
import {film} from './film.js';

export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = rng(7);

/* ── 질감 ── */
export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
const dot = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const flake = canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(.5, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
// 널빤지 벽(흰 바탕 — 집마다 색을 곱한다)
const plank = canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) { const v = 205 + R() * 45 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, i * 32, 256, 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, i * 32 + 3, 256, 2);
  for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(0,0,0,${R() * .09})`; g.fillRect(R() * 256, i * 32 + 6 + R() * 22, 30 + R() * 90, 1.5); } } }, [.34, .34]);
const stone = canvasTex(256, 128, g => { g.fillStyle = '#4d4a4c'; g.fillRect(0, 0, 256, 128); for (let y = 0; y < 4; y++) for (let x = -1; x < 6; x++) { const v = 105 + R() * 60 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 6})`; g.beginPath(); g.roundRect(x * 48 + (y % 2) * 24 + 2, y * 32 + 2, 43, 27, 8); g.fill(); } }, [.4, .8]);
// 불 켜진 창 — 안쪽이 밝고 커튼·화분·사람 그림자
const windowTex = [0, 1, 2].map(k => canvasTex(128, 128, g => {
  const r = g.createRadialGradient(64, 50, 4, 64, 60, 90); r.addColorStop(0, '#fff3c4'); r.addColorStop(.45, '#ffc765'); r.addColorStop(1, '#d9762c'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(120,40,20,.75)';
  if (k === 0) { g.beginPath(); g.moveTo(0, 0); g.lineTo(44, 0); g.quadraticCurveTo(30, 70, 0, 100); g.fill(); g.beginPath(); g.moveTo(128, 0); g.lineTo(84, 0); g.quadraticCurveTo(98, 70, 128, 100); g.fill(); }
  if (k === 1) { g.fillStyle = 'rgba(80,38,20,.7)'; g.beginPath(); g.arc(66, 66, 17, 0, 7); g.fill(); g.beginPath(); g.ellipse(66, 118, 34, 38, 0, 0, 7); g.fill(); }
  if (k === 2) { g.fillStyle = 'rgba(60,60,20,.75)'; for (const x of [30, 92]) { g.fillRect(x - 9, 104, 18, 24); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + (i - 2) * 6, 92 - Math.abs(2 - i) * -4, 4, 16, (i - 2) * .35, 0, 7); g.fill(); } } }
}));

/* ── 한 재질로 묶기 — 그리는 횟수를 줄인다 ── */
export function merge(parts) {   // [[geometry, x,y,z, rx,ry,rz, sx,sy,sz, color]]
  const P = [], N = [], U = [], C = []; let col = false; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [g0, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, c] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); g.applyMatrix4(m);
    for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (const v of g.attributes.uv.array) U.push(v);
    const k = new THREE.Color(c ?? 0xffffff), own = c == null && g.attributes.color; if (c != null || own) col = true; if (own) for (const v of own.array) C.push(v); else for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b); g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), BALL = new THREE.SphereGeometry(1, 10, 7);
// 크기에 맞춰 무늬가 늘어나지 않게 — 상자의 uv 를 미터로
function boxM(w, h, d) { const g = B(w, h, d), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { const side = Math.abs(n.getX(i)) > .5; u.setXY(i, u.getX(i) * (side ? d : w), u.getY(i) * h); } return g; }

/* ── 하늘 ── */
export const SKY = {
  night: {top: 0x050a20, mid: 0x14285a, hor: 0x4a6496, stars: 1, aurora: 1, cloud: .12, cloudC: 0x6a7fb0},
  dusk: {top: 0x1c2458, mid: 0x8a4a86, hor: 0xffa268, stars: .5, aurora: 0, cloud: .7, cloudC: 0xff8f78},
  day: {top: 0x3f8fd8, mid: 0x8cc6ee, hor: 0xe6f3f2, stars: 0, aurora: 0, cloud: .9, cloudC: 0xffffff},
  starry: {top: 0x070a26, mid: 0x1c2358, hor: 0x5a4a8a, stars: 1, aurora: 0, cloud: .25, cloudC: 0x6a62a8},
};
export function sky(scene, radius = 180) {
  const u = {top: {value: new THREE.Color()}, mid: {value: new THREE.Color()}, hor: {value: new THREE.Color()}, cc: {value: new THREE.Color()}, st: {value: 1}, au: {value: 1}, cl: {value: 0}, t: {value: 0}, md: {value: new THREE.Vector3(-.42, .2, -1).normalize()}, mk: {value: 1}, a1: {value: new THREE.Vector3(.12, .95, .55)}, a2: {value: new THREE.Vector3(.5, .22, .9)}};
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 20), new THREE.ShaderMaterial({uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 top,mid,hor,cc,md,a1,a2;uniform float st,au,cl,t,mk;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.24,y));c=mix(c,top,smoothstep(.16,.75,y));
if(st>0.){vec3 q=d*95.,i=floor(q);float h=h3(i);if(h>.982){float r=length(fract(q)-.5);c+=st*vec3(.9,.95,1.)*smoothstep(.26,.0,r)*(.45+.55*sin(t*(1.+h*3.)+h*900.))*smoothstep(.03,.2,y)*1.4;}}
if(au>0.){float a=atan(d.x,-d.z);for(int k=0;k<2;k++){float f=float(k),y0=.13+f*.07+.035*sin(a*3.+t*.09+f*2.)+.018*sin(a*8.-t*.16+f);float s=y-y0;float b=s>0.?exp(-s*13.):exp(s*70.);float ray=.3+.9*n2(vec2(a*26.+t*.12,f*9.))*(.5+.5*n2(vec2(a*75.-t*.3,f*5.+t*.1)))+.25*n2(vec2(a*5.,t*.08));c+=au*(.42-f*.16)*b*ray*mix(a1,a2,clamp(s*7.,0.,1.))*smoothstep(-.35,.35,cos(a-.3+f*.6));}}
if(cl>0.){vec2 p=d.xz/(d.y+.16)*1.3+vec2(t*.012,0.);float n=n2(p*1.1)*.55+n2(p*2.4)*.3+n2(p*5.)*.15;c=mix(c,cc,smoothstep(.5,.8,n)*cl*smoothstep(.02,.2,y));}
float m=dot(d,md);c+=mk*(smoothstep(.99958,.99968,m)*vec3(1.05,1.,.88)+pow(max(m,0.),900.)*vec3(.26,.28,.34)+pow(max(m,0.),26.)*vec3(.05,.06,.1));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})); m.renderOrder = -10; m.frustumCulled = false; scene.add(m);
  return {mesh: m, u, set(p) { const s = SKY[p]; u.top.value.setHex(s.top); u.mid.value.setHex(s.mid); u.hor.value.setHex(s.hor); u.cc.value.setHex(s.cloudC); u.st.value = s.stars; u.au.value = s.aurora; u.cl.value = s.cloud; u.mk.value = p === 'day' ? 0 : 1; },
    tick(t, cam) { u.t.value = t; m.position.copy(cam.position); }};
}

/* ── 먼 산 — 겹겹이 두 줄, 꼭대기는 눈 ── */
export function mountains(scene, {r = 105, h = 17, low = 0x2b4170, high = 0xb9cbee, seed = 3} = {}) {
  const out = []; for (const [k, rr, hh] of [[0, r * 1.18, h * 1.35], [1, r, h * .8]]) {
    const n = 150, P = [], C = [], I = [], a = new THREE.Color(low).lerp(new THREE.Color(high), k ? 0 : .22), b = new THREE.Color(high).lerp(new THREE.Color(low), k ? .35 : .15), Rn = rng(seed + k), ph = [Rn() * 9, Rn() * 9, Rn() * 9];
    for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, saw = Math.abs((i * .37 + ph[0]) % 2 - 1), y = hh * (.38 + .3 * Math.sin(t * 5 + ph[1]) * Math.sin(t * 3 + ph[2]) + .34 * saw + .1 * Math.sin(i * 1.9));
      const x = Math.sin(t) * rr, z = Math.cos(t) * rr; for (const [yy, c] of [[-2, a], [y * .55, a.clone().lerp(b, .25)], [y, b]]) { P.push(x, yy, z); C.push(c.r, c.g, c.b); }
      if (i < n) { const o = i * 3; for (const j of [0, 1]) I.push(o + j, o + j + 1, o + j + 3, o + j + 1, o + j + 4, o + j + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, fog: false, toneMapped: false})); m.renderOrder = -9 + k; m.material.depthWrite = false; scene.add(m); out.push(m);
  } return out;
}

/* ── 집 — 앞(+z)을 보는 채로 만들고 돌려 세운다 ── */
export function signTex(text, bg = '#3a2417', fg = '#ffe9bd') { return canvasTex(512, 112, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.globalAlpha = .55; g.lineWidth = 4; g.strokeRect(9, 9, w - 18, h - 18); g.globalAlpha = 1; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 62; do g.font = `${s -= 2}px Sunflower,"Malgun Gothic",sans-serif`; while (g.measureText(text).width > w - 50); g.fillText(text, w / 2, h / 2 + 4); }); }
const DOORS = [0x8c2f24, 0x2c5a52, 0x2f4a7c, 0x8a5a1e, 0x5c3560];
export function house({x, z, w = 9, h = 6, d = 7, color = 0xcfa77b, name = '', back = false, seed = 1, snowy = true}) {
  const Rn = rng(seed * 97 + 11), g = new THREE.Group(); g.position.set(x, 0, z); if (back) g.rotation.y = Math.PI;
  const L = o => new THREE.MeshLambertMaterial(o), M = {wall: L({map: plank, color}), base: L({map: stone}), trim: L({vertexColors: true}), snow: L({color: 0xf4f7ff, emissive: 0x1c2744})};
  const small = w < 7, rh = w * (small ? .42 : .4), ov = .7, wall = [[boxM(w, h, d), 0, h / 2, 0]], trim = [], snow = [], wood = 0x4a2f20, light = 0xe9dcc4;
  { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rh)]); wall.push([new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}), 0, h, -d / 2]); }
  // 지붕 — 어두운 판 위에 두툼한 눈
  const sl = Math.hypot(w / 2 + ov, rh * (w / 2 + ov) / (w / 2)), an = Math.atan2(rh, w / 2);
  for (const s of [-1, 1]) { const cx = s * (w / 2 + ov) / 2, cy = h + rh - rh * (w / 2 + ov) / w; trim.push([B(sl, .2, d + 1.3), cx, cy + .1, 0, 0, 0, -s * an, 1, 1, 1, 0x54382a]);
    if (snowy) { snow.push([B(sl - .12, .36, d + 1.1), cx + s * Math.sin(an) * .28, cy + .1 + Math.cos(an) * .28, 0, 0, 0, -s * an]);
      for (let i = 0; i < 9; i++) snow.push([BALL, s * (w / 2 + ov - .12), h - rh * ov / (w / 2) + .26, (i / 8 - .5) * (d + .9), 0, 0, 0, .3 + Rn() * .14, .2 + Rn() * .12, .42 + Rn() * .2]);
      for (let i = 0; i < 10; i++) trim.push([new THREE.ConeGeometry(.055, .35 + Rn() * .5, 5), s * (w / 2 + ov - .05), h - rh * ov / (w / 2) - .22, (i / 9 - .5) * (d + 1), Math.PI, 0, 0, 1, 1, 1, 0xcfe4ff]); } }
  if (snowy) { snow.push([new THREE.CylinderGeometry(.34, .34, d + 1.1, 8), 0, h + rh + .2, 0, Math.PI / 2]); }
  // 모서리 기둥·처마 밑 띠
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) trim.push([B(.26, h, .26), sx * w / 2, h / 2, sz * d / 2, 0, 0, 0, 1, 1, 1, light]);
  for (const s of [-1, 1]) trim.push([B(w + .2, .24, .16), 0, h, s * (d / 2 + .04), 0, 0, 0, 1, 1, 1, light]);
  // 창과 문
  const glowG = [[], [], []], win = (px, py, pz, ry, s = 1) => { const k = Rn() * 3 | 0, W = 1.35 * s, H = 1.3 * s, c = Math.cos(ry), n = Math.sin(ry), at = (a, b, o) => [px + a * c + o * n, py + b, pz - a * n + o * c];
    glowG[k].push([new THREE.PlaneGeometry(W, H), ...at(0, 0, .05), 0, ry]);
    for (const [a, b, ww, hh] of [[0, H / 2, W + .3, .15], [0, -H / 2, W + .3, .15], [-W / 2, 0, .15, H], [W / 2, 0, .15, H], [0, 0, .07, H], [0, 0, W, .07]]) trim.push([B(ww, hh, .16), ...at(a, b, .06), 0, ry, 0, 1, 1, 1, light]);
    if (snowy) snow.push([BALL, ...at(0, -H / 2 + .12, .14), 0, ry, 0, W * .56, .12, .2]); };
  const f = d / 2, tall = h >= 5;
  if (small) { win(0, h * .52, f, 0, .95); win(0, h * .52, -f, Math.PI, .8); }
  else { const dc = DOORS[Rn() * DOORS.length | 0];
    trim.push([B(1.6, 2.5, .14), 0, 1.25, f + .03, 0, 0, 0, 1, 1, 1, light], [B(1.25, 2.3, .2), 0, 1.15, f + .05, 0, 0, 0, 1, 1, 1, dc], [BALL, .42, 1.1, f + .2, 0, 0, 0, .07, .07, .07, 0xf0c050], [B(2.2, .22, .9), 0, .11, f + .4, 0, 0, 0, 1, 1, 1, 0x77706c]);
    trim.push([new THREE.TorusGeometry(.3, .1, 7, 16), 0, 1.75, f + .2, 0, 0, 0, 1, 1, 1, 0x2f6a40], [BALL, 0, 1.47, f + .3, 0, 0, 0, .09, .09, .09, 0xd8392b]);   // 문에 건 화환
    for (const s of [-1, 1]) { win(s * w * .3, 1.75, f, 0); if (tall) win(s * w * .3, h * .76, f, 0, .8); win(s * w * .24, tall ? h * .58 : h * .5, -f, Math.PI); win(s * w / 2, tall ? h * .5 : h * .5, 0, s * Math.PI / 2); }
    if (tall) { const n = 9, aw = w * .92; for (let i = 0; i < n; i++) trim.push([B(aw / n, .1, 1.25), (i - (n - 1) / 2) * aw / n, 2.95, f + .55, .42, 0, 0, 1, 1, 1, i % 2 ? 0xf3ead8 : dc]); }
    win(0, h + rh * .4, f, 0, .62); }
  if (name && !back) { const sw = Math.min(w * .62, 5.2), sm = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * 112 / 512), M.sign = new THREE.MeshBasicMaterial({map: signTex(name)})); const sy = small ? h + .35 : tall ? 3.75 : h - .1; sm.position.set(0, sy, f + .27); g.add(sm); trim.push([B(sw + .2, sw * 112 / 512 + .2, .14), 0, sy, f + .17, 0, 0, 0, 1, 1, 1, wood]); }
  // 굴뚝
  let chimney = null; if (!small) { const cx = w * .26, cy = h + rh * .72; wall.push([boxM(.9, 2.1, .9), cx, cy, -d * .18]); trim.push([B(1.1, .2, 1.1), cx, cy + 1.05, -d * .18, 0, 0, 0, 1, 1, 1, 0x3a3034]); if (snowy) snow.push([BALL, cx, cy + 1.17, -d * .18, 0, 0, 0, .56, .16, .56]); chimney = [x + (back ? -cx : cx), cy + 1.4, z + (back ? 1 : -1) * d * .18]; }
  // 벽 밑 쌓인 눈
  if (snowy) for (let i = 0; i < 16; i++) { const s = i % 4, a = Rn() * .92 - .46; const p = s === 0 ? [w * a, f + .15] : s === 1 ? [w * a, -f - .15] : [(s === 2 ? 1 : -1) * (w / 2 + .15), d * a]; if (s === 0 && Math.abs(p[0]) < 1.5) continue; snow.push([BALL, p[0], .05, p[1], 0, 0, 0, .6 + Rn() * .7, .28 + Rn() * .3, .5 + Rn() * .4]); }
  const put = (parts, m, sh = true) => { const o = new THREE.Mesh(merge(parts), m); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
  put(wall, M.wall); put([[boxM(w + .24, .7, d + .24), 0, .35, 0]], M.base, false); put(trim, M.trim); if (snow.length) put(snow, M.snow);
  glowG.forEach((p, k) => { if (p.length) { M['g' + k] = new THREE.MeshBasicMaterial({map: windowTex[k], color: new THREE.Color(1.25, 1.2, 1.1)}); const o = put(p, M['g' + k], false); o.receiveShadow = false; } });
  return {g, mats: Object.values(M), chimney, top: h + rh};
}
// 창에서 바닥으로 새어 나온 빛 — 등을 더 달지 않고 밝은 얼룩으로
export function pool(scene, x, z, w, d, color = 0xffa650, o = .5) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: dot, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); m.rotation.x = -Math.PI / 2; m.position.set(x, .035, z); m.renderOrder = 1; scene.add(m); return m; }

/* ── 땅 — 높낮이 함수 f(x,z) 로 눈밭·모래 언덕·섬을 만든다. col(x,z,y) 로 자리마다 색 ── */
export function terrain(scene, {w = 220, d = 220, seg = 110, f, color = 0xffffff, col, map} = {}) {
  const g = new THREE.PlaneGeometry(w, d, seg, seg); g.rotateX(-Math.PI / 2); const p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = f(x, z); p.setY(i, y + .01); if (col) { const k = new THREE.Color(col(x, z, y)); C.push(k.r, k.g, k.b); } }
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({color, map: map || null, vertexColors: !!col})); m.receiveShadow = true; scene.add(m); return m;
}
// 걷는 네모(w×d) 안은 평평하고 밖으로 갈수록 1 이 되는 값
export const outside = (x, z, w, d, soft = 12) => { const q = Math.hypot(Math.max(0, Math.abs(x) - w / 2), Math.max(0, Math.abs(z) - d / 2)) / soft, k = Math.min(1, q); return k * k * (3 - 2 * k); };

/* ── 물 — 잔물결과 달빛 길. foam:[rx,rz] 면 그 둘레에 흰 물거품 ── */
export function water(scene, geo, {y = 0, x = 0, z = 0, c1 = 0x0a2440, c2 = 0x2a6a94, fog = 0x2a3a66, scale = 1, glint = 1, foam = null} = {}) {
  const u = {t: {value: 0}, c1: {value: new THREE.Color(c1)}, c2: {value: new THREE.Color(c2)}, fc: {value: new THREE.Color(fog)}, s: {value: scale}, gl: {value: glint}, fo: {value: new THREE.Vector2(...(foam || [0, 0]))}, of: {value: new THREE.Vector2()}};   // of = 흘러간 만큼
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({uniforms: u, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 w;uniform float t,s,gl;uniform vec3 c1,c2,fc;uniform vec2 fo,of;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(w.xz-of)*s;float d=distance(cameraPosition.xz,w.xz);float a=n2(p*vec2(.35,.8)+vec2(t*.25,t*.18)),b=n2(p*vec2(.9,2.1)-vec2(t*.4,t*.22)),e=n2(p*vec2(2.2,5.)+vec2(t*.5,-t*.35));float n=a*.5+b*.32+e*.18;
vec3 c=mix(c1,c2,smoothstep(.35,.75,n));c+=c2*.55*smoothstep(.66,.74,n);
vec2 dir=normalize(w.xz-cameraPosition.xz);float m=dot(dir,normalize(vec2(-.42,-1.)));c+=gl*vec3(.95,.95,.85)*pow(max(m,0.),170.)*smoothstep(.52,.7,b*.55+e*.45)*smoothstep(3.,26.,d)*.9;
if(fo.x>0.){float q=pow(pow(abs(w.x)/fo.x,5.)+pow(abs(w.z)/fo.y,5.),.2)-1.;float k=q-.05-.035*sin(t*.9+a*7.);c=mix(c,vec3(.72,.82,.9),smoothstep(.07,0.,abs(k))*smoothstep(.3,.6,b*.6+e*.4)*.85);}
c=mix(c,fc,smoothstep(24.,150.,d));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})); m.position.set(x, y, z); scene.add(m); return {m, u, tick(t) { u.t.value = t; }};
}

/* ── 모닥불 불꽃 — 빛나는 점들이 피어오른다(돌·장작은 장소가 둔다) ── */
export function fire(scene, x, z, {y = .2, h = 2.1, r = .5, n = 110} = {}) {
  const N = n + 14, p = new Float32Array(N * 3), c = new Float32Array(N * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({map: dot, size: .8, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); m.frustumCulled = false; scene.add(m); pool(scene, x, z, 7, 7, 0xff8a3a, .5);
  return {tick(t, k = 1) { for (let i = 0; i < N; i++) { const sp = i >= n, s = (i * .7548777) % 1, q = (t * (sp ? .35 : .85 + s * .5) + i * .618034) % 1, a = i * 2.4, rr = r * Math.sqrt(s) * (1 - q * .85), H = sp ? h * 2.1 : h * (.55 + .45 * (1 - s));
    p[i * 3] = x + Math.cos(a) * rr + Math.sin(t * 5 + i) * .06 * q + (sp ? Math.sin(t + i) * .5 * q : 0); p[i * 3 + 1] = y + q * H * k; p[i * 3 + 2] = z + Math.sin(a) * rr;
    const v = sp ? (1 - q) * .5 : Math.min(1, q * 6) * (1 - q) * .55; c[i * 3] = v; c[i * 3 + 1] = v * (.62 - q * .45); c[i * 3 + 2] = v * (.2 - q * .19); } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }};
}

/* ── 빛 덩이(빌보드)와 부드러운 점 무늬 ── */
export const dotTex = dot;
// 가장자리 티가 안 나게 끝까지 스르르 사라지는 빛
export const softTex = canvasTex(128, 128, g => { const k = g.createRadialGradient(64, 64, 0, 64, 64, 63); for (let i = 0; i <= 10; i++) k.addColorStop(i / 10, `rgba(255,255,255,${(Math.pow(1 - i / 10, 2.4)).toFixed(3)})`); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
// 뭉게뭉게한 연기 덩이 — 아래가 어둡고 위가 밝다
export const puffTex = canvasTex(128, 128, g => { const r = rng(8), L = []; for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 34; L.push([64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 13 + r() * 13]); } L.sort((a, b) => b[1] - a[1]); for (const [x, y, s] of L) { const v = 235 - (y - 25) * 1.5 | 0, q = g.createRadialGradient(x - s * .2, y - s * .3, 0, x, y, s); q.addColorStop(0, `rgba(${v + 20},${v + 20},${v + 20},.95)`); q.addColorStop(.6, `rgba(${v},${v},${v},.7)`); q.addColorStop(1, `rgba(${v - 40},${v - 40},${v - 40},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } });
export function glow(scene, x, y, z, size, color, o = .5) { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: dot, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); return s; }

/* ── 용암 줄기 — pts [[x,y,z,반너비]…] 를 따라 흐른다. len(0~1) 만큼만 보인다 ── */
export function lava(scene, pts) {
  const P = [], Q = [], K = [], I = []; let L = 0; pts.forEach(([x, y, z, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], tz = b[2] - a[2], h = Math.hypot(tx, tz) || 1; if (i) L += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1], z - pts[i - 1][2]);
    for (const s of [-1, 1]) { P.push(x - tz / h * w * s, y, z + tx / h * w * s); Q.push(s, L); K.push(i / (pts.length - 1)); } if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 2)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
  const u = {t: {value: 0}, len: {value: 1}}, m = new THREE.Mesh(g, new THREE.ShaderMaterial({uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec2 q;attribute float k;varying vec2 v;varying float j;void main(){v=q;j=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;varying float j;uniform float t,len;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){if(j>len)discard;float n=n2(vec2(v.x*1.8,v.y*.9-t*.55))*.6+n2(vec2(v.x*4.,v.y*2.3-t*.9))*.4,e=1.-abs(v.x)-n2(vec2(v.y*1.4,3.))*.35;if(e<0.)discard;float h=clamp(smoothstep(.1,.8,n*.75+e*.45)*(1.1-.4*j),0.,1.);
vec3 c=mix(vec3(.16,.015,.01),vec3(1.5,.24,.02),h);c=mix(c,vec3(2.3,1.25,.3),smoothstep(.68,1.,h));gl_FragColor=vec4(c,smoothstep(0.,.2,e)*smoothstep(0.,.08,len-j+.02));
#include <colorspace_fragment>
}`})); m.frustumCulled = false; m.renderOrder = 1; scene.add(m);
  return {m, set len(v) { u.len.value = v; }, tick(t) { u.t.value = t; }};
}

/* ── 강 건너 빌딩 줄 — 낮엔 유리 건물, set(1) 이면 창에 불이 들어온다 ── */
export function skyline(scene, {x0 = -90, x1 = 90, z = -62, rows = 3, low = 6, high = 24, seed = 5} = {}) {
  const Rn = rng(seed), P = [], cell = night => canvasTex(256, 256, g => { const q = rng(9); g.fillStyle = night ? '#000' : '#c9d2da'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = q(), c = q(); g.fillStyle = night ? (k < .48 ? '#05070c' : ['#ffcf7a', '#ffb454', '#ffe6b0', '#bcd8ff'][c * 4 | 0]) : `rgb(${110 + k * 50 | 0},${142 + k * 50 | 0},${170 + k * 50 | 0})`; g.fillRect(x * 32 + 5, y * 32 + 6, 22, 20); } }, [1 / 13, 1 / 13]);
  for (let r = 0; r < rows; r++) for (let x = x0 + Rn() * 4; x < x1;) { const w = 4 + Rn() * 5, d = 5, h = (low + Rn() * Rn() * (high - low)) * (1 + r * .25), g = boxM(w, h, d), u = g.attributes.uv, N = g.attributes.normal; for (let k = 0; k < u.count; k++) if (Math.abs(N.getY(k)) > .5) u.setXY(k, .02, .02); P.push([g, x + w / 2, h / 2 - .6, z - r * 9, 0, 0, 0, 1, 1, 1, new THREE.Color().setHSL(.07 + Rn() * .5, .12, .62 + Rn() * .26)]); x += w + .4 + Rn() * 2.4; }
  const m = new THREE.Mesh(merge(P), new THREE.MeshLambertMaterial({map: cell(false), emissiveMap: cell(true), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true})); m.frustumCulled = false; scene.add(m); return {m, set(k) { m.material.emissiveIntensity = k; }};
}

/* ── 야자 잎 하나 — 뿌리에서 +z 로 뻗다가 처진다 ── */
export function frond(len = 2.4, w = .8, droop = 1.1) {
  const g = new THREE.PlaneGeometry(w, len, 6, 9); g.rotateX(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getZ(i) / len + .5, side = p.getX(i) / (w / 2), ww = Math.sin(Math.min(1, k * 1.05 + .08) * Math.PI) * .9 + .1, cutE = Math.abs(side) > .9 && (i / 7 | 0) % 2 ? .72 : 1; p.setXYZ(i, side * w / 2 * ww * cutE, k * .35 - k * k * droop - Math.abs(side) * .16 * ww, k * len * .95); } g.computeVertexNormals(); return g;
}

/* ── 밤 도시 — 둘레에 선 건물들, 창마다 불이 켜졌다 꺼졌다 ── */
export function city(scene, {r0 = 34, r1 = 90, n = 90, base = 0, low = 10, high = 34, seed = 4, tint = 1} = {}) {
  const Rn = rng(seed), P = [], tex = canvasTex(256, 256, g => { g.fillStyle = '#1b2140'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = Rn(); g.fillStyle = k < .42 ? '#262e54' : k < .8 ? ['#ffcf7a', '#ffb454', '#ffe6b0'][Rn() * 3 | 0] : k < .92 ? '#9fc4ff' : '#4a4a70'; g.fillRect(x * 32 + 8, y * 32 + 7, 16, 18); } }, [1 / 14, 1 / 14]);
  for (let i = 0; i < n; i++) { const a = i * 2.39996, r = r0 + (r1 - r0) * Math.sqrt(i / n), w = 5 + Rn() * 6, d = 5 + Rn() * 6, h = low + Rn() * (high - low), g = boxM(w, h, d), u = g.attributes.uv, N = g.attributes.normal;
    for (let k = 0; k < u.count; k++) if (Math.abs(N.getY(k)) > .5) u.setXY(k, .1, .1);   // 지붕에는 창이 없다
    P.push([g, Math.sin(a) * r, base + h / 2, Math.cos(a) * r, 0, a, 0, 1, 1, 1, new THREE.Color().setHSL(.62 + Rn() * .1, .2, .5 + Rn() * .3)]); }
  const m = new THREE.Mesh(merge(P), new THREE.MeshBasicMaterial({map: tex, vertexColors: true, color: new THREE.Color(tint, tint, tint)})); m.frustumCulled = false; scene.add(m); return m;
}

/* ── 나무 ── */
export function pines(scene, spots, {snowy = true, green = 0x2c5a4c} = {}) {
  const parts = [[new THREE.CylinderGeometry(.22, .3, 1.2, 6), 0, .6, 0, 0, 0, 0, 1, 1, 1, 0x4a3426]], G = new THREE.Color(green);
  for (let i = 0; i < 4; i++) { const r = 1.75 - i * .38, y = 1.7 + i * 1.12; parts.push([new THREE.ConeGeometry(r, 1.9, 9), 0, y, 0, 0, i, 0, 1, 1, 1, G.clone().multiplyScalar(.8 + i * .12)]); if (snowy) parts.push([new THREE.ConeGeometry(r * .8, 1.42, 9), 0, y + .3, 0, .03, i + .4, 0, 1, 1, 1, 0xeaf1ff]); }
  return instances(scene, merge(parts), spots);
}
export function roundTrees(scene, spots, colors = [0x4f8a4a, 0x6aa352, 0x3f7a4e]) {
  const parts = [[new THREE.CylinderGeometry(.16, .26, 2, 7), 0, 1, 0, 0, 0, 0, 1, 1, 1, 0x5a4030]], Rn = rng(5), S = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = i ? .85 : 0; parts.push([S, Math.cos(a) * r, 2.9 + (i % 3) * .55, Math.sin(a) * r, i, i, 0, 1 + Rn() * .3, .9 + Rn() * .25, 1 + Rn() * .3, colors[i % colors.length]]); }
  return instances(scene, merge(parts), spots);
}
export function instances(scene, geo, spots) { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({vertexColors: true, flatShading: true}), spots.length), o = new THREE.Object3D(); m.castShadow = m.receiveShadow = true;
  spots.forEach(([x, z, s = 1, r = 0, y = 0], i) => { o.position.set(x, y, z); o.rotation.y = r; o.scale.set(s, s * (1 + Math.sin(i * 7) * .12), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); scene.add(m); m.frustumCulled = false; return m; }

/* ── 우림 나무갓 — 울퉁불퉁한 잎 덩어리 하나(반지름 1쯤) ── */
export function canopy(seed = 1, colors = [0x3f8a45, 0x5aa655, 0x2f6e3a, 0x78b84e]) {
  const Rn = rng(seed), g = new THREE.IcosahedronGeometry(1, 1), P = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = Math.sqrt(i / 9) * .78; P.push([g, Math.cos(a) * r, .3 - r * r * .5 + Rn() * .12, Math.sin(a) * r, i, i * 2, 0, .36 + Rn() * .14, .28 + Rn() * .12, .36 + Rn() * .14, colors[i % colors.length]]); } return merge(P);
}
/* ── 야자나무 한 그루 ── */
export function palm(h = 5) {
  const P = []; for (let i = 0; i < 6; i++) P.push([new THREE.CylinderGeometry(.13 - i * .008, .16 - i * .008, h / 6 + .04, 7), Math.sin(i * .28) * .5, h / 6 * (i + .5), 0, 0, 0, -.1, 1, 1, 1, i % 2 ? 0x8a6a48 : 0x7a5c3e]);
  const f = frond(2.6, .85, 1.2); for (let i = 0; i < 9; i++) P.push([f, .55, h, 0, (i % 3) * -.16, i * .698, 0, 1, 1, 1, [0x4a9a48, 0x3a8440, 0x68b050][i % 3]]); return merge(P);
}
/* ── 바위산 하나 — 능선이 갈라지고, 완만한 곳에만 눈이 쌓인다. haze 색으로 fade 만큼 멀어 보인다 ── */
export function crag(scene, x, z, {r = 50, h = 40, seed = 1, seg = 60, rock = 0x5c6274, snow = 0xf6f9ff, line = .12, steep = .68, haze = 0xb4d0ea, fade = .25, y = -2} = {}) {
  const Rn = rng(seed), T = Array.from({length: 1024}, Rn), at = (i, j) => T[((i & 31) + (j & 31) * 32)], n2 = (a, b) => { const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  let g = new THREE.PlaneGeometry(r * 2, r * 2, seg, seg); g.rotateX(-Math.PI / 2); let p = g.attributes.position; const k = 7 / r;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), d = Math.hypot(a, b) / r, rg = (1 - Math.abs(2 * n2(a * k * .5 + 9, b * k * .5 + 3) - 1)) * .55 + (1 - Math.abs(2 * n2(a * k + 5, b * k) - 1)) * .3 + n2(a * k * 2.3, b * k * 2.3) * .15; p.setY(i, d >= 1 ? 0 : h * Math.pow(1 - d, 1.2) * (1 - Math.min(1, d * 3.2) * .72 * (1 - rg))); }
  g = g.toNonIndexed(); g.computeVertexNormals(); p = g.attributes.position; const N = g.attributes.normal, C = [], R0 = new THREE.Color(rock), S0 = new THREE.Color(snow), H0 = new THREE.Color(haze), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { const yy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3 / h, on = yy > line && N.getY(i) > steep - yy * .22; c.copy(on ? S0 : R0); if (!on) c.multiplyScalar(.85 + Rn() * .3); c.lerp(H0, Math.min(1, fade + (1 - yy) * fade)); for (let q = 0; q < 3; q++) C.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors: true, flatShading: true, fog: false})); m.position.set(x, y, z); scene.add(m); return m;
}
/* ── 부드러운 얼룩 값 0~1 ── */
export function noise2(seed = 1) { const Rn = rng(seed), T = Array.from({length: 4096}, Rn), at = (i, j) => T[(i & 63) + (j & 63) * 64]; return (a, b) => { const i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }; }
/* ── 살아 있는 몸통 — pts [[x,y,z,굵기]…] 를 부드럽게 잇는다. col(길이 0~1, 위쪽 -1~1, 무작위) 로 등·배 색. 재질은 DoubleSide ── */
export function limb(pts, {n = 12, seg, ref = [1, 0, 0], e = 1, col, seed = 1} = {}) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), L = pts.length - 1, m = seg || L * 5, P = [], U = [], C = [], I = [], X0 = new THREE.Vector3(...ref), Rn = rng(seed), k = new THREE.Color(), rr = i => pts[Math.max(0, Math.min(L, i))][3];
  for (let i = 0; i <= m; i++) { const t = i / m, c = cv.getPoint(t), T = cv.getTangent(t), N = T.clone().cross(X0).normalize(), X = N.clone().cross(T), q = Math.min(L - 1e-6, t * L), j = Math.floor(q), f = q - j, a = rr(j - 1), b = rr(j), d = rr(j + 1), g = rr(j + 2), r = Math.max(0, .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - g) * f * f + (3 * b - a - 3 * d + g) * f * f * f));
    for (let h = 0; h <= n; h++) { const w = h / n * Math.PI * 2, x = Math.cos(w) * r * e, y = Math.sin(w) * r; P.push(c.x + X.x * x + N.x * y, c.y + X.y * x + N.y * y, c.z + X.z * x + N.z * y); U.push(h / n, t); if (col) { k.set(col(t, Math.sin(w), Rn())); C.push(k.r, k.g, k.b); } if (i < m && h < n) { const o = i * (n + 1) + h; I.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* ── 기와지붕 — 가로 w·세로 d·높이 h, 처마 끝이 들린다. geo 는 GIWA 재질로, ridge 는 merge 조각(용마루·추녀마루) ── */
export const giwaTex = () => canvasTex(128, 128, g => { for (let i = 0; i < 4; i++) { const k = g.createLinearGradient(i * 32, 0, i * 32 + 32, 0); k.addColorStop(0, '#5a5a5a'); k.addColorStop(.18, '#8a8a8a'); k.addColorStop(.5, '#ffffff'); k.addColorStop(.82, '#8a8a8a'); k.addColorStop(1, '#5a5a5a'); g.fillStyle = k; g.fillRect(i * 32, 0, 32, 128); } g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < 4; y++) g.fillRect(0, y * 32, 128, 4); }, [1, 1]);
export function giwa(w, d, h, {lift = .7, ridge = 0x2a3436} = {}) {
  const f = (u, v) => { const k = Math.min((1 - Math.abs(u)) * w / 2, (1 - Math.abs(v)) * d / 2) / (d / 2); return h * k * (.45 + .55 * k) + lift * Math.pow(Math.abs(u), 6) * Math.pow(Math.abs(v), 4); };
  let g = new THREE.PlaneGeometry(w, d, 44, 20); g.rotateX(-Math.PI / 2); let p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i) / w * 2, p.getZ(i) / d * 2)); g.computeVertexNormals(); g = g.toNonIndexed(); p = g.attributes.position; const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 3) { const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, fr = d / 2 - Math.abs(cz) <= w / 2 - Math.abs(cx); for (let q = i; q < i + 3; q++) fr ? uv.setXY(q, p.getX(q) * .8, p.getZ(q) * .8) : uv.setXY(q, p.getZ(q) * .8, p.getX(q) * .8); }
  const L = (w - d) / 2, R = [], line = (a, b, n, r) => R.push([limb(Array.from({length: n + 1}, (_, i) => { const u = a[0] + (b[0] - a[0]) * i / n, v = a[1] + (b[1] - a[1]) * i / n; return [u * w / 2, f(u, v) + r * .7, v * d / 2, r]; }), {n: 7, ref: [0, 1, .01]}), 0, 0, 0, 0, 0, 0, 1, 1, 1, ridge]);
  for (const e of [-1, 1]) { for (const q of [-1, 1]) line([e * L / (w / 2), 0], [e * .985, q * .97], 9, .15); R.push([new THREE.ConeGeometry(.28, .9, 6), e * L, h + .5, 0, 0, 0, -e * .45, 1, 1, .6, ridge]); }
  R.push([new THREE.BoxGeometry(L * 2 + .3, .5, .34), 0, h + .16, 0, 0, 0, 0, 1, 1, 1, ridge]); return {geo: g, ridge: R};
}
/* ── 단청 — 가로로 이어지는 처마 밑 무늬 ── */
export const dancheong = () => canvasTex(256, 64, g => { g.fillStyle = '#1f7a68'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#c23a28'; g.fillRect(0, 0, 256, 7); g.fillRect(0, 57, 256, 7); g.fillStyle = '#f2ead0'; g.fillRect(0, 7, 256, 2); g.fillRect(0, 55, 256, 2); for (const x of [64, 192]) ['#f2ead0', '#d8482e', '#f0b23a', '#2a58a8', '#f2ead0', '#d8482e'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); for (let a = 0; a <= 48; a++) { const t = a / 48 * 6.283, r = (22 - i * 3.6) * (1 + (i < 4 ? .13 * Math.cos(t * 8) : 0)); g.lineTo(x + Math.cos(t) * r, 32 + Math.sin(t) * r); } g.fill(); }); for (const x of [0, 128, 256]) ['#f0b23a', '#2a58a8', '#f2ead0', '#c23a28'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); const r = 30 - i * 7; g.moveTo(x - r, 32); g.lineTo(x, 32 - r * .74); g.lineTo(x + r, 32); g.lineTo(x, 32 + r * .74); g.fill(); }); }, [1, 1]);
/* ── 낮게 깔린 안개·구름 띠 ── spots: [[x,y,z,너비]] */
export function haze(scene, spots, color = 0xffffff, o = .4) { const L = spots.map(([x, y, z, w]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({map: dot, color, transparent: true, opacity: o, depthWrite: false, fog: false})); m.position.set(x, y, z); m.scale.set(w, w * .2, 1); scene.add(m); return {m, x}; }); return {L, tick(t) { L.forEach((q, i) => { q.m.position.x = q.x + Math.sin(t * .05 + i) * 6; }); }}; }
/* ── 젖은 바닥 비침 — 물건들을 바닥 아래로 뒤집어 한 벌 더 둔다(바닥이 조금 비쳐야 보인다) ── */
export function mirror(parent, objs) { const r = new THREE.Group(); r.scale.y = -1; for (const o of objs) { const c = o.clone(); c.traverse(q => { q.castShadow = q.receiveShadow = false; }); r.add(c); } parent.add(r); return r; }

/* ── 가로등(등 하나씩) ── */
export function lamps(scene, spots, {snowy = true, intensity = 30, dist = 17, light = true} = {}) {
  const iron = [], glass = [], snow = []; const lights = [];
  for (const [x, z] of spots) { const I = 0x1d2530; iron.push([new THREE.CylinderGeometry(.09, .13, 3.6, 8), x, 1.8, z, 0, 0, 0, 1, 1, 1, I], [new THREE.CylinderGeometry(.24, .3, .4, 8), x, .2, z, 0, 0, 0, 1, 1, 1, I], [new THREE.CylinderGeometry(.2, .1, .2, 6), x, 3.65, z, 0, 0, 0, 1, 1, 1, I], [new THREE.ConeGeometry(.46, .38, 6), x, 4.5, z, 0, 0, 0, 1, 1, 1, I]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; iron.push([B(.035, .62, .035), x + Math.cos(a) * .27, 4.03, z + Math.sin(a) * .27, 0, 0, 0, 1, 1, 1, I]); }
    glass.push([new THREE.CylinderGeometry(.26, .19, .56, 6), x, 4.02, z]); if (snowy) snow.push([BALL, x, 4.6, z, 0, 0, 0, .4, .17, .4], [BALL, x, .1, z, 0, 0, 0, .7, .25, .7]);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map: dot, color: 0xffb060, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); s.position.set(x, 4, z); s.scale.setScalar(3.4); scene.add(s); s.userData.glow = true;
    pool(scene, x, z, 9, 9, 0xff9a48, .3);
    if (light) { const l = new THREE.PointLight(0xffb469, intensity, dist, 1.7); l.position.set(x, 3.9, z); scene.add(l); lights.push(l); } }
  const a = new THREE.Mesh(merge(iron), new THREE.MeshLambertMaterial({vertexColors: true})); a.castShadow = true; scene.add(a);
  scene.add(new THREE.Mesh(merge(glass), new THREE.MeshBasicMaterial({color: new THREE.Color(1.9, 1.45, .85)}))); if (snowy) scene.add(new THREE.Mesh(merge(snow), new THREE.MeshLambertMaterial({color: 0xf4f7ff, emissive: 0x1c2744})));
  return lights;
}

/* ── 꼬마전구 줄 ── lines: [[x1,y1,z1, x2,y2,z2, 처짐]] */
export function bulbs(scene, lines, {colors = [0xffb03a, 0xff4a2a, 0x3a9cff, 0xffc860, 0x4ad06a], gap = .75, size = .085} = {}) {
  const P = [], pos = []; for (const [x1, y1, z1, x2, y2, z2, sag = 1] of lines) { const L = Math.hypot(x2 - x1, y2 - y1, z2 - z1), n = Math.max(4, L / gap | 0), at = k => [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k - Math.sin(k * Math.PI) * sag, z1 + (z2 - z1) * k];
    for (let i = 0; i < n; i++) { P.push(...at(i / n), ...at((i + 1) / n)); if (i) pos.push(at(i / n)); } }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const wire = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color: 0x1a1a22})); scene.add(wire);
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 7, 6), new THREE.MeshBasicMaterial({toneMapped: false, fog: false}), pos.length), o = new THREE.Object3D(), c = new THREE.Color(), base = [];
  pos.forEach((p, i) => { o.position.set(p[0], p[1] - .09, p[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); base.push(new THREE.Color(colors[i % colors.length])); m.setColorAt(i, base[i]); }); m.frustumCulled = false; scene.add(m);
  let last = 0; return {set visible(v) { m.visible = wire.visible = v; }, tick(t) { if (t - last < .12) return; last = t; base.forEach((b, i) => m.setColorAt(i, c.copy(b).multiplyScalar(.8 + .6 * Math.max(0, Math.sin(t * 1.7 + i * 1.3))))); m.instanceColor.needsUpdate = true; }};
}

/* ── 점들 — 눈·연기·꽃잎·반딧불이 ── */
export function snowfall(scene) {
  const layers = [[1700, .13, 2.1], [380, .22, 2.9]].map(([n, size, v]) => { const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 60; p[i * 3 + 1] = Math.random() * 22; p[i * 3 + 2] = (Math.random() - .5) * 60; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({map: flake, color: 0xf2f6ff, size, transparent: true, opacity: .9, depthWrite: false})); m.frustumCulled = false; scene.add(m); return {m, p, n, v}; });
  return {set visible(v) { for (const l of layers) l.m.visible = v; }, tick(dt, t, x, z) { const wind = Math.sin(t * .2) * .9; for (const l of layers) { if (!l.m.visible) continue; const {p, n, v} = l; for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * v * (.7 + (i % 7) * .09); p[i * 3] += (Math.sin(t * .9 + i) * .5 + wind) * dt; if (p[i * 3 + 1] < 0) p[i * 3 + 1] += 22;
      let a = p[i * 3] - x, b = p[i * 3 + 2] - z; if (a > 30) p[i * 3] -= 60; else if (a < -30) p[i * 3] += 60; if (b > 30) p[i * 3 + 2] -= 60; else if (b < -30) p[i * 3 + 2] += 60; } l.m.geometry.attributes.position.needsUpdate = true; } }};
}
export function smoke(scene, from, color = 0xb8c4e0) {
  const N = 9, n = from.length * N, p = new Float32Array(n * 3), c = new Float32Array(n * 4), K = new THREE.Color(color), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  const m = new THREE.Points(g, new THREE.PointsMaterial({map: dot, size: 2.3, vertexColors: true, transparent: true, depthWrite: false})); m.frustumCulled = false; scene.add(m);
  return {tick(t) { from.forEach((f, j) => { for (let i = 0; i < N; i++) { const k = (t * .11 + i / N + j * .37) % 1, o = j * N + i; p[o * 3] = f[0] + Math.sin(k * 5 + j) * .35 * k + k * 1.8; p[o * 3 + 1] = f[1] + k * 5; p[o * 3 + 2] = f[2] + Math.cos(k * 4 + j) * .3 * k; c[o * 4] = K.r; c[o * 4 + 1] = K.g; c[o * 4 + 2] = K.b; c[o * 4 + 3] = Math.sin(Math.min(1, k * 5) * Math.PI / 2) * (1 - k) * .34; } }); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }};
}
export function motes(scene, n, {color = 0xffe08a, size = .22, area = 18, top = 4, glow = true, fall = 0} = {}) {
  const p = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) s.push([(Math.random() - .5) * area * 2, Math.random() * top, (Math.random() - .5) * area * 2, Math.random() * 9]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({map: glow ? dot : flake, color, size, transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending})); m.frustumCulled = false; scene.add(m);
  return {m, tick(t) { s.forEach((a, i) => { p[i * 3] = a[0] + Math.sin(t * .4 + a[3]) * 1.4; p[i * 3 + 1] = fall ? ((a[1] - t * fall) % top + top) % top : a[1] * .8 + .4 + Math.sin(t * .7 + a[3] * 2) * .5; p[i * 3 + 2] = a[2] + Math.cos(t * .33 + a[3]) * 1.4; }); g.attributes.position.needsUpdate = true; }};
}

/* ── 마무리 — 빛 번짐·먼 곳 흐림. 못 쓰는 기기·「가볍게」면 그냥 그린다 ── */
export function finish(renderer, {on = true, bloom = .55, far = .55} = {}) {
  let f = on ? film(renderer) : null; const s = new THREE.Vector2();
  const size = () => { if (f) { renderer.getDrawingBufferSize(s); f.size(s.x, s.y); } }; if (f) { f.out.gk.value = bloom; f.out.vig.value = .26; f.glow.lo.value = .74; f.side.set(0, 1, 0, 0); } size();
  const box = new URLSearchParams(location.search).has('fps') ? document.body.appendChild(document.createElement('div')) : null; let n = 0, last = performance.now(); if (box) box.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:99;background:#000;color:#6f6;font:14px monospace;padding:4px 8px';
  return {size, get on() { return !!f; }, render(scene, camera, dist = 14) { if (f) { f.focus.set(dist, far, .3); f.render(scene, camera); } else renderer.render(scene, camera);
    if (box) { n++; const t = performance.now(); if (t - last > 1000) { box.textContent = `${(n * 1000 / (t - last)).toFixed(0)} fps · ${f ? f.calls : renderer.info.render.calls} calls · 효과 ${f ? '켬' : '끔'}`; n = 0; last = t; } } }};
}
