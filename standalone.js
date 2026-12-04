/* 검색에서 바로 들어온 경우(이 페이지가 홈 화면 안이 아니라 혼자 열린 경우)에만 위쪽에 안내 띠를 보여 줍니다.
   홈 화면(index.html) 안의 iframe 으로 열렸을 때는 아무것도 하지 않습니다. 검색 로봇이 페이지끼리 따라갈 수 있는 링크도 됩니다. */
(function () {
  if (window.top !== window) return;
  var LINKS = [
    ['temple.html', '절 소개'],
    ['pilgrimage.html', '성지순례 일정'],
    ['events.html', '행사 일정'],
    ['gallery.html', '동행의 기록']
  ];
  var here = location.pathname.split('/').pop() || 'index.html';
  var css = document.createElement('style');
  css.textContent =
    '.sa-bar{margin:-36px -40px 28px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:12px 20px;background:#0e3b36;color:#fff;border-bottom:4px solid #d9a521;font-size:1rem}' +
    '.sa-bar a{color:#eaf6f1;text-decoration:none;padding:4px 8px;border-radius:8px}' +
    '.sa-bar a:hover{background:rgba(255,255,255,.16)}' +
    '.sa-bar a.on{background:#fffdf6;color:#0f4a43;font-weight:700}' +
    '@media(max-width:760px){.sa-bar{margin:-24px -16px 24px}}' +
    '.sa-bar .sa-home{font-weight:800;font-size:1.1rem;color:#ffe9a8;margin-right:6px}';
  document.head.appendChild(css);
  var bar = document.createElement('nav');
  bar.className = 'sa-bar';
  bar.setAttribute('aria-label', '봉불사 · 봉찬회 메뉴');
  var home = document.createElement('a');
  home.className = 'sa-home'; home.href = 'index.html'; home.textContent = '봉불사 · 봉찬회 홈';
  bar.appendChild(home);
  LINKS.forEach(function (l) {
    var a = document.createElement('a');
    a.href = l[0]; a.textContent = l[1];
    if (l[0] === here) a.className = 'on';
    bar.appendChild(a);
  });
  document.body.insertBefore(bar, document.body.firstChild);
})();
