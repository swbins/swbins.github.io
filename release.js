/* 받기 단추 공통 (2026-12-18) — 페이지가 window.RELEASE = {repo, file} 를 먼저 적어 둔다.
   - 단추는 GitHub 릴리스 페이지가 아니라 exe 로 바로 간다(GOV.UK: 단추는 하는 일을 그대로).
   - 버전·용량·날짜·SHA256 을 GitHub API 에서 읽어 단추 아래에 보여 준다(서명 없는 exe 라 받은 파일을 맞춰 볼 근거 —
     Microsoft SmartScreen 평판 문서는 첫 사용자에게 미리 알리라고 권한다). API 가 막혀도(시간당 60번) 단추는 그대로 받아진다. */
(function () {
  'use strict';
  var R = window.RELEASE;
  if (!R || !R.repo) return;
  var page = 'https://github.com/' + R.repo + '/releases/latest';
  var links = [].slice.call(document.querySelectorAll('[data-release]'));
  // 매번 다시 찾는다 — site.js 가 폰 아래 줄에 단추를 복사해 붙인 뒤에도 같이 바뀌게
  function point(url) { [].forEach.call(document.querySelectorAll('[data-release]'), function (a) { a.href = url; }); }
  point(R.file ? page + '/download/' + R.file : page);

  // 단추 아래 자리 — 큰 받기 단추(#get) 뒤, 없으면(게임 쪽) 받기 링크가 든 문단 뒤
  var get = document.getElementById('get');   // 게임 쪽 #get 은 「바로 하기」(웹) 단추라 받기 정보 자리가 아니다
  var anchor = get && get.hasAttribute('data-release') ? get : (links[0] && links[0].closest('p'));
  if (!anchor) return;
  var box = document.createElement('div');
  box.className = 'relinfo small';
  anchor.parentNode.insertBefore(box, anchor.nextSibling);

  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function note() {
    return el('p', 'Windows 11 에서 「스마트 앱 컨트롤」이 켜져 있으면 서명 없는 앱은 「실행」 단추 없이 막혀요.', 'small');
  }
  function fallback() {
    box.textContent = '';
    var p = el('p', '', 'small'), a = el('a', '바뀐 점·지난 판 보기');
    a.href = page; p.appendChild(a); box.appendChild(p); box.appendChild(note());
  }
  fallback();

  if (!window.fetch) return;
  fetch('https://api.github.com/repos/' + R.repo + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var as = (d.assets || []).filter(function (x) { return /\.exe$/i.test(x.name); });
      var a = as.filter(function (x) { return x.name === R.file; })[0] || as[0];
      if (!a) return;
      point(a.browser_download_url);
      var mb = a.size >= 1048576 ? Math.round(a.size / 1048576) + 'MB' : Math.max(1, Math.round(a.size / 1024)) + 'KB';
      var day = (d.published_at || '').slice(0, 10);
      box.textContent = '';
      var p = el('p', '', 'small');
      p.appendChild(el('b', d.tag_name || ''));
      p.appendChild(document.createTextNode(' · ' + a.name + ' · ' + mb + (day ? ' · ' + day : '') + ' · Windows 10/11 · '));
      var more = el('a', '바뀐 점·지난 판'); more.href = d.html_url || page; p.appendChild(more);
      box.appendChild(p);
      var sha = (a.digest || '').replace(/^sha256:/, '');
      if (/^[0-9a-f]{64}$/.test(sha)) {
        var det = el('details', '', 'sha');
        det.appendChild(el('summary', '받은 파일이 맞는지 확인하기 (SHA256)'));
        var code = el('code', sha); det.appendChild(code);
        var btn = el('button', '복사', 'btn'); btn.type = 'button';
        btn.addEventListener('click', function () {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sha).then(function () { btn.textContent = '복사했어요'; setTimeout(function () { btn.textContent = '복사'; }, 2000); }, function () {});
        });
        det.appendChild(btn);
        det.appendChild(el('p', 'PowerShell 에서 Get-FileHash .\\' + a.name + ' 를 치면 나오는 값이 위와 같아야 해요. 다르면 실행하지 마세요.', 'small'));
        box.appendChild(det);
      }
      box.appendChild(note());
    })
    .catch(function () {});
})();
