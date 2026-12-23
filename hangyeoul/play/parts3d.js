/* 산장 「설화장」 — 네 곳이 같이 쓰는 부품: 색, 판자, 판벽, 창밖 풍경, 등불, 도토리 */
import { T, scene, mat, put, box, cyl, ball, rbox, group, paint } from '../../home/kit.js';
import { skin, fuse, deep, picks, shadeBy } from '../../home/look.js';
export { T, scene, mat, put, box, cyl, ball, rbox, group, paint, skin, fuse, deep, picks };
export const breath = () => new Promise(f => setTimeout(f));
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (() => { try { return localStorage.getItem('swbins-case-calm') === '1'; } catch (e) { return false; } })();
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const lathe = (pts, m, x, y, z, p, n = 36) => put(new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n), m, x, y, z, p);
export const tube = (pts, r, m, p, n = 24, s = 10) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => V(...q))), n, r, s), m, 0, 0, 0, p);
export const beam = (a, b, w, d, m, p) => { const A = V(...a), B = V(...b), o = box(w, A.distanceTo(B), d, m, 0, 0, 0, p); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); return o; };

export const OAK = '#8f6a49', DARK = '#6a4b35', DEEP = '#4c3526', PLASTER = '#b9a68c', CREAM = '#f1e6cf';
export const PLANK = '#5f422e', EW = '#a98256', BULB = '#ffdf9e';
export const brass = picks(mat('#d9a950', .3, .8), 1), GLAZE = picks(mat('#5f8f8a', .3, 0), .8), CHINA = picks(mat('#e9ddc6', .35, 0), .5), BLUE = picks(mat('#3f6286', .3, 0), .8);
export const dot = paint(32, 32, (g) => { const o = g.createRadialGradient(16, 16, 1, 16, 16, 15); o.addColorStop(0, '#fff'); o.addColorStop(.5, '#ffffffc0'); o.addColorStop(1, '#ffffff00'); g.fillStyle = o; g.fillRect(0, 0, 32, 32); });
export const flakes = (n, w, h, d, size, p, x, y, z, c = '#fff') => { const a = new Float32Array(n * 3); let s = 97 + n; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { a[i * 3] = (R() - .5) * w; a[i * 3 + 1] = R() * h; a[i * 3 + 2] = (R() - .5) * d; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: c, size, map: dot, transparent: true, opacity: .95, depthWrite: false })); o.position.set(x, y, z); p.add(o); return o; };
export const glow = paint(128, 128, (g) => { const o = g.createRadialGradient(64, 64, 2, 64, 64, 63); o.addColorStop(0, '#ffc070a0'); o.addColorStop(.35, '#ff9a4038'); o.addColorStop(1, '#ff903000'); g.fillStyle = o; g.fillRect(0, 0, 128, 128); });
export const halo = (x, y, z, k, p = scene) => { const o = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); o.scale.setScalar(k); o.position.set(x, y, z); p.add(o); return o; };

/* ---------- 창밖 — 하늘·먼 산·전나무 세 겹 ---------- */
export const fir = (g, x, y, k, c, snow) => { for (let i = 0; i < 4; i++) { const w = (13 + i * 8) * k, t = y - (96 - i * 23) * k, b = t + 36 * k; g.fillStyle = c; g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x + w * .35, t + 24 * k, x + w, b); g.quadraticCurveTo(x, b + 7 * k, x - w, b); g.quadraticCurveTo(x - w * .35, t + 24 * k, x, t); g.fill(); g.fillStyle = snow; g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x - w * .3, t + 22 * k, x - w * .92, b - 2 * k); g.quadraticCurveTo(x - w * .3, t + 28 * k, x + w * .1, t + 16 * k); g.fill(); } };
export const peak = (g, pts, lit, dim, low) => {                                    // 능선 꼭짓점을 잇고, 봉우리마다 달빛 받는 면과 그늘진 면을 큰 붓으로
    const base = 860, l = g.createLinearGradient(0, 300, 0, base); l.addColorStop(0, dim); l.addColorStop(1, low); g.fillStyle = l; g.beginPath(); g.moveTo(0, 1024); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(1024, 1024); g.fill();
    g.save(); g.clip(); g.filter = 'blur(3px)'; let k = 5; const R = () => (k = k * 16807 % 2147483647) / 2147483647;
    for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; if (y > pts[i - 1][1] || y > pts[i + 1][1]) continue; const h = base - y, g2 = g.createLinearGradient(x, y, x + h * .2, base); g2.addColorStop(0, lit); g2.addColorStop(1, low); g.fillStyle = g2; g.beginPath(); g.moveTo(x, y - 4); let u = x, v = y; for (let j = 0; j < 5; j++) { u += (R() - .62) * h * .16; v += h * .2; g.lineTo(u, v); } g.lineTo(pts[i + 1][0] + 40, base); g.lineTo(pts[i + 1][0], pts[i + 1][1] - 4); g.fill();
      g.globalAlpha = .5; for (let j = 0; j < 7; j++) { const a = x + (R() - .3) * h * .5, b = y + h * (.2 + R() * .5); g.strokeStyle = j % 2 ? lit : dim; g.lineWidth = 5 + R() * 9; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + h * .05, b + h * .1, a + (R() - .2) * h * .24, b + h * .26); g.stroke(); } g.globalAlpha = 1; }
    g.restore();
  };
let sky;
export const night = () => sky ||= [paint(2048, 1024, (g) => {
    const s = g.createLinearGradient(0, 0, 0, 760); s.addColorStop(0, '#0a1533'); s.addColorStop(.55, '#1f3c74'); s.addColorStop(1, '#5f86bd'); g.fillStyle = s; g.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 320; i++) { g.globalAlpha = .25 + i % 5 * .15; g.fillStyle = '#fff'; const q = 1 + i % 3 * .7; g.fillRect((i * 397) % 2040, (i * 173) % 560, q, q); } g.globalAlpha = 1;
    const o = g.createRadialGradient(1150, 300, 10, 1150, 300, 260); o.addColorStop(0, '#dbe8ffb0'); o.addColorStop(.2, '#a9c6f550'); o.addColorStop(1, '#a9c6f500'); g.fillStyle = o; g.fillRect(0, 0, 2048, 1024); g.fillStyle = '#fbf6e2'; g.beginPath(); g.arc(1150, 300, 30, 0, 7); g.fill();
  }), paint(2048, 1024, (g) => { g.save(); g.scale(2, 1); peak(g, [[0, 470], [70, 430], [150, 505], [235, 455], [330, 560], [420, 610], [500, 640], [590, 585], [680, 520], [760, 440], [830, 480], [910, 400], [1024, 470]], '#a9c0e4', '#3f5c90', '#5d7fb4'); peak(g, [[0, 590], [90, 560], [200, 640], [330, 700], [470, 745], [560, 735], [700, 670], [800, 610], [880, 640], [960, 575], [1024, 600]], '#8ba7d3', '#2f4a7a', '#4f71a8'); g.restore(); for (let i = 0; i < 92; i++) fir(g, (i * 67) % 2048, 800 + i % 5 * 8, .34 + i % 3 * .08, '#16304a', '#8fb0d8'); g.fillStyle = '#7d9cc8'; g.fillRect(0, 812, 2048, 212); }),
  paint(2048, 1024, (g) => { const l = g.createLinearGradient(0, 850, 0, 1024); l.addColorStop(0, '#c4d6f0'); l.addColorStop(1, '#8aa6d0'); g.fillStyle = l; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, 880 + 16 * Math.sin(x * .008 + .4)); g.lineTo(2048, 1024); g.fill(); for (const [x, y, k] of [[90, 906, 2.3], [230, 890, 1.5], [420, 900, 2.0], [640, 906, 2.4], [760, 892, 1.3], [860, 896, .9], [1330, 890, 1.2], [1440, 912, 2.3], [1700, 896, 1.5], [1830, 910, 2.4], [1960, 890, 1.4]]) fir(g, x, y, k, '#142b3f', '#a9c3e6'); })];
export const wide = (view, far = [1.7, .9, .3]) => { const winM = deep(view, far, 5.4, 2.5); winM.fragmentShader = winM.fragmentShader.replace(/float s=[^;]*;p\.y\+=z\*\.2;return clamp\(p\/s\+\.5,\.004,\.996\);/, 'vec2 s=vec2(5.4+z*.9,2.7+z*.45);p.y+=z*.1;return clamp(p/s+.5,.004,.996);'); return winM; };

/* ---------- 도토리 ---------- */
export function dotori(x, z, ry, parent = scene) {
  const furs = [], cat = group(x, 0, z, parent); cat.rotation.y = ry; const furM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const BR = new T.Color('#b48a68'), DK = new T.Color('#5e4433'), WH = new T.Color('#fff6e8'), tmp = new T.Color();
  const fur = (o, f) => { const g = o.geometry, p = g.attributes.position, c = new Float32Array(p.count * 3), q = V(0, 0, 0); o.updateMatrix(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(o.matrix); const [w, d] = f(q.x, q.y, q.z); tmp.copy(BR).lerp(DK, Math.min(1, Math.max(0, d))).lerp(WH, Math.min(1, Math.max(0, w))); tmp.toArray(c, i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); o.material = furM; furs.push(o); return o; };
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, stripe = (v, k = 34) => sm(.1, .55, Math.sin(v * k)) * .85;
  const loft = (rings, p, seg = 40, up = 40) => { const cz = new T.CatmullRomCurve3(rings.map(r => V(r[1], r[0], 0))), rr = new T.CatmullRomCurve3(rings.map(r => V(r[2], r[3], 0))), g = new T.PlaneGeometry(1, 1, seg, up), a = g.attributes.position; for (let j = 0; j <= up; j++) { const c = cz.getPoint(1 - j / up), r = rr.getPoint(1 - j / up); for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2; a.setXYZ(j * (seg + 1) + i, Math.sin(t) * r.x, c.y, c.x + Math.cos(t) * r.y); } } g.computeVertexNormals(); return put(g, furM, 0, 0, 0, p); };
  const body = fur(loft([[0, -.02, .02, .02], [.012, -.02, .108, .125], [.07, -.028, .122, .135], [.15, -.02, .108, .115], [.23, .006, .083, .086], [.3, .022, .062, .064], [.345, .026, .05, .05]], cat, 48, 48), (x, y, z) => [sm(.035, .075, z - Math.abs(x) * .75 + y * .04), stripe(y * 1.25 + Math.abs(x) * .9 - z * .35, 58)]);
  for (const s of [-1, 1]) { const h = ball(.072, furM, s * .078, .068, -.005, cat); h.scale.set(.72, .96, 1.2); fur(h, (x, y, z) => [sm(.05, .09, z), stripe(y * 1.3 + z * .8, 60)]); const f = ball(.03, furM, s * .088, .022, .088, cat); f.scale.set(.95, .72, 1.5); fur(f, () => [1, 0]);
    fur(loft([[.012, .1, .023, .027], [.05, .098, .021, .022], [.12, .088, .024, .026], [.2, .062, .03, .034]].map(r => r), cat, 20, 16), () => [1, 0]).position.x = s * .034; const w = ball(.028, furM, s * .034, .02, .112, cat); w.scale.set(.95, .72, 1.25); fur(w, () => [1, 0]); }
  const head = group(0, .385, .045, cat), skull = ball(.083, furM, 0, 0, 0, head); skull.scale.set(1.1, .95, .96); fur(skull, (x, y, z) => [Math.max(sm(.0, .03, z - y * 1.2 - .035 - Math.abs(x) * .35), sm(.014, .004, Math.abs(x)) * sm(.02, .05, z)), stripe(x * 1.6 + (y < .02 ? y : 0), 74) * (y > -.02 ? 1 : .4)]);
  for (const s of [-1, 1]) { const c = ball(.03, furM, s * .02, -.028, .064, head); c.scale.set(1, .78, .8); fur(c, () => [1, 0]); const e = put(new T.ConeGeometry(.036, .078, 20, 4), furM, s * .055, .082, -.008, head); e.scale.z = .5; e.rotation.z = -s * .26; fur(e, (x, y) => [0, .35 + sm(.08, .12, y) * .5]); const n = put(new T.ConeGeometry(.023, .054, 16), '#dc9a8c', s * .0545, .0775, .0075, head); n.scale.z = .35; n.rotation.z = -s * .26; n.castShadow = false; }
  const eyeT = paint(128, 128, (g) => { g.fillStyle = '#1c1512'; g.fillRect(0, 0, 128, 128); const o = g.createRadialGradient(64, 64, 8, 64, 64, 46); o.addColorStop(0, '#9fe0b0'); o.addColorStop(.75, '#4fae86'); o.addColorStop(1, '#1f5c48'); g.fillStyle = o; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill(); g.fillStyle = '#0c0a0a'; g.beginPath(); g.ellipse(64, 64, 17, 34, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(80, 46, 9, 0, 7); g.fill(); });
  const eyes = [-1, 1].map((s) => { const e = put(new T.CircleGeometry(.0195, 28), new T.MeshBasicMaterial({ map: eyeT, color: '#d8d8d8' }), s * .036, .012, .0755, head); e.rotation.set(-.12, s * .42, 0); e.castShadow = false; return e; });
  const nose = ball(.0085, '#d98a7e', 0, -.013, .09, head); nose.scale.set(1.25, .8, .7); for (const s of [-1, 1]) for (const k of [0, 1, 2]) { const w = cyl(.0007, .0007, .1, '#f4ede0', s * .075, -.024 - k * .007, .068, head, 4); w.rotation.set(0, s * .45, Math.PI / 2 + s * (k - 1) * .16); w.castShadow = false; }
  const collar = put(new T.TorusGeometry(.055, .0095, 10, 36), mat('#9c2f2a', .6), 0, .325, .027, cat); collar.rotation.x = Math.PI / 2 + .12; ball(.0155, brass, 0, .308, .088, cat);
  const tail = fur(tube([[.06, .035, -.12], [.15, .03, -.1], [.2, .028, .0], [.17, .028, .1], [.12, .028, .14]], .021, furM, cat, 40, 14), (x, y, z) => [sm(.1, .13, z), stripe(x + z, 70)]); fur(ball(.021, furM, .12, .028, .14, cat), () => [1, 0]);
  for (const o of furs) skin(o, 'fur', .3); furs[0].material.bumpScale = .5; const v = V(0, 0, 0);
  return { g: cat, head, tick(t, k, to, moving) { head.getWorldPosition(v); const yaw = Math.max(-1.25, Math.min(1.25, Math.atan2(to.x - v.x, to.z - v.z) - cat.rotation.y)), pit = Math.max(-.5, Math.min(.5, Math.atan2(to.y - v.y, Math.hypot(to.x - v.x, to.z - v.z)))); head.rotation.y += (yaw - head.rotation.y) * k * .7; head.rotation.x += (-pit - head.rotation.x) * k * .7;
    if (moving) { body.scale.x = 1 + Math.sin(t * 1.9) * .012; for (const e of eyes) e.scale.y = t % 4.3 < .13 ? .08 : 1; tail.rotation.y = Math.sin(t * .8) * .06; } return Math.abs(yaw - head.rotation.y) > .01; } };
}

/* 나뭇결 — 나무 색을 쓴 것 전부에 */
export async function grain(size = .8) { const woods = [OAK, DARK, DEEP, EW, PLANK].map(c => mat(c)), todo = []; let k = 0; scene.traverse((o) => { if (o.isMesh && !o.userData.kind && woods.includes(o.material)) todo.push(o); }); for (const o of todo) { skin(o, 'wood', size); if (++k % 60 === 0) await breath(); } }

/* ---------- 그림·화분·바닥 자국·등 ---------- */
export const painted = (w, h, f) => new T.MeshStandardMaterial({ roughness: .62, map: paint(w, h, f) });
export const canvasOn = (w, h, m, p, x, y, z, frame) => { const g = group(x, y, z, p); if (frame) { for (const s of [-1, 1]) { rbox(.045, h + .09, .035, .008, frame, s * (w / 2 + .022), 0, 0, g); rbox(w + .09, .045, .035, .008, frame, 0, s * (h / 2 + .022), 0, g); } } else box(w, h, .022, CREAM, 0, 0, -.002, g); const o = put(new T.PlaneGeometry(w, h), m, 0, 0, .011, g); o.castShadow = false; return g; };
export const scape = (sky, far, mid, near, sun) => (g) => { const w = 480, h = 340, l = g.createLinearGradient(0, 0, 0, h * .7); sky.forEach((c, i) => l.addColorStop(i / (sky.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = sun; g.beginPath(); g.arc(340, 110, 20, 0, 7); g.fill();
    [[far, 200, 60, .9], [mid, 236, 38, 2.4], [near, 290, 20, 4]].forEach(([c, y, a, s]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, y - a * Math.abs(Math.sin(x * .011 + s)) - 5 * Math.sin(x * .07 + s)); g.lineTo(w, h); g.fill(); });
    let k = 11; const R = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { g.globalAlpha = .1; g.fillStyle = R() > .5 ? '#fff' : '#1c1a2a'; g.fillRect(R() * w, R() * h, 6 + R() * 22, 1.5 + R() * 2); } g.globalAlpha = 1; };
const leafM = ['#5d8a55', '#4a7549', '#6f9a5e'].map(c => new T.MeshStandardMaterial({ color: c, roughness: .55, side: T.DoubleSide }));
export const pot = (x, z, k, n, len, wide) => { const g = group(x, 0, z); lathe([[0, 0], [.15 * k, 0], [.2 * k, .32 * k], [.22 * k, .32 * k], [.22 * k, .38 * k], [.185 * k, .38 * k], [.18 * k, .32 * k], [0, .32 * k]], '#a85f3e', 0, 0, 0, g); cyl(.18 * k, .18 * k, .01, '#2e2018', 0, .335 * k, 0, g);
    for (let i = 0; i < n; i++) { const q = new T.PlaneGeometry(wide, len, 4, 10), a = q.attributes.position, up = .5 + (i * 37 % 10) / 12; for (let j = 0; j < a.count; j++) { const u = a.getY(j) / len + .5, w = Math.sin(Math.PI * Math.min(1, u * .94 + .06)) ** .7, x0 = a.getX(j); a.setXYZ(j, x0 * w, Math.sin(u * 1.5) * len * up * .9 - u * u * len * .26, u * len * (1.12 - up * .55) + Math.abs(x0) * w * .35); } q.computeVertexNormals(); const m = put(q, leafM[i % 3], 0, .32 * k, 0, g); m.rotation.y = i * 2.4; } return g; };
export const decal = (w, d, m, x, z, r, p = scene, y = .003) => { const o = put(new T.PlaneGeometry(w, d), m, x, y, z, p); o.rotation.set(-Math.PI / 2, 0, r); o.castShadow = false; return o; };
export const point = (c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 2); l.position.set(x, y, z); scene.add(l); return l; };

/* 벽등 — 종이 등롱. dir = 벽에서 나온 쪽 */
const paper = new T.MeshStandardMaterial({ color: '#ffdf9a', emissive: '#ffab4a', emissiveIntensity: 1.5, roughness: .9 });
export const lantern = (x, y, z, ry, p = scene, k = 1) => { const g = group(x, y, z, p); g.rotation.y = ry; g.scale.setScalar(k); box(.09, .2, .02, DARK, 0, -.02, .01, g); beam([0, .02, .01], [0, .02, .12], .018, .018, DARK, g); const b = cyl(.062, .062, .19, paper, 0, 0, .13, g, 24); b.castShadow = false; for (const h of [-.1, 0, .1]) { const t = cyl(h ? .068 : .0645, h ? .068 : .0645, h ? .018 : .008, DARK, 0, h, .13, g, 24); t.castShadow = false; } for (let i = 0; i < 6; i++) { const a = i * 1.047, o = box(.007, .19, .007, DARK, Math.cos(a) * .064, 0, .13 + Math.sin(a) * .064, g); o.castShadow = false; } lathe([[0, -.16], [.012, -.155], [.03, -.125], [.055, -.108]], brass, 0, 0, .13, g, 20); halo(0, 0, .2, .85, g); return g; };
/* 널마루 — 결이 가로(x) 또는 세로(z) */
const TONES = ['#80604a', '#775741', '#8a6a52', '#70513c'];
export const planks = (g, x0, x1, z0, z1, along = 'x', y = 0) => { const L = along === 'x' ? [x0, x1] : [z0, z1], S = along === 'x' ? [z0, z1] : [x0, x1], n = Math.round((S[1] - S[0]) / .278), w = (S[1] - S[0]) / n;
  for (let i = 0; i < n; i++) for (let j = -1; j < (L[1] - L[0]) / 2.4 + 1; j++) { const off = (i * 5 % 7) / 7 * 2.4, a = Math.max(L[0], L[0] + j * 2.4 + off), b = Math.min(L[1], L[0] + (j + 1) * 2.4 + off); if (b - a < .05) continue; const m = (a + b) / 2, c = S[0] + (i + .5) * w, t = TONES[(i * 7 + j * 3 + 8) % 4]; along === 'x' ? box(b - a - .006, .06, w - .006, t, m, y - .03, c, g) : box(w - .006, .06, b - a - .006, t, c, y - .03, m, g); }
  put(new T.BoxGeometry(x1 - x0, .04, z1 - z0), '#24150d', (x0 + x1) / 2, y - .05, (z0 + z1) / 2); };
/* 벽 하나 — a~b 를 잇고 문·창 구멍을 낸다. axis 'x' 면 z=at 에, 'z' 면 x=at 에 선 벽. in = 방 안쪽 방향(+1·-1), holes = [가운데, 너비, 아래, 높이] */
export const wallOf = (walls, wood, axis, at, inn, a, b, tall, holes = [], rail = .93, y = 0) => {
  const W = (u0, u1, y0, y1) => { if (u1 - u0 < .01 || y1 - y0 < .01) return; const l = u1 - u0, h = y1 - y0, m = (u0 + u1) / 2, c = y + (y0 + y1) / 2, o = at - inn * .08; axis === 'x' ? box(l, h, .16, PLASTER, m, c, o, walls) : box(.16, h, l, PLASTER, o, c, m, walls); };
  const D = (u, v, l, h, t, c, off = 0) => { const o = at + inn * (t / 2 + off); return axis === 'x' ? box(l, h, t, c, u, y + v, o, wood) : box(t, h, l, c, o, y + v, u, wood); };
  let u = a; const hs = [...holes].sort((p, q) => p[0] - q[0]); for (const [c, w, y0, h] of hs) { W(u, c - w / 2, 0, tall); W(c - w / 2, c + w / 2, 0, y0); W(c - w / 2, c + w / 2, y0 + h, tall); u = c + w / 2; } W(u, b, 0, tall);
  const low = hs.filter(h => h[2] < rail), cuts = [a, ...low.flatMap(([c, w]) => [c - w / 2 - .05, c + w / 2 + .05]), b];
  for (let i = 0; i < cuts.length; i += 2) { const p = cuts[i], q = cuts[i + 1], l = q - p; if (l < .06) continue; const m = (p + q) / 2, n = Math.max(1, Math.round(l / .3)), s = l / n; D(m, rail / 2, l, rail - .03, .01, DEEP); for (let k = 0; k < n; k++) D(p + (k + .5) * s, rail / 2 + .005, s - .008, rail - .07, .03, k % 3 ? DARK : PLANK); D(m, rail, l, .07, .07, OAK); D(m, .065, l, .13, .05, DEEP); }
};
/* 창 — 풍경을 나눠 보는 유리와 살, 바깥에 쌓인 눈. 벽 안쪽(+z)을 보는 묶음에 넣는다 */
export const pane = (p, view, cx, w, y0, h, cols = 2, bars = [.34, .68], shift = 0) => {
  const m = wide(view); m.uniforms.wh.value = new T.Vector2(5.4, 2.5); const g = new T.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < a.count; i++) { a.setX(i, .5 + ((a.getX(i) - .5) * w + cx + shift) / 5.4); a.setY(i, .5 + (a.getY(i) - .5) * h / 2.5); }
  const o = put(g, m, cx, y0 + h / 2, -.15, p); o.castShadow = o.receiveShadow = false; const F = (x, y, c, d) => box(c, d, .09, DARK, cx + x, y0 + y, -.05, p);
  F(0, .035, w, .07); F(0, h - .035, w, .07); F(-w / 2 + .035, h / 2, .07, h); F(w / 2 - .035, h / 2, .07, h); for (let i = 1; i < cols; i++) F(-w / 2 + w * i / cols, h / 2, i * 2 === cols ? .06 : .03, h); for (const b of bars) F(0, h * b, w, .035);
  const sn = new T.PlaneGeometry(w - .12, .12, 40, 1), q = sn.attributes.position; for (let i = 0; i <= 40; i++) q.setY(i, .035 + .028 * Math.sin(i * .5 + cx) + .012 * Math.sin(i * 1.7) + (Math.abs(i - 20) / 20) ** 3 * .05); put(sn, new T.MeshBasicMaterial({ color: '#c3d5f2' }), cx, y0 + .12, -.115, p).castShadow = false; return o; };
/* 한 묶음 안의 움직이지 않는 것들을 재질별로 합친다 */
export const melt = (g) => { for (const o of g.children) if (o.isMesh && o.geometry.index) o.geometry = o.geometry.toNonIndexed(); if (g.children.every(o => o.isMesh)) fuse(g); };
/* 여닫이문 한 짝 — 돌쩌귀가 원점, 문은 -z → +z 로 뻗는다 */
export const leaf = (p, w = .92, h = 2.08) => { const L = rbox(w, h, .045, .006, OAK, 0, h / 2 + .01, w / 2, p); L.rotation.y = Math.PI / 2; for (const y of [.265, .72]) for (const s of [-1, 1]) { const q = rbox(w - .26, h * .345, .012, .01, DARK, s * .024, h * y, w / 2, p); q.rotation.y = Math.PI / 2; } for (const s of [-1, 1]) ball(.028, brass, s * .05, 1.0, w - .06, p); return p; };
/* 계단 — 원점에서 +x 로 n 칸. up = 1 오름, -1 내림. 너비는 z 방향 w */
export const stairs = (p, n, w, up) => { const run = .27, rise = .185; for (let i = 0; i < n; i++) { const y = up > 0 ? (i + 1) * rise : -(i + 1) * rise; box(run + .03, .045, w, OAK, (i + .5) * run, y - .0225, 0, p); box(.02, rise, w - .02, DARK, up > 0 ? i * run + .01 : (i + 1) * run - .01, up > 0 ? y - rise / 2 - .02 : y - rise / 2, 0, p); } return [n * run, n * rise * up]; };
/* 구운 그늘 붙이고 합치기 — 굽는 중(?bake)이면 건드리지 않는다 */
export async function shadeAll(tag, bake, groups) { if (/bake/.test(location.search)) return; for (const [n, [l, ...a]] of Object.entries(bake.src)) shadeBy(tag + '-' + n, [...l], ...a); await breath(); for (const g of groups) { fuse(g); await breath(); } }
export const fall = (o, dt, h, v) => { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * v * (.6 + i % 5 * .2); if (y < 0) y += h; else if (y > h) y -= h; a.setY(i, y); } a.needsUpdate = true; };

/* 묶음 안의 안 움직이는 것을 전부(손자까지) 재질별 한 덩어리로. 그대로 둘 것은 userData.keep */
export const weld = (g) => { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), by = new Map(), gone = [], m4 = new T.Matrix4();
  (function dig(o) { for (const c of o.children) { if (c.userData.keep) continue; if (c.isMesh && c.material.visible !== false && !Array.isArray(c.material)) { const k = c.material.uuid + c.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(c); gone.push(c); } dig(c); } })(g);
  for (const l of by.values()) { if (l.length < 2) continue; const q = l.map(o => { const a = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); a.applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)); return a; }), out = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) { const f = new Float32Array(q.reduce((n, a) => n + a.attributes[k].array.length, 0)); let i = 0; for (const a of q) { f.set(a.attributes[k].array, i); i += a.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(f, k === 'uv' ? 2 : 3)); }
    const o = new T.Mesh(out, l[0].material); o.castShadow = l[0].castShadow; o.receiveShadow = l[0].receiveShadow; g.add(o); for (const c of l) c.parent.remove(c); }
  return g; };
/* 작은 전구 여럿 — 점 하나씩 */
export const bulbs = (list, size, c, p = scene) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(list.flat()), 3)); const o = new T.Points(g, new T.PointsMaterial({ color: c, size, map: dot, transparent: true, depthWrite: false, toneMapped: false })); o.add(new T.Points(g, new T.PointsMaterial({ color: '#ffb060', size: size * 6, map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }))); p.add(o); return o; };
export const rnd = (s) => () => (s = s * 16807 % 2147483647) / 2147483647;
