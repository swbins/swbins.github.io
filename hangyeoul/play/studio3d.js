/* 제1화 「2층 작업실」 — 둘러보는 방. 이야기·정답은 index.html 의 데이터 그대로, 여기는 보이는 것과 누르기만 맡는다.
   open(on) 으로 켜고, on.tap(이름) 으로 무엇을 눌렀는지 알린다. */
import * as K from './parts3d.js';
const { T, scene, mat, put, box, cyl, ball, rbox, group, paint, skin, fuse, deep, picks, breath, V, lathe, tube, beam, OAK, DARK, DEEP, PLASTER, CREAM, EW, brass, GLAZE, CHINA, BLUE, flakes, painted, canvasOn, scape, pot, decal, point, halo } = K;
const W2 = 3.3, BACK = -2.75, FRONT = 3.05, TALL = 3.25;
const spots = {};                                                            // 이름 → 누를 수 있는 물건
const spot = (name, o) => { (spots[name] ||= []).push(o); o.userData.spot = name; return o; };
const then = [], now = [];                                                   // 7시 반에만 / 지금만 보이는 것

export async function build() {
  const raw = new Int16Array(await (await fetch(new URL('../../home/cloth.bin', import.meta.url))).arrayBuffer());

  /* ---------- 바닥·벽·천장 ---------- */
  const floor = group(0, 0, 0), walls = group(0, 0, 0), wood = group(0, 0, 0);
  for (let i = 0; i < 21; i++) for (let j = -1; j < 3; j++) {
    const off = (i * 5 % 7) / 7 * 2.4, a = Math.max(-W2, -W2 + j * 2.4 + off), b = Math.min(W2, -W2 + (j + 1) * 2.4 + off); if (b - a < .05) continue;
    box(b - a - .006, .06, .272, ['#80604a', '#775741', '#8a6a52', '#70513c'][(i * 7 + j * 3 + 8) % 4], (a + b) / 2, -.03, BACK + .14 + i * .278, floor);
  }
  box(2 * W2, .04, FRONT - BACK, '#24150d', 0, -.05, (FRONT + BACK) / 2);
  await breath();
  /* 뒷벽 — 창 세 칸을 뚫은 벽 */
  const HOLES = [[-2.05, .78, 1.02, 1.95], [0, 2.2, 1.02, 2.1], [2.05, .78, 1.02, 1.95]];                 // 가운데 x, 너비, 아래, 높이
  const wall = (x, y, w, h) => box(w, h, .16, PLASTER, x, y, BACK - .08, walls);
  wall(0, .51, 2 * W2, 1.02); wall(0, (TALL + 3.12) / 2, 2 * W2, TALL - 3.12);
  { let x = -W2; for (const [cx, w] of HOLES) { const a = cx - w / 2; wall((x + a) / 2, 2.07, a - x, 2.1); x = cx + w / 2; } wall((x + W2) / 2, 2.07, W2 - x, 2.1); }
  for (const x of [-2.05, 2.05]) wall(x, 3.045, .78, .15);
  box(.16, TALL, FRONT - BACK, PLASTER, -W2 - .08, TALL / 2, (FRONT + BACK) / 2, walls);
  const DOOR = 1.25;                                                          // 오른벽 문 가운데 z
  for (const [a, b, y0, y1] of [[BACK, DOOR - .48, 0, TALL], [DOOR + .48, FRONT, 0, TALL], [DOOR - .48, DOOR + .48, 2.12, TALL]]) box(.16, y1 - y0, b - a, PLASTER, W2 + .08, (y0 + y1) / 2, (a + b) / 2, walls);
  box(2 * W2, TALL, .16, PLASTER, 0, TALL / 2, FRONT + .08, walls);
  box(2 * W2, .1, FRONT - BACK, '#6b5440', 0, TALL + .05, (FRONT + BACK) / 2, walls);
  await breath();
  /* 허리 아래 판벽·기둥·들보 */
  box(2 * W2, .9, .01, DEEP, 0, .46, BACK + .004, wood); box(.01, .9, FRONT - BACK, DEEP, -W2 + .004, .46, (FRONT + BACK) / 2, wood); for (const [a, b] of [[BACK, DOOR - .5], [DOOR + .5, FRONT]]) box(.01, .9, b - a, DEEP, W2 - .004, .46, (a + b) / 2, wood);
  for (let i = 0; i < 22; i++) box(.292, .86, .03, i % 3 ? DARK : '#5f422e', -W2 + .15 + i * .3, .47, BACK + .015, wood);
  for (let i = 0; i < 19; i++) { box(.03, .86, .292, i % 3 ? DARK : '#5f422e', -W2 + .015, .47, BACK + .15 + i * .3, wood); const z = BACK + .15 + i * .3; if (Math.abs(z - DOOR) > .62) box(.03, .86, .292, i % 4 ? DARK : '#5f422e', W2 - .015, .47, z, wood); }
  box(2 * W2, .07, .07, OAK, 0, .93, BACK + .035, wood); box(.07, .07, FRONT - BACK, OAK, -W2 + .035, .93, (FRONT + BACK) / 2, wood);
  for (const [a, b] of [[BACK, DOOR - .56], [DOOR + .56, FRONT]]) { box(.07, .07, b - a, OAK, W2 - .035, .93, (a + b) / 2, wood); box(.05, .13, b - a, DEEP, W2 - .025, .065, (a + b) / 2, wood); }
  box(2 * W2, .13, .05, DEEP, 0, .065, BACK + .025, wood); box(.05, .13, FRONT - BACK, DEEP, -W2 + .025, .065, (FRONT + BACK) / 2, wood);
  for (const x of [-W2 + .08, -1.38, 1.38, W2 - .08]) box(.17, TALL, .17, DARK, x, TALL / 2, BACK + .08, wood);
  for (const z of [-1.55, -.1, 1.35, 2.7]) box(2 * W2, .2, .17, DARK, 0, TALL - .1, z, wood);
  box(2 * W2, .2, .2, DARK, 0, TALL - .1, BACK + .1, wood); for (const s of [-1, 1]) box(.16, .2, FRONT - BACK, DARK, s * (W2 - .08), TALL - .1, (FRONT + BACK) / 2, wood);

  await breath();
  /* 창밖 — 하늘·먼 산·전나무 세 겹 */
  const view = K.night(), winM = K.wide(view), win = group(0, 0, BACK), panes = [];
  for (const [cx, w, y0, h] of HOLES) {
    const m = winM.clone(); m.uniforms.a.value = view[0]; m.uniforms.b.value = view[1]; m.uniforms.c.value = view[2]; m.uniforms.wh.value = new T.Vector2(5.4, 2.5);
    const g = new T.PlaneGeometry(w, h); { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) { a.setX(i, .5 + ((a.getX(i) - .5) * w + cx) / 5.4); a.setY(i, .5 + (a.getY(i) - .5) * h / 2.5); } }
    const p = put(g, m, cx, y0 + h / 2, -.15, win); p.castShadow = p.receiveShadow = false; panes.push(p);
    const F = (a, b, c, d) => box(c, d, .09, DARK, cx + a, y0 + b, -.05, win), n = w > 1 ? 4 : 2;
    F(0, .035, w, .07); F(0, h - .035, w, .07); F(-w / 2 + .035, h / 2, .07, h); F(w / 2 - .035, h / 2, .07, h);
    for (let i = 1; i < n; i++) F(-w / 2 + w * i / n, h / 2, i * 2 === n ? .075 : .03, h); F(0, h * .68, w, .05); if (w > 1) F(0, h * .34, w, .025); else F(0, h * .34, w, .025);
    /* 창틀 바깥에 쌓인 눈 — 아무도 건드리지 않은 */
    const sn = new T.PlaneGeometry(w - .12, .12, 40, 1), q = sn.attributes.position; for (let i = 0; i <= 40; i++) q.setY(i, .035 + .028 * Math.sin(i * .5 + cx) + .012 * Math.sin(i * 1.7) + (Math.abs(i - 20) / 20) ** 3 * .05);
    const so = put(sn, new T.MeshBasicMaterial({ color: '#c3d5f2' }), cx, y0 + .12, -.115, win); so.castShadow = false;
  }
  rbox(2.5, .05, .3, .015, OAK, 0, 1.0, .1, win); for (const x of [-2.05, 2.05]) rbox(.96, .05, .24, .015, OAK, x, 1.0, .07, win);
  for (const x of [-.05, .05]) { cyl(.012, .012, .1, brass, x, 1.72, .03, win, 10); } const latch = rbox(.17, .028, .02, .008, brass, 0, 1.73, .04, win);      // 안에서 잠근 걸쇠
  spot('window', win);
  for (const [cx, w, y0, h] of HOLES) then.push(flakes(w > 1 ? 210 : 70, w - .1, h - .1, .02, .062, win, cx, y0 + .05, -.12));

  await breath();
  /* ---------- 창 아래 책상 ---------- */
  const desk = group(.15, 0, -2.18);
  const top = rbox(2.5, .055, .78, .015, OAK, 0, .8, 0, desk);
  for (const x of [-1.17, 1.17]) for (const z of [-.32, .32]) box(.075, .78, .075, DARK, x, .39, z, desk);
  box(2.3, .13, .03, DARK, 0, .705, -.33, desk); for (const x of [-1.15, 1.15]) box(.03, .13, .62, DARK, x, .705, 0, desk);
  for (const [x, w] of [[-.76, .74], [.76, .74]]) { rbox(w, .125, .03, .008, OAK, x, .705, .345, desk); ball(.018, brass, x, .705, .37, desk); }
  for (const x of [-.375, .375]) box(.03, .14, .05, DARK, x, .705, .335, desk);
  const drawer = group(0, .705, .345, desk);                                     // 가운데 서랍 — 지금은 반쯤 열려 있다
  rbox(.7, .125, .03, .008, '#96633f', 0, 0, 0, drawer); ball(.018, brass, 0, 0, .025, drawer); box(.66, .012, .5, DARK, 0, -.055, -.25, drawer); for (const x of [-.33, .33]) box(.014, .1, .5, DARK, x, -.01, -.25, drawer); box(.66, .1, .014, DARK, 0, -.01, -.49, drawer);
  const policy = group(.02, -.028, -.17, drawer); policy.rotation.y = .12;
  const page = put(new T.PlaneGeometry(.21, .29), new T.MeshStandardMaterial({ roughness: .8, map: paint(210, 290, (g) => { g.fillStyle = '#f7f0dc'; g.fillRect(0, 0, 210, 290); g.fillStyle = '#3a4c66'; g.fillRect(18, 20, 174, 26); g.fillStyle = '#6a6a66'; for (let i = 0; i < 13; i++) g.fillRect(18, 64 + i * 14, 174 - (i * 37 % 60), 4); g.strokeStyle = '#a8322a'; g.lineWidth = 6; g.beginPath(); g.arc(158, 248, 20, 0, 7); g.stroke(); }) }), 0, .004, 0, policy); page.rotation.x = -Math.PI / 2; const under = box(.22, .004, .3, '#d9c49a', -.02, 0, .01, policy); under.rotation.y = -.1;
  spot('drawer', drawer);
  /* 책상 위 — 붓통·물감·팔레트·책·등 */
  const jar = (x, z, h, r, m, n, s) => { const g = group(x, .828, z, desk); lathe([[0, 0], [r, 0], [r * 1.05, h * .1], [r, h * .92], [r * 1.06, h], [r * .92, h], [r * .88, h * .2], [0, h * .2]], m, 0, 0, 0, g, 28);
    for (let i = 0; i < n; i++) { const a = i * 2.4 + s, t = .14 + i % 3 * .05, l = .2 + (i * 7 % 5) * .022, b = group(Math.cos(a) * r * .4, h * .3, Math.sin(a) * r * .4, g); b.rotation.set(Math.sin(a) * t, 0, -Math.cos(a) * t); cyl(.0045, .0035, l, ['#c99a55', '#7a3b2c', '#2f4a5c', '#d8c08a'][i % 4], 0, l / 2, 0, b, 7); cyl(.0058, .005, .03, brass, 0, l + .01, 0, b, 7); const tip = put(new T.ConeGeometry(.0075, .036, 8), ['#4a3222', '#8a3a2c', '#39567a'][i % 3], 0, l + .042, 0, b); tip.castShadow = false; } return g; };
  jar(-.93, -.16, .13, .052, CHINA, 9, .3); jar(-.79, -.24, .1, .044, GLAZE, 6, 1.7); jar(.5, -.22, .12, .048, BLUE, 7, 2.2);
  for (let i = 0; i < 7; i++) { const b = [['#a4463a', .23], ['#d8b368', .2], ['#4d6f8a', .25], ['#e6d8bb', .21], ['#5f7f63', .24], ['#8a4f3a', .19], ['#39465a', .22]][i], g = group(-1.13 + i * .042 - .06, .828, -.26, desk); if (i === 6) g.rotation.z = -.13; box(.036, b[1], .16, b[0], .018, b[1] / 2, 0, g); box(.028, b[1] - .012, .162, '#eadfc6', .018, b[1] / 2, -.004, g).castShadow = false; }
  { const p = group(-.34, .834, .12, desk); p.rotation.y = .5; const s = new T.Shape(); s.absellipse(0, 0, .19, .135, 0, Math.PI * 2); const ho = new T.Path(); ho.absellipse(.1, -.055, .024, .018, 0, Math.PI * 2); s.holes.push(ho); const o = put(new T.ExtrudeGeometry(s, { depth: .008, bevelSize: .002, bevelThickness: .002, curveSegments: 40 }), '#b98a58', 0, 0, 0, p); o.rotation.x = -Math.PI / 2;
    ['#e9e2d2', '#2f5d86', '#7fa9c8', '#24384f', '#c9803a', '#8f3a2c', '#d9b75a'].forEach((c, i) => { const a = 1.1 + i * .62, m = ball(.02, picks(mat(c, .35, 0), .5), Math.cos(a) * .145, .013, -Math.sin(a) * .095, p); m.scale.set(1 + i % 2 * .3, .42, .85); }); }
  for (let i = 0; i < 6; i++) { const t = group(.02 + i * .075 + (i % 2) * .02, .842, .19 + (i * 5 % 3) * .035, desk); t.rotation.y = .4 + i * .9; const o = cyl(.013, .013, .075, ['#d9d2c4', '#cfd6dc'][i % 2], 0, 0, 0, t, 14); o.rotation.x = Math.PI / 2; o.scale.z = 1; const l = cyl(.0134, .0134, .034, ['#2f5d86', '#8f3a2c', '#d9b75a', '#3f6b52', '#24384f', '#c9803a'][i], 0, 0, .004, t, 14); l.rotation.x = Math.PI / 2; const c = cyl(.007, .008, .016, '#2a2522', 0, 0, .046, t, 10); c.rotation.x = Math.PI / 2; }
  { const s = group(.34, .83, -.02, desk); for (let i = 0; i < 4; i++) { const o = box(.26, .003, .19, '#efe6d2', i * .012, .002 + i * .004, i * .008, s); o.rotation.y = -.3 + i * .16; } }
  const lamp = group(.93, .828, -.12, desk);
  lathe([[0, 0], [.105, 0], [.108, .012], [.09, .026], [.03, .036], [.016, .06], [.016, .34], [0, .34]], brass, 0, 0, 0, lamp); ball(.024, brass, 0, .19, 0, lamp);
  const shade = put(new T.CylinderGeometry(.085, .175, .19, 48, 1, true), new T.MeshStandardMaterial({ color: '#f6d9a0', emissive: '#ff9f45', emissiveIntensity: 1.15, side: T.DoubleSide, roughness: .9 }), 0, .43, 0, lamp); shade.castShadow = false; for (const [r, y] of [[.086, .525], [.176, .336]]) { const t = put(new T.TorusGeometry(r, .004, 6, 48), '#c98a4a', 0, y, 0, lamp); t.rotation.x = Math.PI / 2; t.castShadow = false; }

  await breath();
  /* ---------- 이젤과 덮개 천 ---------- */
  const easel = group(-1.0, 0, -.72); easel.rotation.y = .28;
  beam([-.42, 0, .27], [-.2, 2.0, -.13], .045, .03, EW, easel); beam([.42, 0, .27], [.2, 2.0, -.13], .045, .03, EW, easel); beam([0, 0, -.72], [0, 1.96, -.15], .045, .03, EW, easel);
  for (const [y, w] of [[.3, .74], [1.2, .52], [TALLBAR, .46]]) box(w, .05, .024, EW, 0, y, .27 - .2 * y - .012, easel);
  beam([0, .3, .2], [0, 1.95, -.13], .055, .02, EW, easel); 
  /* 받침대 — 먼지 위에 남은 깨끗한 네모 자국. 자국은 왼쪽 끝에서 12~37cm */
  const LEDGE = .72, LZ = .27 - .2 * LEDGE + .055, ledge = group(0, LEDGE, LZ, easel);
  const shelf = box(.86, .035, .13, OAK, 0, -.0175, 0, ledge); box(.86, .05, .016, EW, 0, -.0255, .072, ledge);
  const dust = put(new T.PlaneGeometry(.84, .108), new T.MeshStandardMaterial({ color: '#cfc9bd', roughness: 1, transparent: true, depthWrite: false, map: paint(1680, 216, (g) => {
    let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; g.fillStyle = '#d9d3c6ec'; g.fillRect(0, 0, 1680, 216);
    for (let i = 0; i < 5200; i++) { g.fillStyle = R() > .5 ? '#efe6d44c' : '#9a8a704c'; const r = R() * 5; g.fillRect(R() * 1680, R() * 216, r, r * (.5 + R())); }
    g.globalCompositeOperation = 'destination-out'; const x = MARK(12), w = MARK(37) - x; g.filter = 'blur(1.5px)'; g.fillRect(x, 58, w, 84); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#4a2c1666'; g.fillRect(x, 58, w, 84); g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.strokeRect(x, 58, w, 84); g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = .5; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(R() * 1680, R() * 216, 8 + R() * 26, 2 + R() * 4, R() * 3, 0, 7); g.fill(); }
  }) }), 0, .0012, -.004, ledge); dust.rotation.x = -Math.PI / 2; dust.castShadow = false;
  const ruler = group(0, .0035, .083, ledge); ruler.visible = false;                 // 앞턱에 대 보는 자(0~50cm)
  const rf = put(new T.BoxGeometry(.56, .006, .055), [0, 0, 1, 0, 0, 0].map(k => k ? new T.MeshStandardMaterial({ roughness: .55, map: paint(1680, 165, (g) => {
    g.fillStyle = '#eec55c'; g.fillRect(0, 0, 1680, 165); g.fillStyle = '#2a1d10'; g.font = '700 58px sans-serif'; g.textAlign = 'center';
    for (let i = 0; i <= 50; i++) { const x = 90 + i * 30, big = i % 5 === 0; g.fillRect(x - (big ? 3 : 1.5), 0, big ? 6 : 3, big ? 58 : 30); if (big) g.fillText(i, x, 122); } }) }) : mat('#d3a641', .6)), 0, 0, 0, ruler); rf.receiveShadow = true;
  const dash = [12, 37].map((c) => { const o = group((c - 25) * .01, .0025, .012, ledge); for (let i = 0; i < 5; i++) { const m = box(.0022, .001, .006, new T.MeshBasicMaterial({ color: '#d2301e' }), 0, 0, i * .0105, o); m.castShadow = false; } o.visible = false; return o; });
  /* 천 — cloth.py 가 떨어뜨려 본 모양 */
  const [NX, NY] = raw, N = NX * NY, clA = new Float32Array(N * 3), clB = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) { clA[i] = raw[2 + i] / 8000; clB[i] = raw[2 + N * 3 + i] / 8000; }
  const cg = new T.PlaneGeometry(1.3, 2.75, NX - 1, NY - 1), cp = cg.attributes.position, clothM = new T.MeshStandardMaterial({ color: '#e9e2d3', roughness: .95, side: T.DoubleSide });
  const cloth = put(cg, clothM, 0, 0, 0, easel); { const u = cg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3.4, u.getY(i) * 8); }
  let pull = -1; const drape = (k) => { if (k === pull) return; pull = k; const e = k * k * (3 - 2 * k), a = cp.array; for (let i = 0; i < a.length; i++) a[i] = clA[i] + (clB[i] - clA[i]) * e; cp.needsUpdate = true; cg.computeVertexNormals(); cg.computeBoundingSphere(); }; drape(0);
  spot('easel', easel);

  await breath();
  /* ---------- 둘레의 물건 ---------- */
  const easel2 = group(-2.35, 0, -1.75); easel2.rotation.y = .62; beam([-.34, 0, .24], [-.13, 1.86, -.1], .04, .028, DARK, easel2); beam([.34, 0, .24], [.13, 1.86, -.1], .04, .028, DARK, easel2); beam([0, 0, -.6], [0, 1.84, -.13], .04, .028, DARK, easel2); box(.72, .035, .1, DARK, 0, .76, .15, easel2);
  const p2 = canvasOn(.78, .56, painted(480, 340, scape(['#f2c79a', '#d98d6a', '#7a5a78'], '#5a5378', '#3e4468', '#27304c', '#ffe9b8')), easel2, 0, 1.08, .09); p2.rotation.x = -.18;
  const chest = group(-3.02, 0, -.35);                                             // 왼벽 서랍장
  rbox(.5, .82, 1.15, .015, DARK, 0, .43, 0, chest); box(.56, .035, 1.22, OAK, .01, .86, 0, chest); for (let i = 0; i < 3; i++) for (const z of [-.28, .28]) { rbox(.5, .215, .03, .01, OAK, .255, .2 + i * .245, z, chest).rotation.y = Math.PI / 2; ball(.016, brass, .28, .2 + i * .245, z, chest); }
  const VASE = lathe([[0, 0], [.055, 0], [.1, .08], [.105, .15], [.06, .25], [.045, .3], [.058, .33], [.05, .33], [.038, .3], [0, .28]], BLUE, 0, .878, -.36, chest); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .05 + i % 3 * .035, h = .3 + i % 4 * .06; tube([[0, 1.15, -.36], [Math.cos(a) * r * .5, 1.2 + h * .4, -.36 + Math.sin(a) * r * .5], [Math.cos(a) * r * 1.7, 1.18 + h, -.36 + Math.sin(a) * r * 1.7]], .003, '#8a7048', chest, 10, 5); for (let j = 0; j < 5; j++) ball(.012, '#c9653a', Math.cos(a) * r * (.9 + j * .2), 1.2 + h * (.62 + j * .09), -.36 + Math.sin(a) * r * (.9 + j * .2) + (j % 2 - .5) * .02, chest).castShadow = false; }
  for (let i = 0; i < 3; i++) { const o = box(.3 - i * .02, .035, .22, ['#4d6f8a', '#d8b368', '#8f3a2c'][i], 0, .897 + i * .036, .2, chest); o.rotation.y = .2 - i * .25; }
  const big = canvasOn(1.02, .7, painted(480, 340, scape(['#1c2f55', '#4a6b9a', '#a9bcd0'], '#7f97b8', '#51688e', '#2d4060', '#fff4d0')), scene, -W2 + .035, 1.86, -.35, '#7a4a2a'); big.rotation.y = Math.PI / 2;
  const small = [canvasOn(.26, .34, painted(480, 340, scape(['#cfe0e6', '#e8e6d8'], '#8fae9c', '#5f8a74', '#3f6352', '#fff6d8')), scene, W2 - .03, 2.02, -1.95, '#6e4327'), canvasOn(.36, .28, painted(480, 340, scape(['#ecc98f', '#e08f5e', '#8f4a5a'], '#7a3f5a', '#54304e', '#33203c', '#ffe9b0')), scene, W2 - .03, 1.72, -1.42, '#6e4327')]; small.forEach(o => { o.rotation.y = -Math.PI / 2; });
  spot('frame', small[1]);
  /* 오른쪽 — 기대 놓은 캔버스들, 의자, 화분 */
  const lean = group(2.86, 0, -2.2); for (let i = 0; i < 5; i++) { const g = group(-i * .1, 0, i * .05, lean), h = [1.35, 1.1, 1.22, .86, .7][i], w = [.95, .8, .7, .75, .55][i]; g.rotation.set(-.17 - i * .02, -.42 - i * .05, 0); box(w, h, .02, '#d9ccb0', 0, h / 2, 0, g); for (const s of [-1, 1]) { box(.04, h, .028, EW, s * (w / 2 - .02), h / 2, .012, g); box(w, .04, .028, EW, 0, h / 2 + s * (h / 2 - .02), .012, g); } box(w, .03, .022, EW, 0, h / 2, .014, g); }
  const stool = group(1.85, 0, -1.3); cyl(.19, .19, .04, OAK, 0, .5, 0, stool, 40); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; beam([Math.cos(a) * .17, 0, Math.sin(a) * .17], [Math.cos(a) * .12, .49, Math.sin(a) * .12], .03, .03, DARK, stool); } { const r = put(new T.TorusGeometry(.142, .011, 8, 32), DARK, 0, .2, 0, stool); r.rotation.x = Math.PI / 2; }
  pot(2.72, -.62, 1.15, 19, 1.0, .21); pot(-2.98, .75, .8, 13, .62, .13);

  await breath();
  /* 문 — 열린 채, 복도 불빛이 새어 든다 */
  const door = group(W2, 0, DOOR);
  { const hall = group(.16, 0, 0, door); box(1.5, .05, 3.6, '#775741', .75, -.03, -.4, hall); box(.05, 2.6, 3.6, PLASTER, 1.45, 1.3, -.4, hall); box(1.5, .05, 3.6, DARK, .75, 2.55, -.4, hall); for (const z of [-2.2, 1.4]) box(1.5, 2.6, .05, PLASTER, .75, 1.3, z, hall);
    for (let i = 0; i < 12; i++) box(.03, .86, .292, i % 3 ? DARK : '#5f422e', 1.41, .45, -2.05 + i * .3, hall); box(.06, .07, 3.6, OAK, 1.4, .92, -.4, hall); const l = ball(.07, new T.MeshBasicMaterial({ color: '#ffdf9e' }), 1.3, 1.95, .2, hall); l.castShadow = false; cyl(.05, .09, .05, brass, 1.36, 1.86, .2, hall); }
  for (const s of [-1, 1]) box(.14, 2.16, .09, DARK, -.01, 1.08, s * .5, door); box(.14, .09, 1.09, DARK, -.01, 2.15, 0, door);
  const leaf = group(-.03, 0, -.46, door); leaf.rotation.y = -1.95; { const L = rbox(.92, 2.08, .045, .006, OAK, 0, 1.05, .46, leaf); L.rotation.y = Math.PI / 2; for (const y of [.55, 1.5]) for (const s of [-1, 1]) { const q = rbox(.66, .72, .012, .01, DARK, s * .024, y, .46, leaf); q.rotation.y = Math.PI / 2; } for (const s of [-1, 1]) ball(.028, brass, s * .05, 1.0, .86, leaf); }
  spot('door', door);
  /* 바닥 — 물감 튄 자국, 젖은 발자국, 떨어진 붓 두 자루 */
const splat = new T.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .5, map: paint(512, 512, (g) => { let s = 23; const R = () => (s = s * 16807 % 2147483647) / 2147483647, C = ['#7fa9c8', '#e9e2d2', '#2f5d86', '#c9803a', '#8f3a2c', '#d9b75a']; for (let i = 0; i < 120; i++) { g.fillStyle = C[Math.floor(R() * 6)]; g.globalAlpha = .55 + R() * .4; const a = R() * 7, r = R() ** 1.6 * 240; g.beginPath(); g.ellipse(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1.5 + R() * 5, 1.5 + R() * 4, R() * 3, 0, 7); g.fill(); } }) }); decal(1.7, 1.4, splat, -.75, .35, .4, scene, .0022);
  const wet = new T.MeshStandardMaterial({ color: '#1a0f08', roughness: .06, metalness: .05, transparent: true, opacity: .78, depthWrite: false, alphaMap: (() => { const t = paint(128, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); g.filter = 'blur(3px)'; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(64, 84, 36, 62, .06, 0, 7); g.fill(); g.beginPath(); g.ellipse(62, 204, 27, 34, 0, 0, 7); g.fill(); g.globalAlpha = .75; g.fillRect(44, 120, 36, 60); g.globalAlpha = .6; for (const [x, y, r] of [[18, 40, 6], [110, 130, 5], [104, 30, 4], [22, 176, 5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }); t.colorSpace = T.NoColorSpace; return t; })() });
  picks(wet, 2.2);
  const steps = group(0, 0, 0), way = new T.CatmullRomCurve3([[3.1, 0, 1.12], [2.2, 0, .52], [1.3, 0, .1], [.4, 0, -.06], [-.42, 0, -.12]].map(p => V(...p))); for (let i = 0; i < 9; i++) { const u = i / 8.4, p = way.getPointAt(u), d = way.getTangentAt(u), s = i % 2 ? 1 : -1; const o = decal(.13, .29, wet, p.x - d.z * .1 * s, p.z + d.x * .1 * s, Math.atan2(-d.x, -d.z) + s * -.1, steps, .004); o.scale.setScalar(1.06 - i * .012); }
  const feel = decal(3.3, .7, new T.MeshBasicMaterial({ visible: false }), 1.0, .1, -.12, steps, .01); spot('steps', steps); now.push(steps);
  const brushes = group(-1.98, 0, .02); for (const [x, z, r, l] of [[0, 0, .34, .34], [.1, .13, .02, .31]]) { const b = group(x, .012, z, brushes); b.rotation.y = r; const h = cyl(.0085, .006, l, '#d2a13f', 0, 0, 0, b, 12); h.rotation.z = Math.PI / 2; const f = cyl(.011, .0095, .05, brass, -l / 2 - .02, 0, 0, b, 12); f.rotation.z = Math.PI / 2; const t = put(new T.ConeGeometry(.012, .062, 12), '#2f62a8', -l / 2 - .073, 0, 0, b); t.rotation.z = Math.PI / 2; } { const a = decal(.62, .4, new T.MeshBasicMaterial({ visible: false }), .03, .07, .15, brushes, .01); } spot('brushes', brushes); now.push(brushes);

  await breath();
  /* ---------- 도토리 — 이젤 곁에 앉은 고양이 ---------- */
  const kitty = K.dotori(.62, -.98, -.05), cat = kitty.g; spot('cat', cat);

  await breath();
  /* ---------- 질감·그늘 ---------- */
  for (const o of floor.children) skin(o, 'wood', 1.1); for (const o of walls.children) skin(o, 'wall', 1.3); await breath();
  await K.grain();
  scene.updateMatrixWorld(true);
  const AO = { floor: [[...floor.children], 0, 2, -W2, W2, BACK, FRONT], back: [walls.children.slice(0, 8), 0, 1, -W2, W2, 0, TALL], left: [[walls.children[8]], 2, 1, BACK, FRONT, 0, TALL], desk: [[top], 0, 2, -1.1, 1.4, -2.57, -1.79] };
  const bake = { T, scene, walls, AO, src: AO, hide: [cat, brushes, steps, policy, cloth, leaf, ...panes, ...then] }; await K.shadeAll('st', bake, [floor, wood, walls]);

  /* ---------- 빛 — 달빛은 창으로, 등불은 책상에서 ---------- */
  scene.add(new T.HemisphereLight('#8fa6cf', '#7a5a3e', .95));
  const moon = new T.DirectionalLight('#9dbcf5', 2.5); moon.position.set(2.3, 5.2, -8); moon.target.position.set(-.3, 0, .1); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -.0004; moon.shadow.normalBias = .012; moon.shadow.radius = 4; Object.assign(moon.shadow.camera, { left: -4.6, right: 4.6, top: 4.4, bottom: -4.4, near: 1, far: 17 }); scene.add(moon, moon.target);
  const bulb = new T.SpotLight('#ffbe78', 30, 9, 1.36, .75, 1.7); bulb.position.set(.86, 2.55, -1.15); bulb.target.position.set(-.25, 0, .25); bulb.castShadow = true; bulb.shadow.mapSize.set(2048, 2048); bulb.shadow.bias = -.0006; bulb.shadow.normalBias = .03; bulb.shadow.radius = 5; bulb.shadow.camera.near = .3; scene.add(bulb, bulb.target);
  const pend = group(.86, 0, -1.15); cyl(.006, .006, .52, '#1c1512', 0, 2.98, 0, pend, 6).castShadow = false; const hood = put(new T.CylinderGeometry(.04, .2, .15, 40, 1, true), new T.MeshStandardMaterial({ color: '#3f5a52', roughness: .5, side: T.DoubleSide }), 0, 2.68, 0, pend); hood.castShadow = false; const orb = ball(.045, new T.MeshBasicMaterial({ color: '#ffdf9e' }), 0, 2.62, 0, pend); orb.castShadow = false;
  const lampL = point('#ff9d45', 2.6, 4.5, 1.08, 1.42, -2.0); point('#ffb06a', 5, 4.5, W2 + 1.0, 1.95, DOOR + .1); point('#6f95dd', 1.5, 5, -2.0, 2.1, -2.2); point('#ffd9ae', 1.1, 2.6, .8, 1.0, .35); const fill = point('#ffd2a0', 4.2, 9, .5, 2.2, 2.7);
  halo(1.08, 1.26, -2.28, 1.5); halo(.86, 2.62, -1.12, 1.1);
  const motes = flakes(70, 3.4, 2.4, 2.6, .014, scene, -.2, .2, -.8, '#ffe2b0'); motes.material.opacity = .4; motes.material.blending = T.AdditiveBlending;

  /* ---------- 그때와 지금 ---------- */
  const time = (past) => { for (const o of then) o.visible = past; for (const o of now) o.visible = !past; drawer.position.z = past ? .345 : .345 + .24; small[1].rotation.z = past ? 0 : .3; if (past) drape(0); };
  time(false);
  let lift = 0;
  return {
    scene, bake, cat: kitty, time, spots, center: { steps: () => steps.children[5], easel: () => ledge, window: () => panes[1] },
    stands: { main: { eye: V(.12, 1.52, 2.78), yaw: 0, pitch: -.17, w: 1.8, sway: .35, lim: { yaw: 1.12, up: .42, down: -.62 } } },
    solid: [floor, walls, wood, desk, easel2, chest, lean, stool],
    shots: {
      easel: (tall) => { easel.updateMatrixWorld(); return { eye: ledge.localToWorld(V(0, tall ? .6 : .46, tall ? .66 : .56)), at: tall ? ledge.localToWorld(V(0, .02, .03)) : ledge.localToWorld(V(0, 0, .06)), w: tall ? .8 : 1.5 }; },
      drawer: (tall) => ({ eye: V(.2, 1.42, -.78), at: V(.17, .74, -1.72), w: tall ? 1.0 : 1.35 }),
      window: (tall) => ({ eye: V(0, 1.6, -.6), at: V(0, 1.72, BACK), w: tall ? 1.05 : 1.6 }),
    },
    tick(dt, t, S) {                                                             // 이젤에 다가가면 천을 걷고 자를 댄다
      let ch = false; const want = S.focus === 'easel' ? 1 : 0; if (lift !== want) { lift = K.still ? want : want ? Math.min(1, lift + dt * 1.5) : Math.max(0, lift - dt * 1.8); drape(lift); S.shade(); ch = true; }
      const r = S.focus === 'easel' && lift === 1; if (ruler.visible !== r) { ruler.visible = r; dash.forEach(o => { o.visible = r; }); ch = true; }
      if (!K.still) { K.fall(motes, -dt, 2.4, .018); lampL.intensity = 2.6 * (1 + Math.sin(t * 9.1) * .012 + Math.sin(t * 23) * .008); } return ch;
    },
  };
}
const TALLBAR = 1.86, MARK = (cm) => (cm - 25 + 42) * 20;                      // 받침대 그림에서 자 눈금 cm 의 자리(1cm = 20칸)
