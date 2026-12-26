// 사실적인 3D 인물 — Microsoft Rocketbox(MIT, people/LICENSE.txt)를 가볍게 바꾼 것. 옛 도형 인물(chibi)과 부르는 법이 같다.
// 걷기·뛰기는 녹화 동작 없이 계산 — 실제로 움직인 거리로 발을 옮겨 미끄러지지 않고, 디딘 발이 땅에 닿게 허리 높이를 맞춘다.
import * as THREE from 'three';

const BASE = new URL('./people/', import.meta.url).href;
// 배역 — 모두 동양인 얼굴. g 로 끝나면 머리가 희끗한 어르신
const F = {bob: ['f03'], long: ['f03', 'sf02'], bun: ['f11', 'sf02'], perm: ['f11g']}, MEN = ['m10', 'bm02', 'm09'], OLD = ['bm07', 'bm02g'];
const COLD = /\/(village|plaza|antarctica|arctic|everest|iceage|pocha|bungeo|busstop|kimjang|fish-auction|lighthouse)\//;   // 겨울옷을 입는 곳
const KIND = [['space', /\/(mars|moon|iss-walk)\//], ['hanbok', /\/joseon\//], ['spa', /\/jjim\//]];   // 온몸을 갈아입는 곳 — 우주복·한복·찜질복
const PEL = 0, SP = 1, SP2 = 3, NECK = 4, HEAD = 5, ARM = [9, 6], THIGH = [15, 12], JAW = 18;      // [왼쪽(-x), 오른쪽(+x)]
const grey = c => { const r = c >> 16, g = c >> 8 & 255, b = c & 255; return Math.min(r, g, b) > 0x70 && Math.max(r, g, b) - Math.min(r, g, b) < 24; };
export function whoIs(look) {
  if (look.who) return look.who;
  const pick = a => a[((look.coat ?? 0) * 7 + (look.pants ?? 0) * 3 >>> 4) % a.length];
  if (look.kid) return F[look.hairStyle] ? (look.hairStyle === 'bun' ? 'fc1b' : 'fc1') : (look.coat ?? 0) >> 16 > 0x90 ? 'mc1b' : 'mc1';   // 아이
  if (F[look.hairStyle]) return pick(F[look.hairStyle]);
  return grey(look.hair ?? 0) ? pick(OLD) : pick(MEN);
}

// 가벼운 꼴(design-draft/people/slim.py) — 점은 앞 점과의 차이, 면은 「여태 나온 끝 번호에서 몇 칸 뒤」. 받은 뒤 원래 숫자로 되돌린다
function mesh(b, o, n, m, q) {
  const g = new THREE.BufferGeometry(), at = (k, a, w, nm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, nm)); if (!m) return [g, o];
  const B = new Uint8Array(b), wide = ([lo, k], c) => { const a = new Float32Array(n * c); for (let j = 0; j < c; j++) { let v = 0; for (let i = 0; i < n; i++) { const p = o + j * n + i, z = B[p] | B[p + n * c] << 8; v += z & 1 ? -(z + 1 >> 1) : z >> 1; a[i * c + j] = lo[j] + v * k[j]; } } o += n * c * 2; return a; };
  const thin = (c, w, a) => { for (let j = 0; j < c; j++) { let v = 0; for (let i = 0; i < n; i++) a[i * w + j] = v = v + B[o++] & 255; } return a; };
  const X = wide(q[0], 3); let U; if (q[1].length) U = wide(q[1], 2); else { U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = (X[i * 3] + X[i * 3 + 2]) / q[1]; U[i * 2 + 1] = X[i * 3 + 1] / q[1]; } }
  at('position', X, 3); at('uv', U, 2);
  if (!q[2]) { const N = thin(3, 4, new Int8Array(n * 4)); for (let i = 0; i < N.length; i++) N[i] *= 2; at('normal', N, 4, true); }
  at('skinIndex', thin(4, 4, new Uint8Array(n * 4)), 4); const W = thin(3, 4, new Uint8Array(n * 4)); for (let i = 0; i < n * 4; i += 4) W[i + 3] = 255 - W[i] - W[i + 1] - W[i + 2]; at('skinWeight', W, 4, true);
  const I = new Uint16Array(m); for (let i = 0, top = 0; i < m; i++) { const v = top - (B[o + i] | B[o + m + i] << 8); I[i] = v; if (v === top) top++; } o += m * 2; g.setIndex(new THREE.BufferAttribute(I, 1));
  if (q[2]) g.computeVertexNormals(); return [g, o];
}
const store = new Map(), shape = new Map(), clothes = new Map(), tex = new THREE.TextureLoader();
const bytes = f => fetch(BASE + f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
const forget = (m, k) => e => { m.delete(k); throw e; };         // 못 받은 것은 잊어야 다시 받을 수 있다
const open = b => { const n = new DataView(b).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), 4 + n]; };
function geom(b, o, n, m) {
  const take = (T, k, z) => { const a = new T(b, o, k); o += z; return a; }, g = new THREE.BufferGeometry(), at = (k, a, w, nm) => g.setAttribute(k, new THREE.BufferAttribute(a, w, nm));
  at('position', take(Float32Array, n * 3, n * 12), 3); at('uv', take(Float32Array, n * 2, n * 8), 2); at('normal', take(Int8Array, n * 4, n * 4), 4, true);
  at('skinIndex', take(Uint8Array, n * 4, n * 4), 4); at('skinWeight', take(Uint8Array, n * 4, n * 4), 4, true); g.setIndex(new THREE.BufferAttribute(take(Uint16Array, m, m * 2), 1)); return [g, o + 3 & ~3];
}
const same = id => id.replace(/(\d)[gb]$/, '$1');                // 어르신(g)·다른 색(b)은 그림만 다르고 꼴은 같다
function model(id) {
  const sh = same(id); if (!shape.has(sh)) shape.set(sh, bytes(sh + '-b.bin').then(b => {
    const [h, o] = open(b), [g] = mesh(b, o, h.n, h.i, h.q[0]), under = g.clone(); for (const k in g.attributes) under.setAttribute(k, g.attributes[k]); under.setIndex(g.index); under.setDrawRange(0, h.open); const part = k => { const q = g.clone(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(g.index); q.setDrawRange(0, k); return q; }, only = {head: part(h.head), ends: part(h.ends)};   // under = 패딩에 덮인 살을 뺀 몸
    return {h, g, under, only}; }).catch(forget(shape, sh)));
  if (!store.has(id)) store.set(id, shape.get(sh).then(s => {
    const map = tex.load(`${BASE}${id}.webp`), nm = tex.load(`${BASE}${id}-n.webp`); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({map, normalMap: nm, roughness: .82, alphaTest: .45, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .13});   // 밤에도 얼굴이 묻히지 않게
    return {...s, mat}; }).catch(forget(store, id)));
  return store.get(id);
}
function wear(id) {
  id = same(id);
  if (!clothes.has(id)) clothes.set(id, bytes(id + '-w.bin').then(b => { const [h, o] = open(b), [coat, p] = mesh(b, o, ...h.secs[0], h.q[0]), [hat] = mesh(b, p, ...h.secs[1], h.q[1]); return {h, coat, hat}; }).catch(forget(clothes, id)));
  return clothes.get(id);
}
const outfits = new Map();
function outfit(id, k) {                                       // k: 'u' 우주복 [옷, 장갑·장화] · 'r' 한복 [저고리, 짧은 저고리, 바지, 자락, 신, 띠] · 't' 긴소매 윗옷만
  id = same(id);
  if (!outfits.has(id + k)) outfits.set(id + k, bytes(`${id}-${k}.bin`).then(b => { const [h, o] = open(b), g = []; let p = o, q; h.secs.forEach((z, i) => { [q, p] = mesh(b, p, ...z, h.q[i]); g.push(q); }); return {h, g}; }).catch(forget(outfits, id + k)));
  return outfits.get(id + k);
}
const suits = new Map();
function suitMat(P, c) {                                       // 우주복 천 — 왼쪽 반은 팔, 오른쪽 반은 몸·다리(높이대로). 띠 색으로 사람을 알아본다
  const k = c + ':' + P[6][1]; if (suits.has(k)) return suits.get(k);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 1024; const x = cv.getContext('2d'), css = '#' + c.toString(16).padStart(6, '0');
  const band = (l, y, h, col) => { x.fillStyle = col; x.fillRect(l ? 0 : 32, 1024 - (y + h / 2) / 2.2 * 1024, 32, h / 2.2 * 1024); };
  x.fillStyle = '#eeede8'; x.fillRect(0, 0, 64, 1024); const sh = P[6][1], el = P[7][1], wr = P[8][1], hip = P[12][1], kn = P[13][1], an = P[14][1];
  for (const [l, y, h] of [[1, el, .1], [0, kn, .13]]) { band(l, y, h, '#d3d2cc'); band(l, y + h / 2, .008, '#8f8f8c'); band(l, y - h / 2, .008, '#8f8f8c'); }
  band(1, sh * .62 + el * .38, .055, css); band(0, hip * .45 + kn * .55, .06, css); band(1, wr + .035, .03, '#5a5d62'); band(0, an + .1, .03, '#5a5d62'); band(0, hip + .15, .035, '#8d9096');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({map: t, roughness: .78, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .08}); suits.set(k, m); return m;
}
const fabric = {}, cloths = new Map();
function cloth(kind, c) {                                      // 같은 천·같은 색은 재질 하나
  const k = kind + c; if (cloths.has(k)) return cloths.get(k);
  const f = fabric[kind] ??= [kind + '.webp', kind + '-n.webp'].map((n, i) => { const t = tex.load(BASE + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (!i) t.colorSpace = THREE.SRGBColorSpace; return t; });
  const m = new THREE.MeshStandardMaterial({color: c, map: f[0], normalMap: f[1], roughness: kind === 'quilt' ? .55 : 1, side: THREE.DoubleSide, emissive: c, emissiveIntensity: .07}); cloths.set(k, m); return m;
}
const std = (c, r = .9) => new THREE.MeshStandardMaterial({color: c, roughness: r, emissive: c, emissiveIntensity: .1});

function scarf(c) {                                            // 두 번 감은 뜨개 목도리와 늘어뜨린 끝
  const g = new THREE.Group(), m = std(c, 1);
  for (const [r, w, y, tilt, s] of [[.112, .05, 0, .16, 1], [.104, .046, .055, -.05, 2]]) {
    const geo = new THREE.TorusGeometry(r, w, 10, 48), p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.y, v.x), k = 1 + .05 * Math.sin(a * 5 + s) + .03 * Math.sin(a * 46 + v.z * 90); p.setXYZ(i, v.x * k, v.y * k * 1.06, v.z * .85); }
    geo.computeVertexNormals(); const o = new THREE.Mesh(geo, m); o.rotation.x = Math.PI / 2 + tilt; o.position.y = y; o.castShadow = true; g.add(o); }
  const e = new THREE.Mesh(new THREE.BoxGeometry(.09, .34, .03, 4, 8, 1), m), q = e.geometry.attributes.position;
  for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) + .012 * Math.sin(q.getY(i) * 22) + .01 * Math.sin(q.getX(i) * 60)); e.geometry.computeVertexNormals();
  e.position.set(.06, -.17, .15); e.rotation.set(-.1, 0, .08); e.castShadow = true; g.add(e); return g;
}

// 지퍼·앞치마·어깨띠 — 앞섶 굴곡(zip: [높이, 앞으로 나온 정도])을 따라 붙인다
function dress(bones, h, zip, look, kind, fem) {
  const at = y => { let i = 1; while (i < zip.length - 1 && zip[i][0] < y) i++; const [a, b] = [zip[i - 1], zip[i]], k = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; };
  const strip = (pts, mat, two) => { const p = [], ix = []; pts.forEach(([x0, y0, x1, y1, n = 1], i) => { for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; p.push(x, y, at(y) * Math.sqrt(Math.max(.1, 1 - (x / .3) ** 2)) + two); if (i && k) { const b = p.length / 3 - 1, a = b - n - 1; ix.push(a - 1, b - 1, a, a, b - 1, b); } } });
    const lo = bones[SP], P0 = h.pos[SP]; for (let i = 0; i < p.length; i += 3) { p[i] -= P0[0]; p[i + 1] -= P0[1]; p[i + 2] -= P0[2]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, mat); mat.side = THREE.DoubleSide; o.castShadow = true; lo.add(o); };
  const y0 = zip[0][0], y1 = zip.at(-1)[0], N = 14, ys = [...Array(N)].map((_, i) => y0 + (y1 - y0) * i / (N - 1));
  if (kind === 'cold') strip(ys.map(y => [-.007, y, .007, y]), std(0x17181a, .5), .004);
  if (kind === 'hanbok') {                                     // 동정 깃과 고름
    const w = std(0xfbfaf4, .9), yt = y1 - .015, c = std(look.git ?? (fem ? 0x8a2f45 : look.coat ?? 0xf4f1e8), .9), V = (a, b, x0, x1, t = 1) => [...Array(9)].map((_, i) => { const k = t * i / 8, y = yt - .2 * k, x = x0 + (x1 - x0) * k; return [x - a, y, x + b, y, 2]; });
    strip(V(.02, .02, .085, -.03, .66), c, .01); strip(V(.02, .02, -.085, .05), c, .015); strip(V(.007, .007, .066, -.049, .6), w, .014); strip(V(.007, .007, -.066, .069, .8), w, .019);
    for (const [R, t, y, m] of [[.086, .02, .012, c], [.076, .011, .03, w]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(R, t, 10, 36), m); o.rotation.x = Math.PI / 2 + .3; o.scale.y = 1.08; o.position.set(0, y, .008); o.castShadow = true; bones[NECK].add(o); }
    const rb = std(look.ribbon ?? (fem ? 0xb03048 : look.coat ?? 0xf4f1e8), .85), L = fem ? .42 : .26; for (const [x, l, a] of [[.045, L, .05], [.075, L * .8, .12]]) strip([...Array(9)].map((_, i) => { const y = yt - .19 - l * i / 8, q = x + a * i / 8 + .006 * Math.sin(i * 1.7); return [q - .017, y, q + .017, y, 1]; }), rb, .028);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(.024, 12, 8), rb); kn.scale.set(1.5, .8, .6); kn.position.set(.055 - h.pos[SP][0], yt - .19 - h.pos[SP][1], at(yt - .19) + .03 - h.pos[SP][2]); bones[SP].add(kn);
  }
  if (look.apron) strip(ys.filter(y => y < y1 - .2).map(y => [-.17, y, .17, y, 8]), std(look.apron, .95), kind === 'hanbok' ? .025 : .012);
  if (look.sash) strip([...Array(12)].map((_, i) => { const k = i / 11, x = .17 - .34 * k, y = y1 - .1 - (y1 - y0 - .16) * k; return [x - .035, y + .02, x + .035, y - .02 + .04, 2]; }), std(look.sash, .8), kind === 'hanbok' ? .032 : .026);
}

// 우주복 — 옷·장갑·장화에 목 고리, 헬멧, 가슴 조절판, 등에 멘 생명 유지 장치
const GLASS = new THREE.MeshPhysicalMaterial({color: 0xdfeefc, transparent: true, opacity: .16, roughness: .04, metalness: 0, clearcoat: 1, depthWrite: false});
function spacesuit(bones, h, of, look, skin, head) {
  const P = h.pos, c = look.scarf ?? 0x2f5aa8, W = std(0xeeede8, .7), G = std(0x6b6f75, .5), D = std(0x2a2d31, .5);
  skin(of.g[0], suitMat(P, c)); skin(of.g[1], std(0x9a9da1, .8));
  const zip = of.h.zip, at = y => zip.reduce((a, b) => Math.abs(b[0] - y) < Math.abs(a[0] - y) ? b : a)[1];
  const put = (b, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x - P[b][0], y - P[b][1], z - P[b][2]); o.rotation.set(rx, ry, rz); o.castShadow = true; bones[b].add(o); return o; };
  const RB = (w, h, d, r = .02) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, {depth: d - .02, bevelSize: .01, bevelThickness: .01, bevelSegments: 2, curveSegments: 5}); g.translate(0, 0, -d / 2 + .01); return g; };
  const y = P[SP2][1] + .03, z = at(y), ny = P[NECK][1], nz = P[NECK][2];
  put(SP2, RB(.21, .15, .07), W, 0, y - .02, z + .025); put(SP2, RB(.15, .05, .01, .008), D, 0, y + .01, z + .064); for (let i = 0; i < 3; i++) put(SP2, new THREE.CylinderGeometry(.013, .013, .02, 14), i === 1 ? std(c, .5) : G, -.05 + i * .05, y - .055, z + .062, Math.PI / 2);
  put(SP2, RB(.37, .56, .17, .05), W, 0, y + .0, nz - .25); put(SP2, RB(.3, .05, .02, .01), std(c, .7), 0, y + .15, nz - .345); put(SP2, RB(.24, .2, .015, .02), G, 0, y - .06, nz - .34);
  for (const e of [-1, 1]) { const q = new THREE.CatmullRomCurve3([[e * .13, y - .02, nz - .17], [e * .235, y - .12, nz], [e * .15, y - .1, z - .01], [e * .08, y - .05, z + .04]].map(a => new THREE.Vector3(...a))); put(SP2, new THREE.TubeGeometry(q, 24, .012, 8), G, P[SP2][0] + 0, P[SP2][1], P[SP2][2]).position.set(-P[SP2][0], -P[SP2][1], -P[SP2][2]); }
  const cy = P[HEAD][1] + .13 + .042, cz = nz + .05, R = .222;
  put(SP2, new THREE.TorusGeometry(.155, .022, 10, 40), G, 0, ny + .02, cz - .025, Math.PI / 2);
  const back = put(NECK, new THREE.SphereGeometry(R + .006, 32, 20, 0, Math.PI, 0, Math.PI * .9), W, 0, cy, cz, 0, Math.PI, 0); back.rotation.set(-.12, Math.PI, 0); back.material = W.clone(); back.material.side = THREE.DoubleSide;
  put(NECK, new THREE.TorusGeometry(R + .004, .009, 8, 48), G, 0, cy, cz, -.12);
  if (!/iss-walk/.test(location.pathname)) put(NECK, new THREE.SphereGeometry(R, 32, 22), GLASS, 0, cy, cz).castShadow = false;
}

export function makeChibi(look = {}) {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const head = new THREE.Group(), hands = [new THREE.Group(), new THREE.Group()]; head.rotation.order = 'YXZ';   // 장소에서 쓰는 머리·손 자리(옛 크기로 만든 소품이 맞게 줄여 둔다)
  root.add(head); head.position.y = 1.95; hands.forEach((h, i) => { root.add(h); h.position.set(i ? .3 : -.3, 1.3, 0); });
  const u = g.userData = {root, head, body: root, legs: hands, arms: hands, hands, ph: Math.random() * 6, act: null, actT: 0, who: whoIs(look), run: 0, k: 0};
  const kind = look.kind ?? (look.winter || (look.winter == null && COLD.test(location.pathname)) ? 'cold' : KIND.find(k => k[1].test(location.pathname))?.[0]), cold = kind === 'cold', space = kind === 'space', cloak = kind === 'hanbok' || kind === 'spa', hat = !space && (look.hat || look.goggles), fem = /^s?f/.test(u.who), top = !kind && fem && !/^s?fc/.test(u.who);   // top: 여자 평상복은 민소매라 긴소매 니트를 덧입힌다
  const load = left => Promise.all([model(u.who), cold || hat ? wear(u.who) : null, space ? outfit(u.who, 'u') : cloak ? outfit(u.who, 'r') : top ? outfit(u.who, 't') : null]).then(([{h, g: full, under, only, mat}, w, of]) => {
    const geo = cold ? under : space ? only.head : cloak ? only.ends : full;
    const bones = h.pos.map((p, i) => { const b = new THREE.Bone(), q = h.par[i] < 0 ? [0, 0, 0] : h.pos[h.par[i]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return b; });
    bones.forEach((b, i) => { if (h.par[i] >= 0) bones[h.par[i]].add(b); });
    const m = new THREE.SkinnedMesh(geo, mat); m.add(bones[0]); m.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones), I = new THREE.Matrix4(); m.bind(sk, I);
    m.castShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.1, 0), 1.6); root.add(m);
    const skin = (g, mt) => { const o = new THREE.SkinnedMesh(g, mt); o.bind(sk, I); o.castShadow = true; o.boundingSphere = m.boundingSphere; root.add(o); return o; };
    const E = h.eye.map((x, i) => x - h.pos[HEAD][i]);          // 머리뼈에서 눈까지
    if (cold) { skin(w.coat, cloth('quilt', look.gown ? 0xe9e9e4 : look.coat ?? 0x39424f)); dress(bones, h, w.h.zip, look, kind); }
    else if (cloak) { const top = look.coat ?? 0xf4f1e8, low = look.pants ?? top, robe = !fem && kind === 'hanbok' && !look.sash, linen = c => cloth('knit', c); skin(of.g[4], std(kind === 'spa' ? 0xf0efe9 : fem ? 0xb8455a : 0xb89a62, .95));
      if (kind === 'spa') { skin(of.g[0], linen(top)); skin(of.g[2], linen(low)); }
      else if (fem) { skin(of.g[1], linen(top)); skin(of.g[3], linen(low)); }
      else { skin(of.g[0], linen(top)); skin(of.g[2], linen(low)); if (robe) { skin(of.g[3], linen(top)); skin(of.g[5], std(look.belt ?? 0x3a4a6a, .8)); } }
      dress(bones, h, fem && kind === 'hanbok' || robe ? of.h.zipS : of.h.zip, look, kind, fem); }
    else if (space) spacesuit(bones, h, of, look, skin, head);
    else { if (top) skin(of.g[0], cloth('knit', look.coat ?? 0x6d7684)); if (look.apron || look.sash) dress(bones, h, top ? of.h.zip : h.zip, look, 'day'); }
    if (hat) { const c = look.hat?.c ?? 0x2b2b2b; skin(w.hat, look.hat?.type === 'cap' ? std(c, .85) : cloth('knit', c));
      if (look.hat?.type === 'cap') { const v = new THREE.Mesh(new THREE.CylinderGeometry(.105, .105, .008, 28, 1, false, -1.25, 2.5), std(c, .85)); v.scale.z = 1.25; v.rotation.x = .22; v.position.set(0, E[1] + .062, E[2] - .012); v.castShadow = true; bones[HEAD].add(v); }
      if (look.goggles) { const a = [[.142, .066, 0x1b1b1d, .5], [.145, .048, 0xc9701c, .12]]; for (const [R, H, c, ro] of a) { const q = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 28, 1, true, -.85, 1.7), std(c, ro)); q.material.side = THREE.DoubleSide; q.position.set(0, E[1] + .082, E[2] - .100); bones[HEAD].add(q); } } }
    const P = h.pos; u.bones = bones; u.hip = P[PEL][1]; u.L1 = P[12][1] - P[13][1]; u.L2 = P[13][1] - P[14][1]; u.an = P[14][1]; u.hj = P[12][1] - P[PEL][1]; u.jaw = bones[JAW].rotation;
    bones[NECK].add(head); head.position.set(0, P[HEAD][1] - P[NECK][1] + .13, .05); head.scale.setScalar(.3);
    hands.forEach((o, i) => { const w = bones[ARM[i] + 2]; w.add(o); o.position.set(0, .16, .02); o.scale.setScalar(.5); });
    if (look.scarf && !space) { const s = scarf(look.scarf); s.position.set(0, cold ? -.012 : -.02, .012); s.scale.set(1.12, 1, 1.12); if (cold || top) s.children[2].position.set(.06, -.19, top ? .235 : .2); bones[NECK].add(s); }
    if (look.glasses && !space) { const b = std(0x15120f, .35); for (const x of [-1, 1]) { const q = new THREE.Mesh(new THREE.TorusGeometry(.027, .0026, 6, 28), b); q.position.set(x * Math.abs(E[0]), E[1] - .004, E[2] + .024); q.scale.y = .84; bones[HEAD].add(q);
      const t = new THREE.Mesh(new THREE.BoxGeometry(.003, .004, .11), b); t.position.set(x * (Math.abs(E[0]) + .036), E[1], E[2] - .034); t.rotation.y = -x * .12; bones[HEAD].add(t); }
      const n = new THREE.Mesh(new THREE.BoxGeometry(.018, .003, .003), b); n.position.set(0, E[1], E[2] + .03); bones[HEAD].add(n); }
    if (look.camera) { const c = new THREE.Group(), k = std(0x1a1a1b, .45); c.add(new THREE.Mesh(new THREE.BoxGeometry(.15, .1, .06), k)); const l = new THREE.Mesh(new THREE.CylinderGeometry(.036, .04, .06, 24), k); l.rotation.x = Math.PI / 2; l.position.z = .05; c.add(l); c.position.set(0, -.02, cold ? .265 : .2); bones[SP2].add(c); }
    u.ready = true; u.ghost = null; u.see = 1;
  }).catch(e => { if (left) return void setTimeout(() => load(left - 1), 2500); console.warn('인물을 못 받음', e);   // 두 번 더 받아 보고, 그래도 안 되면 단순한 모습으로 — 사람이 아예 안 보이면 말을 걸 수 없다
    if (u.bones) return; const c = std(look.coat ?? 0x5a6470), b = new THREE.Mesh(new THREE.CapsuleGeometry(.24, 1.05, 6, 16), c), f = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), std(0xe0b08a)); b.position.y = .78; f.position.y = 1.72; b.castShadow = f.castShadow = true; root.add(b, f); });
  load(2);
  return g;
}

const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), wp = new THREE.Vector3();
// 매 프레임: state = {walk, talk}. 동작(act)은 doAct 로 시작.
export function animateChibi(g, t, dt, state) {
  const u = g.userData; if (!u.root) return; if (u.act) u.actT += dt; if (!u.bones) return;
  const B = u.bones, sc = g.scale.x || 1; g.getWorldPosition(wp);
  const mv = u.px == null ? 0 : Math.hypot(wp.x - u.px, wp.z - u.pz); u.px = wp.x; u.pz = wp.z;
  const v = dt > 0 && mv < 2 ? mv / dt / sc : 0; u.v = (u.v || 0) + (v - (u.v || 0)) * Math.min(1, dt * 9);
  u.k += ((state.walk ? 1 : 0) - u.k) * Math.min(1, dt * 9); u.run += (ease((u.v - 1.9) / 1.8) - u.run) * Math.min(1, dt * 6);
  const k = u.k, r = u.run, stride = 1.75 + r * 1.75; u.ph += state.walk ? Math.max(u.v, .5) * dt / stride * Math.PI * 2 : 0;
  if (state.walk) u.act = null;
  const s = Math.sin(u.ph), c = Math.cos(u.ph), br = Math.sin(t * 1.7 + u.who.length + u.L1 * 40), sway = Math.sin(t * .55 + u.L1 * 90);
  // 다리
  const A = (.42 + .22 * r) * k, K = (.95 + .55 * r) * k, low = [0, 0]; let cr = 0;
  const T = u.actT, a = u.act, Z = state.walk ? null : u.seat; if (a === 'crouch') cr = T < .5 ? ease(T / .5) : T < .9 ? 1 : ease(1 - (T - .9) / .3);
  for (const i of [0, 1]) { const q = i ? 1 : -1, hip = -A * s * q - .1 * r * k - cr * 1.25, knee = .05 + K * Math.pow(Math.max(0, c * q), 1.4) + .25 * r * k + cr * 2.0, b = THIGH[i];
    B[b].rotation.set(hip, 0, q * .035 * (1 - k)); B[b + 1].rotation.x = knee; B[b + 2].rotation.x = -(hip + knee) * (.75 - .35 * k) + .25 * k * Math.max(0, -s * q); low[i] = u.L1 * Math.cos(hip) + u.L2 * Math.cos(hip + knee); }
  B[PEL].position.y = u.hip + Math.max(low[0], low[1]) - u.L1 - u.L2 + r * k * .07 * Math.abs(c) + (a === 'cheer' ? Math.abs(Math.sin(T * 8)) * .12 : 0); B[PEL].position.x = sway * .012 * (1 - k);
  B[PEL].rotation.set(0, -.12 * s * k, .03 * c * k + sway * .012 * (1 - k));
  // 몸통과 머리
  B[SP].rotation.set(.03 * k + .13 * r * k + cr * .5, .1 * s * k, -.02 * c * k); B[SP2].rotation.set(.012 * br * (1 - k), .14 * s * k, 0);
  if (Z) {                                                    // 앉기 — 발 놓을 자리를 정하고 무릎을 거기에 맞춘다. {h: 앉는 높이} 의자 · {k: 'floor'} 바닥 · {k: 'bike', h} 자전거
    const fl = Z.k === 'floor', bk = Z.k === 'bike', pel = fl ? .12 : Z.h / sc + (bk ? .04 : .1); B[PEL].position.y = pel; B[PEL].rotation.set(0, 0, 0);
    for (const i of [0, 1]) { const q = i ? 1 : -1, w = t * 5 + i * Math.PI, fz = fl ? .68 - i * .06 : bk ? .24 + .15 * Math.cos(w) : .37 + i * .05, ay = u.an + (bk ? .2 - .15 * Math.sin(w) : 0), dy = pel + u.hj - ay, d = Math.min(Math.hypot(dy, fz), (u.L1 + u.L2) * .995), b = THIGH[i];
      const hip = -Math.atan2(fz, dy) - Math.acos((u.L1 ** 2 + d * d - u.L2 ** 2) / (2 * u.L1 * d)), knee = Math.PI - Math.acos((u.L1 ** 2 + u.L2 ** 2 - d * d) / (2 * u.L1 * u.L2)); B[b].rotation.set(hip, 0, q * (bk ? .02 : .1)); B[b + 1].rotation.x = knee; B[b + 2].rotation.x = -(hip + knee) * (fl ? .8 : 1); }
    B[SP].rotation.x = bk ? .5 : fl ? .1 : .05; B[NECK].rotation.x = bk ? -.4 : 0; }
  const H = u.head.rotation; H.x += ((state.talk ? .05 * Math.sin(t * 3.1) + .03 * Math.sin(t * 7.3) : -.08 * r * k) - H.x) * Math.min(1, dt * 8); H.z += ((state.talk ? .04 * Math.sin(t * 1.9) : .02 * sway) - H.z) * Math.min(1, dt * 6); H.y += ((state.talk || k > .3 ? 0 : .22 * Math.sin(t * .31 + u.L1 * 50)) - H.y) * Math.min(1, dt * 3);
  B[HEAD].rotation.copy(H); u.jaw.x = state.talk ? Math.max(0, Math.sin(t * 13) * .5 + Math.sin(t * 7.7) * .5) * .16 : 0;
  // 팔 [앞뒤, 벌림, 팔꿈치, 비틀기]
  const L = [k * (.5 + .25 * r) * -s, .06, .16 + k * (.15 + 1.15 * r), 0], R = [k * (.5 + .25 * r) * s, .06, .16 + k * (.15 + 1.15 * r), 0]; L[0] += .02 * br * (1 - k); R[0] -= .02 * br * (1 - k);
  const mix = (P, Q, w) => P.forEach((x, i) => P[i] = x + (Q[i] - x) * w), io = (up, end, dn) => Math.min(ease(T / up), ease((end - T) / dn));
  let end = 0; if (Z) for (const P of [L, R]) { const w = Z.k === 'floor' ? [-.8, .12, .35, 0] : Z.k === 'bike' ? [-1.25, .1, .2, 0] : [-.38, .1, .95, -.25]; for (let i = 0; i < 4; i++) P[i] = w[i]; }
  if (a === 'wave') { end = 1.7; mix(R, [-.25, 2.35 + Math.sin(T * 11) * .1, .75, Math.sin(T * 11) * .35], io(.3, end, .35)); }
  else if (a === 'crouch') { end = 1.2; mix(L, [-.9, .1, .4, 0], cr); mix(R, [-1.0, .05, .3, 0], cr); }
  else if (a === 'throw') { end = .7; const w = io(.12, end, .25); mix(R, [T < .22 ? .9 - 3.4 * ease(T / .22) : -2.5 + 2.3 * ease((T - .22) / .16), .25, T < .22 ? 1.5 : .2, 0], w); B[SP2].rotation.y += (T < .22 ? -.4 : .4) * w; }
  else if (a === 'cheer') { end = 1.3; const w = io(.2, end, .3), z = [-.3, 2.6, .35, 0]; mix(L, z, w); mix(R, z, w); }
  else if (a === 'stretch') { end = 2.2; const w = io(.5, end, .45), z = [-.2, 2.85, .3, 0]; mix(L, z, w); mix(R, z, w); B[SP].rotation.z += Math.sin(T * 3) * .1 * w; B[SP2].rotation.x -= .12 * w; }
  else if (a === 'sip') { end = 2.3; const w = io(.45, end, .45); mix(R, [-.95, .02, 1.95 + .08 * Math.sin(T * 5), -.85], w); }
  if (state.talk && !a) mix(R, [-.35 + .12 * Math.sin(t * 2.3), .14, 1.1 + .25 * Math.sin(t * 3.4), -.15], ease(.5 + .9 * Math.sin(t * .8)));
  if (end && T > end) u.act = null;
  [L, R].forEach((P, i) => { const q = i ? 1 : -1, b = ARM[i]; B[b].rotation.set(P[0], P[3] * q, P[1] * q); B[b + 1].rotation.x = -P[2];
    const h = u.hands[i], w = P[2] - P[0], cs = Math.cos(w), sn = Math.sin(w); h.rotation.x = w; h.position.set(-.02, -.1 + .275 * cs + .05 * sn, .03 + .275 * sn - .05 * cs); });   // 손에 든 것은 손바닥에 두되 늘 바로 세운다(컵이 쏟아지지 않게)
}
export function doAct(g, name) { g.userData.act = name; g.userData.actT = 0; }

// ── 고양이 도토리 — cat.bin(직접 빚은 몸, 뼈 19개) + 겹겹이 세운 털. 줄무늬는 셰이더가 몸 자리로 그린다 ──
const LAYERS = 11; let catGeo = null;
function catModel() {
  return catGeo ??= bytes('cat.bin').then(b => { const [h, o] = open(b), [g] = geom(b, o, h.n, h.i), n = h.n, G = new THREE.BufferGeometry();
    for (const [k, T] of [['position', Float32Array], ['uv', Float32Array], ['normal', Int8Array], ['skinIndex', Uint8Array], ['skinWeight', Uint8Array]]) { const a = g.attributes[k], z = new T(a.array.length * LAYERS); for (let l = 0; l < LAYERS; l++) { z.set(a.array, l * a.array.length); if (k === 'uv') for (let i = 0; i < n; i++) z[l * n * 2 + i * 2 + 1] = l / (LAYERS - 1); } G.setAttribute(k, new THREE.BufferAttribute(z, a.itemSize, a.normalized)); }
    const ix = new Uint32Array(h.i * LAYERS); for (let l = 0; l < LAYERS; l++) for (let i = 0; i < h.i; i++) ix[l * h.i + i] = g.index.array[i] + l * n; G.setIndex(new THREE.BufferAttribute(ix, 1)); return {h, g: G}; });
}
function furMat(color, S) {
  const m = new THREE.MeshStandardMaterial({color, roughness: .95, emissive: color, emissiveIntensity: .1});
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vR; varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position; vR = position / ${S.toFixed(3)}; vL = uv.y; transformed += normalize(normal * 1. + vec3(0., -.35, -.55) * uv.y) * uv.x * uv.y;`);
    s.fragmentShader = `varying vec3 vR; varying float vL;
      float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `
      float far = smoothstep(.0006, .004, length(fwidth(vR))), st = mix(h3(floor(vR * 620.)), .5, far * .5);
      if (vL > .02 && st < vL * mix(.95, .62, far)) discard;
      float w = n3(vR * 30.) * 1.6 + n3(vR * 9.) * 1.5, leg = smoothstep(.15, .10, vR.y) * step(vR.z, .19), tail = step(vR.z, -.215), head = smoothstep(.17, .2, vR.z);
      float band = mix(vR.z * 150. + abs(vR.x) * 14., vR.y * 190., leg); band = mix(band, vR.z * 175., tail);
      float stripe = smoothstep(.15, .75, sin(band + w * 1.9)) * smoothstep(.155, .20, vR.y + leg * .2 + tail * .1);
      float brow = smoothstep(.1, .7, sin(vR.x * 420. + sin(vR.y * 90.))) * smoothstep(.332, .345, vR.y) * step(vR.y, .368); stripe = mix(stripe, brow, head);
      float spine = smoothstep(.013, .004, abs(vR.x)) * smoothstep(.26, .275, vR.y) * (1. - head); stripe = max(stripe, spine * .8);
      float white = max(smoothstep(.175, .160, vR.y) * smoothstep(.045, .02, abs(vR.x)) * (1. - leg), max(smoothstep(.040, .030, vR.y), head * smoothstep(.309, .301, vR.y))); white = max(white, smoothstep(.10, .15, vR.z) * smoothstep(.25, .22, vR.y) * smoothstep(.045, .025, abs(vR.x)) * step(.13, vR.y));
      vec3 base = diffuse * (.82 + .36 * n3(vR * 55.)); base = mix(base, diffuse * vec3(.42, .33, .27), stripe * .85); base = mix(base, vec3(.80, .74, .66), white);
      if (vR.y > .360 && vR.z > .2025 && abs(vR.x) > .024) base = mix(base, vec3(.62, .36, .30), .65);
      diffuseColor.rgb = base * mix(.42, 1.12, pow(vL, .8)) * mix(.85, 1.1, st);`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .09;');
  };
  return m;
}
export function makeCat(color = 0xb9783c) {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root); const u = g.userData = {root, head: new THREE.Group(), tail: new THREE.Group(), body: root, ph: Math.random() * 6, sit: 0, purr: 0, k: 0};
  catModel().then(({h, g: geo}) => { const S = h.s, bones = h.pos.map((p, i) => { const b = new THREE.Bone(), q = h.par[i] < 0 ? [0, 0, 0] : h.pos[h.par[i]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return b; }); bones.forEach((b, i) => { if (h.par[i] >= 0) bones[h.par[i]].add(b); });
    const m = new THREE.SkinnedMesh(geo, furMat(color, S)); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones), new THREE.Matrix4()); m.castShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .3, 0), 1.1); root.add(m); u.bones = bones; u.y = h.pos[0][1]; u.S = S;
    const H = new THREE.Group(); H.scale.setScalar(S); H.position.set(-h.pos[4][0], -h.pos[4][1], -h.pos[4][2]); bones[4].add(H);
    const ball = (r, c, ro, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), new THREE.MeshStandardMaterial({color: c, roughness: ro, emissive: c, emissiveIntensity: .22})); o.position.set(x, y, z); o.scale.set(sx, sy, sz); H.add(o); };
    for (const x of [-1, 1]) { ball(.0112, 0x17110c, .5, x * .0205, .3245, .2485, 1.08, .95, .9); ball(.0098, 0xb8a03a, .08, x * .0208, .3245, .2508, 1, .92, .9); ball(.0062, 0x050505, .05, x * .0215, .3245, .2560, .62, 1.05, .75); }
    ball(.0052, 0xc77f78, .4, 0, .3085, .2705, 1.15, .75, .7);
    const p = []; for (const x of [-1, 1]) for (const k of [-1, 0, 1]) p.push(x * .013, .3015 + k * .0022, .264, x * .060, .3005 + k * .011, .262); const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); H.add(new THREE.LineSegments(l, new THREE.LineBasicMaterial({color: 0xf2ece2, transparent: true, opacity: .55})));
  }).catch(e => console.warn('고양이를 못 받음', e));
  return g;
}
export function animateCat(g, t, dt, walk) {
  const u = g.userData, B = u.bones; if (!B) return; const lerp = (a, b, k) => a + (b - a) * k;
  u.k += ((walk ? 1 : 0) - u.k) * Math.min(1, dt * 9); u.sit += ((walk || u.purr > 0 ? 0 : 1) - u.sit) * Math.min(1, dt * 4); if (u.purr > 0) u.purr -= dt;
  g.getWorldPosition(wp); const mv = u.px == null ? 0 : Math.hypot(wp.x - u.px, wp.z - u.pz); u.px = wp.x; u.pz = wp.z; if (walk) u.ph += Math.min(mv, .4) / (.95 * (g.scale.x || 1)) * Math.PI * 2;
  const k = u.k, s = u.sit, br = Math.sin(t * 2.4) * .012, rub = u.purr > 0 ? Math.sin(t * 5) : 0;
  B[0].position.y = u.y - s * .118 * u.S + k * .012 * Math.abs(Math.sin(u.ph)); B[0].rotation.set(-.62 * s, rub * .12, 0); B[1].rotation.set(-.16 * s + k * .05 * Math.sin(u.ph * 2), rub * .15, 0); B[2].rotation.x = -.05 * s + br;
  B[3].rotation.set(.30 * s, 0, 0); B[4].rotation.set(.46 * s + (u.purr > 0 ? -.18 : 0) + .05 * Math.sin(t * .7) * (1 - k), (1 - k) * .35 * Math.sin(t * .43), rub * .28);
  for (const [i, up, lo, ph] of [[0, 5, 6, 0], [1, 7, 8, Math.PI]]) { const a = Math.sin(u.ph + ph), c = Math.max(0, Math.cos(u.ph + ph)); B[up].rotation.x = lerp(-.62 * k * a, .82, s); B[lo].rotation.x = k * .95 * c; }
  for (const [up, lo, ft, ph] of [[9, 10, 11, Math.PI], [12, 13, 14, 0]]) { const a = Math.sin(u.ph + ph), c = Math.max(0, Math.cos(u.ph + ph)); B[up].rotation.x = lerp(-.55 * k * a, -.42, s); B[lo].rotation.x = lerp(.45 * k * c, 1.15, s); B[ft].rotation.x = lerp(-.55 * k * c, -1.31, s); }
  for (let i = 0; i < 4; i++) B[15 + i].rotation.set(lerp(.10 - .32 * k * (i < 2), [.2, .15, .1, .05][i], s) + (u.purr > 0 ? .45 : 0), Math.sin(t * (walk ? 4 : 1.3) - i * .7) * (.10 + .08 * i) + s * [.3, .5, .6, .6][i], 0);
}
