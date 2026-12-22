/* swbins 첫 화면의 방 — 스크롤하면 카메라가 물건마다 들른다. 밝게=낮, 어둡게=밤.
   3D 가 안 되거나 데이터 절약이면 html.flat 이 붙고 그림 한 장으로 대신한다(글·링크는 그대로). */
import { T, scene, mat, put, box, cyl, ball, rbox, group, loader, tex, paint, flat } from './kit.js';

const root = document.documentElement, canvas = document.getElementById('stage');
const flatPage = () => root.classList.add('flat');
if (navigator.connection && navigator.connection.saveData) { flatPage(); throw new Error('데이터 절약 — 그림으로 대신함'); }
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { if (localStorage.getItem('swbins-still')) calm = true; } catch (e) {}
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }); }
catch (e) { flatPage(); throw e; }
canvas.addEventListener('webglcontextlost', flatPage);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
scene.background = new T.Color();
const cam = new T.PerspectiveCamera(32, 1, .1, 80);

/* ---------- 방 ---------- */
const WOOD = '#8a5a3a', WOOD2 = '#6d452c', WALL = '#4d7068', CREAM = '#f0e2c4';
for (let i = 0; i < 14; i++) box(8.2, .16, .43, ['#a06c45', '#97643f', '#a87449'][i * 7 % 3], 0, -.08, -2.85 + i * .44);
box(8.4, 4.6, .16, WALL, 0, 2.2, -3.12);
box(.16, 4.6, 6.2, '#456660', -4.16, 2.2, -.05);
box(.16, 4.6, 6.2, '#456660', 4.16, 2.2, -.05);
box(8.2, .2, .06, CREAM, 0, .1, -3.01); box(.06, .2, 6.1, CREAM, -4.05, .1, -.05); box(.06, .2, 6.1, CREAM, 4.05, .1, -.05);

/* 창문 + 밖에 내리는 눈 */
const sky = (top, mid, low, disc, dx, dy, r, far, near, tree) => paint(512, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, top); s.addColorStop(.7, mid); s.addColorStop(1, low);
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = disc; g.beginPath(); g.arc(dx, dy, r, 0, 7); g.fill();
  g.fillStyle = far; g.beginPath(); g.moveTo(0, 400); g.quadraticCurveTo(140, 310, 290, 390); g.quadraticCurveTo(400, 330, 512, 385); g.lineTo(512, 512); g.lineTo(0, 512); g.fill();
  g.fillStyle = tree; for (const [x, y, k] of [[60, 390, 1], [105, 380, .7], [430, 390, 1.1], [475, 400, .8]]) { g.beginPath(); g.moveTo(x, y - 90 * k); g.lineTo(x + 28 * k, y); g.lineTo(x - 28 * k, y); g.fill(); }
});
const night = sky('#16284f', '#4a6c9c', '#8ea9c6', '#fff3cf', 370, 120, 38, '#b9cbdd', '', '#24405a');
const noon = sky('#7db9de', '#bfe0ee', '#eef6f5', '#fffbe6', 380, 110, 44, '#f4f8f8', '', '#4d7f6e');
const win = group(-2.35, 2.55, -3.02);
const pane = put(new T.PlaneGeometry(1.9, 1.9), flat(night), 0, 0, .01, win); pane.castShadow = false;
for (const x of [-1, 0, 1]) box(x ? .12 : .06, 2.1, .12, CREAM, x, 0, .05, win);
for (const y of [-1, 0, 1]) box(2.1, y ? .12 : .06, .12, CREAM, 0, y, .05, win);
box(2.5, .1, .95, CREAM, 0, -1.08, .46, win);
const flakes = (n, w, h, d, size, p) => {
  const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - .5) * w; a[i * 3 + 1] = Math.random() * h; a[i * 3 + 2] = (Math.random() - .5) * d; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
  const o = new T.Points(g, new T.PointsMaterial({ color: '#fff', size, transparent: true, opacity: .9, depthWrite: false })); p.add(o); return o;
};
const outside = flakes(90, 1.85, 1.85, .02, .035, win); outside.position.set(0, -.93, .035);

/* 책상과 혼자 일하는 PC */
const pc = group(.35, 0, -2.25);
rbox(3, .12, 1.25, .04, WOOD, 0, 1.12, 0, pc);
for (const x of [-1.35, 1.35]) for (const z of [-.5, .5]) box(.1, 1.08, .1, WOOD2, x, .54, z, pc);
rbox(.8, .5, 1.0, .03, WOOD2, .95, .82, 0, pc); ball(.035, mat('#e0b25a', .35, .7), .95, .84, .52, pc);
rbox(1.86, 1.12, .09, .05, '#22302f', -.1, 2.0, -.25, pc);
box(.12, .32, .08, '#22302f', -.1, 1.33, -.28, pc); rbox(.6, .04, .36, .02, '#22302f', -.1, 1.2, -.25, pc);
const shots = ['app-taskhand', 'app-dungilog', 'app-gongbang'].map(tex);
const screen = put(new T.PlaneGeometry(1.74, .98), flat(shots[0]), -.1, 2.0, -.2, pc); screen.castShadow = false;
rbox(1.05, .05, .34, .02, '#e8dcc2', -.15, 1.21, .32, pc);
const keys = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) keys.push(box(.072, .035, .075, (r + c * 3) % 13 ? '#fbf4e4' : '#d9734a', -.6 + c * .09, 1.25, .23 + r * .095, pc));
const mouse = ball(.085, '#fbf4e4', .62, 1.21, .34, pc); mouse.scale.set(.8, .5, 1.2);
const lamp = group(1.2, 1.18, -.2, pc);
cyl(.17, .19, .04, '#d9734a', 0, .02, 0, lamp); cyl(.022, .022, .72, mat('#e0b25a', .35, .7), 0, .38, 0, lamp);
const shade = put(new T.CylinderGeometry(.15, .3, .32, 40, 1, true), new T.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ff9d45', emissiveIntensity: .75, side: T.DoubleSide }), 0, .84, 0, lamp); shade.castShadow = false;
cyl(.09, .075, .19, '#5f8f8a', -1.25, 1.28, .25, pc);

/* 선반의 책 */
box(2.3, .07, .34, WOOD, .45, 3.35, -2.86);
[['#d9734a', .52], ['#f0e2c4', .44], ['#6b8f7d', .48], ['#e0a94a', .4], ['#476a86', .5], ['#a4463a', .46], ['#f0e2c4', .38], ['#6b8f7d', .5]].forEach(([c, h], i) => box(.12 + i % 3 * .02, h, .26, c, -.5 + i * .155, 3.39 + h / 2, -2.86));
cyl(.12, .09, .18, '#d9734a', 1.3, 3.48, -2.86); for (let i = 0; i < 7; i++) { const l = ball(.09, '#6f9a5f', 1.3 + Math.sin(i * 2.4) * .1, 3.66 + i % 3 * .06, -2.86 + Math.cos(i * 2.4) * .08); l.scale.set(.7, 1.3, .5); }

/* 사진관: 카메라와 벽 사진 */
const photo = group(2.9, 0, -1.9);
const cw = mat(WOOD2);
for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = cyl(.028, .035, 1.5, cw, Math.sin(a) * .27, .72, Math.cos(a) * .27, photo, 10); l.rotation.set(-Math.cos(a) * .36, 0, Math.sin(a) * .36); }
const camera = group(0, 1.68, 0, photo); camera.rotation.y = -.45;
rbox(.62, .56, .32, .04, WOOD, 0, 0, -.14, camera);
for (let i = 0; i < 5; i++) box(.48 - i * .02, .44 - i * .02, .035, i % 2 ? '#a4463a' : '#8a352c', 0, 0, .05 + i * .045, camera);
box(.44, .42, .05, WOOD, 0, 0, .29, camera);
const brass = mat('#e0b25a', .3, .8);
for (const [r, h, z] of [[.15, .16, .38], [.17, .04, .47]]) cyl(r, r, h, brass, 0, 0, z, camera).rotation.x = Math.PI / 2;
const lens = ball(.125, new T.MeshStandardMaterial({ color: '#17334a', roughness: .08, metalness: .5 }), 0, 0, .46, camera); lens.scale.z = .35;
const pic = (u, x, y, w, h, r) => { const g = group(x, y, -3.0); g.rotation.z = r; box(w + .14, h + .24, .03, '#fbf4e4', 0, -.04, 0, g); const m = put(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(u), roughness: .7 }), 0, .02, .02, g); m.castShadow = false; ball(.03, '#d9734a', 0, h / 2 + .11, .03, g); return g; };
const pics = [pic('pic-hangyeoul', 2.75, 3.25, 1.3, .73, -.03), pic('pic-face', 3.55, 2.35, .5, .5, .07), pic('pic-nunmaeul', 2.2, 2.35, .72, .41, .05)];

/* 창턱의 스노볼 */
const globe = group(-2.35, 1.52, -2.62);
cyl(.33, .38, .16, WOOD2, 0, .08, 0, globe); cyl(.3, .3, .03, brass, 0, .17, 0, globe);
const inside = group(0, .2, 0, globe);
const snowG = ball(.29, '#eef4f8', 0, -.17, 0, inside); snowG.scale.y = .8;
for (const [x, z, c, k] of [[-.12, .04, '#a4463a', 1], [.11, -.03, '#e0a94a', .85], [.02, .17, '#476a86', .65]]) {
  box(.13 * k, .12 * k, .12 * k, c, x, .1, z, inside); const r = put(new T.ConeGeometry(.12 * k, .1 * k, 4), '#fff', x, .1 + .11 * k, z, inside); r.rotation.y = .785;
  const w = box(.035 * k, .04 * k, .01, new T.MeshBasicMaterial({ color: '#ffdf8a' }), x, .1, z + .062 * k, inside); w.castShadow = false;
}
for (const [x, z] of [[-.02, -.12], [.2, .1], [-.22, -.05]]) put(new T.ConeGeometry(.055, .2, 8), '#3f7360', x, .13, z, inside);
const gsnow = flakes(110, .44, .46, .44, .016, inside); gsnow.position.y = .03;
const glass = ball(.4, new T.MeshPhysicalMaterial({ color: '#dff0ff', roughness: .03, transparent: true, opacity: .17, clearcoat: 1, depthWrite: false }), 0, .47, 0, globe); glass.castShadow = false;
inside.position.y = .25;

/* 다른 세계로 가는 문 */
const door = group(4.05, 0, -.45); door.rotation.y = -Math.PI / 2;
const world = paint(256, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2b1c5c'); s.addColorStop(.45, '#c2508a'); s.addColorStop(.72, '#ffb067'); s.addColorStop(1, '#ffe3a1'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % w, (i * 61) % 190, 2, 2);
  g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(150, 330, 44, 0, 7); g.fill();
  g.fillStyle = '#5b2a63'; g.beginPath(); g.moveTo(0, 390); g.lineTo(80, 330); g.lineTo(150, 392); g.lineTo(215, 345); g.lineTo(256, 385); g.lineTo(256, 512); g.lineTo(0, 512); g.fill();
  g.fillStyle = '#ffd98f'; g.beginPath(); g.moveTo(110, 512); g.lineTo(140, 400); g.lineTo(150, 400); g.lineTo(210, 512); g.fill();
});
const portal = put(new T.PlaneGeometry(1.3, 2.7), flat(world), 0, 1.35, .02, door); portal.castShadow = false;
for (const x of [-.72, .72]) box(.16, 2.86, .2, CREAM, x, 1.43, .06, door);
box(1.6, .16, .2, CREAM, 0, 2.82, .06, door);
const leaf = group(-.64, 0, .1, door); const lf = rbox(1.28, 2.68, .08, .01, '#d9734a', .64, 1.35, 0, leaf);
for (const y of [.75, 1.95]) rbox(.86, .85, .03, .02, '#c4623c', .64, y, .045, leaf);
ball(.06, brass, 1.14, 1.3, .1, leaf);

/* 찻상, 카드, 고양이 */
const rug = cyl(1.65, 1.65, .03, '#a4463a', -1.7, .02, .75, scene, 64); cyl(1.45, 1.45, .035, '#e8d3ab', -1.7, .022, .75, scene, 64); cyl(1.32, 1.32, .04, '#b5533f', -1.7, .024, .75, scene, 64);
rug.castShadow = false;
const tea = group(-1.8, 0, .7);
cyl(.82, .82, .08, WOOD, 0, .52, 0, tea, 56); for (let i = 0; i < 4; i++) cyl(.045, .035, .5, WOOD2, Math.cos(i * 1.57 + .8) * .55, .25, Math.sin(i * 1.57 + .8) * .55, tea, 12);
const cardBack = tex('card-back');
const cards = ['sun', 'star', 'moon'].map((n, i) => {
  const c = group(-.3 + i * .33, .575, .2 - Math.abs(i - 1) * .05, tea); c.rotation.y = (1 - i) * .2;
  const spin = group(0, 0, 0, c); const g = new T.PlaneGeometry(.28, .46);
  const e = box(.3, .008, .48, '#fbf4e4', 0, 0, 0, spin);
  const a = put(g, new T.MeshStandardMaterial({ map: cardBack, roughness: .6 }), 0, .006, 0, spin); a.rotation.x = -Math.PI / 2;
  const b = put(g, new T.MeshStandardMaterial({ map: tex(`card-${n}`), roughness: .6 }), 0, -.006, 0, spin); b.rotation.set(Math.PI / 2, 0, Math.PI);
  a.castShadow = b.castShadow = false; c.userData = { spin, open: i === 1 ? 1 : 0, now: i === 1 ? 1 : 0 }; return c;
});
cyl(.13, .09, .15, '#f0e2c4', .48, .64, -.25, tea); cyl(.115, .115, .01, '#7a4524', .48, .713, -.25, tea); cyl(.2, .17, .02, '#f0e2c4', .48, .57, -.25, tea);
const pot = ball(.19, '#5f8f8a', -.35, .71, -.36, tea); pot.scale.y = .8; ball(.035, '#5f8f8a', -.35, .88, -.36, tea);
const sp = cyl(.025, .045, .2, '#5f8f8a', -.13, .74, -.36, tea); sp.rotation.z = -.9;
const cat = group(-.35, .04, 1.25); cat.rotation.y = .35;
const cush = cyl(.6, .64, .16, '#e0a94a', 0, .08, 0, cat, 48);
const FUR = '#3a3634', body = ball(.38, FUR, 0, .34, 0, cat); body.scale.set(1.15, .62, .88);
const head = group(.32, .36, .2, cat); ball(.2, FUR, 0, 0, 0, head).scale.set(1, .85, .92);
for (const x of [-.11, .11]) { const e = put(new T.ConeGeometry(.07, .13, 4), FUR, x, .17, 0, head); e.rotation.y = .785; }
for (const x of [-.075, .075]) { const e = put(new T.TorusGeometry(.03, .007, 6, 12, Math.PI), '#f0e2c4', x, .0, .183, head); e.rotation.z = Math.PI; }
ball(.022, '#d98a7a', 0, -.045, .19, head);
const tail = put(new T.TorusGeometry(.4, .055, 12, 32, 2.6), FUR, 0, .22, .02, cat); tail.rotation.set(Math.PI / 2, 0, .5); tail.scale.set(1.1, .9, 1);

/* ---------- 빛 — 낮과 밤 ---------- */
const hemi = new T.HemisphereLight(); scene.add(hemi);
const key = new T.DirectionalLight(); key.position.set(-3.5, 8, 7); key.castShadow = true;
key.shadow.mapSize.set(innerWidth <= 760 ? 1024 : 2048, innerWidth <= 760 ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.autoUpdate = false;
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, far: 24 }); scene.add(key);
const light = (c, d, x, y, z) => { const l = new T.PointLight(c, 0, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
const lampL = light('#ff9d45', 6, 1.55, 2.1, -2.1), glow = light('#8fd0d8', 4, .25, 2, -1.5), moon = light('#7fa8e0', 5, -2.3, 2.7, -2.2), beyond = light('#ff8a5c', 5, 3.5, 1.4, -.45);
let door1 = 1, dirty = true;
function daylight() {
  const dark = root.getAttribute('data-theme') === 'dark';
  scene.background.set(getComputedStyle(root).getPropertyValue('--bg').trim());
  hemi.color.set(dark ? '#b9d3e6' : '#ffffff'); hemi.groundColor.set(dark ? '#5b3a26' : '#c9a27c'); hemi.intensity = dark ? 1.15 : 2.1;
  key.color.set(dark ? '#ffe2b8' : '#fff6e6'); key.intensity = dark ? 1.9 : 3.1;
  lampL.intensity = dark ? 9 : 0; glow.intensity = dark ? 2.2 : 0; moon.intensity = dark ? 5 : 0; door1 = dark ? 1 : .45;
  mat(WALL).color.set(dark ? WALL : '#b4cbb9'); mat('#456660').color.set(dark ? '#456660' : '#9fbaa8');
  shade.material.emissiveIntensity = dark ? .75 : .08; pane.material.map = dark ? night : noon;
  renderer.toneMappingExposure = dark ? 1.15 : 1.0; dirty = true;
}
daylight(); new MutationObserver(daylight).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

/* ---------- 카메라가 들르는 곳: 볼 점, 바라보는 쪽, 담을 반폭·반높이 ---------- */
const stops = [
  [[0, 1.75, -.9], [.12, .42, 1], 4.7, 3.0],
  [[.3, 1.75, -2.3], [-.1, .16, 1], 1.5, 1.05],
  [[2.75, 2.2, -2.3], [-.3, .08, 1], 1.35, 1.75],
  [[-2.35, 1.95, -2.65], [.22, .16, 1], .72, .72],
  [[3.9, 1.45, -.45], [-1, .1, .5], 1.3, 1.65],
  [[-1.15, .45, 1.0], [.3, .85, 1], 1.85, 1.15],
].map(([t, d, w, h]) => ({ t: new T.Vector3(...t), d: new T.Vector3(...d).normalize(), w, h }));
let W, H, phone, cap = 9;
function size() {
  W = canvas.clientWidth; H = canvas.clientHeight; phone = innerWidth <= 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75, cap)); renderer.setSize(W, H, false);
  cam.aspect = W / H;
  const v = Math.tan(cam.fov * Math.PI / 360);
  for (const s of stops) s.pos = s.t.clone().addScaledVector(s.d, Math.max(s.h / (v * (phone ? .5 : .88)), s.w / (v * cam.aspect * (phone ? .96 : .58))));
  phone ? cam.setViewOffset(W, H, 0, H * .23, W, H) : cam.setViewOffset(W, H, -W * .2, 0, W, H);
}
addEventListener('resize', size); size();
const secs = [...document.querySelectorAll('main .stop')];
const progress = () => {
  const y = scrollY, u = secs[1].offsetTop - secs[0].offsetTop, p = Math.min(y / u, stops.length - 1), i = Math.floor(p), f = p - i;
  const k = Math.min(1, Math.max(0, (f - .2) / .7)); return i + k * k * (3 - 2 * k);   // 물건 앞에서 잠깐 머문다
};

/* ---------- 누르기 ---------- */
const spots = [[pc, 1, '일하는 PC'], [photo, 2, '한겨울 사진관'], ...pics.map(p => [p, 2, '한겨울 사진관']), [globe, 3, '눈마을'], [win, 3, '눈마을'], [door, 4, '이름 없는 세계'], [tea, 5, '쉬어가기'], [cat, 5, '자는 고양이']];
const ray = new T.Raycaster(), tip = document.getElementById('tip'), m2 = new T.Vector2();
const hit = (e) => {
  m2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(m2, cam);
  const h = ray.intersectObjects(spots.map(s => s[0]), true)[0]; if (!h) return null;
  let o = h.object, card; while (o) { if (cards.includes(o)) card = o; const s = spots.find(s => s[0] === o); if (s) return { s, card }; o = o.parent; }
};
let shake = 0, px = 0, py = 0;
const onUi = (e) => e.target.closest?.('a,button,header,footer,#all');
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  px = e.clientX / W - .5; py = e.clientY / H - .5;
  const h = !onUi(e) && hit(e); document.body.style.cursor = h ? 'pointer' : ''; tip.style.opacity = h && Math.round(progress()) !== h.s[1] ? 1 : 0;
  if (h) { tip.textContent = h.s[2]; tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 150)}px,${e.clientY + 18}px)`; }
});
addEventListener('click', (e) => {
  if (onUi(e)) return; const h = hit(e); if (!h) return;
  const here = Math.round(progress()) === h.s[1];
  if (here && h.card) h.card.userData.open ^= 1;
  else if (here && h.s[0] === globe) shake = 1;
  else secs[h.s[1]].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', (e) => { const to = document.querySelector(a.hash); if (!to) return; e.preventDefault(); history.replaceState(null, '', a.hash); to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
const apps = [...document.querySelectorAll('[data-app]')]; let app = 0, held = false;
const show = (i) => { app = i; screen.material.map = shots[i]; apps.forEach((a, j) => a.classList.toggle('on', i === j)); };
apps.forEach((a, i) => { for (const ev of ['pointerenter', 'focus']) a.addEventListener(ev, () => { held = true; show(i); }); a.addEventListener('pointerleave', () => { held = false; }); });
setInterval(() => { if (!calm && !held && !document.hidden) show((app + 1) % 3); }, 3500);

/* ---------- 움직임 ---------- */
const fall = (o, dt, h, v) => { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * v * (.6 + i % 5 * .2); if (y < 0) y = h; a.setY(i, y); } a.needsUpdate = true; };
const still = document.getElementById('still'); let dpr = renderer.getPixelRatio(), slow = 0, fast = 0;
const label = () => { still.textContent = calm ? '움직이기' : '멈춤'; still.setAttribute('aria-pressed', calm); };
still.addEventListener('click', () => { calm = !calm; try { calm ? localStorage.setItem('swbins-still', '1') : localStorage.removeItem('swbins-still'); } catch (e) {} label(); }); label(); still.hidden = false;
for (const ev of ['scroll', 'resize', 'click', 'pointerover', 'focusin']) addEventListener(ev, () => { dirty = true; }, { passive: true });
T.DefaultLoadingManager.onProgress = () => { dirty = true; };
let shOpen = -1; const allBox = document.getElementById('all');
let cur = progress(), last = performance.now(); const look = new T.Vector3();
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
  if (allBox.getBoundingClientRect().top < 0) { last = now; return; }        // 방이 안 보이면 그리지 않는다
  const raw = now - last; if (raw > 28 && raw < 400) slow++; else fast++;      // 느린 기기는 해상도를 스스로 낮춘다
  if (slow + fast >= 60) { if (slow > 30 && dpr > .75) { dpr = cap = Math.max(.75, dpr * .8); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); dirty = true; } slow = fast = 0; }
  const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
  cur += (progress() - cur) * (calm ? 1 : 1 - Math.exp(-dt * 7));
  const i = Math.min(Math.floor(cur), stops.length - 2), f = cur - i, a = stops[i], b = stops[i + 1];
  cam.position.lerpVectors(a.pos, b.pos, f); look.lerpVectors(a.t, b.t, f);
  if (!calm) { cam.position.x += px * .35; cam.position.y -= py * .2; }
  cam.lookAt(look);
  const flip = cards.some(c => Math.abs(c.userData.open - c.userData.now) > .002);
  const open = .35 + .85 * Math.max(0, 1 - Math.abs(cur - 4)); leaf.rotation.y = -open; beyond.intensity = (5 + open * 7) * door1;
  for (const c of cards) { const u = c.userData; u.now += (u.open - u.now) * (calm ? 1 : 1 - Math.exp(-dt * 8)); u.spin.rotation.z = u.now * Math.PI; u.spin.position.y = Math.sin(u.now * Math.PI) * .2; }
  if (!calm) {
    fall(outside, dt, 1.85, .16); fall(gsnow, dt, .46, .05 + shake * .6); shake *= Math.exp(-dt * .7);
    globe.rotation.z = Math.sin(t * 28) * .09 * Math.max(0, shake - .45) * 2;
    body.scale.y = .62 + Math.sin(t * 1.6) * .018;
    mouse.position.x = .62 + Math.sin(t * .9) * .05; mouse.position.z = .34 + Math.sin(t * 1.7) * .04;
    const k = Math.floor(t * 7) * 17 % keys.length; keys.forEach((o, j) => { o.position.y = j === k ? 1.235 : 1.25; });
  }
  if (calm && !dirty && !flip) return; dirty = false;                          // 멈춤이면 바뀔 때만 그린다
  if (flip || Math.abs(open - shOpen) > .004) { key.shadow.needsUpdate = true; shOpen = open; }
  frames++; renderer.render(scene, cam);
}
requestAnimationFrame(frame);
let frames = 0;
window.__info = () => ({ cards: cards.map(c => c.userData.open), shake,  calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frames, dpr });
