// 미리 그려 둔 사진 같은 방 — 자리마다 그림 한 장, 자리 사이는 짧은 영상. 눈·김·스노볼만 바로 그린다.
import { SPOT, GLASS, FLIP, TRAIN } from './room-data.js';
const root = document.documentElement, $ = (q) => document.querySelector(q), pic = $('#pic'), BASE = new URL('real/', import.meta.url).href;
const IDS = ['top', 'apps', 'play', 'snow', 'door', 'rest'], secs = IDS.map((i) => document.getElementById(i)), WORLD = ['등대', '포장마차', '남극 기지', '조선 장터', '용궁', '달'];
const narrow = matchMedia('(max-width:760px)'), net = navigator.connection || {}, thin = !!net.saveData || /2g/.test(net.effectiveType || '');
let calm = matchMedia('(prefers-reduced-motion:reduce)').matches; try { if (localStorage.getItem('swbins-still')) calm = true; } catch (e) {}
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), dark = () => root.dataset.theme === 'dark', dev = () => (narrow.matches ? 'ph' : 'pc');
const big = () => (narrow.matches ? '' : pic.offsetWidth * devicePixelRatio > 1750 ? '-l' : '-m');
let at = 0, want = 0, app = 0, world = 0, flip = 0, moving = false, top = pic.querySelector('img'), frames = 0, clips = 0;

// ---------- 그림 ----------
const name = (s = at) => `${dev()}-${dark() ? 'night' : 'day'}-${s}${s === 1 ? 'abc'[app] : s === 4 ? 'abcdef'[world] : 'a'}`;
const cache = new Map();
const get = (n) => { const u = BASE + n + big() + '.webp'; if (!cache.has(u)) { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = u; cache.set(u, i.decode().then(() => u, () => { cache.delete(u); return null; })); } return cache.get(u); };
let turn = 0;
async function show(ms = 450) {                                              // 지금 상태의 그림으로 부드럽게 바꾼다
  const my = ++turn, u = await get(name()); if (!u || my !== turn || top.src === u) return;
  const i = new Image(); i.alt = ''; i.src = u; await i.decode().catch(() => {}); if (my !== turn) return;
  i.style.cssText = `opacity:0;transition:opacity ${ms}ms`; const old = [...pic.querySelectorAll('img')]; old.at(-1).after(i); top = i; i.offsetWidth; i.style.opacity = 1;
  await wait(ms + 40); old.forEach((o) => o.remove());
}
const mov = new Map(), film = (a, b) => `${dev()}-${dark() ? 'night' : 'day'}-m${Math.min(a, b)}${b < a ? 'r' : ''}.mp4`;
const fetchFilm = (n) => { if (!mov.has(n)) { const o = { url: null }; mov.set(n, o); fetch(BASE + n).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) o.url = BASE + n; }).catch(() => mov.delete(n)); } return mov.get(n).url; };
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
function ahead() {                                                           // 다음에 볼 것만 미리 받는다
  if (thin) return;
  idle(() => { for (const s of [at + 1, at - 1]) if (s >= 0 && s < 6) { get(`${dev()}-${dark() ? 'night' : 'day'}-${s}a`); if (!calm) fetchFilm(film(at, s)); } if (at === 5) strip(); });
}
async function play(b) {
  const u = !calm && !thin && fetchFilm(film(at, b)); if (!u) return false;
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.src = u; v.style.cssText = 'opacity:0;transition:opacity .12s'; pic.append(v);
  const ok = await Promise.race([v.play().then(() => true, () => false), wait(700).then(() => false)]); if (!ok) { v.remove(); return false; }
  clips++; v.style.opacity = 1; const end = new Promise((r) => { v.onended = r; v.onerror = r; setTimeout(r, 2500); });
  await Promise.race([end, (async () => { while (Math.abs(want - b) < 2 && !v.ended && v.isConnected) await wait(60); })()]);
  at = b; reset(); await show(1); v.style.transition = 'opacity .2s'; v.style.opacity = 0; await wait(220); v.remove(); return true;
}
function reset() { root.dataset.at = at; app = 0; world = 0; flip = 0; since = performance.now(); words(); }
function words() { const w = $('#where'); if (w) w.textContent = WORLD[world]; apps.forEach((a, i) => a.classList.toggle('on', i === app)); }
async function pump() {
  if (moving) return; moving = true; live(false);
  while (at !== want) { const b = want; if (Math.abs(b - at) === 1 && await play(b)) continue; if (b !== want) continue; at = b; reset(); await show(500); }
  moving = false; live(true); ahead();
}
function where() {
  const y = scrollY + innerHeight * .5; let k = 0; secs.forEach((s, i) => { if (s.offsetTop <= y) k = i; });
  const page = $('#all').getBoundingClientRect().top < 60; $('header').classList.toggle('on-page', page); hidden = $('#all').getBoundingClientRect().top < 0;
  if (k !== want) { want = k; clearTimeout(where.t); where.t = setTimeout(pump, 90); }
}

// ---------- 앱 화면·문·카드 ----------
const apps = [...document.querySelectorAll('[data-app]')]; let held = false, since = performance.now(), hidden = false;
const setApp = (i) => { if (i === app) return; app = i; since = performance.now(); words(); if (at === 1 && !moving) show(350); };
apps.forEach((a, i) => { for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => { held = true; setApp(i); }); for (const e of ['pointerleave', 'blur']) a.addEventListener(e, () => { held = false; since = performance.now(); }); });
const nextWorld = () => { world = (world + 1) % 6; since = performance.now(); words(); show(600); };
setInterval(() => {
  if (calm || moving || hidden || document.hidden) return; const t = performance.now() - since;
  if (at === 1 && !held && t > 4500) setApp((app + 1) % 3); else if (at === 4 && t > 6500) nextWorld();
  else if (at === 4 && t > 1500 && !thin) get(`${dev()}-${dark() ? 'night' : 'day'}-4${'abcdef'[(world + 1) % 6]}`);
}, 400);
const strips = new Map(), strip = () => { const n = `${dev()}-${dark() ? 'night' : 'day'}-flip.webp`; if (!strips.has(n)) { const i = new Image(); i.src = BASE + n; strips.set(n, i.decode().then(() => i, () => null)); } return strips.get(n); };
const fc = document.createElement('canvas'); fc.className = 'lay'; let ft = 0;
async function drawFlip(f) { const i = await strip(); if (!i) return; const b = FLIP[dev()], h = i.naturalHeight / 13; if (fc.width !== i.naturalWidth) { fc.width = i.naturalWidth; fc.height = h; } put(fc, b); const g = fc.getContext('2d'); g.clearRect(0, 0, fc.width, h); g.drawImage(i, 0, Math.round(f) * h, fc.width, h, 0, 0, fc.width, h); if (!fc.isConnected) pic.append(fc); }
async function turnCards() {
  flip = flip ? 0 : 1; const my = ++ft, to = flip, t0 = performance.now(); await strip();
  if (calm) return drawFlip(to * 12);
  const step = (t) => { if (my !== ft || at !== 5) return; const k = Math.min(1, (t - t0) / 850); drawFlip((to ? k : 1 - k) * 12); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}

// ---------- 눈·김·스노볼 (가벼운 캔버스) ----------
const layer = () => { const c = document.createElement('canvas'); c.className = 'lay'; return c; }, sc = layer(), kc = layer(), gc = layer();
const put = (c, b) => { c.style.cssText = `left:${b[0] * 100}%;top:${b[1] * 100}%;width:${(b[2] - b[0]) * 100}%;height:${(b[3] - b[1]) * 100}%`; };
let tv = null, fast = 0;                                                      // 기차 — 첫 자리에서만 도는 작은 영상
function train(yes) {
  if (tv) { const o = tv; tv = null; o.style.opacity = 0; setTimeout(() => o.remove(), 260); }
  if (!yes || calm || thin || at !== 0 || !TRAIN[dev()]) return;
  const v = document.createElement('video'), b = TRAIN[dev()].box; v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.src = `${BASE}${dev()}-${dark() ? 'night' : 'day'}-train.mp4`; put(v, b);
  const e = b[3] >= 1 ? '#000' : 'transparent', m = `linear-gradient(90deg,transparent,#000 2%,#000 98%,transparent),linear-gradient(transparent,#000 3%,#000 97%,${e})`; v.className = 'lay'; v.style.opacity = 0; v.style.transition = 'opacity .25s'; v.style.webkitMaskImage = m; v.style.maskImage = m; v.style.webkitMaskComposite = 'source-in'; v.style.maskComposite = 'intersect';
  pic.querySelectorAll('img').forEach((i, k, l) => { if (k === l.length - 1) i.after(v); }); tv = v; v.addEventListener('playing', () => { if (tv === v) v.style.opacity = 1; }, { once: true }); v.play().catch(() => v.remove());
}
const trainAt = () => { if (!tv || !tv.duration) return null; const l = TRAIN[dev()].at; return l[Math.floor(tv.currentTime / tv.duration * l.length) % l.length]; };
const hurry = () => { const v = tv; if (!v) return; clearTimeout(fast); v.playbackRate = 2.5; fast = setTimeout(() => { v.playbackRate = 1; }, 3000); };
const rnd = (a, b) => a + Math.random() * (b - a); let flakes = [], puffs = [], swirl = [], shake = 0, on = false;
function size(c, b) { put(c, b); const w = pic.offsetWidth * (b[2] - b[0]), h = pic.offsetHeight * (b[3] - b[1]), k = Math.min(1.5, devicePixelRatio, 900 / Math.max(w, h)); c.width = Math.max(1, w * k); c.height = Math.max(1, h * k); return k; }
function live(yes) {
  on = yes; for (const c of [sc, kc, gc]) c.remove(); train(yes); if (!yes) { fc.remove(); return; }
  const g = GLASS[dev()][at], s = SPOT[dev()][at], up = (at === 3 ? 1 : at === 0 ? .3 : .75);
  if (g) { const k = size(sc, g); const m = `url(${BASE}${dev()}-glass${at}.webp) 0 0/100% 100% no-repeat`; sc.style.webkitMask = m; sc.style.mask = m; pic.append(sc); flakes = Array.from({ length: at === 0 ? 60 : 80 }, () => { const z = Math.random(); return { x: Math.random(), y: Math.random(), r: (1 + z * 3.2) * up * k * (narrow.matches ? .8 : 1), v: .05 + z * .07, s: rnd(.2, .9), a: rnd(0, 6.3), o: .35 + z * .55 }; }); }
  if (s.cup) { const [x0, y0, x1, y1] = s.cup, w = x1 - x0, h = (y1 - y0) * 1.9, cx = x0 + w * (at === 5 ? .5 : .45); size(kc, [cx - w * .7, y0 - h * .85, cx + w * .7, y0 + (y1 - y0) * .32]); pic.append(kc); puffs = Array.from({ length: 9 }, (_, i) => ({ t: i / 9, a: rnd(0, 6.3) })); }
  if (s.globe) { size(gc, s.globe); pic.append(gc); }
}
function draw(t, dt) {
  if (sc.isConnected) { const g = sc.getContext('2d'), w = sc.width, h = sc.height; g.clearRect(0, 0, w, h); g.fillStyle = dark() ? '#dbe6ff' : '#fff'; for (const f of flakes) { f.y += f.v * dt; if (f.y > 1.03) { f.y = -.03; f.x = Math.random(); } g.globalAlpha = f.o; g.beginPath(); g.arc((f.x + Math.sin(t * f.s + f.a) * .012) * w, f.y * h, f.r, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (kc.isConnected) { const g = kc.getContext('2d'), w = kc.width, h = kc.height; g.clearRect(0, 0, w, h); for (const p of puffs) { p.t += dt / 4.2; if (p.t > 1) { p.t -= 1; p.a = rnd(0, 6.3); } const x = w * (.5 + Math.sin(p.a + p.t * 4) * .13 * p.t), y = h * (.97 - p.t * .85), r = w * (.09 + p.t * .2), a = Math.sin(Math.PI * p.t) * (dark() ? .11 : .2), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,250,240,${a})`); q.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }
  if (gc.isConnected) { const g = gc.getContext('2d'), w = gc.width, h = gc.height, R = Math.min(w, h) / 2; g.clearRect(0, 0, w, h); if (shake > 0) { shake -= dt; g.save(); g.beginPath(); g.arc(w / 2, h / 2, R * .93, 0, 7); g.clip(); g.fillStyle = '#fff'; for (const p of swirl) { const k = Math.min(1, Math.max(0, shake) / 3); p.a += dt * p.v * k; p.y += dt * (.05 + .1 * (1 - k)) - dt * k * p.u; const x = Math.cos(p.a) * p.d, y = Math.max(-.9, p.y); if (y > .42) continue; g.globalAlpha = Math.min(1, shake) * p.o; g.beginPath(); g.arc(w / 2 + x * R, h / 2 + y * R, p.r * R, 0, 7); g.fill(); } g.restore(); } }
}
const shakeIt = () => { shake = 6; swirl = Array.from({ length: 150 }, () => ({ a: rnd(0, 6.3), d: Math.sqrt(Math.random()) * .88, y: rnd(-.2, .4), v: rnd(1.5, 5) * (Math.random() < .5 ? -1 : 1), u: rnd(.1, .5), r: rnd(.006, .017), o: rnd(.6, 1) })); if (calm) { shake = 1.2; draw(0, .01); setTimeout(() => { shake = 0; draw(0, 0); }, 1200); } };
let last = 0, lag = 0; const loop = (t) => { requestAnimationFrame(loop); if (calm || !on || hidden || document.hidden) { last = t; return; } const dt = (t - last) / 1000; if (dt < .03) return; last = t; frames++; draw(t / 1000, Math.min(dt, .1)); }; requestAnimationFrame(loop);

// ---------- 누르기 ----------
const tip = $('#tip'), jump = (id) => () => document.getElementById(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
const lamp = ['스탠드', () => document.querySelector(`[data-theme-btn=${dark() ? 'light' : 'dark'}]`).click()];
const DO = [{ lamp, train: ['장난감 기차', hurry], screen: ['무료 앱 셋', jump('apps')], camera: ['한겨울 사진관', jump('play')], globe: ['눈마을', jump('snow')], door: ['이름 없는 세계', jump('door')], cards: ['카드 한 장', jump('rest')], cat: ['자는 고양이', jump('rest')], pot: ['차 한 잔', jump('rest')], cup: ['차 한 잔', jump('rest')] },
  { lamp, screen: ['다음 앱', () => setApp((app + 1) % 3)], camera: ['한겨울 사진관', jump('play')] }, { camera: ['사건 시작하기', () => document.querySelector('#play .go').click()], screen: ['무료 앱 셋', jump('apps')] },
  { globe: ['흔들기', shakeIt] }, { lamp, door: ['다음 문', nextWorld] }, { cards: ['뒤집기', turnCards] }];
function hit(e) {
  if (moving || (e.target.closest && e.target.closest('a,button,#all,footer'))) return null; const r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, m = e.pointerType === 'touch' ? .012 : .003; let best = null, area = 9;
  for (const [k, d] of Object.entries(DO[at])) { const b = k === 'train' ? trainAt() : SPOT[dev()][at][k]; if (!b || x < b[0] - m || x > b[2] + m || y < b[1] - m || y > b[3] + m) continue; const a = (b[2] - b[0]) * (b[3] - b[1]); if (a < area) { area = a; best = d; } } return best;
}
addEventListener('pointermove', (e) => {
  const h = e.pointerType === 'touch' ? null : hit(e); document.body.style.cursor = h ? 'pointer' : ''; tip.style.opacity = h ? 1 : 0; if (h) { tip.textContent = h[0]; tip.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 150)}px,${e.clientY + 18}px)`; }
  if (!calm && e.pointerType !== 'touch') { pic.style.setProperty('--dx', ((.5 - e.clientX / innerWidth) * 14).toFixed(1) + 'px'); pic.style.setProperty('--dy', ((.5 - e.clientY / innerHeight) * 9).toFixed(1) + 'px'); }
}, { passive: true });
addEventListener('click', (e) => { const h = hit(e); if (h) h[1](); });
for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', (e) => { const to = $(a.hash); if (!to) return; e.preventDefault(); history.replaceState(null, '', a.hash); to.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });

// ---------- 멈춤·낮밤·크기 ----------
const still = $('#still'), label = () => { still.textContent = calm ? '움직이기' : '멈춤'; still.setAttribute('aria-pressed', calm); };
still.addEventListener('click', () => { calm = !calm; try { calm ? localStorage.setItem('swbins-still', '1') : localStorage.removeItem('swbins-still'); } catch (e) {} pic.style.removeProperty('--dx'); pic.style.removeProperty('--dy'); label(); train(on); ahead(); }); label(); still.hidden = false;
new MutationObserver(() => { fc.remove(); flip = 0; train(false); show(600).then(() => { if (on) train(true); }); ahead(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { where(); show(1); if (!moving) live(true); }, 180); }); narrow.addEventListener('change', () => { show(1); });
addEventListener('scroll', where, { passive: true });
where(); clearTimeout(where.t); at = want; root.dataset.at = at; words(); show(1).then(() => live(true)); if (document.readyState === 'complete') ahead(); else addEventListener('load', ahead);
window.__info = () => ({ at, want, moving, app, world, flip, shake, frames, clips, train: tv ? tv.currentTime : 0, rate: tv ? tv.playbackRate : 0, trainAt: trainAt(), img: top.src.split('/').pop() });
