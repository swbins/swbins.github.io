/* 「2층 복도」 — 작업실 앞에서 계단까지 걸레 자국이 이어진 긴 복도 */
import * as K from './parts3d.js';
const { T, scene, mat, put, box, cyl, ball, rbox, group, paint, skin, fuse, deep, picks, breath, V, lathe, tube, beam, OAK, DARK, DEEP, PLASTER, CREAM, EW, PLANK, BULB, brass, GLAZE, CHINA, BLUE, flakes, painted, canvasOn, scape, pot, decal, point, halo, lantern, planks, wallOf, pane, melt, leaf, stairs } = K;
const W = 1.12, FAR = -7.6, NEAR = 3.7, TALL = 2.55, ST = -.55;              // ST = 오른벽 계단 가운데 z
const spots = {}, spot = (n, o) => { (spots[n] ||= []).push(o); o.userData.spot = n; return o; };

export async function build() {
  const floor = group(0, 0, 0), walls = group(0, 0, 0), wood = group(0, 0, 0);
  planks(floor, -W - .2, W + .14, FAR - .18, NEAR, 'z'); await breath();
  const L = [1.35, -.95, -3.2, -5.4], Rr = [1.6, -2.75, -4.55, -6.35], DW = .86, DH = 2.02;
  wallOf(walls, wood, 'z', -W, 1, FAR, NEAR, TALL, L.map(z => [z, DW, 0, DH]));
  wallOf(walls, wood, 'z', W, -1, FAR, NEAR, TALL, [...Rr.map(z => [z, DW, 0, DH]), [ST, 1.2, 0, 2.2]]);
  wallOf(walls, wood, 'x', FAR, 1, -W, W, TALL, [[0, .96, 0, 2.08]]); wallOf(walls, wood, 'x', NEAR, -1, -W, W, TALL, []);
  box(2 * W, .1, NEAR - FAR, '#6b5440', 0, TALL + .05, (NEAR + FAR) / 2, walls);
  for (let z = FAR + .3; z < NEAR; z += 1.32) { box(2 * W, .17, .16, DARK, 0, TALL - .085, z, wood); for (const s of [-1, 1]) if (Math.abs(z - ST) > .75 || s < 0) { if (![...(s < 0 ? L : Rr)].some(d => Math.abs(d - z) < .56)) box(.12, TALL, .15, DARK, s * (W - .06), TALL / 2, z, wood); } }
  for (const s of [-1, 1]) box(.13, .16, NEAR - FAR, DARK, s * (W - .065), TALL - .08, (NEAR + FAR) / 2, wood);
  await breath();
  /* 방문 여덟 — 튀어나온 번호패 */
  const plate = (n) => new T.MeshStandardMaterial({ roughness: .6, map: paint(192, 128, (g) => { g.fillStyle = '#efe2c2'; g.fillRect(0, 0, 192, 128); g.strokeStyle = '#4c3526'; g.lineWidth = 10; g.strokeRect(5, 5, 182, 118); g.fillStyle = '#33231a'; g.font = '700 74px serif'; g.textAlign = 'center'; g.fillText(n, 96, 90); }) });
  const frame = (x, z, s) => { for (const k of [-1, 1]) box(.11, DH + .06, .08, DARK, x - s * .03, DH / 2, z + k * (DW / 2 + .035), wood); box(.11, .09, DW + .15, DARK, x - s * .03, DH + .04, z, wood); };
  const nums = [[-W, L[0], '201'], [-W, L[1], '202'], [-W, L[2], '203'], [-W, L[3], '204'], [W, Rr[0], '205'], [W, Rr[1], '206'], [W, Rr[2], '207'], [W, Rr[3], '208']];
  for (const [x, z, n] of nums) {
    const s = Math.sign(x), g = group(x + s * .05, 0, z); frame(x, z, s); const d = group(0, 0, -DW / 2 + .005, g); leaf(d, DW - .01, DH - .02);
    const b = group(x - s * .13, 1.72, z + DW / 2 + .06); box(.2, .135, .016, DARK, 0, 0, -.003, b); const p = put(new T.PlaneGeometry(.18, .115), plate(n), 0, 0, .007, b); p.castShadow = false; box(.06, .012, .012, brass, s * .11, .05, 0, b); spot('d' + n, g);
  }
  await breath();
  /* 끝 — 작업실 문. 열린 채 안의 불빛과 이젤이 보인다 */
  const end = group(0, 0, FAR); for (const k of [-1, 1]) box(.09, 2.14, .12, DARK, k * .5, 1.07, .02, wood).position.z += FAR; box(1.09, .09, .12, DARK, 0, 2.12, FAR + .02, wood);
  { const r = group(0, 0, -.16, end); box(3, .05, 2.6, '#775741', 0, -.03, -1.3, r); box(3, 2.7, .05, PLASTER, 0, 1.35, -2.6, r); for (const s of [-1, 1]) box(.05, 2.7, 2.6, PLASTER, s * 1.5, 1.35, -1.3, r); box(3, .05, 2.6, DARK, 0, 2.7, -1.3, r); for (let i = 0; i < 10; i++) box(.292, .86, .03, i % 3 ? DARK : PLANK, -1.35 + i * .3, .45, -2.56, r);
    const v = K.night(), w = group(0, 0, -2.5, r); pane(w, v, .25, 1.1, 1.0, 1.35, 3); beam([-.5, 0, -1.2], [-.3, 1.75, -1.55], .04, .03, EW, r); beam([.1, 0, -1.2], [-.1, 1.75, -1.55], .04, .03, EW, r); const c = box(.5, .9, .02, '#e9e2d3', -.2, 1.15, -1.38, r); c.rotation.x = -.2; }
  { const d = group(-.46, 0, .02, end); d.rotation.y = Math.PI / 2 - 2.0 + Math.PI; leaf(d, .9, 2.04); }
  const feel = box(.96, 2.08, .06, new T.MeshBasicMaterial({ visible: false }), 0, 1.04, .05, end); spot('studio', end);
  await breath();
  /* 계단 — 오른벽 트인 곳에서 아래 현관으로 */
  const st = group(W + .02, 0, ST); for (const k of [-1, 1]) box(.12, 2.26, .1, DARK, 0, 1.12, k * .63, st); box(.12, .1, 1.36, DARK, 0, 2.24, 0, st);
  { const g = group(.12, 0, 0, st); box(.3, .06, 1.2, OAK, -.03, -.03, 0, g); const c = group(.1, 0, 0, g); stairs(c, 11, 1.2, -1); for (const s of [-1, 1]) { box(3.6, 5, .06, PLASTER, 1.7, .1, s * .63, g); const r = beam([-.02, .9, s * .54], [3.0, -1.14, s * .54], .05, .06, OAK, g); for (let i = 0; i < 4; i++) box(.03, .1, .06, brass, .3 + i * .8, .66 - i * .545, s * .58, g); beam([-.05, .33, s * .597], [3.1, -1.8, s * .597], .9, .02, DARK, g); }
    box(.06, 5, 1.3, PLASTER, 3.5, .1, 0, g); box(.6, .05, 1.2, '#8a6a52', 3.2, -2.06, 0, g); box(3.6, .06, 1.3, DARK, 1.7, 2.35, 0, g); lantern(3.44, -.35, 0, -Math.PI / 2, g, 1.2); }
  spot('stairs', st); const hit = box(.7, 1.9, 1.15, new T.MeshBasicMaterial({ visible: false }), .3, .7, 0, st);
  await breath();
  /* 걸레 자국 — 작업실 앞에서 계단까지, 아직 덜 말랐다 */
  const mopT = paint(512, 1024, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 1024); g.lineCap = 'round'; let s = 31; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = -1; i < 9; i++) for (let k = 0; k < 26; k++) { const y = i * 128 + k * 1.2, d = i % 2 ? 1 : -1; g.strokeStyle = `rgba(255,255,255,${.16 + R() * .4})`; g.lineWidth = 2 + R() * 7; g.beginPath(); g.moveTo(256 - d * (190 + R() * 20), y + k * 2.4); g.bezierCurveTo(256 - d * 60, y - 60 + k * 2.6, 256 + d * 60, y + 100 + k * 2.6, 256 + d * (190 + R() * 26), y + 60 + k * 2.4); g.stroke(); } });
  mopT.colorSpace = T.NoColorSpace; mopT.wrapT = T.RepeatWrapping; mopT.repeat.set(1, 3);
  const wet = picks(new T.MeshStandardMaterial({ color: '#22140b', roughness: .12, metalness: 0, transparent: true, opacity: .62, depthWrite: false, alphaMap: mopT }), 1.5);
  const mop = decal(1.75, 7.1, wet, 0, FAR + 3.6, 0, scene, .004); spot('mop', mop);
  /* 계단 곁에 세워 둔 양동이와 대걸레 */
  const bk = group(-.86, 0, .15); lathe([[0, .012], [.105, .012], [.135, .25], [.142, .255], [.142, .265], [.128, .262], [.1, .05], [0, .05]], picks(mat('#98a4aa', .45, .15), 1), 0, 0, 0, bk, 32); cyl(.12, .12, .004, picks(mat('#4d5a5c', .1, 0), 1.4), 0, .19, 0, bk); const hd = put(new T.TorusGeometry(.13, .005, 6, 24, Math.PI), mat('#5c646a', .4, .7), 0, .25, 0, bk); hd.rotation.x = -1.2;
  beam([-.02, .06, -.32], [-.2, 1.5, -.52], .024, .024, EW, bk); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .03 + i % 5 * .022; tube([[-.02, .14, -.32], [-.02 + Math.cos(a) * r * .8, .09, -.32 + Math.sin(a) * r * .8], [-.02 + Math.cos(a) * r * 1.6, .012, -.32 + Math.sin(a) * r * 1.6]], .008, i % 3 ? '#9a9c9a' : '#b9bab4', bk, 8, 5); }
  const mopAt = box(.05, .05, .05, new T.MeshBasicMaterial({ visible: false }), .05, .02, -1.5);
  await breath();
  /* 벽등과 작은 그림 */
  for (const [s, z] of [[-1, .22], [-1, -4.3], [1, -1.85], [1, -5.45], [1, 2.55]]) lantern(s * (W - .01), 1.82, z, -s * Math.PI / 2);
  const p1 = canvasOn(.42, .3, painted(480, 340, scape(['#cfe0e6', '#e8e6d8'], '#8fae9c', '#5f8a74', '#3f6352', '#fff6d8')), scene, -W + .03, 1.6, -2.08, '#6e4327'); p1.rotation.y = Math.PI / 2; const p2 = canvasOn(.34, .44, painted(480, 340, scape(['#1c2f55', '#4a6b9a', '#a9bcd0'], '#7f97b8', '#51688e', '#2d4060', '#fff4d0')), scene, W - .03, 1.55, -3.65, '#6e4327'); p2.rotation.y = -Math.PI / 2;
  const kitty = K.dotori(.62, .55, -.35); spot('cat', kitty.g);
  await breath();
  for (const o of floor.children) skin(o, 'wood', 1.1); for (const o of walls.children) skin(o, 'wall', 1.3); await breath(); await K.grain(); scene.updateMatrixWorld(true);
  const bake = { T, scene, walls, mid: [0, 1.2, -1.95], src: { floor: [[...floor.children], 0, 2, -W, W, FAR, NEAR] }, hide: [kitty.g, mop, feel, hit, mopAt] }; await K.shadeAll('hl', bake, [floor, wood, walls]);
  /* 빛 */
  scene.add(new T.HemisphereLight('#8a90a8', '#7a5a3e', .8));
  const key = new T.SpotLight('#ffbe78', 26, 9, 1.2, .8, 1.6); key.position.set(-.35, 2.42, .25); key.target.position.set(.1, 0, -1.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5; key.shadow.camera.near = .2; scene.add(key, key.target);
  const lit = [point('#ffab5c', 2.4, 4, -.7, 1.8, .3), point('#ffab5c', 2.6, 4.2, .55, 1.8, -2.0), point('#ffab5c', 2.6, 4.2, -.4, 1.8, -4.6), point('#ffc890', 5, 4.5, .2, 1.9, FAR - 1.1), point('#ffa65c', 7, 5, W + 2.7, -.3, ST), point('#ffd2a0', 2.0, 5, .3, 2.1, 2.9)];
  const motes = flakes(50, 1.9, 2.3, 7, .012, scene, 0, .1, -2, '#ffe2b0'); motes.material.opacity = .4; motes.material.blending = T.AdditiveBlending;
  return {
    bake, cat: kitty, spots, weak: ['mop'], center: { mop: () => mopAt, stairs: () => hit, studio: () => feel },
    stands: { main: { eye: V(-.32, 1.5, 3.05), yaw: .1, pitch: -.1, w: 1.55, sway: .2, lim: { left: .75, right: .95, up: .35, down: -.6 } } },
    solid: [floor, walls, wood, bk], shots: { stairs: (tall) => ({ eye: V(-.55, 1.62, ST + .1), at: V(W + 1.6, -.5, ST), w: tall ? 1.1 : 1.7 }), mop: (tall) => ({ eye: V(.1, 1.45, .3), at: V(0, 0, -2.1), w: tall ? 1.0 : 1.6 }) },
    tick(dt, t) { if (!K.still) { K.fall(motes, -dt, 2.3, .015); lit[0].intensity = 2.4 * (1 + Math.sin(t * 8.3) * .015); } return false; },
  };
}
