/* 「현관」 — 신발장의 실내화 여덟 켤레. 한 켤레씩 꺼내 뒤집어 본다 */
import * as K from './parts3d.js';
const { T, scene, mat, put, box, cyl, ball, rbox, group, paint, skin, fuse, deep, picks, breath, V, lathe, tube, beam, OAK, DARK, DEEP, PLASTER, CREAM, EW, PLANK, BULB, brass, GLAZE, CHINA, BLUE, flakes, painted, canvasOn, scape, pot, decal, point, halo, lantern, planks, wallOf, pane, melt, leaf, stairs } = K;
const W = 2.55, BACK = -2.3, NEAR = 3.1, TALL = 2.8, ARCH = -.35, ST = -.25;   // ARCH = 오른벽 거실 문, ST = 왼벽 계단
const spots = {}, spot = (n, o) => { (spots[n] ||= []).push(o); o.userData.spot = n; return o; };

/* 실내화 한 짝 — 앞코가 +z. wet 이면 얼룩·물방울·걸레 올 */
const foot = (k = 1) => { const s = new T.Shape(); s.moveTo(0, .13 * k); s.bezierCurveTo(.055 * k, .13 * k, .054 * k, .05, .046 * k, 0); s.bezierCurveTo(.04 * k, -.05, .045 * k, -.125 * k, 0, -.125 * k); s.bezierCurveTo(-.045 * k, -.125 * k, -.04 * k, -.05, -.046 * k, 0); s.bezierCurveTo(-.054 * k, .05, -.055 * k, .13 * k, 0, .13 * k); return s; };
const drops = picks(new T.MeshStandardMaterial({ color: '#cfe6f2', roughness: .02, transparent: true, opacity: .75 }), 2.6);
function slipper(p, color, wet, num) {
  const g = group(0, 0, 0, p), bottom = new T.MeshStandardMaterial({ roughness: wet ? .16 : .95, map: paint(128, 256, (c) => { let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647; c.fillStyle = '#c4a47c'; c.fillRect(0, 0, 128, 256); for (let i = 0; i < 26; i++) { c.fillStyle = '#a98a64'; c.fillRect(0, i * 10, 128, 2); } if (wet) { c.filter = 'blur(5px)'; c.fillStyle = '#4a3524e0'; for (const [x, y, a, b] of [[64, 60, 52, 56], [58, 130, 36, 50], [66, 205, 44, 44], [30, 100, 22, 34]]) { c.beginPath(); c.ellipse(x, y, a, b, R(), 0, 7); c.fill(); } } }) }); if (wet) picks(bottom, 1.8);
  const flat = (m, y, up) => { const q = new T.ShapeGeometry(foot(.97), 20), u = q.attributes.uv, v = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, v.getX(i) / .11 + .5, v.getY(i) / .26 + .5); const o = put(q, m, 0, y, 0, g); o.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; o.castShadow = false; if (up) o.scale.y = -1; return o; };
  const sole = put(new T.ExtrudeGeometry(foot(), { depth: .02, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 20 }), '#b98d5f', 0, 0, 0, g); sole.rotation.x = Math.PI / 2; sole.position.y = .024;
  flat(bottom, -.0025, false);
  const inner = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .95, map: paint(128, 256, (c) => { c.fillStyle = '#ead9b8'; c.fillRect(0, 0, 128, 256); c.strokeStyle = '#c4a878'; c.lineWidth = 3; c.setLineDash([7, 5]); c.beginPath(); c.ellipse(64, 128, 50, 116, 0, 0, 7); c.stroke(); c.fillStyle = '#5a2f22'; c.font = '700 40px serif'; c.textAlign = 'center'; c.translate(128, 0); c.scale(-1, 1); c.fillText(num, 64, 214); }) });
  { const q = new T.ShapeGeometry(foot(.96), 20), u = q.attributes.uv, v = q.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + v.getX(i) / .11, .5 + v.getY(i) / .26); const o = put(q, inner, 0, .0275, 0, g); o.rotation.x = Math.PI / 2; o.castShadow = false; }
  /* 발등 — 앞코에서 발등까지 */
  const N = 22, M = 18, q = new T.PlaneGeometry(1, 1, M, N), a = q.attributes.position, half = (z) => .0525 * Math.sqrt(Math.max(0, 1 - Math.max(0, (z - .05) / .082) ** 2.6)) * (1 - Math.max(0, .05 - z) * 1.1);
  for (let j = 0; j <= N; j++) { const t = j / N, z = .1315 - t * .125, w = half(z) + .001, h = .062 * Math.sin(Math.min(1, t * 1.25 + .04) * Math.PI / 2) ** .7; for (let i = 0; i <= M; i++) { const f = i / M * Math.PI; a.setXYZ(j * (M + 1) + i, -Math.cos(f) * w, .02 + Math.sin(f) ** .75 * h, z - (1 - Math.sin(f)) * t * .016); } }
  q.computeVertexNormals();
  const um = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: wet ? .42 : .8, color: '#ffffff', map: paint(256, 256, (c) => { c.fillStyle = color; c.fillRect(0, 0, 256, 256); let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 700; i++) { c.fillStyle = R() > .5 ? '#ffffff0d' : '#0000000f'; c.fillRect(R() * 256, R() * 256, 9, 2); } if (wet) { c.filter = 'blur(7px)'; c.fillStyle = '#6f5a44c8'; for (const [x, y, r] of [[60, 60, 34], [150, 120, 44], [214, 70, 30], [90, 190, 40], [200, 210, 36], [20, 150, 26]]) { c.beginPath(); c.ellipse(x, y, r * 1.2, r, R() * 3, 0, 7); c.fill(); } } }) });
  put(q, um, 0, 0, 0, g); const edge = []; for (let i = 0; i <= M; i++) edge.push([a.getX(N * (M + 1) + i), a.getY(N * (M + 1) + i), a.getZ(N * (M + 1) + i)]); tube(edge, .0032, CREAM, g, 30, 6);
  if (wet) { for (let i = 0; i < 16; i++) { const j = 4 + (i * 5) % (N - 5), k = 3 + (i * 7) % (M - 5), n = j * (M + 1) + k, d = ball(.0022 + i % 3 * .0009, drops, a.getX(n), a.getY(n) + .001, a.getZ(n), g); d.scale.y = .6; d.castShadow = false; } for (const [x, y, z, r] of [[.02, .05, .075, .4], [-.028, .045, .05, 2], [.034, .012, .02, 1.1], [-.02, -.004, .03, .3], [.012, -.004, -.06, 1.7]]) { const h = tube([[-.016, 0, 0], [-.005, .004, .008], [.006, .001, -.004], [.016, .003, .006], [.022, .0, -.002]], .0009, '#8b8f90', g, 16, 5); h.position.set(x, y, z); h.rotation.y = r; h.castShadow = false; } }
  return g;
}

export async function build() {
  const floor = group(0, 0, 0), walls = group(0, 0, 0), wood = group(0, 0, 0);
  planks(floor, -W - .14, W + .2, BACK - .16, NEAR, 'x'); await breath();
  wallOf(walls, wood, 'x', BACK, 1, -W, W, TALL, [[.42, 1.5, 0, 2.2], [1.86, .62, 1.0, 1.2]]); wallOf(walls, wood, 'x', NEAR, -1, -W, W, TALL);
  wallOf(walls, wood, 'z', -W, 1, BACK, NEAR, TALL, [[ST, 1.2, 0, 2.3]]); wallOf(walls, wood, 'z', W, -1, BACK, NEAR, TALL, [[ARCH, 1.5, 0, 2.2]]);
  box(2 * W, .1, NEAR - BACK, '#6b5440', 0, TALL + .05, (NEAR + BACK) / 2, walls);
  for (const z of [-1.2, .15, 1.5, 2.85]) box(2 * W, .18, .16, DARK, 0, TALL - .09, z, wood); box(2 * W, .18, .18, DARK, 0, TALL - .09, BACK + .09, wood); for (const s of [-1, 1]) { box(.15, .18, NEAR - BACK, DARK, s * (W - .075), TALL - .09, (NEAR + BACK) / 2, wood); box(.16, TALL, .16, DARK, s * (W - .08), TALL / 2, BACK + .08, wood); }
  await breath();
  /* 돌바닥 신 벗는 자리와 발판 */
  const stone = paint(512, 256, (g) => { g.fillStyle = '#5c5a58'; g.fillRect(0, 0, 512, 256); let s = 13; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let r = 0; r < 4; r++) for (let c = -1; c < 6; c++) { const x = c * 100 + (r % 2) * 46, w = 92 + R() * 8, v = 112 + R() * 34; g.fillStyle = `rgb(${v},${v - 3},${v - 9})`; g.beginPath(); g.roundRect ? g.roundRect(x + 4, r * 64 + 4, w - 4, 56, 9) : g.rect(x + 4, r * 64 + 4, w - 4, 56); g.fill(); for (let i = 0; i < 40; i++) { g.fillStyle = R() > .5 ? '#ffffff12' : '#00000016'; g.fillRect(x + R() * w, r * 64 + R() * 60, 5, 3); } } });
  const pad = box(3.1, .02, .95, new T.MeshStandardMaterial({ map: stone, roughness: .85 }), .42, .006, BACK + .5, scene); box(3.16, .05, .05, OAK, .42, .02, BACK + 1.0, scene);
  const rug = box(1.05, .02, .55, '#6f3b2c', .42, .026, BACK + .52); skin(rug, 'cloth', .4); for (const x of [-.42, .42]) skin(box(.05, .004, .55, '#d8b368', .42 + x, .038, BACK + .52), 'cloth', .4);
  /* 현관문 — 살창 두 짝, 바깥은 눈 */
  const v = K.night(), front = group(.42, 0, BACK); for (const s of [-1, 1]) box(.09, 2.26, .2, DARK, s * .79, 1.13, -.02, front); box(1.67, .1, .2, DARK, 0, 2.25, -.02, front);
  for (const s of [-1, 1]) { const d = group(s * .375, 0, -.05, front); rbox(.74, .8, .05, .008, OAK, 0, .42, 0, d); rbox(.56, .58, .012, .008, DARK, 0, .42, .03, d); for (const k of [-1, 1]) box(.075, 1.38, .05, OAK, k * .3325, 1.5, 0, d); box(.74, .08, .05, OAK, 0, 2.15, 0, d); for (let i = 1; i < 4; i++) box(.014, 1.3, .03, DARK, -.3 + i * .15, 1.47, 0, d); for (let i = 1; i < 6; i++) box(.6, .014, .03, DARK, 0, .84 + i * .215, 0, d); const h = cyl(.012, .012, .26, brass, -s * .3, 1.06, .055, d, 12); for (const y of [.95, 1.17]) ball(.017, brass, -s * .3, y, .04, d); }
  const out = pane(front, v, 0, 1.46, .78, 1.42, 1, [], .5); out.position.z = -.12; const drift = put(new T.PlaneGeometry(1.46, .5, 40, 1), new T.MeshBasicMaterial({ color: '#b9cdec' }), 0, 1.0, -.105, front); { const a = drift.geometry.attributes.position; for (let i = 0; i <= 40; i++) a.setY(i, .1 + .07 * Math.sin(i * .16 + 1) + .02 * Math.sin(i * .7)); } drift.castShadow = false; spot('front', front);
  const side = group(0, 0, BACK); pane(side, v, 1.86, .62, 1.0, 1.2, 2, [.5]); rbox(.74, .045, .2, .012, OAK, 1.86, .98, .06, side);
  await breath();
  /* 신발장 */
  const RX = -1.42, rack = group(RX, 0, BACK + .24), RW = 1.42; for (const s of [-1, 1]) box(.035, 1.04, .38, DARK, s * RW / 2, .52, 0, rack); box(RW, 1.04, .02, DEEP, 0, .52, -.18, rack); for (const y of [.09, .42, .76]) box(RW - .03, .028, .37, OAK, 0, y, .0, rack); rbox(RW + .1, .035, .42, .01, OAK, 0, 1.05, .0, rack); box(RW - .03, .07, .02, DARK, 0, .04, .15, rack);
  spot('rack', rack);
  const HOME = [['#a03a2c', 0, '205'], ['#d3c19e', 1, '203'], ['#2b2b30', 0, '208'], ['#c2a57c', 0, '201'], ['#2c3f63', 0, '202'], ['#6a4030', 0, '206'], ['#6a4030', 0, '204'], ['#2c3f63', 0, '207']];
  const pairs = []; for (let i = 0; i < 8; i++) { const [c, wet, n] = HOME[i], top = i < 4, g = group(-.51 + (i % 4) * .34, (top ? .774 : .434) + .001, .035, rack), a = group(-.06, 0, 0, g), b = group(.06, 0, 0, g); slipper(a, c, wet, n); slipper(b, c, wet, n).scale.x = -1; { const m = b.children[0]; m.scale.x = 1; } a.rotation.y = -.05 - i % 3 * .03; b.rotation.y = .06; spot('pair' + i, g); pairs.push({ g, a, b, ra: a.rotation.y, rb: b.rotation.y, x: g.position.x, y: g.position.y, k: 0 }); await breath(); }
  /* 맨 아래 칸 — 바깥 신발들, 위엔 열쇠 그릇과 등 */
  for (const [x, c] of [[-.45, '#3a2a20'], [.0, '#4b4e52'], [.42, '#5a3a26']]) for (const s of [-1, 1]) { const o = group(x + s * .06, .105, .04, rack), sh = lathe([[0, 0], [.045, 0], [.047, .03], [.045, .1], [.043, .2], [.036, .2], [.034, .06], [0, .05]], c, 0, 0, -.05, o, 24); sh.scale.z = 1.15; const t = ball(.046, c, 0, .035, .05, o); t.scale.set(.95, .75, 1.7); box(.09, .018, .25, '#1d1815', 0, .004, .01, o); }
  { const k = group(.42, 1.07, .02, rack); lathe([[0, 0], [.05, 0], [.1, .035], [.105, .04], [.095, .04], [.045, .012], [0, .012]], GLAZE, 0, 0, 0, k); } { const k = group(-.45, 1.07, -.02, rack); lathe([[0, 0], [.05, 0], [.085, .07], [.085, .13], [.045, .2], [.04, .24], [.05, .25], [.036, .25], [.032, .2], [0, .18]], CHINA, 0, 0, 0, k); for (let i = 0; i < 6; i++) { const a = i * 2.4; tube([[0, .22, 0], [Math.cos(a) * .05, .36, Math.sin(a) * .04], [Math.cos(a) * .14, .46 + i % 3 * .05, Math.sin(a) * .09]], .004, '#6b5a3c', k, 10, 5); for (let j = 0; j < 4; j++) { const l = put(new T.ConeGeometry(.02, .07, 6), '#4a7549', Math.cos(a) * (.05 + j * .025), .37 + j * .03, Math.sin(a) * (.04 + j * .015), k); l.rotation.set(a, i, 1); l.castShadow = false; } } }
  await breath();
  /* 옷걸이 — 외투·목도리·모자 */
  const rail = group(RX, 1.95, BACK + .03); rbox(1.4, .1, .03, .008, OAK, 0, 0, 0, rail); const coat = (x, c, h, w) => { const q = new T.PlaneGeometry(1, 1, 30, 20), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, t = .5 - a.getY(i), W0 = w * (.42 + .58 * Math.min(1, t * 2.6)) * (1 + t * .12), z = .1 * Math.sqrt(Math.max(0, 1 - u * u)) * (.5 + t * .5) + Math.sin(u * 9 + x * 5) * .014 * t; a.setXYZ(i, u * W0 / 2, -t * h - (Math.abs(u) ** 2) * .07 * (1 - t), z); } q.computeVertexNormals(); const o = put(q, new T.MeshStandardMaterial({ color: c, roughness: .95, side: T.DoubleSide }), x, -.03, .035, rail); skin(o, 'cloth', .35); return o; };
  for (const x of [-.55, -.18, .19, .55]) { const k = cyl(.011, .011, .09, brass, x, -.005, .055, rail, 10); k.rotation.x = 1.2; ball(.017, brass, x, .015, .1, rail); } coat(-.55, '#4d5f4a', .78, .4); coat(-.18, '#33425c', .72, .38); coat(.55, '#7a4a30', .76, .4);
  { const s = tube([[.13, -.42, .05], [.15, -.1, .07], [.19, .02, .085], [.235, -.1, .07], [.25, -.52, .05]], .032, '#a4322a', rail, 40, 12); s.scale.z = 1; skin(s, 'cloth', .2); }
  /* 우산꽂이·긴 의자 */
  const um = group(1.86, 0, BACK + .3); lathe([[0, 0], [.12, 0], [.135, .42], [.142, .43], [.125, .43], [.11, .03], [0, .03]], BLUE, 0, .02, 0, um); for (const [x, z, c, r] of [[-.03, 0, '#33425c', .1], [.04, .03, '#8f3a2c', -.12]]) { const u = group(x, .05, z, um); u.rotation.z = r; const o = put(new T.ConeGeometry(.032, .6, 16), c, 0, .36, 0, u); o.rotation.x = Math.PI; cyl(.006, .006, .2, DARK, 0, .74, 0, u, 8); const h = put(new T.TorusGeometry(.03, .008, 8, 16, Math.PI), OAK, .03, .84, 0, u); }
  await breath();
  /* 왼벽 계단(2층으로)·오른벽 거실 */
  const up = group(-W - .02, 0, ST); for (const k of [-1, 1]) box(.12, 2.36, .1, DARK, 0, 1.17, k * .63, up); box(.12, .1, 1.36, DARK, 0, 2.34, 0, up);
  { const g = group(-.1, 0, 0, up); g.rotation.y = Math.PI; stairs(g, 12, 1.2, 1); for (const s of [-1, 1]) { box(3.6, 5, .06, PLASTER, 1.75, 2.0, s * .63, g); beam([-.02, .95, s * .54], [3.1, 3.05, s * .54], .05, .06, OAK, g); beam([-.05, .5, s * .597], [3.2, 2.7, s * .597], .9, .02, DARK, g); } box(.06, 5, 1.3, PLASTER, 3.5, 2.4, 0, g); lantern(3.44, 3.0, 0, -Math.PI / 2, g, 1.2); }
  spot('stairs', up); const hitS = box(.6, 1.9, 1.15, new T.MeshBasicMaterial({ visible: false }), -.25, 1.0, 0, up);
  const arch = group(W, 0, ARCH); for (const k of [-1, 1]) box(.2, 2.26, .11, DARK, .02, 1.13, k * .79, arch); box(.2, .11, 1.69, DARK, .02, 2.25, 0, arch);
  { const r = group(.16, 0, 0, arch); box(3.4, .05, 4.6, '#775741', 1.7, -.03, 0, r); box(.06, 2.8, 4.6, PLASTER, 3.3, 1.4, 0, r); box(3.4, .06, 4.6, DARK, 1.7, 2.75, 0, r); for (const z of [-2.3, 2.3]) box(3.4, 2.8, .06, PLASTER, 1.7, 1.4, z, r); for (let i = 0; i < 15; i++) box(.03, .86, .292, i % 3 ? DARK : PLANK, 3.26, .45, -2.1 + i * .3, r); const c = group(2.2, 0, -.5, r); c.rotation.y = -1.2; rbox(.75, .3, .7, .06, '#8a4a2c', 0, .3, 0, c); rbox(.75, .7, .18, .07, '#7d4227', 0, .62, -.3, c); for (const s of [-1, 1]) rbox(.16, .5, .72, .06, '#7d4227', s * .4, .36, 0, c); const f = cyl(.85, .85, .02, '#8f3a2c', 1.5, .012, .1, r, 48); skin(f, 'cloth', .8); }
  const hitL = box(.3, 2.1, 1.5, new T.MeshBasicMaterial({ visible: false }), .12, 1.05, 0, arch); spot('living', arch);
  lantern(-.62, 1.85, BACK + .01, 0); lantern(1.42, 1.85, BACK + .01, 0);
  const pend = group(.1, 0, .55); cyl(.006, .006, .3, '#1c1512', 0, 2.5, 0, pend, 6); const lampG = lantern(0, 2.24, -.13, 0, pend, 1.5); lampG.children[0].visible = lampG.children[1].visible = false; lampG.position.z = -.195;
  const kitty = K.dotori(-.42, -1.35, -.3); spot('cat', kitty.g);
  await breath();
  for (const o of floor.children) skin(o, 'wood', 1.1); for (const o of walls.children) skin(o, 'wall', 1.3); await breath(); await K.grain(); scene.updateMatrixWorld(true);
  const bake = { T, scene, walls, mid: [0, 1.2, .3], src: { floor: [[...floor.children], 0, 2, -W, W, BACK, NEAR], back: [walls.children.slice(0, 7), 0, 1, -W, W, 0, TALL] }, hide: [kitty.g, hitS, hitL, drift, out] }; await K.shadeAll('en', bake, [floor, wood, walls]);
  scene.add(new T.HemisphereLight('#8a94b0', '#7a5a3e', .95));
  const key = new T.SpotLight('#ffc484', 30, 8, 1.25, .8, 1.6); key.position.set(.1, 2.32, .5); key.target.position.set(-.45, .3, -1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .014; key.shadow.radius = 5; key.shadow.camera.near = .25; scene.add(key, key.target);
  point('#ffab5c', 1.7, 3.4, -.62, 1.85, BACK + .4); point('#ffab5c', 1.7, 3.4, 1.42, 1.85, BACK + .4); point('#ffa65c', 6, 5, -W - 2.6, 2.6, ST); const fire = point('#ff9a50', 4, 5, W + 1.7, .9, ARCH + .5); point('#ffd2a0', 3.2, 7, .2, 2.0, 2.7);
  const front2 = V(0, 0, 0), lift = V(0, 0, 0); let turned = -1; const E = (k) => k * k * (3 - 2 * k);
  return {
    bake, cat: kitty, catLooks: V(RX + .1, .6, BACK + .4), spots, pairs, center: { stairs: () => hitS, living: () => hitL },
    only: { rack: (n) => /^pair/.test(n) }, flip(i) { turned = i; },
    stands: { main: { eye: V(.05, 1.5, 2.55), yaw: 0, pitch: -.14, w: 1.75, sway: .3, lim: { yaw: 1.1, up: .4, down: -.6 } } },
    solid: [floor, walls, wood, um, pad], shots: { rack: (tall) => ({ eye: V(RX, tall ? 1.16 : .98, BACK + (tall ? 2.75 : 1.5)), at: V(RX, tall ? .5 : .6, BACK + .2), w: tall ? 1.7 : 1.7 }), front: (tall) => ({ eye: V(.42, 1.5, -.4), at: V(.42, 1.35, BACK), w: tall ? 1.1 : 1.7 }) },
    tick(dt, t, S) {                                                             // 고른 한 켤레만 꺼내, 왼짝은 밑창을 · 오른짝은 안쪽 번호를 보인다
      if (S.focus !== 'rack') turned = -1; let ch = false; pairs.forEach((p, i) => { const w = i === turned ? 1 : 0; if (p.k === w) return; p.k = K.still ? w : w ? Math.min(1, p.k + dt * 2.6) : Math.max(0, p.k - dt * 3.2); const e = E(p.k); ch = true;
        p.g.position.set(p.x + (-p.x * .75) * e, p.y + ((S.tall ? .8 : .72) - p.y) * e + Math.sin(e * Math.PI) * .05, .035 + (S.tall ? 1.55 : .62) * e); p.a.position.x = -.06 - .035 * e; p.b.position.x = .06 + .035 * e; p.a.rotation.set(-1.35 * e, p.ra * (1 - e), 0); p.b.rotation.set(-1.0 * e, p.rb * (1 - e) + Math.PI * e, 0, 'YXZ'); });
      if (ch) S.shade(); if (!K.still) fire.intensity = 8 * (1 + Math.sin(t * 7.1) * .1 + Math.sin(t * 13.7) * .07 + Math.sin(t * 3.1) * .06); return ch;
    },
  };
}
