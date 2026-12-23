/* 소개 페이지 방의 겉모습 — 질감, 미리 구운 그늘, 깊이 있는 창밖, 비침.
   전부 첫 화면이 그려진 뒤(wake)에 불러와 첫 화면을 늦추지 않는다. */
import { T } from './kit.js';
const white = () => { const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d'); if (g) { g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2); } return c; };
const slot = (name, repeat, srgb) => { const t = new T.CanvasTexture(white()); if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.userData = { name }; return t; };
const T4 = Object.fromEntries(['wood', 'wall', 'cloth', 'fur'].map(k => [k, slot('t-' + k, 1, 1)])), waits = Object.values(T4);
const BUMP = { wood: 1.2, wall: .5, cloth: 3, fur: 4 }, cache = {}, shiny = [];

/* 물건 크기에 맞춰 질감을 두른다 — 면이 보는 쪽(가장 큰 법선)에 따라 두 축을 고른다. size = 질감 한 장이 덮는 길이 */
let n = 0;
export function skin(o, kind, size) {
  const g = o.geometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, q = g.attributes.normal, uv = new Float32Array(p.count * 2), s = [o.scale.x, o.scale.y, o.scale.z];
  const b = (g.computeBoundingBox(), g.boundingBox), L = ['x', 'y', 'z'].map(k => b.max[k] - b.min[k]), long = kind === 'wood' ? L.indexOf(Math.max(...L)) : 0, du = n * .37 % 1, dv = n++ * .61 % 1;
  for (let i = 0; i < p.count; i += 3) {
    let nx = 0, ny = 0, nz = 0; for (let k = 0; k < 3; k++) { nx += q.getX(i + k); ny += q.getY(i + k); nz += q.getZ(i + k); }
    const m = [Math.abs(nx), Math.abs(ny), Math.abs(nz)], drop = m.indexOf(Math.max(...m)); let [a, c] = [0, 1, 2].filter(k => k !== drop); if (c === long) [a, c] = [c, a];
    for (let k = 0; k < 3; k++) { const v = [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]; uv[(i + k) * 2] = v[a] * s[a] / size + du; uv[(i + k) * 2 + 1] = v[c] * s[c] / size + dv; }
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2)); o.userData.kind = kind;
  const base = o.material, id = kind + base.uuid;
  if (!cache[id]) { const m = cache[id] = base.clone(); m.map = T4[kind]; m.bumpMap = T4[kind]; m.bumpScale = BUMP[kind]; if (kind === 'cloth' || kind === 'fur') m.roughness = 1; if (o.geometry.type === 'PlaneGeometry' || kind === 'cloth') m.side = T.DoubleSide; }
  o.material = cache[id];
}

/* 구석·물건 밑의 그늘 — bake.py 가 미리 계산한 그림. 두 축(0=x 1=y 2=z)의 세계 좌표로 붙인다 */
export function shadeBy(name, list, ax, ay, x0, x1, y0, y1) {
  const t = slot('ao-' + name); t.channel = 1; waits.push(t); const made = new Map(), v = new T.Vector3();
  for (const o of list) {
    const p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const w = [v.x, v.y, v.z]; uv[i * 2] = (w[ax] - x0) / (x1 - x0); uv[i * 2 + 1] = ay === 2 ? (y1 - w[ay]) / (y1 - y0) : (w[ay] - y0) / (y1 - y0); }
    o.geometry.setAttribute('uv1', new T.BufferAttribute(uv, 2));
    if (!made.has(o.material)) { const m = o.material.clone(); m.aoMap = t; m.aoMapIntensity = .68; made.set(o.material, m); } o.material = made.get(o.material);
  }
}

/* 같은 재질끼리 한 덩어리로 — 그리는 횟수를 줄인다(움직이지 않고 부모 자리가 0 인 것만) */
export function fuse(g) {
  const by = new Map(); for (const o of [...g.children]) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); }
  for (const [m, l] of by) {
    const out = new T.BufferGeometry(); for (const o of l) { o.updateMatrix(); o.geometry.applyMatrix4(o.matrix); }
    for (const k of ['position', 'normal', 'uv', 'uv1']) { const a = l.map(o => o.geometry.attributes[k]); if (!a[0]) continue; const f = new Float32Array(a.reduce((n, q) => n + q.array.length, 0)); let i = 0; for (const q of a) { f.set(q.array, i); i += q.array.length; } out.setAttribute(k, new T.BufferAttribute(f, a[0].itemSize)); }
    for (const o of l) { g.remove(o); o.geometry.dispose(); } const o = new T.Mesh(out, m); o.castShadow = o.receiveShadow = true; g.add(o);
  }
}

/* 깊이 있는 그림 — 세 겹을 저마다 다른 거리에 둔 것처럼, 보는 각도만큼 밀어 그린다. 도형은 평면 하나 */
export function deep(maps, far, w, h) {
  const u = { a: { value: maps[0] }, b: { value: maps[1] }, c: { value: maps[2] }, d: { value: new T.Vector3(...far) }, wh: { value: new T.Vector2(w, h) }, eye: { value: new T.Vector3() } };
  const m = new T.ShaderMaterial({ uniforms: u, toneMapped: false,
    vertexShader: 'varying vec2 q;varying vec3 e;void main(){q=uv;vec4 w=modelMatrix*vec4(position,1.);e=transpose(mat3(modelMatrix))*(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D a,b,c;uniform vec3 d;uniform vec2 wh;varying vec2 q;varying vec3 e;
vec2 at(float z){vec2 k=e.xy/max(e.z,.2);vec2 p=(q-.5)*wh-k*z;float s=max(wh.x,wh.y)+z*.55;p.y+=z*.2;return clamp(p/s+.5,.004,.996);}
void main(){vec3 o=texture2D(a,at(d.x)).rgb;vec4 t=texture2D(b,at(d.y));o=mix(o,t.rgb,t.a);t=texture2D(c,at(d.z));o=mix(o,t.rgb,t.a);gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}` });
  m.set = (l) => { u.a.value = l[0]; u.b.value = l[1]; u.c.value = l[2]; }; return m;
}

/* 놋쇠·유약·유리처럼 비치는 것 — 작은 가짜 방을 한 번 그려 비치게 한다 */
export const picks = (m, k) => { shiny.push([m, k]); return m; };
function mirror(renderer) {
  const s = new T.Scene(), add = (c, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color('#5d5a50'); add('#dff0ff', 9, -4, 2.5, -2, 2.6, 2.6); add('#ffd9a0', 6, 3.5, 2, 2.5, 1.6, 1.6); add('#ffffff', 2, 0, 6, 0, 8, 8); add('#7a4a2c', .8, 0, -3, 0, 12, 12); add('#fff4e0', 3, -2, 2, 6, 3, 2);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1200 }) : (f) => setTimeout(f, 200);
export function wake(renderer, done) {
  idle(() => { const e = mirror(renderer); (function next() { const q = shiny.shift(); if (!q) return; const [m, k] = q; m.envMap = e; m.envMapIntensity = k; m.needsUpdate = true; done(); setTimeout(next, 90); })(); });
  for (const t of waits.splice(0)) { const i = new Image(); i.decoding = 'async'; i.onload = () => i.decode().catch(() => 0).then(() => idle(() => { t.dispose(); t.image = i; t.anisotropy = 8; t.needsUpdate = true; done(); })); i.src = new URL(`tex/${t.userData.name}.webp`, import.meta.url).href; }
}
