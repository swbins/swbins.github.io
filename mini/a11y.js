// 누구나 설정 — 글자 크기 · 움직임 줄이기 · 가볍게(느린 기기) · 시간 제한 끄기 (12-18)
// 근거: 게임 접근성 지침(gameaccessibilityguidelines.com basic·intermediate), Xbox XAG 101(글자 200%), WCAG 2.2.1(시간 제한)·2.3.3(움직임)
// 이 기기에만 저장(mini-a11y), 모든 장소가 같이 쓴다. 밖으로 아무것도 안 보낸다.
// ⚠ 같은 파일이 mini/a11y.js 와 mini/village/a11y.js 두 곳에 있다(눈마을 앱은 mini/village/ 만 묶어서). 고치면 둘 다 — tests/test_a11y_sync.py 가 본다.
const KEY = 'mini-a11y';
const sysCalm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
export const A = Object.assign({text: 1, calm: sysCalm, lite: false, notimer: false}, saved);
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} };

/* 3D 설정 — 렌더러를 만들 때 쓴다 */
export const pixelRatio = () => A.lite ? 1 : Math.min(devicePixelRatio, 2);
export const shadows = () => !A.lite;

const CSS = `
:root{--ui:${A.text}}
.hud,#acts,#act,.panel .card,#play .card,#toast{zoom:var(--ui)}
.hud{right:auto;max-width:calc((100vw - 24px) / var(--ui))}
.hud{flex-wrap:wrap}.hud>*{flex:none;white-space:nowrap}
.panel .card,#play .card{width:calc(88vw / var(--ui));max-height:calc(82vh / var(--ui))}
#toast{max-width:calc(86vw / var(--ui))}
.a11y-calm *,.a11y-calm *::before,.a11y-calm *::after{transition:none!important;animation:none!important}
#a11y{position:fixed;inset:0;background:rgba(10,14,24,.55);display:none;align-items:center;justify-content:center;z-index:30}
#a11y .card{font-size:16px;background:#f4ecdc;border:2px solid #2b2620;box-shadow:4px 4px 0 #2b2620;border-radius:6px;max-width:420px;width:90vw;max-height:86vh;overflow:auto;padding:18px;color:#2b2620;font-family:"Pretendard","Malgun Gothic",sans-serif}
#a11y h3{margin:0 0 10px;font-size:18px}
#a11y .q{margin:14px 0 6px;font-size:15px;font-weight:700}
#a11y .q small{display:block;font-weight:400;font-size:13px;color:#5a4f42;margin-top:2px}
#a11y .seg{display:flex;gap:6px;flex-wrap:wrap}
#a11y .seg button{min-height:40px;min-width:64px;padding:8px 12px;font:inherit;font-size:15px;background:#fffaf0;color:#2b2620;border:1.5px solid #2b2620;border-radius:4px;cursor:pointer}
#a11y .seg button[aria-pressed="true"]{background:#2b2620;color:#fffaf0}
#a11y .row{display:flex;justify-content:flex-end;margin-top:16px}
#a11y .row button{min-height:40px;padding:8px 16px;font:inherit;font-size:15px;background:#c9472f;color:#fff8ec;border:1.5px solid #2b2620;border-radius:4px;cursor:pointer}
`;

const OPTS = [
  ['text', '글자 크기', '단추·안내 글이 커져요', [[1, '보통'], [1.25, '크게'], [1.5, '아주 크게'], [2, '두 배']]],
  ['calm', '움직임 줄이기', '도장·떠다니는 단서·내리는 눈 같은 꾸밈 움직임을 멈춰요', [[false, '그대로'], [true, '줄이기']]],
  ['lite', '가볍게', '그림자를 끄고 화질을 낮춰 느린 기기에서도 부드럽게 (바꾸면 다시 열려요)', [[false, '보통'], [true, '가볍게']]],
];

/* 설정 창 — hud 에 ⚙ 단추를 붙인다. opt.timer: 시간 제한이 있는 장소면 그 설명(있을 때만 「시간 제한 끄기」 칸이 나옴) */
export function mountA11y(opt = {}) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.documentElement.classList.toggle('a11y-calm', !!A.calm);
  const list = opt.timer ? OPTS.concat([['notimer', '시간 제한 끄기', opt.timer, [[false, '그대로'], [true, '끄기']]]]) : OPTS;
  const wrap = document.createElement('div'); wrap.id = 'a11y'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '누구나 설정');
  wrap.innerHTML = '<div class="card"><h3>⚙ 누구나 설정</h3>' + list.map(([k, q, sub, vals]) =>
    `<div class="q">${q}<small>${sub}</small></div><div class="seg" data-k="${k}">` +
    vals.map(([v, t]) => `<button type="button" data-v='${JSON.stringify(v)}' aria-pressed="${A[k] === v}">${t}</button>`).join('') + '</div>').join('') +
    '<p style="font-size:13px;color:#5a4f42;margin:14px 0 0">이 기기에만 저장돼요 · 모든 장소에 같이 적용</p><div class="row"><button type="button" id="a11yX">닫기</button></div></div>';
  document.body.appendChild(wrap);
  const close = () => { wrap.style.display = 'none'; btn.focus(); };
  wrap.addEventListener('click', e => {
    if (e.target === wrap || e.target.id === 'a11yX') return close();
    const b = e.target.closest('.seg button'); if (!b) return;
    const k = b.parentNode.dataset.k, v = JSON.parse(b.dataset.v);
    A[k] = v; store();
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (k === 'text') document.documentElement.style.setProperty('--ui', v);
    if (k === 'calm') document.documentElement.classList.toggle('a11y-calm', v);
    if (k === 'lite') location.reload();
    opt.onChange && opt.onChange(k, v);
  });
  // 창이 떠 있는 동안 키는 창 안에서만 — 뒤에서 걷거나 살펴보기가 되지 않게
  addEventListener('keydown', e => { if (wrap.style.display !== 'flex') return; e.stopPropagation(); if (e.key === 'Escape') close(); }, true);
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.id = 'a11yBtn'; btn.textContent = '⚙'; btn.title = '누구나 설정 — 글자 크기·움직임·가볍게'; btn.setAttribute('aria-label', '누구나 설정');
  btn.onclick = () => { wrap.style.display = 'flex'; wrap.querySelector('.seg button[aria-pressed="true"]')?.focus(); };
  (document.querySelector(opt.into || '.hud') || document.body).appendChild(btn);
  // 들어가기 전 안내 창이 hud 를 덮으니 그 안에도 — 처음부터 글자를 키우고 시작할 수 있게
  const row = document.querySelector('#intro .row');
  if (row) { const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn'; b2.id = 'a11yIntro'; b2.textContent = '⚙ 글자·움직임';
    b2.onclick = () => btn.click(); row.insertBefore(b2, row.firstChild); }
  setTimeout(describe3D, 0);   // 캔버스는 mountA11y 다음 줄에서 붙는다
  return {open: () => btn.click(), isOpen: () => wrap.style.display === 'flex'};
}

/* 튼튼하게 (12-22) — 근거: MDN Storage quotas·JSON.parse, WebGL 명세 context lost, MDN visibilitychange */
/* 저장 읽기: 막혀 있거나(SecurityError) 값이 깨졌거나 모양이 다르면 빈 기록으로 시작한다. 깨진 원본은 <이름>-broken 에 남긴다.
   empty 는 {} 또는 [] — 같은 모양이 아니면 깨진 것으로 본다 */
export function loadSave(key, empty) {
  let raw = null; try { raw = localStorage.getItem(key); } catch (e) { saveFailed(); }
  if (raw == null) return empty;
  try { const v = JSON.parse(raw); if (v && typeof v === 'object' && Array.isArray(v) === Array.isArray(empty)) return v; } catch (e) {}
  try { localStorage.setItem(key + '-broken', raw); } catch (e) {}
  return empty;
}
/* 저장 쓰기: 꽉 찼거나 막혔으면 놀이는 그대로 두고 한 번만 알린다. text 면 글 그대로 */
export function putSave(key, value) {
  try { localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); return true; } catch (e) { saveFailed(); return false; }
}
function notice(id, role, text, label, fn) {
  let el = document.getElementById(id);
  if (!el) { el = document.createElement('div'); el.id = id; el.setAttribute('role', role);
    el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);z-index:40;box-sizing:border-box;width:min(400px,92vw);padding:12px 14px;background:#f4ecdc;color:#2b2620;border:2px solid #2b2620;border-radius:6px;box-shadow:3px 3px 0 #2b2620;font:15px/1.5 "Pretendard","Malgun Gothic",sans-serif;' + (role === 'alert' ? 'top:38%' : 'top:8px');
    const p = document.createElement('div'), b = document.createElement('button'); p.textContent = text; b.type = 'button'; b.className = 'btn'; b.textContent = label; b.style.cssText = 'margin-top:8px;min-height:40px'; b.onclick = fn;
    el.append(p, b); document.body.appendChild(el); }
  el.style.display = 'block'; return el;
}
let warned = false;
function saveFailed() { if (warned) return; warned = true;
  const el = notice('savewarn', 'status', '이 브라우저에 기록을 저장할 수 없어요. 놀이는 그대로 되지만 창을 닫으면 오늘 기록이 사라져요.', '알겠어요', () => { el.style.display = 'none'; }); }
/* 그래픽이 끊기면(절전·드라이버·메모리) three.js 가 스스로 되살린다 — 그동안 알려 주고, 안 돌아오면 다시 열 수 있게 */
function guardGL(c) {
  c.addEventListener('webglcontextlost', () => notice('gllost', 'alert', '그래픽이 잠깐 끊겨 화면이 멈췄어요. 곧 돌아와요 — 계속 멈춰 있으면 다시 열어 주세요. 지금까지의 기록은 남아 있어요.', '다시 열기', () => location.reload()));
  c.addEventListener('webglcontextrestored', () => { const el = document.getElementById('gllost'); if (el) el.style.display = 'none'; });
}
/* 키를 누른 채 다른 창으로 가면 keyup 이 안 와서 혼자 계속 걷는다 — 창을 벗어날 때 눌린 키를 대신 떼 준다 */
const held = new Set();
addEventListener('keydown', e => held.add(e.key), true); addEventListener('keyup', e => held.delete(e.key), true);
const releaseKeys = () => { for (const key of [...held]) dispatchEvent(new KeyboardEvent('keyup', {key})); held.clear(); };
addEventListener('blur', releaseKeys); document.addEventListener('visibilitychange', () => { if (document.hidden) releaseKeys(); });
/* 장면에서 뺀 것의 그래픽 메모리 돌려주기 — three.js 는 스스로 안 치운다(threejs.org manual cleanup) */
export function dropMesh(o) {
  o.removeFromParent();
  o.traverse(n => { n.geometry?.dispose(); for (const m of [].concat(n.material || [])) { m.map?.dispose(); m.dispose(); } });
}

/* 3D 화면의 글 대체 (12-18, 게임 접근성 지침 「화면 읽기 프로그램용 글」·WCAG 1.1.1·4.1.3)
   - 캔버스: 그림 하나로 읽히게(장소 이름 + 처음 안내 글 + 움직이는 법)
   - 잠깐 떴다 사라지는 알림(#toast·#stamp·놀이 안내 #gmsg): 화면 읽기 프로그램이 읽어 주게 role=status */
function describe3D() {
  const c = document.querySelector('body > canvas');
  if (c && !c.dataset.guard) { c.dataset.guard = 1; guardGL(c); }
  if (c && !c.hasAttribute('aria-label')) {
    const intro = document.querySelector('#inB') || document.querySelector('#intro .card p');
    const about = intro ? (intro.innerText || intro.textContent).replace(/\s+/g, ' ').trim().slice(0, 240) : '';
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', (document.title || '3D 장소').split(' — ')[0] + ' — 3D 장소 그림. ' + (about ? about + ' ' : '') +
      '방향키·WASD 로 걷고, 가까이 가면 Enter·Space 로 살펴봐요. 할 일 단추는 Tab 으로 고를 수 있어요.');
  }
  for (const id of ['toast', 'stamp', 'gmsg']) {
    const el = document.getElementById(id);
    if (el && !el.hasAttribute('role')) { el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); }
  }
  // 놀이 창(#gmsg)은 나중에 생기니 한 번 더 본다
  if (!describe3D.mo && document.body) { describe3D.mo = new MutationObserver(() => { const g = document.getElementById('gmsg'); if (g && !g.hasAttribute('role')) { g.setAttribute('role', 'status'); g.setAttribute('aria-live', 'polite'); } });
    describe3D.mo.observe(document.body, {childList: true, subtree: true}); }
}
