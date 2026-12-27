/* 둘러보는 산장 — 카메라·누르기·움직임. 방의 모양은 1화 studio·hall·entry·living, 2화 museum·office·square, 3화 staff·music·boiler, 4화 booth·txroom·lproom, 5화 platform·waiting·noodle, 6화 workroom·alley·shop, 7화 judge·bakery·kitchen, 8화 hothouse·snowway·lab 이 맡는다. */
import { T, scene as bench, still, V } from './parts3d.js';
import { wake } from '../../home/look.js';
const DOORS = { studio: () => import('./studio3d.js'), hall: () => import('./hall3d.js'), entry: () => import('./entry3d.js'), living: () => import('./living3d.js'), museum: () => import('./museum3d.js'), office: () => import('./office3d.js'), square: () => import('./square3d.js'), staff: () => import('./staff3d.js'), music: () => import('./music3d.js'), boiler: () => import('./boiler3d.js'), booth: () => import('./booth3d.js'), txroom: () => import('./txroom3d.js'), lproom: () => import('./lproom3d.js'), platform: () => import('./platform3d.js'), waiting: () => import('./waiting3d.js'), noodle: () => import('./noodle3d.js'), workroom: () => import('./workroom3d.js'), alley: () => import('./alley3d.js'), shop: () => import('./shop3d.js'), judge: () => import('./judge3d.js'), bakery: () => import('./bakery3d.js'), kitchen: () => import('./kitchen3d.js'), hothouse: () => import('./hothouse3d.js'), snowway: () => import('./snowway3d.js'), lab: () => import('./lab3d.js') };

export function createStage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.16;
  const cam = new T.PerspectiveCamera(50, 1, .05, 60), rooms = {}, waiting = {}; let queue = Promise.resolve(), R = null;
  let Wd = 1, Ht = 1, dpr = 1, cap = 1.75, tall = false, dirty = true;

  /* ---------- 방 짓기 — 한 번에 하나씩 작업대(bench)에서 지어 제 장면으로 옮긴다 ---------- */
  const load = (n) => waiting[n] ||= queue = queue.catch(() => 0).then(async () => {
    const m = await DOORS[n](), r = await m.build(), s = new T.Scene(); s.background = new T.Color('#0b1018'); while (bench.children.length) s.add(bench.children[0]);
    r.name = n; r.scene = s; if (r.bake) r.bake.scene = s; r.at = {}; r.all = Object.values(r.spots).flat(); s.updateMatrixWorld(true); try { await Promise.race([renderer.compileAsync(s, cam), new Promise(f => setTimeout(f, 2500))]); } catch (e) {} return (rooms[n] = r);
  });

  /* ---------- 카메라 ---------- */
  const size = () => { const r = canvas.getBoundingClientRect(); if (!r.width) return; Wd = r.width; Ht = r.height; tall = Wd / Ht < .95; dpr = Math.min(devicePixelRatio, cap, tall ? 1.6 : 1.75); renderer.setPixelRatio(dpr); renderer.setSize(Wd, Ht, false); cam.aspect = Wd / Ht; dirty = true; };
  const fovOf = (w) => Math.min(tall ? 66 : 58, Math.atan(w / 2 / cam.aspect) * 360 / Math.PI);
  const pose = { yaw: 0, pitch: 0, zoom: 1, eye: V(0, 0, 0) }, aim = { yaw: 0, pitch: 0, zoom: 1, eye: V(0, 0, 0) }; let st = null, focus = null, mix = 0, panel = false, shot = null;
  const q0 = new T.Quaternion(), q1 = new T.Quaternion(), m4 = new T.Matrix4(), UP = V(0, 1, 0), eul = new T.Euler();
  const clampAim = () => { const l = st.lim; aim.yaw = Math.max(st.yaw - (l.left ?? l.yaw), Math.min(st.yaw + (l.right ?? l.yaw), aim.yaw)); aim.pitch = Math.max(l.down, Math.min(l.up, aim.pitch)); aim.zoom = Math.max(.42, Math.min(1, aim.zoom)); };
  const aimAt = (r, n, now) => { st = r.stands[n]; st.id = n; aim.yaw = st.yaw; aim.pitch = st.pitch; aim.zoom = 1; aim.eye.copy(st.eye); if (now || still) { pose.yaw = aim.yaw; pose.pitch = aim.pitch; pose.zoom = 1; pose.eye.copy(aim.eye); focus = null; mix = 0; shot = null; } dirty = true; };
  const place = (k) => {
    pose.yaw += (aim.yaw - pose.yaw) * k; pose.pitch += (aim.pitch - pose.pitch) * k; pose.zoom += (aim.zoom - pose.zoom) * k; pose.eye.lerp(aim.eye, k * .55); if (pose.eye.distanceTo(aim.eye) < .002) pose.eye.copy(aim.eye);
    const g = focus ? 1 : 0; mix += (g - mix) * k * .8; if (Math.abs(g - mix) < .002) mix = g; const e = mix * mix * (3 - 2 * mix);
    q0.setFromEuler(eul.set(pose.pitch, -pose.yaw, 0, 'YXZ')); cam.position.copy(pose.eye); const w = Math.sin(pose.yaw - st.yaw) * (st.sway ?? .3); cam.position.x += w * Math.cos(st.yaw); cam.position.z += w * Math.sin(st.yaw);
    let f = tall ? fovOf(9) * (.55 + .45 * pose.zoom) : fovOf(st.w * pose.zoom);
    if (shot && e > 0) { m4.lookAt(shot.eye, shot.at, UP); q1.setFromRotationMatrix(m4); q0.slerp(q1, e); cam.position.lerp(shot.eye, e); f += (fovOf(shot.w) - f) * e; }
    cam.quaternion.copy(q0); cam.fov = f; const sh = (panel ? 1 : 0) * e; if (sh > 0) cam.setViewOffset(Wd, Ht, tall ? 0 : Wd * .17 * sh, tall ? Ht * .2 * sh : 0, Wd, Ht); else if (cam.view && cam.view.enabled) cam.clearViewOffset(); cam.updateProjectionMatrix();
  };

  /* ---------- 누르기 ---------- */
  const ray = new T.Raycaster(), m2 = new T.Vector2(), shown = (o) => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
  const live = (n) => !R.only || (focus && R.only[focus] ? R.only[focus](n) : !Object.values(R.only).some(f => f(n)));    // 다가갔을 때만 눌리는 것(실내화 한 켤레씩)
  const cast = (x, y) => { m2.set(x / Wd * 2 - 1, 1 - y / Ht * 2); ray.setFromCamera(m2, cam); for (const h of ray.intersectObjects([...R.all, ...R.solid], true)) { if (h.object.type !== 'Mesh' || !shown(h.object)) continue; let o = h.object, s = null; while (o) { if (o.userData.spot && live(o.userData.spot)) { s = o.userData.spot; break; } o = o.parent; } return s; } return null; };
  const weak = (s) => !s || (R.weak || ['window']).includes(s);
  const pick = (x, y, r = 0) => { let s = cast(x, y); if (weak(s)) for (let i = 0; i < 8 && r; i++) { const t = cast(x + Math.cos(i * .785) * r, y + Math.sin(i * .785) * r); if (!weak(t)) { s = t; break; } } return s; };
  const spotAt = (n) => { const c = R.center && R.center[n], b = new T.Box3().setFromObject(c ? c() : R.spots[n][0]); return b.getCenter(V(0, 0, 0)); }, where = (n) => (R.at[n] ||= spotAt(n));
  const screen = (n) => { const p = where(n).clone().project(cam); return { x: (p.x + 1) / 2 * Wd, y: (1 - p.y) / 2 * Ht, on: p.z < 1 && Math.abs(p.x) < .98 && Math.abs(p.y) < .98 }; };

  /* ---------- 움직임 ---------- */
  let run = false, last = 0, slow = 0, fast = 0, frames = 0, gaze = null, gazeT = 0, cb = {}; const S = { get focus() { return focus; }, get stand() { return st.id; }, get tall() { return tall; }, shade() { renderer.shadowMap.needsUpdate = true; } };
  function frame(t) {
    if (!run) return; requestAnimationFrame(frame); if (document.hidden || !R) { last = t; return; }
    const raw = t - last, dt = Math.min(.05, raw / 1000); last = t; if (raw > 28 && raw < 400) slow++; else fast++;
    if (slow + fast >= 60) { if (slow > 30 && dpr > .8) { cap = Math.max(.8, dpr * .8); size(); } slow = fast = 0; }
    const k = still ? 1 : 1 - Math.exp(-dt * 7), was = cam.matrixWorld.elements.join(); place(k); t /= 1000; if (gaze && t > gazeT) gaze = null;
    if (R.tick(dt, t, S)) dirty = true; const turn = R.cat ? R.cat.tick(t, k, gaze ? where(gaze) : R.catLooks ? R.catLooks : cam.position, !still) : false;
    cam.updateMatrixWorld(); if (still && !dirty && !turn && was === cam.matrixWorld.elements.join()) { if (cb.moved) cb.moved(); return; } dirty = false;
    renderer.render(R.scene, cam); frames++; if (!R.woke) { R.woke = true; setTimeout(() => wake(renderer, () => { dirty = true; }), 300); } if (cb.moved) cb.moved();
  }
  const snap = (w = 960, h = 640) => {                                           // 7시 반 사진 — 같은 방을 그때 모습으로 한 장
    const s = R.stands.main; R.time(true); if (R.cat) R.cat.g.visible = false; renderer.shadowMap.needsUpdate = true; renderer.setPixelRatio(1); renderer.setSize(w, h, false); const c = new T.PerspectiveCamera(Math.atan(s.w / 2 / (w / h)) * 360 / Math.PI, w / h, .05, 60); c.position.copy(s.eye); c.rotation.set(s.pitch, -s.yaw, 0, 'YXZ'); renderer.render(R.scene, c);
    const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'); x.filter = 'contrast(1.04) saturate(.86) sepia(.14)'; x.drawImage(canvas, 0, 0); if (R.cat) R.cat.g.visible = true; R.time(false); renderer.shadowMap.needsUpdate = true; size(); renderer.render(R.scene, cam); return o.toDataURL('image/jpeg', .9);
  };

  const pts = new Map(); let gap = 0, moved = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); if (pts.size === 1) moved = 0; else { const [a, b] = [...pts.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = 99; } });
  canvas.addEventListener('pointermove', (e) => {
    if (!R) return; const p = pts.get(e.pointerId); if (!p) { if (e.pointerType !== 'touch') canvas.style.cursor = pick(e.offsetX, e.offsetY, 10) ? 'pointer' : focus ? 'default' : 'grab'; return; }
    const dx = e.offsetX - p[0], dy = e.offsetY - p[1]; pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) aim.zoom *= gap / g; gap = g; clampAim(); return; }
    moved += Math.abs(dx) + Math.abs(dy); if (moved < 8 || focus) return; canvas.style.cursor = 'grabbing'; const s = cam.fov * Math.PI / 180 / Ht * (tall ? 1.7 : 1); aim.yaw -= dx * s; aim.pitch += dy * s; clampAim(); if (cb.look) cb.look();
  });
  const up = (e) => { const had = pts.delete(e.pointerId); if (e.type === 'pointerup' && had && pts.size === 0 && moved < 8 && cb.tap) cb.tap(pick(e.offsetX, e.offsetY, e.pointerType === 'touch' ? 26 : 14)); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (focus || !st) return; aim.zoom *= Math.exp(e.deltaY * .0011); clampAim(); }, { passive: false });
  addEventListener('resize', () => run && size());
  return {
    load, get room() { return R && R.name; }, get def() { return R; }, get focused() { return focus; }, get stand() { return st && st.id; },
    async go(n) { await load(n); R = rooms[n]; gaze = null; aimAt(R, 'main', true); renderer.shadowMap.needsUpdate = true; place(1); },
    start(on) { cb = on || {}; if (run) return; run = true; size(); last = performance.now(); requestAnimationFrame(frame); }, stop() { run = false; },
    focus(n, side) { focus = n; if (n) { shot = R.shots[n](tall, !!side); panel = !!side; } dirty = true; },
    sit(n) { aimAt(R, n); }, turn(x, y) { aim.yaw += x; aim.pitch += y; clampAim(); }, zoom(k) { aim.zoom *= k; clampAim(); }, home() { aim.yaw = st.yaw; aim.pitch = st.pitch; aim.zoom = 1; },
    face(n) { const p = where(n), e = st.eye; let y = Math.atan2(p.x - e.x, e.z - p.z); while (y - st.yaw > Math.PI) y -= Math.PI * 2; while (y - st.yaw < -Math.PI) y += Math.PI * 2; aim.yaw = y; aim.pitch = Math.atan2(p.y - e.y, Math.hypot(p.x - e.x, p.z - e.z)); clampAim(); },
    gaze(n, sec = 6) { gaze = n; gazeT = performance.now() / 1000 + sec; }, screen, snap, resize: size, pick, redraw() { dirty = true; },
    info: () => ({ room: R && R.name, frames, dpr, calls: renderer.info.render.calls, tri: renderer.info.render.triangles, mix, yaw: aim.yaw, tex: renderer.info.memory.textures }),
  };
}
