// 지역 달력 — 오늘 그곳에서 정말 하는 일. 자료는 almanac-data.js, 여기는 계산(해·달·날짜)과 놀이 세 가지·장면 효과.
// 해 뜨는 시각은 NOAA 의 태양 위치식(gml.noaa.gov/grad/solcalc/solareqns.PDF), 날짜는 늘 「그곳의 오늘」로 센다.
import {PLACES, SKY_EVENTS} from './almanac-data.js';

const DAY = 864e5, rad = Math.PI / 180, pad = n => String(n).padStart(2, '0');

/* ── 날짜 ─────────────────────────────── */
export function localDay(date, tz) {   // 그곳의 {y, m, d}
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric'}).formatToParts(date).map(q => [q.type, +q.value]));
  return {y: p.year, m: p.month, d: p.day};
}
export const localTime = (date, tz) => new Intl.DateTimeFormat('en-GB', {timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(date);
const num = (y, md) => { const [m, d] = md.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };

// 이 행사가 열리는 날들 [처음, 끝](날 번호). span = 해마다 같음(해를 넘겨도 됨), dates = 그해만 정해진 날
const NEW0 = Date.UTC(2000, 0, 6, 18, 14) / DAY, SYN = 29.530588853;
export function windows(ev, y) {
  if (ev.moon != null) { const i = Math.floor((Date.UTC(y - 1, 0, 1) / DAY - NEW0) / SYN); return Array.from({length: 38}, (_, k) => { const t = Math.floor(NEW0 + (i + k + ev.moon) * SYN); return [t - 1, t + 1]; }); }
  if (ev.dates) return Object.values(ev.dates).map(([a, b]) => [Date.parse(a) / DAY, Date.parse(b || a) / DAY]);
  const [a, b] = ev.span; return [y - 1, y, y + 1].map(k => [num(k, a), num(b < a ? k + 1 : k, b)]);
}
export const eventsOf = key => { const P = PLACES[key]; return P ? [...P.events, ...(P.sky ? SKY_EVENTS.filter(e => P.sky.includes(e.id)) : [])] : []; };
export function agenda(key, date) {   // {on: [지금 하는 것], soon: [[행사, 며칠 뒤], …]}
  const P = PLACES[key]; if (!P) return null;
  const {y, m, d} = localDay(date, P.tz), n = Date.UTC(y, m - 1, d) / DAY, on = [], soon = [];
  for (const ev of eventsOf(key)) {
    const W = windows(ev, y), hit = W.find(([a, b]) => n >= a && n <= b);
    if (hit) { on.push({ev, left: hit[1] - n, len: hit[1] - hit[0]}); continue; }
    const nx = W.map(w => w[0]).filter(a => a > n).sort((a, b) => a - b)[0]; if (nx) soon.push([ev, nx - n]);
  }
  on.sort((a, b) => (a.ev.moon != null) - (b.ev.moon != null) || a.len - b.len); soon.sort((a, b) => a[1] - b[1]);   // 짧은 행사가 먼저 — 하루짜리가 긴 철에 묻히지 않게, 달마다 오는 달은 맨 뒤
  return {on, soon, day: {y, m, d}};
}

/* ── 해와 달 ─────────────────────────────── */
export function sun(lat, lon, {y, m, d}) {   // {state: 'normal'|'night'|'day', rise, set}
  const N = Date.UTC(y, m - 1, d) / DAY - Date.UTC(y, 0, 1) / DAY + 1, g = 2 * Math.PI / 365 * (N - 1);
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const c = Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec);
  if (c > 1) return {state: 'night'}; if (c < -1) return {state: 'day'};
  const ha = Math.acos(c) / rad, at = h => new Date(Date.UTC(y, m - 1, d) + (720 - 4 * (lon + h) - eq) * 6e4);
  return {state: 'normal', rise: at(ha), set: at(-ha)};
}
export function moon(date) {   // 삭망월 평균 — 하루 안팎의 오차가 있다
  const k = ((date / DAY - NEW0) / SYN % 1 + 1) % 1;
  return {k, lit: Math.round((1 - Math.cos(k * 2 * Math.PI)) * 50), name: ['그믐', '초승달', '상현달', '차오르는 달', '보름달', '이지러지는 달', '하현달', '그믐달'][Math.round(k * 8) % 8]};
}

/* ── 놀이 세 가지 — 모두 단추라 키보드·한 손으로도 되고 시간에 쫓기지 않는다 ─────────────────────────────── */
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const head = (ev, g) => `<h3>${ev.icon} ${ev.name}</h3><p style="font-size:14px">${g.how}</p>`;
const quit = '<button class="btn" data-no>그만두기</button>';
const GAMES = {
  // 보고 가르기 — items [글, 어느 쪽(0·1), 까닭]
  pick(c, ev, g, el, finish) {
    const L = mix(g.items).slice(0, 5); let i = 0, ok = 0;
    const q = el.querySelector('[data-q]'), say = el.querySelector('[data-say]'), row = el.querySelector('[data-row]');
    const show = () => { q.textContent = L[i][0]; say.textContent = `${i + 1} / ${L.length}`; row.innerHTML = '';
      g.sides.forEach((t, s) => { const b = document.createElement('button'); b.className = 'btn main'; b.textContent = t; row.appendChild(b);
        b.onclick = () => { const hit = s === L[i][1]; ok += hit; c.beep(hit ? 990 : 240, .09); say.textContent = (hit ? '맞아요. ' : `「${g.sides[L[i][1]]}」 쪽이에요. `) + L[i][2];
          row.innerHTML = '<button class="btn main">다음</button>'; row.firstChild.onclick = () => ++i < L.length ? show() : finish(ok, L.length); row.firstChild.focus(); }; }); };
    show();
  },
  // 차례 맞추기 — steps 는 실제 순서
  order(c, ev, g, el, finish) {
    let at = 0, miss = 0; const say = el.querySelector('[data-say]'), row = el.querySelector('[data-row]'); el.querySelector('[data-q]').textContent = '무엇부터 할까요?'; row.style.flexDirection = 'column';
    for (const s of mix(g.steps)) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = s; row.appendChild(b);
      b.onclick = () => { if (s !== g.steps[at]) { miss++; c.beep(240, .09); say.textContent = '그 앞에 할 일이 있어요'; return; }
        at++; b.disabled = true; b.textContent = `${at}. ${s}`; b.style.opacity = .6; c.beep(660 + at * 90, .08); say.textContent = `${at} / ${g.steps.length}`;
        if (at === g.steps.length) setTimeout(() => finish(Math.max(0, g.steps.length - miss), g.steps.length), 700); }; }
  },
  // 때 맞추기 — 바늘이 색칠한 곳에 올 때 세 번
  time(c, ev, g, el, finish) {
    const q = el.querySelector('[data-q]'), say = el.querySelector('[data-say]'), row = el.querySelector('[data-row]'); let n = 0, ok = 0, z = .5, x = 0, alive = true, last = 0, ph = 0;
    q.innerHTML = '<span style="display:block;position:relative;height:30px;border-radius:4px;background:rgba(34,48,45,.16)"><i style="position:absolute;top:0;bottom:0;background:#AD431A;opacity:.5;border-radius:4px"></i><i style="position:absolute;top:-4px;bottom:-4px;width:4px;background:currentColor"></i></span>';
    const [zone, pin] = q.querySelectorAll('i'), W = .26, put = () => { z = .1 + Math.random() * (.8 - W); zone.style.left = z * 100 + '%'; zone.style.width = W * 100 + '%'; };
    row.innerHTML = `<button class="btn main">${g.act}</button>`; pin.style.left = 0; put(); say.textContent = '남은 번 3';
    const step = t => { if (!alive || !el.contains(q)) return; ph += Math.min(50, t - (last || t)) / 1000; last = t; x = .5 - .5 * Math.cos(ph * 1.7); pin.style.left = `calc(${x * 100}% - 2px)`; requestAnimationFrame(step); }; requestAnimationFrame(step);
    row.firstChild.onclick = () => { if (n >= 3) return; n++; const hit = x >= z - .02 && x <= z + W + .02; ok += hit; c.beep(hit ? 990 : 240, .1); say.textContent = (hit ? g.good : g.bad) + ` · 남은 번 ${3 - n}`;
      if (n === 3) { alive = false; setTimeout(() => finish(ok, 3), 900); } else put(); };
  },
};

/* ── 장면 효과 ─────────────────────────────── */
function effect(c, S, calm, kind) {
  const {THREE, scene, fx, player} = c, run = f => fx.push((dt, t) => { if (calm() && t > .5) return; f(dt, t); });
  const M = {petal: [140, {glow: false, color: 0xffc4d6, size: .16, area: 16, top: 8, fall: .45}], snow: [240, {glow: false, color: 0xf6faff, size: .12, area: 17, top: 9, fall: .6}],
    dust: [120, {glow: false, color: 0xe0b070, size: .1, area: 17, top: 4, fall: .05}], leaf: [80, {glow: false, color: 0xd8843a, size: .2, area: 16, top: 7, fall: .5}], spark: [90, {color: 0xffd58a, size: .2, area: 15, top: 5}]}[kind];
  if (M) { const m = S.motes(scene, ...M); run((dt, t) => m.tick(t)); return; }
  if (kind === 'fog') { const h = S.haze(scene, [[-9, 1.4, -7, 20], [8, 2, -11, 24], [0, 1, 1, 18], [-4, 3, -16, 30]], 0xdfe8ee, .34); run((dt, t) => h.tick(t)); return; }
  if (kind === 'sunrise') { S.glow(scene, 0, 1.5, -60, 46, 0xff9a4a, .75); S.glow(scene, 0, 1, -58, 16, 0xffe0a0, .9); return; }
  if (kind === 'bird') { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -1, .3, -.25, -.15, 0, -.4, 0, 0, 0, .15, 0, -.4, 1, .3, -.25], 3));
    const mt = new THREE.MeshBasicMaterial({color: 0x39424c, side: THREE.DoubleSide}), L = Array.from({length: 9}, (_, i) => { const m = new THREE.Mesh(geo, mt), k = i - 4; m.scale.setScalar(.55); m.rotation.y = Math.PI / 2; scene.add(m); return [m, -Math.abs(k) * 1.1, k * .9]; });
    run((dt, t) => L.forEach(([m, a, b], i) => { m.position.set((t * 2.2 + a + 30) % 60 - 30, 6.4 + Math.sin(t + i) * .15, -13 + b); m.scale.y = .55 * Math.sin(t * 6 + i); })); return; }
  if (kind === 'meteor') { const L = Array.from({length: 4}, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, .07), new THREE.MeshBasicMaterial({color: 0xeaf4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); m.rotation.z = .45; scene.add(m); return {m, w: Math.random() * 6, k: 1}; });
    run(dt => L.forEach(q => { if ((q.w -= dt) > 0) return; if (q.k >= 1) { q.k = 0; q.x = player.position.x + (Math.random() - .3) * 26; q.y = 11 + Math.random() * 8; } q.k += dt * 1.3; q.m.position.set(q.x - q.k * 11, q.y - q.k * 5.3, -30); q.m.material.opacity = Math.sin(Math.min(1, q.k) * Math.PI); if (q.k >= 1) { q.m.material.opacity = 0; q.w = 2 + Math.random() * 6; } })); return; }
  if (kind === 'firework') { const N = 70, C = [0xff7a5a, 0xffd36a, 0x7ad0ff, 0xc89aff], L = [0, 1, 2].map(i => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      const m = new THREE.Points(g, new THREE.PointsMaterial({map: S.dotTex, size: .8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false})); m.frustumCulled = false; scene.add(m);
      return {m, v: Array.from({length: N}, () => new THREE.Vector3().randomDirection().multiplyScalar(5 + Math.random())), k: 9, w: i * 1.3}; });
    run(dt => L.forEach(q => { if (q.k > 1.8) { q.m.material.opacity = 0; if ((q.w -= dt) > 0) return; q.k = 0; q.w = .6 + Math.random() * 2; q.m.position.set((Math.random() - .5) * 30, 11 + Math.random() * 6, -32); q.m.material.color.setHex(C[Math.random() * 4 | 0]); }
      q.k += dt; const a = q.m.geometry.attributes.position, r = 1 - Math.exp(-q.k * 2.4); q.v.forEach((v, i) => a.setXYZ(i, v.x * r, v.y * r - q.k * q.k * .9, v.z * r)); a.needsUpdate = true; q.m.material.opacity = Math.max(0, 1 - q.k / 1.8); })); }
}

/* ── 장소에 붙이기 — mini.js 가 부른다 ─────────────────────────────── */
export function mountAlmanac(c, key, {S, calm, hud, addAct}) {
  const P = PLACES[key]; if (!P) return null;
  const now = c.now(), A = agenda(key, now), done = c.DB.fest = c.DB.fest && typeof c.DB.fest === 'object' ? c.DB.fest : {};
  const when = ev => ev.moon != null ? '달마다' : ev.dates ? '해마다 날이 바뀜' : ev.last ? ev.last + '년 날짜 기준' : [...new Set(ev.span)].map(s => s.split('-').map(Number).join('.')).join(' ~ ');

  function open(ev, fin = () => {}) {
    const g = ev.game;
    c.play(head(ev, g) + '<div data-q style="font-size:17px;line-height:1.5;margin:14px 0;min-height:30px"></div><p data-say aria-live="polite" style="font-size:14px;min-height:46px"></p><div class="row" data-row style="justify-content:center"></div><div class="row" style="justify-content:center">' + quit + '</div>', (el, close) => {
      el.querySelector('[data-no]').onclick = () => { close(); fin(); };
      GAMES[g.type](c, ev, g, el, (ok, all) => { close();
        const r = done[ev.id] = {n: (done[ev.id]?.n || 0) + 1, best: Math.max(done[ev.id]?.best || 0, Math.round(ok / all * 100)), first: done[ev.id]?.first || c.dkey(c.now())}; c.save();
        if (ok === all) c.doAct(c.player, 'cheer'); c.stamp(ok === all ? '딱 맞음' : '해 봤다', ev.name); c.beep(660, .1); c.beep(880, .12, .1);
        setTimeout(() => c.dialog(`${ev.icon} ${ev.name}`, `${all}번 중 ${ok}번${r.n > 1 ? ` · ${r.n}번째` : ''}`, `<p>${ev.real}</p><p style="font-size:13px">자료: <a href="${ev.src[1]}" target="_blank" rel="noopener">${ev.src[0]}</a></p>`, [['닫기', fin, 'main']]), 1500); });
    });
  }
  function calendar() {
    const t = c.now(), Q = agenda(key, t), s = P.say ? {} : sun(P.lat, P.lon, Q.day), mo = moon(t), all = eventsOf(key);
    const day = P.say ? P.say : s.state === 'night' ? '오늘은 해가 뜨지 않아요(극야)' : s.state === 'day' ? '오늘은 해가 지지 않아요(백야)' : `해 뜸 ${localTime(s.rise, P.tz)} · 해 짐 ${localTime(s.set, P.tz)}`;
    const line = (ev, tail, b) => `<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(34,48,45,.16)"><span style="flex:1;text-align:left"><b>${ev.icon} ${ev.name}</b>${done[ev.id] ? ' ✔' : ''}<br><small style="font-size:13px">${tail}</small></span>${b ? `<button class="btn" data-ev="${ev.id}">해 보기</button>` : ''}</div>`;
    c.dialog(`📅 ${P.name}의 오늘`, P.say ? `지구 표준시 ${Q.day.m}월 ${Q.day.d}일 ${localTime(t, P.tz)} · ${day}` : `그곳은 지금 ${Q.day.m}월 ${Q.day.d}일 ${localTime(t, P.tz)} · ${day} · ${mo.name}`,
      Q.on.map(({ev, left}) => line(ev, left ? `지금 하는 중 · ${left}일 남음` : '오늘까지', true)).join('') + (Q.on.length ? '' : '<p>오늘은 조용한 날이에요.</p>')
      + Q.soon.map(([ev, n]) => line(ev, `${n}일 뒤 · ${when(ev)}`, !!done[ev.id])).join('') + `<p style="font-size:13px">해 본 것 ${all.filter(e => done[e.id]).length} / ${all.length} · 놓쳐도 괜찮아요 — 해마다 하는 것은 다음 해에 다시 와요. 한 번 해 본 것은 언제든 다시 할 수 있어요.</p>`);
    for (const b of c.$('dlgB').querySelectorAll('[data-ev]')) b.onclick = () => { c.$('dlg').style.display = 'none'; c.busy = true; open(all.find(e => e.id === b.dataset.ev), () => c.busy = false); };
  }
  const b = document.createElement('button'); b.className = 'btn'; b.id = 'almBtn'; b.textContent = '📅 달력'; b.onclick = calendar; hud.insertBefore(b, hud.querySelector('#recBtn'));

  const top = A.on[0]?.ev;
  if (top) { if (top.fx) effect(c, S, calm, top.fx);
    addAct({id: 'fest', icon: top.icon, label: top.label, run: (_, fin) => { c.doAct(c.player, 'wave'); open(top, fin); }}); }
  return {top, agenda: A, calendar, effect: k => effect(c, S, calm, k),
    greet: () => top && c.toast(`${top.icon} 지금 ${P.name}: ${top.name}. 「${top.label}」을 눌러 봐요`, 4200)};
}
