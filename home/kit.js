/* swbins 방 — 모양·재질 도구. home/room.js 와 쉬어가기 표지 그림이 같이 쓴다 */
import * as T from './three-0.160.0.module.min.js';
export { T };
export const scene = new T.Scene();
export const mats = {};
export const mat = (c, r = .85, m = 0) => mats[c + r + m] ||= new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
export const put = (geo, m, x, y, z, parent = scene) => {
  const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
};
export const box = (w, h, d, m, x, y, z, p) => put(new T.BoxGeometry(w, h, d), m, x, y, z, p);
export const cyl = (a, b, h, m, x, y, z, p, s = 32) => put(new T.CylinderGeometry(a, b, h, s), m, x, y, z, p);
export const ball = (r, m, x, y, z, p) => put(new T.SphereGeometry(r, 32, 24), m, x, y, z, p);
export function rbox(w, h, d, r, m, x, y, z, p) {           // 모서리가 둥근 상자
  const b = Math.min(.03, d / 4), s = new T.Shape(), X = w / 2 - b, Y = h / 2 - b;
  s.moveTo(-X + r, -Y); s.lineTo(X - r, -Y); s.quadraticCurveTo(X, -Y, X, -Y + r); s.lineTo(X, Y - r); s.quadraticCurveTo(X, Y, X - r, Y);
  s.lineTo(-X + r, Y); s.quadraticCurveTo(-X, Y, -X, Y - r); s.lineTo(-X, -Y + r); s.quadraticCurveTo(-X, -Y, -X + r, -Y);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -d / 2 + b); return put(g, m, x, y, z, p);
}
export const group = (x, y, z, p = scene) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const loader = new T.TextureLoader();
export const tex = (u) => { const t = loader.load(new URL(`tex/${u}.webp`, import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
export const flat = (map, o = {}) => new T.MeshBasicMaterial({ map, toneMapped: false, ...o });

