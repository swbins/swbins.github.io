/* 누구나 설정 — 추리 게임(한겨울 사진관) 글자 크기 · 움직임 줄이기 (12-18)
   근거: Xbox XAG 101(글자 200% 까지), 게임 접근성 지침(설정은 게임 안에서·기억), WCAG 2.3.3(움직임)
   이 기기에만 저장(swbins-case-a11y). 움직임 줄이기는 화마다 엔진의 RM(swbins-case-calm)을 켜고 다시 연다 — 진행은 저장돼 있어 이어서 된다.
   모든 화(본편·번외·시즌 2·3분 사건)가 <script src="(상대 경로)a11y.js"> 로 같이 쓴다. */
(function () {
  'use strict';
  var KEY = 'swbins-case-a11y', CALM = 'swbins-case-calm';
  var A = { text: 1 };
  try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s && s.text) A.text = +s.text || 1; } catch (e) {}
  var calm = false; try { calm = localStorage.getItem(CALM) === '1'; } catch (e) {}
  var root = document.documentElement;
  root.style.setProperty('--tz', A.text);
  if (calm) root.classList.add('calm');
  root.classList.toggle('tz-big', A.text > 1);

  var css = document.createElement('style');
  css.textContent =
    /* 글 읽는 곳만 키운다 — 대사·말풍선·선택지·사건 파일·추리·단서판·퍼즐·보고서 */
    '.box .line,.tb .bub,.tp figcaption,.tn,.toon-hint,.cgf figcaption,.choices,.file,.ded-in,.report,.board-in,.qstrip,.pz-in,.opts{zoom:var(--tz,1)}' +
    /* 폰은 화면이 좁아 1.5배까지만 — 두 배면 장소 칸 글자가 세로로 선다(12-18 확인) */
    '@media (max-width:680px){.box .line,.tb .bub,.tp figcaption,.tn,.toon-hint,.cgf figcaption,.choices,.file,.ded-in,.report,.board-in,.qstrip,.pz-in,.opts{zoom:min(var(--tz,1),1.5)}}' +
    /* 글이 커지면 칸 오른쪽 「아직·물어본 것」 을 이름 아래 줄로 — 이름이 한 글자씩 세로로 서지 않게 */
    '.tz-big .tile::after,.tz-big .tile.person .qn{grid-column:2;grid-row:3;margin-top:6px}' +
    /* 폰은 위 막대가 좁아 밝기를 이 설정 창 안으로 옮긴다 */
    '@media (max-width:680px){.bar .thm{display:none}}@media (min-width:681px){#a11y .theme{display:none}}' +
    /* 위 막대 작은 글씨·단추 — 14px·누르는 칸 32px 이상(WCAG 2.5.8 은 24px) */
    '.bar{font-size:14px}.thm button{font-size:14px;padding:8px 10px;min-height:32px}' +
    '.bar #b-a11y{white-space:nowrap;padding:10px 0}' +
    /* 움직임 줄이기 — 엔진의 prefers-reduced-motion 규칙과 같은 것을 손으로 켠 경우에도 */
    '.calm .layer,.calm .board,.calm .who-pic.enter,.calm .who-pic.jolt,.calm .tb.jolt>img,.calm .cgf{animation:none}' +
    '.calm .fx{opacity:1;transform:none;transition:none}' +
    '.calm .btn,.calm .tile,.calm .opt,.calm .choices button,.calm .ccard,.calm .board-h button,.calm .viewsw button{transition:none}' +
    '#a11y{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45)}' +
    '#a11y[hidden]{display:none}' +
    '#a11y .in{background:var(--bg);color:var(--ink);border:3px solid var(--ink);width:min(420px,92vw);max-height:88vh;overflow:auto;padding:20px}' +
    '#a11y h3{margin:0 0 6px;font-size:19px}#a11y .q{margin:16px 0 6px;font-weight:700}#a11y .q small{display:block;font-weight:400;font-size:14px;color:var(--sub)}' +
    '#a11y .seg{display:flex;flex-wrap:wrap;border:1px solid var(--ink);width:max-content;max-width:100%}' +
    '#a11y .seg button{min-height:44px;padding:10px 14px;font-size:15px;color:var(--ink)}' +
    '#a11y .seg button[aria-pressed="true"]{background:var(--spine);color:var(--on-spine)}' +
    '#a11y .x{display:block;margin:20px 0 0 auto;min-height:44px;padding:10px 18px;background:var(--spine);color:var(--on-spine)}';
  document.head.appendChild(css);

  function seg(k, q, sub, vals, cur) {
    return '<div class="q">' + q + '<small>' + sub + '</small></div><div class="seg" role="group" aria-label="' + q + '" data-k="' + k + '">' +
      vals.map(function (v) { return '<button type="button" data-v="' + v[0] + '" aria-pressed="' + (String(cur) === String(v[0])) + '">' + v[1] + '</button>'; }).join('') + '</div>';
  }
  function mount() {
    var bar = document.querySelector('.bar'); if (!bar || document.getElementById('b-a11y')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'b-a11y'; b.textContent = '설정'; b.title = '누구나 설정 — 글자 크기·움직임 줄이기·밝기';
    b.setAttribute('aria-haspopup', 'dialog');
    var snd = document.getElementById('b-snd'); if (snd) bar.insertBefore(b, snd); else bar.appendChild(b);
    var w = document.createElement('div'); w.id = 'a11y'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', '누구나 설정');
    w.innerHTML = '<div class="in"><h3>누구나 설정</h3>' +
      seg('text', '글자 크기', '대사·선택지·단서 글이 커져요 (폰은 「아주 크게」까지)', [[1, '보통'], [1.25, '크게'], [1.5, '아주 크게'], [2, '두 배']], A.text) +
      seg('calm', '움직임 줄이기', '화면 넘김·흔들림·글자 하나씩 나오기를 멈춰요 (바꾸면 지금 장면부터 다시 열려요)', [[0, '그대로'], [1, '줄이기']], calm ? 1 : 0) +
      '<div class="theme">' + seg('theme', '화면 밝기', '자동은 저녁 7시~아침 7시에 어둡게', [['auto', '자동'], ['light', '밝게'], ['dark', '어둡게']], (function () { try { return localStorage.getItem('swbins-case-theme') || 'auto'; } catch (e) { return 'auto'; } })()) + '</div>' +
      '<p style="font-size:14px;color:var(--sub);margin:16px 0 0">이 기기에만 저장돼요 · 모든 사건에 같이 적용</p>' +
      '<button type="button" class="x">닫기</button></div>';
    document.body.appendChild(w);
    [].forEach.call(w.querySelectorAll('[data-k=theme] button'), function (y) { y.setAttribute('data-theme-btn', y.getAttribute('data-v')); });
    function close() { w.hidden = true; b.focus(); }
    b.addEventListener('click', function () { w.hidden = false; var p = w.querySelector('[aria-pressed="true"]'); if (p) p.focus(); });
    w.addEventListener('click', function (e) {
      if (e.target === w || e.target.className === 'x') return close();
      var x = e.target.closest ? e.target.closest('.seg button') : null; if (!x) return;
      var k = x.parentNode.getAttribute('data-k'), v = +x.getAttribute('data-v');
      if (k === 'theme') return;   // 밝기 단추는 data-theme-btn 이라 화면의 밝기 스크립트가 직접 받는다
      [].forEach.call(x.parentNode.children, function (y) { y.setAttribute('aria-pressed', String(y === x)); });
      if (k === 'text') { A.text = v; root.style.setProperty('--tz', v); root.classList.toggle('tz-big', v > 1); try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e2) {} }
      if (k === 'calm') { try { if (v) localStorage.setItem(CALM, '1'); else localStorage.removeItem(CALM); } catch (e3) {} location.reload(); }
    });
    // 설정 창이 떠 있는 동안 키는 창 안에서만 — 뒤에서 대사가 넘어가지 않게(단추의 Enter·Space 기본 동작은 그대로)
    window.addEventListener('keydown', function (e) { if (w.hidden) return; e.stopPropagation(); if (e.key === 'Escape') close(); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
