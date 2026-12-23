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

  /*기록 옮기기*/
  /* 내 기록을 파일 하나로 내보내고 다시 가져오기 (12-22) — 사파리는 7일 안 쓰면 저장을 지운다(webkit.org/tracking-prevention). 밖으로 보내지 않는다.
     ⚠ 같은 토막이 rest/case/a11y.js · mini/a11y.js · mini/village/a11y.js 에 있다 — tests/test_a11y_sync.py 가 같은지 본다 */
  var MOVE_KEY = /^(swbins-|mini-|village-|mong-|commute$)/, MOVE_SKIP = /(-broken|-probe)$/;
  function oldApp() { return !!window.pywebview && !(window.pywebview.api && window.pywebview.api.can_download); }   // 옛 앱(1.0.2 까지)은 파일 저장을 소리 없이 막는다
  function exportRecords(say) {
    if (oldApp()) return say('이 앱 판에서는 파일로 저장할 수 없어요. 새 판을 받으면 돼요.');
    var data = {}, n = 0, d = new Date();
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (MOVE_KEY.test(k) && !MOVE_SKIP.test(k)) { data[k] = localStorage.getItem(k); n++; } } } catch (e) {}
    if (!n) return say('아직 내보낼 기록이 없어요.');
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify({ swbins: 1, at: d.toISOString(), data: data })], { type: 'application/json' }));
    a.href = u; a.download = '게임기록-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.json'; a.click();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    say('기록을 파일로 내보냈어요. 다른 기기에서 「가져오기」로 열어요.');
  }
  function importRecords(say) {
    var f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json';
    f.onchange = function () { var file = f.files[0]; if (!file) return; if (file.size > 5e6) return say('게임 기록 파일이 아니에요.');
      file.text().then(function (t) {
        var o = null, ks = []; try { o = JSON.parse(t); } catch (e) {}
        if (o && o.swbins === 1 && o.data && typeof o.data === 'object') ks = Object.keys(o.data).filter(function (k) { var v = o.data[k]; return MOVE_KEY.test(k) && !MOVE_SKIP.test(k) && typeof v === 'string' && v.indexOf('<') < 0; });
        if (!ks.length) return say('게임 기록 파일이 아니에요.');
        if (!confirm('이 기기의 기록을 파일의 기록(' + String(o.at).slice(0, 10) + ')으로 바꿀까요? 파일에 있는 놀이만 바뀌어요.')) return;
        var old = {};
        try { ks.forEach(function (k) { old[k] = localStorage.getItem(k); localStorage.setItem(k, o.data[k]); }); }
        catch (e) { for (var k in old) try { if (old[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, old[k]); } catch (e2) {} return say('저장할 자리가 모자라 가져오지 못했어요. 원래 기록은 그대로예요.'); }
        location.reload();
      }); };
    f.click();
  }
  /*기록 옮기기 끝*/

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
      seg('calm', '움직임 줄이기', '화면 넘김·흔들림·글자 하나씩 나오기를 멈춰요 (바꾸면 처음 화면이 떠요 — 진행은 그대로라 「이어서 하기」를 누르면 돼요)', [[0, '그대로'], [1, '줄이기']], calm ? 1 : 0) +
      '<div class="theme">' + seg('theme', '화면 밝기', '자동은 저녁 7시~아침 7시에 어둡게', [['auto', '자동'], ['light', '낮'], ['dark', '밤']], (function () { try { return localStorage.getItem('swbins-theme') || localStorage.getItem('swbins-case-theme') || 'auto'; } catch (e) { return 'auto'; } })()) + '</div>' +
      '<div class="q">내 기록 옮기기<small>모든 사건의 진행을 파일 하나로 — 기기를 바꾸거나 지워질까 걱정될 때</small></div><div class="seg"><button type="button" data-mv="out">내보내기</button><button type="button" data-mv="in">가져오기</button></div><p id="mvMsg" role="status" style="font-size:14px;margin:6px 0 0"></p>' +
      '<p style="font-size:14px;color:var(--sub);margin:16px 0 0">이 기기에만 저장돼요 · 모든 사건에 같이 적용</p>' +
      '<button type="button" class="x">닫기</button></div>';
    document.body.appendChild(w);
    [].forEach.call(w.querySelectorAll('[data-k=theme] button'), function (y) { y.setAttribute('data-theme-btn', y.getAttribute('data-v')); });
    function close() { w.hidden = true; b.focus(); }
    b.addEventListener('click', function () { w.hidden = false; var p = w.querySelector('[aria-pressed="true"]'); if (p) p.focus(); });
    w.addEventListener('click', function (e) {
      if (e.target === w || e.target.className === 'x') return close();
      var x = e.target.closest ? e.target.closest('.seg button') : null; if (!x) return;
      if (x.getAttribute('data-mv')) return (x.getAttribute('data-mv') === 'out' ? exportRecords : importRecords)(function (t) { document.getElementById('mvMsg').textContent = t; });
      var k = x.parentNode.getAttribute('data-k'), v = +x.getAttribute('data-v');
      if (k === 'theme') return;   // 밝기 단추는 data-theme-btn 이라 화면의 밝기 스크립트가 직접 받는다
      [].forEach.call(x.parentNode.children, function (y) { y.setAttribute('aria-pressed', String(y === x)); });
      if (k === 'text') { A.text = v; root.style.setProperty('--tz', v); root.classList.toggle('tz-big', v > 1); try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e2) {} }
      if (k === 'calm') { try { if (v) localStorage.setItem(CALM, '1'); else localStorage.removeItem(CALM); } catch (e3) {} location.reload(); }
    });
    // 저장이 막혔거나 꽉 찼으면 처음에 한 번 알린다 — 엔진은 조용히 넘어가서 닫은 뒤에야 알게 되던 것(12-22, MDN Storage quotas)
    try { localStorage.setItem('swbins-case-probe', new Array(4097).join('x')); localStorage.removeItem('swbins-case-probe'); } catch (e0) {
      var n = document.createElement('div'); n.id = 'savewarn'; n.setAttribute('role', 'status');
      n.style.cssText = 'position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:79;box-sizing:border-box;width:min(420px,92vw);padding:14px 16px;background:var(--bg);color:var(--ink);border:3px solid var(--ink);font-size:15px;line-height:1.55';
      n.innerHTML = '이 브라우저에 진행을 저장할 수 없어요. 끝까지 풀 수는 있지만 창을 닫으면 처음부터 시작해요.<br><button type="button" style="margin-top:8px;min-height:44px;padding:8px 16px;background:var(--spine);color:var(--on-spine)">알겠어요</button>';
      n.querySelector('button').addEventListener('click', function () { n.remove(); }); document.body.appendChild(n);
    }
    // 설정 창이 떠 있는 동안 키는 창 안에서만 — 뒤에서 대사가 넘어가지 않게(단추의 Enter·Space 기본 동작은 그대로)
    window.addEventListener('keydown', function (e) { if (w.hidden) return; e.stopPropagation(); if (e.key === 'Escape') close(); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  /* 키보드만으로 퍼즐 끝까지 (12-18, 게임 접근성 지침 basic 「한 가지 입력으로 다 되게」·「끌기의 대안」)
     엔진(화마다 복사본 22벌)은 건드리지 않고, 엔진이 듣는 포인터·클릭 이벤트를 여기서 대신 보낸다.
     - 그림 퍼즐(찾기·현상실·틀린 그림): 그림에 Tab → 화살표로 빨간 동그라미를 옮기고(Shift = 크게) Enter·Space 로 살펴보기
     - 수사 보드: 카드에서 Enter → 하나 고르고 다른 카드에서 Enter 로 잇기(눌러서 잇기와 같음)
     - 차례 맞추기: 남은 카드 Enter = 놓기, 놓은 카드 Enter = 빼기 */
  var kcss = document.createElement('style');
  kcss.textContent = '.pz-in{-webkit-user-select:none;user-select:none}.pz-in input{-webkit-user-select:text;user-select:text}.pz-pic{-webkit-touch-callout:none}.pz-in.pic .pz-msg{pointer-events:none}.pz-in.pic .pz-msg:empty{background:none}' +   // 빠르게 두 번 누르면 그림이 파랗게 선택되던 것
    '.pz-pic:focus{outline:3px solid var(--ink,#2A3324);outline-offset:3px}' +
    '.pz-kc{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border:3px solid #C9472F;border-radius:50%;box-shadow:0 0 0 2px #fff,inset 0 0 0 2px #fff;pointer-events:none;z-index:4}' +
    '.pz-card:focus-visible,.pz-li:focus-visible{outline:3px solid #f1c40f;outline-offset:2px}' +
    '.pz-kh{font-size:13px;color:var(--sub,#5A6650);margin:4px 0 0}';
  document.head.appendChild(kcss);
  function ptr(el, type, x, y) {
    var o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1 }, ev;
    try { ev = new PointerEvent(type, o); } catch (e) { ev = new MouseEvent(type, o); }
    el.dispatchEvent(ev);
  }
  function picAt(box) { var r = box.getBoundingClientRect(), k = box.__kb; return [r.left + r.width * k.x / 100, r.top + r.height * k.y / 100]; }
  function picShow(box) {
    var k = box.__kb; box.__kc.hidden = false; box.__kc.style.left = k.x + '%'; box.__kc.style.top = k.y + '%';
    var p = picAt(box); ptr(box, 'pointermove', p[0], p[1]);                 // 돋보기도 그 자리로
  }
  function picPrep(box) {
    if (box.__kb) return;
    box.__kb = { x: 50, y: 50 }; box.tabIndex = 0; box.setAttribute('role', 'application');
    box.setAttribute('aria-label', '그림 — 화살표로 빨간 동그라미를 옮기고 Enter 로 살펴보기. Shift 를 같이 누르면 크게 움직여요');
    var c = document.createElement('div'); c.className = 'pz-kc'; c.hidden = true; box.__kc = c; box.insertBefore(c, box.firstChild.nextSibling);
    box.addEventListener('focus', function () { var kb = true; try { kb = box.matches(':focus-visible'); } catch (e) {} if (kb) picShow(box); });   // 마우스·손가락으로 눌렀을 땐 빨간 동그라미를 안 띄운다(틀린 표시로 오해)
    box.addEventListener('pointerdown', function () { var m = document.getElementById('pz-msg'); if (m) m.textContent = ''; });   // 안내 글이 그림 아래쪽을 덮지 않게 — 그림을 짚으면 걷는다
    box.addEventListener('blur', function () { c.hidden = true; ptr(box, 'pointerleave', 0, 0); });
    var hint = box.parentNode && box.parentNode.querySelector && box.parentNode.querySelector(':scope > .pz-kh');
    if (!hint && box.parentNode && !(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches)) { hint = document.createElement('p'); hint.className = 'pz-kh'; hint.textContent = '⌨ 키보드: 그림에 Tab → 화살표로 옮기고 Enter'; box.parentNode.insertBefore(hint, box.nextSibling); }
  }
  new MutationObserver(function () { [].forEach.call(document.querySelectorAll('.pz-pic'), picPrep); }).observe(document.documentElement, { childList: true, subtree: true });

  function refocus(sel) {                                                       // 엔진이 다시 그려 포커스가 사라지면 비슷한 자리로
    setTimeout(function () {
      var a = document.activeElement; if (a && a !== document.body && document.contains(a)) return;
      var p = document.getElementById('pz'); if (!p || p.hidden) return;
      var x = p.querySelector(sel) || p.querySelector('.pz-card,[role=button],button:not([hidden])'); if (x) x.focus();
    }, 30);
  }
  /* Tab 이 창 밖으로 새지 않게 · 만나고 돌아오면 고르던 칸으로 (12-22, 키보드만 쓰는 유저 시험) */
  var lastTile = '';
  window.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('#L-hub .tile'); if (t) lastTile = t.querySelector('b').textContent; }, true);
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    var seen = function (x) { return x.offsetParent !== null && !x.disabled; }, a = document.activeElement;
    var box = ['a11y', 'pz', 'sheet'].map(function (i) { return document.getElementById(i); }).filter(function (x) { return x && !x.hidden; })[0];
    if (box) {
      var f = [].filter.call(box.querySelectorAll('button,a[href],input,[tabindex="0"]'), seen); if (!f.length) return;
      var i = f.indexOf(a), to = i < 0 ? f[0] : e.shiftKey && i === 0 ? f[f.length - 1] : !e.shiftKey && i === f.length - 1 ? f[0] : null;
      if (to) { to.focus(); e.preventDefault(); e.stopPropagation(); }
      return;
    }
    if (!lastTile || (a && a !== document.body && seen(a))) return;
    var tile = [].filter.call(document.querySelectorAll('#L-hub .tile'), function (x) { return seen(x) && x.querySelector('b').textContent === lastTile; })[0];
    if (tile) { tile.focus(); e.preventDefault(); }
  }, true);
  window.addEventListener('keydown', function (e) {
    var set = document.getElementById('a11y'); if (set && !set.hidden) return;
    var t = e.target; if (!t || !t.closest || !t.closest('#pz')) return;
    var stop = function () { e.preventDefault(); e.stopPropagation(); };
    if (t.classList.contains('pz-pic') && t.__kb) {
      var k = t.__kb, s = e.shiftKey ? 10 : 3;
      var d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
      if (d) { k.x = Math.max(1, Math.min(99, k.x + d[0])); k.y = Math.max(1, Math.min(99, k.y + d[1])); picShow(t); stop(); return; }
      if (e.key === 'Enter' || e.key === ' ') { var p = picAt(t); t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: p[0], clientY: p[1] })); stop(); }
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = t.closest('.pz-card');
    if (card && card === t && (card.closest('.pz-board') || card.closest('.pz-slot'))) {   // 보드 잇기 · 놓은 카드 빼기 — 엔진은 포인터로만 받는다
      var r = card.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 12), id = card.dataset.id;
      ptr(card, 'pointerdown', x, y); ptr(card, 'pointerup', x, y); stop();
      if (id) setTimeout(function () { var b = document.querySelector('#pz .pz-card[data-id="' + id + '"]'); if (b) b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false'); }, 0);
      refocus('.pz-slot .pz-card,.pz-card'); return;
    }
    if (t.getAttribute('role') === 'button' && t.tagName !== 'BUTTON') { t.click(); stop(); refocus('.pz-card[role=button]'); }
  }, true);
})();
