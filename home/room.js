/* swbins 첫 화면의 방 — 스크롤하면 카메라가 물건마다 들른다. 밝게=낮, 어둡게=밤.
   3D 가 안 되거나 데이터 절약이면 html.flat 이 붙고 그림 한 장으로 대신한다(글·링크는 그대로). */
import { T, scene, mat, put, box, cyl, ball, rbox, group, loader, tex, paint, flat } from './kit.js';
import { skin, fuse, deep, wake, picks } from './look.js';
import { film } from './film.js';

const breath = () => new Promise(f => setTimeout(f));
const root = document.documentElement, canvas = document.getElementById('stage');
const flatPage = () => root.classList.add('flat');
if (navigator.connection && navigator.connection.saveData) { flatPage(); throw new Error('데이터 절약 — 그림으로 대신함'); }
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { if (localStorage.getItem('swbins-still')) calm = true; } catch (e) {}
const Q = !/[?&]plain/.test(location.search);                               // ?plain = 마무리 효과 없이
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: !Q, powerPreference: Q ? 'default' : 'low-power' }); }
catch (e) { flatPage(); throw e; }
canvas.addEventListener('webglcontextlost', flatPage);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
scene.background = new T.Color();
const cam = new T.PerspectiveCamera(32, 1, .1, 80);

/* ---------- 방 ---------- */
const WOOD = '#9a6540', WOOD2 = '#75492f', WALL = '#4d7068', SIDE = '#456660', CREAM = '#f0e2c4';
const floor = group(0, 0, 0), walls = group(0, 0, 0);
for (let i = 0; i < 38; i++) for (let j = -5; j < 3; j++) {         // 널마루 — 이음매가 엇갈리게. 앞쪽은 멀리까지
  const deepRow = i > 31, z = deepRow ? 12.1 + (i - 32) * 2.4 : -2.85 + i * .44, off = (i * 5 % 7) / 7 * 2.73, a = -4.1 + j * 2.73 + off, b = Math.min(4.1, a + 2.73); if (b - a < .05) continue;
  box(b - a - .012, .16, deepRow ? 2.39 : .428, ['#b07a50', '#a26a44', '#b98257', '#a87248'][(i * 7 + j * 3 + 28) % 4], (a + b) / 2, -.08, z, floor);
}
box(22, .14, 32, '#4a2c1a', -6.9, -.09, 12.9);
box(22, 4.4, .16, WALL, -6.84, 2.2, -3.12, walls);
box(4, 4.4, 32, SIDE, 6.08, 2.2, 12.8, walls);
const upper = [box(22, 6, .16, '#efe6d0', -6.84, 7.4, -3.12), box(4, 6, 32, '#efe6d0', 6.08, 7.4, 12.8)]; for (const o of upper) o.receiveShadow = false;
const trim = group(0, 0, 0);
for (const [y, h, d] of [[.13, .26, .06], [.275, .03, .09], [4.42, .1, .1], [4.35, .05, .06]]) { box(22, h, d, CREAM, -6.9, y, -3.04 + d / 2, trim); for (const [z, l] of y > 1 ? [[12.9, 32]] : [[-2.2, 1.8], [14.6, 28.4]]) box(d, h, l, CREAM, 4.08 - d / 2, y, z, trim); }
for (const o of trim.children) o.castShadow = false;

await breath();
/* 창밖 — 하늘·먼 산·가까운 나무를 겹으로 그려, 카메라가 움직이면 깊이가 느껴진다 */
const fir = (g, x, y, k, c, snow) => { for (let i = 0; i < 4; i++) { const w = (13 + i * 8) * k, t = y - (96 - i * 23) * k, b = t + 36 * k; g.fillStyle = c; g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x + w * .35, t + 24 * k, x + w, b); g.quadraticCurveTo(x, b + 7 * k, x - w, b); g.quadraticCurveTo(x - w * .35, t + 24 * k, x, t); g.fill(); g.fillStyle = snow; g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x - w * .3, t + 22 * k, x - w * .92, b - 2 * k); g.quadraticCurveTo(x - w * .3, t + 28 * k, x + w * .1, t + 16 * k); g.fill(); } };
const ridge = (g, y, a, seed, top, low) => { const l = g.createLinearGradient(0, y - a, 0, y + a * 1.6); l.addColorStop(0, top); l.addColorStop(1, low); g.fillStyle = l; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y - a * (.5 * Math.sin(x * .011 + seed) + .3 * Math.sin(x * .027 + seed * 2.3) + .16 * Math.sin(x * .061 + seed * 4))); g.lineTo(512, 512); g.fill(); };
const view = (c) => [
  paint(512, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h * .8); c.sky.forEach((k, i) => s.addColorStop(i / (c.sky.length - 1), k)); g.fillStyle = s; g.fillRect(0, 0, w, h);
    if (c.stars) for (let i = 0; i < 90; i++) { g.globalAlpha = .3 + i % 5 * .15; g.fillStyle = '#fff'; const q = 1 + i % 3 * .6; g.fillRect(14 + (i * 197) % (w - 30), 14 + (i * 83) % 236, q, q); } g.globalAlpha = 1;
    const o = g.createRadialGradient(c.at[0], c.at[1], 6, c.at[0], c.at[1], 150); o.addColorStop(0, c.halo); o.addColorStop(1, c.halo.slice(0, 7) + '00'); g.fillStyle = o; g.fillRect(0, 0, w, h);
    g.fillStyle = c.disc; g.beginPath(); g.arc(c.at[0], c.at[1], c.at[2], 0, 7); g.fill();
  }),
  paint(512, 512, (g) => { ridge(g, 318, 52, 1.4, c.far, c.haze); ridge(g, 362, 30, 4.1, c.mid, c.haze); for (let i = 0; i < 22; i++) fir(g, (i * 61) % 512, 388 + i % 4 * 5, .22 + i % 3 * .05, c.wood, c.snow); ridge(g, 398, 16, 2.6, c.snow, c.ground); }),
  paint(512, 512, (g) => { ridge(g, 440, 18, .4, c.snow, c.ground); if (c.path) { g.fillStyle = c.path; g.beginPath(); g.moveTo(232, 512); g.quadraticCurveTo(300, 470, 262, 428); g.lineTo(276, 428); g.quadraticCurveTo(342, 470, 330, 512); g.fill(); } for (const [x, y, k] of c.trees) fir(g, x, y, k, c.wood, c.snow); }),
];
const TREES = [[56, 452, 1.35], [118, 446, .8], [432, 450, 1.1], [486, 458, 1.5], [366, 440, .55]];
const night = view({ sky: ['#0d1a3c', '#24427a', '#6f8fc0'], stars: 1, at: [360, 128, 30], disc: '#fff6da', halo: '#cfe0ff90', far: '#5b7bab', mid: '#7d9ac2', haze: '#8fabd0', wood: '#1d3a4e', snow: '#c9d9ec', ground: '#7e9cc4', trees: TREES });
await breath();
const noon = view({ sky: ['#6fb2df', '#b4dcef', '#f3f4ea'], at: [372, 116, 34], disc: '#fffdf0', halo: '#fff4c8d0', far: '#a9c6d8', mid: '#c4d9e2', haze: '#e6f0f0', wood: '#4a7d6d', snow: '#fdfefe', ground: '#cfe2ea', trees: TREES });
const win = group(-2.35, 2.55, -3.02);
const pane = put(new T.PlaneGeometry(1.9, 1.9), deep(night, [9, 3.2, .9], 1.9, 1.9), 0, 0, .01, win); pane.castShadow = false;
for (const x of [-1, 0, 1]) rbox(x ? .15 : .06, 2.14, .12, .01, CREAM, x, 0, .05, win);
for (const y of [-1, 0, 1]) rbox(2.14, y ? .15 : .06, .12, .01, CREAM, 0, y, .05, win);
rbox(2.6, .1, .95, .02, CREAM, 0, -1.08, .46, win); box(2.4, .12, .06, CREAM, 0, -1.19, .06, win);
await breath();
/* 커튼 */
const LINEN = '#f3dcb0', rod = cyl(.026, .026, 3.1, mat('#e0b25a', .35, .7), 0, 1.3, .24, win); rod.rotation.z = Math.PI / 2; for (const x of [-1.57, 1.57]) ball(.06, mat('#e0b25a', .35, .7), x, 1.3, .24, win);
const drapes = [-1, 1].map((d) => {
  const g = new T.PlaneGeometry(.62, 2.3, 48, 14), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), low = .5 - y / 2.3, tie = Math.exp(-(((low - .62) / .17) ** 2)); a.setXYZ(i, x * (1 - tie * .5) + d * tie * .1, y, Math.sin((x / .62 + .5) * 34) * .036 * (1 - tie * .35) + low * .05); }
  g.computeVertexNormals(); const m = put(g, LINEN, d * 1.24, .125, .24, win); const b = cyl(.17, .17, .07, '#c4623c', d * 1.34, -.15, .26, win); b.scale.z = .55; m.receiveShadow = false; return m;
});
const dot = paint(32, 32, (g) => { const o = g.createRadialGradient(16, 16, 1, 16, 16, 15); o.addColorStop(0, '#fff'); o.addColorStop(.5, '#ffffffc0'); o.addColorStop(1, '#ffffff00'); g.fillStyle = o; g.fillRect(0, 0, 32, 32); });
const flakes = (n, w, h, d, size, p) => {
  const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - .5) * w; a[i * 3 + 1] = Math.random() * h; a[i * 3 + 2] = (Math.random() - .5) * d; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
  const o = new T.Points(g, new T.PointsMaterial({ color: '#fff', size, map: dot, transparent: true, opacity: .95, depthWrite: false })); p.add(o); return o;
};
const outside = flakes(130, 1.85, 1.85, .02, .05, win); outside.position.set(0, -.93, .035);

await breath();
/* 책상과 혼자 일하는 PC */
const SHELL = picks(mat('#22302f', .42, .1), .7);
const pc = group(.35, 0, -2.25);
rbox(3, .12, 1.25, .04, WOOD, 0, 1.12, 0, pc);
for (const x of [-1.35, 1.35]) for (const z of [-.5, .5]) box(.1, 1.08, .1, WOOD2, x, .54, z, pc);
rbox(.8, .5, 1.0, .03, WOOD2, .95, .82, 0, pc); rbox(.68, .38, .03, .015, WOOD, .95, .82, .51, pc); ball(.035, mat('#e0b25a', .35, .7), .95, .84, .55, pc);
rbox(1.86, 1.12, .09, .05, SHELL, -.1, 2.0, -.25, pc); ball(.009, '#7fd08a', .74, 1.475, -.2, pc);
rbox(.14, .34, .06, .02, SHELL, -.1, 1.33, -.3, pc); cyl(.3, .32, .03, SHELL, -.1, 1.196, -.25, pc, 48).scale.z = .62;
const shots = ['app-taskhand', 'app-dungilog', 'app-gongbang'].map(tex);
const screen = put(new T.PlaneGeometry(1.74, .98), flat(shots[0]), -.1, 2.0, -.2, pc); screen.castShadow = false;
const mats = [rbox(1.9, .62, .012, .05, '#3f5a54', .06, 1.187, .3, pc)]; mats[0].rotation.x = -Math.PI / 2;                    // 책상 깔개
rbox(1.05, .05, .34, .02, '#e8dcc2', -.15, 1.215, .32, pc);
const keys = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 11; c++) keys.push(rbox(.076, .078, .035, .012, (r + c * 3) % 13 ? '#fbf4e4' : '#d9734a', -.6 + c * .09, 1.255, .23 + r * .095, pc));
const mouse = ball(.085, '#fbf4e4', .62, 1.21, .34, pc); mouse.scale.set(.8, .5, 1.2); for (const k of keys) k.rotation.x = -Math.PI / 2;
const lead = put(new T.TubeGeometry(new T.CatmullRomCurve3([[.62, 1.2, .26], [.66, 1.2, .1], [.5, 1.2, -.06], [.3, 1.2, -.2]].map(p => new T.Vector3(...p))), 24, .009, 6), '#c9bda3', 0, 0, 0, pc);
const lamp = group(1.2, 1.18, -.2, pc);
cyl(.17, .19, .04, '#d9734a', 0, .02, 0, lamp); cyl(.022, .022, .72, mat('#e0b25a', .35, .7), 0, .38, 0, lamp);
const shade = put(new T.CylinderGeometry(.15, .3, .32, 40, 1, true), new T.MeshStandardMaterial({ color: '#ffcf8a', emissive: '#ff9d45', emissiveIntensity: .75, side: T.DoubleSide }), 0, .84, 0, lamp); shade.castShadow = false;
const GLAZE = picks(mat('#5f8f8a', .28, 0), .8), CHINA = picks(mat('#f0e2c4', .32, 0), .55);
const vase = (pts, m, x, y, z, p, n = 40) => put(new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), n), m, x, y, z, p);
const mug = group(-1.22, 1.18, .28, pc); vase([[0, 0], [.078, 0], [.088, .02], [.092, .2], [.084, .205], [.078, .19], [.074, .16], [0, .16]], GLAZE, 0, 0, 0, mug); cyl(.077, .077, .006, '#5a3420', 0, .165, 0, mug);
const mh = put(new T.TorusGeometry(.055, .014, 10, 24, Math.PI), GLAZE, -.086, .105, 0, mug); mh.rotation.z = Math.PI / 2;
const note = [rbox(.34, .46, .02, .01, '#fbf4e4', -1.18, 1.19, -.2, pc), rbox(.3, .42, .035, .01, '#a4463a', -1.2, 1.215, -.21, pc)]; note.forEach((o, i) => { o.rotation.set(-Math.PI / 2, 0, .25 - i * .12); });
const pen = cyl(.011, .011, .32, '#e0a94a', -1.14, 1.245, -.18, pc, 8); pen.rotation.set(Math.PI / 2, 0, -.7);

await breath();
/* 선반의 책 */
box(2.3, .07, .34, WOOD, .45, 3.35, -2.86);
const book = (c, w, h, x, y, z, tilt = 0, p = scene) => { const g = group(x, y, z, p); g.rotation.z = tilt; const cover = rbox(w, h, .28, .025, c, 0, h / 2, 0, g); box(w - .03, h - .03, .27, '#efe4cc', 0, h / 2 + .004, -.012, g); for (const k of [.16, .82]) box(w + .004, .018, .02, '#ecd9a8', 0, h * k, .134, g); return cover; };
const spines = [['#d9734a', .52, .12], ['#f0e2c4', .44, .1], ['#6b8f7d', .48, .15], ['#e0a94a', .4, .11], ['#476a86', .5, .13], ['#a4463a', .46, .1], ['#f0e2c4', .38, .12], ['#6b8f7d', .5, .14]]; let bx = -.56;
spines.forEach(([c, h, w], i) => { bx += w / 2 + .006; book(c, w, h, bx + (i === 7 ? .1 : 0), 3.385, -2.84, i === 7 ? .2 : 0); bx += w / 2; });
for (const x of [-.45, 1.35]) { box(.05, .22, .26, WOOD2, x, 3.21, -2.9); }
const leafy = (x, y, z, k, n, len, wide, c, p = scene) => {           // 휘어진 잎 화분
  const g = group(x, y, z, p); vase([[0, 0], [.15 * k, 0], [.2 * k, .3 * k], [.215 * k, .3 * k], [.215 * k, .36 * k], [.185 * k, .36 * k], [.18 * k, .3 * k], [0, .3 * k]], '#d0734c', 0, 0, 0, g); cyl(.18 * k, .18 * k, .01, '#4a3222', 0, .315 * k, 0, g);
  for (let i = 0; i < n; i++) {
    const q = new T.PlaneGeometry(wide, len, 4, 12), a = q.attributes.position, up = .55 + (i * 37 % 10) / 14;
    for (let j = 0; j < a.count; j++) { const u = a.getY(j) / len + .5, w = Math.sin(Math.PI * Math.min(1, u * .94 + .06)) ** .7, x0 = a.getX(j); a.setXYZ(j, x0 * w, Math.sin(u * 1.5) * len * up * .8 - u * u * len * .28, u * len * (1.15 - up * .55) + Math.abs(x0) * w * .35); }
    q.computeVertexNormals(); const m = put(q, leafM[c][i % 2], 0, .3 * k, 0, g); m.rotation.y = i * 2.4;
  } return g;
};
const leafM = { a: ['#5f9a5c', '#4b8453'], b: ['#7fae6a', '#6a9c5e'] }; for (const l of Object.values(leafM)) l.forEach((c, i) => { l[i] = new T.MeshStandardMaterial({ color: c, roughness: .6, side: T.DoubleSide }); });
leafy(1.3, 3.385, -2.84, .5, 11, .34, .1, 'b');
const palm = leafy(-3.42, 0, -1.55, 1.25, 17, 1.15, .27, 'a');

/* 사진관: 카메라와 벽 사진 */
const photo = group(2.9, 0, -1.9);
const cw = mat(WOOD2);
for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = cyl(.028, .035, 1.5, cw, Math.sin(a) * .27, .72, Math.cos(a) * .27, photo, 10); l.rotation.set(-Math.cos(a) * .36, 0, Math.sin(a) * .36); }
const camera = group(0, 1.68, 0, photo); camera.rotation.y = -.45;
rbox(.62, .56, .32, .04, WOOD, 0, 0, -.14, camera);
for (let i = 0; i < 5; i++) box(.48 - i * .02, .44 - i * .02, .035, i % 2 ? '#a4463a' : '#8a352c', 0, 0, .05 + i * .045, camera);
box(.44, .42, .05, WOOD, 0, 0, .29, camera);
const brass = picks(mat('#e0b25a', .3, .8), 1);
for (const [r, h, z] of [[.15, .16, .38], [.17, .04, .47]]) cyl(r, r, h, brass, 0, 0, z, camera).rotation.x = Math.PI / 2;
const lens = ball(.125, picks(new T.MeshStandardMaterial({ color: '#17334a', roughness: .08, metalness: .5 }), 1.4), 0, 0, .46, camera); lens.scale.z = .35;
const pic = (u, x, y, w, h, r) => { const g = group(x, y, -3.0); g.rotation.z = r; box(w + .14, h + .24, .03, '#fbf4e4', 0, -.04, 0, g); const m = put(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex(u), roughness: .7 }), 0, .02, .02, g); m.castShadow = false; ball(.03, '#d9734a', 0, h / 2 + .11, .03, g); return g; };
const pics = [pic('pic-hangyeoul', 2.75, 3.25, 1.3, .73, -.03), pic('pic-face', 3.55, 2.35, .5, .5, .07), pic('pic-nunmaeul', 2.2, 2.35, .72, .41, .05)];

await breath();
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
const glass = ball(.4, picks(new T.MeshPhysicalMaterial({ color: '#dff0ff', roughness: .03, transparent: true, opacity: .2, clearcoat: 1, depthWrite: false }), 1.6), 0, .47, 0, globe); glass.castShadow = false;
inside.position.y = .25;
const edge = ball(.402, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float s=smoothstep(.93,.985,dot(normalize(n),normalize(vec3(-.55,.6,.6))));gl_FragColor=vec4(1.,1.,1.,pow(f,3.2)*.75+s*.7);}' }), 0, .47, 0, globe); edge.castShadow = edge.receiveShadow = false;

await breath();
/* 다른 세계로 가는 문 */
const door = group(4.05, 0, -.45); door.rotation.y = -Math.PI / 2;
const dusk = view({ sky: ['#1e1450', '#8f3f8d', '#f08a62', '#ffd89a'], stars: 1, at: [300, 250, 34], disc: '#fff0c4', halo: '#ffd98ff0', far: '#8a4a86', mid: '#6e3a78', haze: '#f0a070', wood: '#331a4c', snow: '#a05a8a', ground: '#4e2a66', path: '#ffd98f', trees: [[196, 456, .9], [170, 470, 1.3], [350, 452, .8], [382, 472, 1.25]] });
const portal = put(new T.PlaneGeometry(1.3, 2.7), deep(dusk, [2.6, 1.3, .45], 1.3, 2.7), 0, 1.35, .02, door); portal.castShadow = false;
for (const x of [-.74, .74]) { box(.2, 2.86, .2, CREAM, x, 1.43, .06, door); box(.08, 2.86, .05, CREAM, x, 1.43, .18, door); }
box(1.68, .2, .2, CREAM, 0, 2.86, .06, door); box(1.84, .07, .3, CREAM, 0, 2.98, .1, door);
const leaf = group(-.64, 0, .1, door); const lf = rbox(1.28, 2.68, .08, .01, '#d9734a', .64, 1.35, 0, leaf);
for (const y of [.75, 1.95]) for (const k of [1, -1]) { rbox(.9, .9, .02, .02, '#b95533', .64, y, .042 * k, leaf); rbox(.74, .74, .035, .03, '#e08458', .64, y, .05 * k, leaf); }
ball(.06, brass, 1.14, 1.3, .1, leaf);

/* 찻상, 카드, 고양이 */
await breath();
const rug = group(-1.7, 0, .75), rings = [[1.65, .03, '#a4463a'], [1.47, .034, '#ecd9b2'], [1.33, .038, '#b9553f'], [.95, .042, '#ecd9b2'], [.9, .046, '#a4463a']].map(([a, h, c]) => { const m = cyl(a, a, h, c, 0, h / 2 + .002, 0, rug, 72); m.castShadow = false; return m; });
const tuft = new T.InstancedMesh(new T.BoxGeometry(.09, .012, .02), mat('#ecd9b2'), 130), M4 = new T.Matrix4(); for (let i = 0; i < 130; i++) { const a = i / 130 * Math.PI * 2; tuft.setMatrixAt(i, M4.makeRotationY(-a + (i * 7 % 5 - 2) * .06).setPosition(Math.cos(a) * 1.68, .012, Math.sin(a) * 1.68)); } tuft.receiveShadow = true; rug.add(tuft);
const tea = group(-1.8, 0, .7);
const board = vase([[0, 0], [.76, 0], [.815, .02], [.83, .045], [.815, .07], [.79, .08], [0, .08]], WOOD, 0, .48, 0, tea, 72); cyl(.6, .6, .05, WOOD2, 0, .455, 0, tea, 48); for (let i = 0; i < 4; i++) cyl(.045, .035, .5, WOOD2, Math.cos(i * 1.57 + .8) * .55, .25, Math.sin(i * 1.57 + .8) * .55, tea, 12);
const cardBack = tex('card-back');
const cards = ['sun', 'star', 'moon'].map((n, i) => {
  const c = group(-.3 + i * .33, .575, .2 - Math.abs(i - 1) * .05, tea); c.rotation.y = (1 - i) * .2;
  const spin = group(0, 0, 0, c); const g = new T.PlaneGeometry(.28, .46);
  const e = box(.3, .008, .48, '#fbf4e4', 0, 0, 0, spin);
  const a = put(g, new T.MeshStandardMaterial({ map: cardBack, roughness: .6 }), 0, .006, 0, spin); a.rotation.x = -Math.PI / 2;
  const b = put(g, new T.MeshStandardMaterial({ map: tex(`card-${n}`), roughness: .6 }), 0, -.006, 0, spin); b.rotation.set(Math.PI / 2, 0, Math.PI);
  a.castShadow = b.castShadow = false; c.userData = { spin, open: i === 1 ? 1 : 0, now: i === 1 ? 1 : 0 }; return c;
});
const cup = group(.48, .56, -.25, tea); vase([[0, 0], [.08, 0], [.19, .018], [.2, .028], [.09, .02], [0, .02]], CHINA, 0, 0, 0, cup); vase([[0, .02], [.06, .02], [.068, .035], [.115, .08], [.135, .155], [.128, .157], [.108, .09], [0, .05]], CHINA, 0, 0, 0, cup); cyl(.12, .12, .008, picks(mat('#8a4a22', .2, 0), .6), 0, .13, 0, cup);
const ch = put(new T.TorusGeometry(.045, .011, 10, 24, Math.PI * 1.1), CHINA, .13, .095, 0, cup); ch.rotation.z = -Math.PI / 2;
const pot = group(-.35, .56, -.36, tea); vase([[0, 0], [.1, 0], [.17, .05], [.205, .13], [.19, .21], [.13, .265], [.09, .275], [0, .275]], GLAZE, 0, 0, 0, pot); vase([[.105, .268], [.1, .29], [.05, .312], [.02, .315], [.03, .335], [.028, .36], [0, .368]], GLAZE, 0, 0, 0, pot);
const spout = put(new T.TubeGeometry(new T.CatmullRomCurve3([[.15, .09, 0], [.25, .13, 0], [.28, .2, 0], [.33, .245, 0]].map(p => new T.Vector3(...p))), 20, .027, 12), GLAZE, 0, 0, 0, pot); const ph = put(new T.TorusGeometry(.085, .017, 10, 28, Math.PI * 1.15), GLAZE, -.18, .15, 0, pot); ph.rotation.z = Math.PI * .45;
/* 바닥에 쌓은 책 */
const pile = group(1.55, 0, -.35); [['#476a86', .62, .09], ['#e0a94a', .54, .07], ['#a4463a', .48, .1]].reduce((y, [c, w, h], i) => { const g = group(0, y, 0, pile); g.rotation.y = .3 - i * .34; rbox(w, h, .44, .015, c, 0, h / 2, 0, g); box(w - .02, h - .03, .43, '#efe4cc', .015, h / 2, .012, g); return y + h; }, 0);
await breath();
const cat = group(-.35, .04, 1.25); cat.rotation.y = .35;
const cush = vase([[0, .02], [.5, 0], [.62, .05], [.66, .12], [.62, .19], [.52, .215], [.42, .17], [0, .14]], '#e0a94a', 0, 0, 0, cat, 56);
const FUR = '#4a4340', body = ball(.38, FUR, 0, .33, 0, cat); body.scale.set(1.16, .62, .9);
const hip = ball(.24, FUR, -.22, .33, .1, cat); hip.scale.set(1, .8, .95); const chest = ball(.2, FUR, .24, .27, .12, cat); chest.scale.set(1.1, .75, 1);
const head = group(.33, .36, .22, cat); const skull = ball(.195, FUR, 0, 0, 0, head); skull.scale.set(1.06, .86, .92);
const furs = [body, hip, chest, skull], ears = [];
for (const x of [-.05, .05]) { const c = ball(.058, '#6a605a', x, -.055, .158, head); c.scale.set(1, .78, .7); furs.push(c); }
for (const x of [-1, 1]) { const e = put(new T.ConeGeometry(.075, .15, 20), FUR, x * .115, .165, -.01, head); e.scale.z = .5; e.rotation.z = -x * .22; furs.push(e); ears.push(e); const n = put(new T.ConeGeometry(.045, .1, 16), '#c98a7c', x * .113, .158, .018, head); n.scale.z = .4; n.rotation.z = -x * .22; }
const lids = [-.082, .082].map((x) => { const e = put(new T.TorusGeometry(.034, .0075, 8, 16, Math.PI), '#f0e2c4', x, .012, .168, head); e.rotation.set(-.08, x * 2, Math.PI); e.castShadow = false; return e; });
const eyes = [-.082, .082].map((x) => { const g = group(x, .012, .158, head); g.rotation.y = x * 2.4; const w = ball(.042, mat('#f2c14a', .25, 0), 0, 0, 0, g); w.scale.z = .5; const p = ball(.026, mat('#15100d', .1, 0), 0, 0, .012, g); p.scale.set(.55, 1.15, .5); const s = ball(.007, new T.MeshBasicMaterial({ color: '#fff' }), .012, .014, .027, g); s.castShadow = p.castShadow = w.castShadow = false; g.visible = false; g.userData.p = p; return g; });
const nose = ball(.02, '#d98a7a', 0, -.028, .196, head); nose.scale.set(1.2, .8, .8);
for (const x of [-1, 1]) for (const k of [0, 1, 2]) { const w = cyl(.0018, .0018, .2, '#cfc6b8', x * .16, -.05 - k * .018, .165, head, 4); w.rotation.set(0, x * .5, Math.PI / 2 + x * (k - 1) * .16); w.castShadow = false; }
for (const [x, z] of [[.42, .36], [.27, .41]]) { const f = ball(.07, FUR, x, .215, z, cat); f.scale.set(1, .6, 1.35); furs.push(f); }
const tail = put(new T.TubeGeometry(new T.CatmullRomCurve3([[-.38, .22, -.1], [-.44, .2, .2], [-.24, .2, .42], [.02, .2, .46], [.17, .215, .44]].map(p => new T.Vector3(...p))), 40, .058, 14), FUR, 0, 0, 0, cat); furs.push(tail); furs.push(ball(.058, FUR, .17, .215, .44, cat));

await breath();
/* 깔개를 도는 장난감 기차 */
const RAIL = 2.34, track = group(-1.7, 0, .75), rails = [RAIL - .075, RAIL + .075].map((R) => { const m = put(new T.TorusGeometry(R, .013, 6, 120), mat('#b9b2a2', .35, .7), 0, .052, 0, track); m.rotation.x = Math.PI / 2; return m; });
const ties = new T.InstancedMesh(new T.BoxGeometry(.27, .03, .07), mat(WOOD2), 64), tieFlat = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; ties.setMatrixAt(i, M4.makeRotationY(-a).setPosition(Math.cos(a) * RAIL, .02, Math.sin(a) * RAIL)); } ties.receiveShadow = true; track.add(ties);
const train = group(0, 0, 0, track), blobT = paint(64, 64, (g) => { const o = g.createRadialGradient(32, 32, 4, 32, 32, 31); o.addColorStop(0, '#1a0d06b0'); o.addColorStop(1, '#1a0d0600'); g.fillStyle = o; g.fillRect(0, 0, 64, 64); });
const wagon = (c, back) => { const g = group(0, .065, 0, train); g.userData.back = back; const s = put(new T.PlaneGeometry(.42, .62), new T.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }), 0, -.052, 0, g); s.rotation.x = -Math.PI / 2; s.castShadow = s.receiveShadow = false; for (const x of [-.09, .09]) for (const z of [-.12, .12]) { const w = cyl(.05, .05, .03, '#2f3a38', x, .05, z, g, 18); w.rotation.z = Math.PI / 2; const h = cyl(.018, .018, .036, brass, x, .05, z, g, 10); h.rotation.z = Math.PI / 2; } rbox(.2, .05, .4, .02, c, 0, .09, 0, g); return g; };
const loco = wagon('#a4463a', 0); { const b = cyl(.085, .085, .27, '#2f6b62', 0, .2, .06, loco, 28); b.rotation.x = Math.PI / 2; const f = cyl(.089, .089, .03, brass, 0, .2, .195, loco, 28); f.rotation.x = Math.PI / 2; rbox(.2, .2, .15, .02, '#a4463a', 0, .235, -.13, loco); rbox(.25, .03, .2, .01, '#22302f', 0, .35, -.13, loco); cyl(.038, .026, .1, '#22302f', 0, .32, .13, loco, 18); ball(.03, brass, 0, .29, .02, loco); for (const x of [-.101, .101]) box(.004, .09, .08, new T.MeshBasicMaterial({ color: '#ffdf8a' }), x, .27, -.13, loco).castShadow = false; ball(.026, new T.MeshBasicMaterial({ color: '#fff3c4' }), 0, .2, .215, loco).castShadow = false; }
const w1 = wagon('#e0a94a', 1), w2 = wagon('#476a86', 2); rbox(.21, .13, .36, .02, '#e0a94a', 0, .17, 0, w1); for (const [x, z, c] of [[-.04, -.1, '#a4463a'], [.04, 0, '#f0e2c4'], [-.02, .1, '#6b8f7d']]) box(.09, .09, .09, c, x, .27, z, w1).rotation.y = x * 9; rbox(.21, .13, .36, .02, '#476a86', 0, .17, 0, w2); for (const z of [-.1, 0, .1]) ball(.05, '#f4f1e6', (z * 50 % 2) * .01, .25, z, w2);
/* 벽시계(진짜 시각)·전구 줄·김·먼지·햇살 */
const clock = group(-4.35, 3.05, -3.04); const rim = cyl(.4, .4, .07, WOOD2, 0, 0, .03, clock, 48); rim.rotation.x = Math.PI / 2;
const dial = put(new T.CircleGeometry(.35, 48), new T.MeshStandardMaterial({ roughness: .7, map: paint(256, 256, (g) => { g.fillStyle = '#fbf4e4'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#4a3a30'; for (let i = 0; i < 12; i++) { g.fillRect(-(i % 3 ? 2 : 4), -116, i % 3 ? 4 : 8, i % 3 ? 14 : 24); g.rotate(Math.PI / 6); } }) }), 0, 0, .07, clock); dial.castShadow = false;
const hands = [[.17, .03], [.27, .02]].map(([l, w], i) => { const g = group(0, 0, .078 + i * .006, clock); box(w, l, .008, '#3a2c26', 0, l / 2 - .02, 0, g).castShadow = false; return g; }); ball(.025, '#a4463a', 0, 0, .09, clock);
const wind = () => { const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; hands[0].rotation.z = -(d.getHours() % 12 + m / 60) * Math.PI / 6; hands[1].rotation.z = -m * Math.PI / 30; }; wind();
const wire = []; for (let i = 0; i <= 60; i++) { const u = i / 60, k = u * 4 % 1; wire.push(new T.Vector3(-4 + u * 8, 4.3 - .3 * (1 - (2 * k - 1) ** 2), -2.93)); }
put(new T.TubeGeometry(new T.CatmullRomCurve3(wire), 120, .008, 5), '#3f4a42', 0, 0, 0).castShadow = false;
const bulbM = new T.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#ffb347', emissiveIntensity: 2.4, roughness: .4 }), bulbs = new T.InstancedMesh(new T.SphereGeometry(.042, 12, 10), bulbM, 20); for (let i = 0; i < 20; i++) { const p = wire[1 + i * 3]; bulbs.setMatrixAt(i, M4.makeScale(1, 1.25, 1).setPosition(p.x, p.y - .055, p.z)); } scene.add(bulbs);
const haloT = paint(64, 64, (g) => { const o = g.createRadialGradient(32, 32, 1, 32, 32, 31); o.addColorStop(0, '#ffcf80'); o.addColorStop(.25, '#ffb04a70'); o.addColorStop(1, '#ff9a3000'); g.fillStyle = o; g.fillRect(0, 0, 64, 64); });
const halos = new T.Points(new T.BufferGeometry().setFromPoints(Array.from({ length: 20 }, (_, i) => wire[1 + i * 3].clone().add(new T.Vector3(0, -.05, .06)))), new T.PointsMaterial({ map: haloT, size: .5, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); scene.add(halos);
const puff = paint(64, 128, (g) => { for (let i = 0; i < 26; i++) { const y = 118 - i * 4.2, x = 32 + Math.sin(i * .42) * 9, r = 6 + i * .5, o = g.createRadialGradient(x, y, 0, x, y, r); const a = Math.round(46 * Math.sin(Math.PI * (i + 1) / 27)).toString(16).padStart(2, '0'); o.addColorStop(0, '#ffffff' + a); o.addColorStop(1, '#ffffff00'); g.fillStyle = o; g.fillRect(0, 0, 64, 128); } });
await breath();
const steam = [[mug, .21, 0], [cup, .15, 1], [cup, .15, 2.1]].map(([p, y, o]) => { const m = put(new T.PlaneGeometry(.2, .4), new T.MeshBasicMaterial({ map: puff, transparent: true, depthWrite: false, toneMapped: false }), 0, y + .2, 0, p); m.castShadow = m.receiveShadow = false; m.userData = { y: y + .16, o }; return m; });
const beamT = paint(256, 256, (g) => { g.filter = 'blur(7px)'; g.fillStyle = '#fff'; for (const x of [0, 1]) for (const y of [0, 1]) g.fillRect(20 + x * 112, 20 + y * 112, 104, 104); });
const quad = (pts, map, o) => { const g = new T.PlaneGeometry(1, 1); pts.forEach((p, i) => g.attributes.position.setXYZ(i, ...p)); g.computeBoundingSphere(); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false })); scene.add(m); return m; };
const patch = quad([[-2.05, .052, .95], [-.15, .052, .95], [-2.7, .052, -1.15], [-.8, .052, -1.15]], beamT, .3);          // 바닥에 떨어진 창문 모양 빛
const fade = paint(64, 128, (g) => { const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#ffffff'); l.addColorStop(.35, '#ffffffa0'); l.addColorStop(1, '#ffffff00'); g.fillStyle = l; g.fillRect(0, 0, 64, 128); g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 64, 0); [[0, 0], [.22, 1], [.42, 1], [.5, .55], [.58, 1], [.78, 1], [1, 0]].forEach(([p, a]) => e.addColorStop(p, `rgba(255,255,255,${a})`)); g.fillStyle = e; g.fillRect(0, 0, 64, 128); });
const shafts = [1.75, 2.15, 2.55, 2.95, 3.35].map((y) => { const k = (y - .06) / 2.49, x = -2.35 + 2.9 * k, z = -2.93 + 3.3 * k; return quad([[-3.3, y, -2.93], [-1.4, y, -2.93], [x - .95, .06, z], [x + .95, .06, z]], fade, .1); });
const motes = flakes(46, 2.6, 2.6, 2.2, .022, scene); motes.position.set(-1.8, .5, -1.3); motes.material.color.set('#fff2cf'); motes.material.blending = T.AdditiveBlending;

await breath();
/* 질감과 그늘 */
for (const o of floor.children) skin(o, 'wood', 1.5); await breath();
for (const o of [...walls.children, ...upper]) skin(o, 'wall', 1.6);
await breath();
skin(board, 'wood', 1.2); skin(cush, 'cloth', .5); for (const o of drapes) skin(o, 'cloth', .7); for (const o of rings) skin(o, 'cloth', .85); await breath(); for (const o of furs) { skin(o, 'fur', .42); if (o.geometry.attributes.position.count > 3000) await breath(); } for (const o of mats) skin(o, 'cloth', .4);
scene.traverse((o) => { if (o.isMesh && !o.userData.kind && (o.material === mat(WOOD) || o.material === mat(WOOD2))) skin(o, 'wood', 1.1); });
await breath(); scene.updateMatrixWorld(true);
/* 미리 계산해 둔 빛(design-draft/home-v3/light.py) — 바닥·벽·책상은 낮 그림과 밤 그림을 섞어 쓴다. 비침만 실시간 */
const lmX = { value: 0 }, lms = {}, baked = [];
function lit(name, list, ax, ay, x0, x1, y0, y1, gloss = 0) {
  const one = (c) => paint(1, 1, (g) => { g.fillStyle = c; g.fillRect(0, 0, 1, 1); }), t = lms[name] = [one('#8d8b86'), one('#3a3b40')], made = new Map(), v = new T.Vector3(); for (const m of t) { m.colorSpace = T.NoColorSpace; m.channel = 1; }
  for (const o of list) {
    const p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2); o.updateMatrixWorld();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const w = [v.x, v.y, v.z]; uv[i * 2] = (w[ax] - x0) / (x1 - x0); uv[i * 2 + 1] = ay === 2 ? (y1 - w[ay]) / (y1 - y0) : (w[ay] - y0) / (y1 - y0); }
    o.geometry.setAttribute('uv1', new T.BufferAttribute(uv, 2));
    if (!made.has(o.material)) { const m = o.material.clone(); m.aoMap = t[0]; if (gloss) { m.roughness = .5; picks(m, gloss); }
      m.onBeforeCompile = (q) => { q.uniforms.lmN = { value: t[1] }; q.uniforms.lmX = lmX; q.fragmentShader = q.fragmentShader.replace('void main() {', 'uniform sampler2D lmN;uniform float lmX;void main() {').replace('#include <aomap_fragment>', 'vec3 lm=mix(texture2D(aoMap,vAoMapUv).rgb,texture2D(lmN,vAoMapUv).rgb,lmX);lm*=lm*4.;reflectedLight.directDiffuse=vec3(0.);reflectedLight.indirectDiffuse=lm*diffuseColor.rgb;reflectedLight.directSpecular*=.5;reflectedLight.indirectSpecular*=min(1.,dot(lm,vec3(.5)));'); };
      made.set(o.material, m); baked.push(m); } o.material = made.get(o.material);
  }
}
function lightMaps() {                                                       // 지금 밝기 것 먼저, 나머지는 그 뒤에
  const load = (th) => Promise.all(Object.entries(lms).map(([k, t]) => new Promise((ok) => { const i = new Image(), n = th === 'day' ? 0 : 1; i.onload = () => i.decode().catch(() => 0).then(() => { t[n].dispose(); t[n].image = i; t[n].needsUpdate = true; dirty = true; ok(); }); i.onerror = ok; i.src = new URL(`tex/lm-${th}-${k}.webp`, import.meta.url).href; })));
  const a = lmX.value > .5 ? ['night', 'day'] : ['day', 'night']; return load(a[0]).then(() => { setTimeout(() => load(a[1]), 2500); });
}
lit('floor', [...floor.children, ...rings], 0, 2, -12, 4.1, -3.05, 8, .55); await breath(); fuse(floor);
lit('back', [walls.children[0], upper[0]], 0, 1, -12, 4.1, 0, 6); lit('side', [walls.children[1], upper[1]], 2, 1, -3.05, 4.5, 0, 6);
lit('desk', [pc.children[0], ...mats], 0, 2, -1.15, 1.85, -2.875, -1.625, .5); lit('table', [board], 0, 2, -2.63, -.97, -.13, 1.53, .5);

await breath();
/* ---------- 빛 — 낮과 밤 ---------- */
const hemi = new T.HemisphereLight(); scene.add(hemi);
const key = new T.DirectionalLight(); key.position.set(-5.2, 8, 4.6); key.castShadow = true;
key.shadow.mapSize.set(innerWidth <= 760 ? 1024 : 2048, innerWidth <= 760 ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.autoUpdate = false;
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, far: 24 }); scene.add(key);
const light = (c, d, x, y, z) => { const l = new T.PointLight(c, 0, d, 2); l.position.set(x, y, z); scene.add(l); return l; };
const lampL = light('#ff9d45', 6, 1.55, 2.1, -2.1), glow = light('#8fd0d8', 4, .25, 2, -1.5), moon = light('#7fa8e0', 5, -2.3, 2.7, -2.0), beyond = light('#ff8a5c', 5, 3.5, 1.4, -.45);
let door1 = 1, dirty = true, N = -1, goal = 0;
const lamps = { v: 1 };
const PAIR = [                                                                // [바꿀 것, 낮, 밤]
  [hemi.color, '#fbfdff', '#9dbbe0'], [hemi.groundColor, '#d6a681', '#5b3422'], [key.color, '#fff1db', '#ffdcae'], [patch.material.color, '#ffe2a0', '#6f95d8'], [shade.material.color, '#ffcf8a', '#a8652c'], [screen.material.color, '#ffffff', '#b9bdc4'],
  ...walls.children.map((o, i) => [o.material.color, i ? '#9fbda9' : '#abc8b2', i ? SIDE : WALL]), ...upper.map(o => [o.material.color, '#f3ead6', '#b7ac94']), ...shafts.map(m => [m.material.color, '#fff0c8', '#7fa4e0']), ...steam.map(m => [m.material.color, '#ffffff', '#cfd8dc']),
].map(([c, a, b]) => [c, new T.Color(a), new T.Color(b)]);
const mix = (a, b) => a + (b - a) * N;
function paintLight() {
  lmX.value = N; for (const [c, a, b] of PAIR) c.lerpColors(a, b, N);
  hemi.intensity = mix(2.0, 1.0); key.intensity = mix(2.5, .95); lampL.intensity = mix(0, 11); glow.intensity = mix(0, 2.6); moon.intensity = mix(0, 4); door1 = mix(.45, 1);
  bulbM.emissiveIntensity = mix(.15, 2.6); halos.visible = N > .02; halos.material.opacity = N; patch.material.opacity = 0; shafts.forEach(m => { m.material.opacity = mix(.085, .035); });
  motes.material.opacity = mix(.8, .25); shade.material.emissiveIntensity = mix(.08, 1.5); renderer.toneMappingExposure = mix(1.02, 1.12);
  pane.material.set(N > .5 ? night : noon); dirty = true;
}
function daylight() { goal = root.getAttribute('data-theme') === 'dark' ? 1 : 0; scene.background.set(getComputedStyle(root).getPropertyValue('--bg').trim()); if (N < 0 || calm) { N = goal; paintLight(); } dirty = true; }
daylight(); new MutationObserver(daylight).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

await breath();
/* ---------- 카메라가 들르는 곳: 볼 점, 바라보는 쪽, 담을 반폭·반높이 ---------- */
const stops = [
  innerWidth <= 760 ? [[.25, 1.75, -.9], [.07, .34, 1], 3.75, 2.6] : [[-.05, 1.9, -.9], [.05, .27, 1], 4.45, 2.35],
  [[.3, 1.75, -2.3], [-.1, .16, 1], 1.5, 1.05],
  [[2.75, 2.2, -2.3], [-.3, .08, 1], 1.35, 1.75],
  [[-2.35, 1.95, -2.65], [.22, .16, 1], .72, .72],
  [[3.9, 1.45, -.45], [-1, .1, .5], 1.3, 1.65],
  [[-1.15, .45, 1.0], [.3, .85, 1], 1.85, 1.15],
].map(([t, d, w, h]) => ({ t: new T.Vector3(...t), d: new T.Vector3(...d).normalize(), w, h }));
let W, H, phone, cap = 9, fx = Q ? film(renderer) : null; root.classList.toggle('film', !!fx);
function size() {
  W = canvas.clientWidth; H = canvas.clientHeight; phone = innerWidth <= 760;
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75, cap)); renderer.setSize(W, H, false); fx?.size(canvas.width, canvas.height);
  cam.aspect = W / H;
  const v = Math.tan(cam.fov * Math.PI / 360);
  for (const s of stops) s.pos = s.t.clone().addScaledVector(s.d, Math.max(s.h / (v * (phone ? .5 : .88)), s.w / (v * cam.aspect * (phone ? (s === stops[0] ? 1.04 : .96) : .58))));
  phone ? cam.setViewOffset(W, H, 0, H * .23, W, H) : cam.setViewOffset(W, H, -W * .225, 0, W, H);
}
const scrim = document.querySelector('.scrim'), h1 = document.querySelector('h1'); let clear = false;
const room = () => { clear = !phone; };                                       // PC 첫 화면은 빈 벽 위에 글이 놓인다
addEventListener('resize', () => { size(); room(); }); size(); room(); document.fonts?.ready.then(() => { room(); dirty = true; });
const txts = [...document.querySelectorAll('main .txt')];
const veil = (c) => {
  scrim.style.opacity = clear ? Math.min(1, Math.max(0, (c - .15) / .5)) : 1;
  for (const e of txts) { const y = -e.getBoundingClientRect().top; e.style.opacity = y <= 0 ? 1 : Math.max(0, 1 - Math.max(0, y - H * .03) / (H * (phone ? .13 : .26))); }
};
const secs = [...document.querySelectorAll('main .stop')];
const progress = () => {
  const y = scrollY, u = secs[1].offsetTop - secs[0].offsetTop, p = Math.min(y / u, stops.length - 1), i = Math.floor(p), f = p - i;
  const k = Math.min(1, Math.max(0, (f - .2) / .7)); return i + k * k * (3 - 2 * k);   // 물건 앞에서 잠깐 머문다
};

await breath();
/* ---------- 누르기 ---------- */
const spots = [[pc, 1, '일하는 PC'], [photo, 2, '한겨울 사진관'], ...pics.map(p => [p, 2, '한겨울 사진관']), [globe, 3, '눈마을'], [win, 3, '눈마을'], [door, 4, '이름 없는 세계'], [tea, 5, '쉬어가기'], [cat, 5, '자는 고양이'], [train, 5, '장난감 기차'], [lamp, 1, '스탠드']];
const ray = new T.Raycaster(), tip = document.getElementById('tip'), m2 = new T.Vector2();
const hit = (e) => {
  m2.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(m2, cam);
  const h = ray.intersectObjects(spots.map(s => s[0]), true)[0]; if (!h) return null;
  let o = h.object, card; while (o) { if (cards.includes(o)) card = o; const s = spots.find(s => s[0] === o); if (s) return { s, card }; o = o.parent; }
};
let shake = 0, px = 0, py = 0, rush = 0, wakeUp = 0, awake = 0, ang = 2.2;
const onUi = (e) => e.target.closest?.('a,button,header,footer,#all');
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  px = e.clientX / W - .5; py = e.clientY / H - .5;
  const h = !onUi(e) && hit(e); document.body.style.cursor = h ? 'pointer' : ''; tip.style.opacity = h && Math.round(progress()) !== h.s[1] ? 1 : 0;
  if (h && h.s[0] === cat) wakeUp = Math.max(wakeUp, 1.4);
  if (h) { tip.textContent = h.s[2]; tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 150)}px,${e.clientY + 18}px)`; }
});
addEventListener('click', (e) => {
  if (onUi(e)) return; const h = hit(e); if (!h) return;
  const here = Math.round(progress()) === h.s[1];
  if (h.s[0] === train) { rush = 1; return; }
  if (h.s[0] === lamp) { document.querySelector(`[data-theme-btn=${goal ? 'light' : 'dark'}]`).click(); return; }
  if (h.s[0] === cat) wakeUp = 4;
  if (here && h.card) h.card.userData.open ^= 1;
  else if (here && h.s[0] === globe) shake = 1;
  else secs[h.s[1]].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', (e) => { const to = document.querySelector(a.hash); if (!to) return; e.preventDefault(); history.replaceState(null, '', a.hash); to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });
const apps = [...document.querySelectorAll('[data-app]')]; let app = 0, held = false;
const show = (i) => { app = i; screen.material.map = shots[i]; apps.forEach((a, j) => a.classList.toggle('on', i === j)); };
apps.forEach((a, i) => { for (const ev of ['pointerenter', 'focus']) a.addEventListener(ev, () => { held = true; show(i); }); a.addEventListener('pointerleave', () => { held = false; }); });
setInterval(() => { if (!calm && !held && !document.hidden) show((app + 1) % 3); }, 3500);

await breath();
/* ---------- 움직임 ---------- */
const look2 = new T.Vector3();
const fall = (o, dt, h, v) => { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * v * (.6 + i % 5 * .2); if (y < 0) y = h; else if (y > h) y = 0; a.setY(i, y); } a.needsUpdate = true; };
const still = document.getElementById('still'); let dpr = renderer.getPixelRatio(), slow = 0, fast = 0;
const label = () => { still.textContent = calm ? '움직이기' : '멈춤'; still.setAttribute('aria-pressed', calm); };
still.addEventListener('click', () => { calm = !calm; try { calm ? localStorage.setItem('swbins-still', '1') : localStorage.removeItem('swbins-still'); } catch (e) {} label(); }); label(); still.hidden = false;
for (const ev of ['scroll', 'resize', 'click', 'pointerover', 'focusin']) addEventListener(ev, () => { dirty = true; }, { passive: true });
T.DefaultLoadingManager.onProgress = () => { dirty = true; };
window.__bake = { T, scene, hide: [leaf, ...cards, glass, edge, patch, ...shafts, motes, halos, ...steam, outside, gsnow, train], tag: new Map([[pane, 1], [portal, 2], [screen, 3], [shade, 4]]), bulbs: Array.from({ length: 20 }, (_, i) => { const p = wire[1 + i * 3]; return [p.x, p.y - .055, p.z]; }) };
let shOpen = -1; const allBox = document.getElementById('all');
let cur = progress(), last = performance.now(), sx = 0, sy = 0, intro = calm ? 1 : 0; const look = new T.Vector3();
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
  if (allBox.getBoundingClientRect().top < 0) { last = now; return; }        // 방이 안 보이면 그리지 않는다
  const raw = now - last; if (raw > 28 && raw < 400) slow++; else fast++;      // 느린 기기는 해상도를 스스로 낮춘다
  if (slow + fast >= 60) { if (slow > 30 && dpr > .75) { if (fx) { fx.dispose(); fx = null; root.classList.remove('film'); } else { dpr = cap = Math.max(.75, dpr * .8); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); } dirty = true; } slow = fast = 0; }
  const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
  cur += (progress() - cur) * (calm ? 1 : 1 - Math.exp(-dt * 7));
  const i = Math.min(Math.floor(cur), stops.length - 2), f = cur - i, a = stops[i], b = stops[i + 1];
  cam.position.lerpVectors(a.pos, b.pos, f); look.lerpVectors(a.t, b.t, f);
  veil(cur);
  if (!calm) { sx += (px - sx) * Math.min(1, dt * 5); sy += (py - sy) * Math.min(1, dt * 5); cam.position.x += sx * .9; cam.position.y -= sy * .45; if (intro < 1) { intro = Math.min(1, intro + dt / 2.4); const k = (1 - intro) ** 3; cam.position.addScaledVector(stops[0].d, k * 5); } }
  if (N !== goal) { N = calm || Math.abs(goal - N) < .01 ? goal : N + Math.sign(goal - N) * Math.min(Math.abs(goal - N), dt / 1.1); paintLight(); }
  cam.lookAt(look);
  const flip = cards.some(c => Math.abs(c.userData.open - c.userData.now) > .002);
  const open = .35 + .85 * Math.max(0, 1 - Math.abs(cur - 4)); leaf.rotation.y = -open; beyond.intensity = (5 + open * 7) * door1;
  for (const c of cards) { const u = c.userData; u.now += (u.open - u.now) * (calm ? 1 : 1 - Math.exp(-dt * 8)); u.spin.rotation.z = u.now * Math.PI; u.spin.position.y = Math.sin(u.now * Math.PI) * .2; }
  if (!calm) {
    fall(outside, dt, 1.85, .16); fall(gsnow, dt, .46, .05 + shake * .6); shake *= Math.exp(-dt * .7);
    fall(motes, -dt, 2.6, .03); for (const m of steam) { const u = m.userData, k = (t * .22 + u.o * .37) % 1; m.position.y = u.y + k * .12; m.material.opacity = Math.sin(k * Math.PI) * .8; m.scale.set(.75 + k * .5, 1, 1); m.lookAt(cam.position.x, m.getWorldPosition(look2).y, cam.position.z); }
    ang += dt * (.22 + rush * 1.1); rush = Math.max(0, rush - dt * .22); runTrain();
    wakeUp -= dt; awake += ((wakeUp > 0 ? 1 : 0) - awake) * Math.min(1, dt * 7); const up = awake > .35; for (const e of eyes) { e.visible = up; e.scale.y = Math.min(1, (awake - .3) * 1.6 * (t * .37 % 1 > .965 ? .1 : 1)); e.userData.p.position.x = Math.max(-.014, Math.min(.014, sx * .04)); } for (const l of lids) l.visible = !up;
    head.position.y = .36 + awake * .07; head.rotation.set(-awake * .1 + sy * awake * .3, sx * awake * .7, Math.sin(t * .8) * .02 * (1 - awake)); ears[0].rotation.x = Math.max(0, Math.sin(t * 9)) * (t * .23 % 1 > .93 ? .35 : 0);
    drapes.forEach((o, i) => { o.rotation.y = Math.sin(t * .5 + i * 2) * .025; }); wind();
    globe.rotation.z = Math.sin(t * 28) * .09 * Math.max(0, shake - .45) * 2;
    body.scale.y = .62 + Math.sin(t * 1.6) * .018;
    mouse.position.x = .62 + Math.sin(t * .9) * .05; mouse.position.z = .34 + Math.sin(t * 1.7) * .04;
    const k = Math.floor(t * 7) * 17 % keys.length; keys.forEach((o, j) => { o.position.y = j === k ? 1.24 : 1.255; });
  }
  if (calm && !dirty && !flip) return; dirty = false;                          // 멈춤이면 바뀔 때만 그린다
  if (flip || Math.abs(open - shOpen) > .004) { key.shadow.needsUpdate = true; shOpen = open; }
  if (fx) { const k = +scrim.style.opacity; fx.focus.set(cam.position.distanceTo(look), Math.min(1, cur) * (phone ? .8 : 1.1), .09); phone ? fx.side.set(.34, .52, k * .9, 1) : fx.side.set(.16, .5, k * .95, 0); fx.out.gk.value = mix(.1, .62 - .4 * Math.min(1, cur)); fx.glow.lo.value = mix(.93, .62); fx.out.vig.value = mix(.1, .34); fx.render(scene, cam); } else renderer.render(scene, cam);
  frames++; if (frames === 1) setTimeout(() => wake(renderer, () => { dirty = true; }), 500);
}
const runTrain = () => { for (const g of train.children) { const a = ang - g.userData.back * .205; g.position.x = Math.cos(a) * RAIL; g.position.z = Math.sin(a) * RAIL; g.rotation.y = -a; } }; runTrain();
let frames = 0;
cam.position.copy(stops[0].pos); cam.lookAt(stops[0].t); renderer.shadowMap.needsUpdate = true;
if (fx) renderer.setRenderTarget(fx.target);
try { await Promise.race([Promise.all([lightMaps(), renderer.compileAsync(scene, cam)]), new Promise(f => setTimeout(f, 1800))]); } catch (e) {}
requestAnimationFrame(frame);
window.__info = () => ({ cards: cards.map(c => c.userData.open), shake,  calls: fx ? fx.calls : renderer.info.render.calls, film: !!fx, triangles: renderer.info.render.triangles, frames, dpr });
