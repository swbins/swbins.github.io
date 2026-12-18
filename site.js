/* 제품 소개 페이지 공통 — 폰에서 받기·바로 하기 줄이 따라다닌다. 없어도 페이지는 그대로 읽힌다 */
(function () {
  'use strict';
  var acts = document.querySelector('.t-acts'), get = document.getElementById('get');
  if (!acts || !get) return;
  var main = acts.querySelector('.btn.main');
  // iPadOS 13+ 는 맥처럼 알리니 터치 점 수로 가린다
  var phone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var isApp = main.hasAttribute('data-release');      // Windows 앱이면 폰에서는 받아도 못 연다

  function send(btn) {
    var url = location.origin + location.pathname, was = btn.textContent;
    function done() { btn.textContent = '주소를 복사했어요'; setTimeout(function () { btn.textContent = was; }, 2400); }
    if (navigator.share) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('이 주소를 복사하세요', url); });
    else window.prompt('이 주소를 복사하세요', url);
  }
  function sendBtn() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn main'; b.textContent = 'PC 로 주소 보내기';
    b.addEventListener('click', function () { send(b); });
    return b;
  }

  if (phone && isApp) {
    acts.insertBefore(sendBtn(), main);
    main.classList.remove('main');
    var note = document.createElement('p');
    note.className = 'small'; note.textContent = 'Windows PC 에서 쓰는 앱이라, 폰에서는 주소를 보내 두었다가 PC 에서 받으세요.';
    acts.parentNode.insertBefore(note, acts.nextSibling);
  }

  if (!('IntersectionObserver' in window)) return;
  var bar = document.createElement('div');
  bar.className = 'getbar'; bar.hidden = true;
  var name = document.createElement('span');
  name.textContent = document.querySelector('.brand').textContent;
  bar.appendChild(name);
  if (phone && isApp) bar.appendChild(sendBtn());
  else {
    var a = main.cloneNode(true);
    bar.appendChild(a);
  }
  document.body.appendChild(bar);
  // 위 단추도 큰 단추도 안 보일 때만 나온다
  var seen = new Map();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
    var any = false; seen.forEach(function (v) { if (v) any = true; });
    bar.hidden = any;
  });
  io.observe(acts); io.observe(get);
})();
