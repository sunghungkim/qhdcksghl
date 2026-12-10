/* 홈페이지에 처음 들어오면 뜨는 안내 팝업 (여러 개).
   ▶ 팝업은 아래 POPUPS 목록의 순서대로 하나씩 뜹니다. 하나를 닫으면(닫기 ✕, 바깥 누르기, Esc, 오늘 하루 보지 않기) 다음 팝업이 뜹니다.
     각 팝업은 서로 다른 창이라, "오늘 하루 보지 않기"도 팝업마다 따로 적용됩니다.
   ▶ 팝업 하나 = { enabled, id, title, until, images }. 사진은 images/popup/ 폴더에 넣고, 사진을 바꾸면 그 팝업의 id 도 새 값으로 바꿔 주세요
     (그러면 "오늘 하루 보지 않기"를 누른 방문자에게도 다시 보입니다). 팝업을 더 만들려면 목록에 { … } 한 덩어리를 더하세요.
     12월 팝업은 성지순례 페이지 위쪽의 전단(flyers.js 의 FLYERS)과 같은 사진을 씁니다.
   ▶ 동작: 홈페이지에 들어올 때마다 뜹니다. "오늘 하루 보지 않기"를 누른 팝업만 오늘 밤 12시까지 뜨지 않습니다.
   ▶ 미리 보기: 주소 끝에 ?popup=1 을 붙이면 숨김과 상관없이 모두 뜹니다. (?nopopup 이면 안 뜹니다)
   ▶ 잠시 끄기: enabled 를 false 로.  특정 날까지만 보이게: until 에 'YYYY-MM-DD'. */
const POPUPS = [
  {
    enabled: true,
    id: FLYERS.id,                      // 12월 전단 (flyers.js). 그대로 둡니다
    title: '12월 성지순례 일정 안내',
    go: 'm2026-12',                     // "일정 보기" 버튼이 가는 곳: 성지순례 일정 페이지의 칸 (m연-월 = 그 달 칸, overseas = 해외 일정 칸). 비우면 버튼이 안 보임
    until: null,                        // 예: '2026-12-31' (그날까지만 보임). null 이면 계속 보임
    images: FLYERS.images.filter((im) => im.popup !== false), // popup: false 로 표시한 사진(1월 일정표)은 제외
  },
  {
    enabled: true,
    id: '2027-01',
    title: '2027년 1월 성지순례 일정 안내',
    go: 'm2027-01',
    until: null,
    images: [
      { src: 'images/popup/jan-1.jpg', alt: '2027년(정미년) 1월 성지순례 일정 안내 (1~2쪽): 여수 용월사, 청도 사리암, 오선암, 청평암 무료운행, 구룡사, 향일암, 갑사, 두타산, 문수기도, 열암곡, 지리산 서암정사, 팔공산 갓바위, 1월 정기법회' },
      { src: 'images/popup/jan-2.jpg', alt: '2027년(정미년) 1월 성지순례 일정 안내 (3~4쪽): 경주 불국사, 각연사, 방생 및 운맞이 축원법회, 건봉사, 간월암, 봉정사, 통영 연화도, 낙산사, 입춘기도, 설 합동 차례재, 정월 신중기도, 운맞이 천도재' },
    ],
  },
  {
    enabled: true,
    id: '2027-05-odaesan',
    title: '중국 오대산 성지순례 (2027.5.26~30)',
    go: 'overseas',
    until: null,
    images: [
      { src: 'images/popup/odaesan-1.jpg', alt: '중국 문수보살 성지 오대산 순례 4박 5일 (2027년 5월 26일~30일) 안내, 동참보시 169만원' },
      { src: 'images/popup/odaesan-2.jpg', alt: '오대산 · 운강석굴 성지순례 일정표 (5월 26일~30일)' },
    ],
  },
  {
    enabled: true,
    id: '2027-08-baekdu',
    title: '백두산 성지순례 · 백두대간 산신재 (2027.8.26~29)',
    go: 'overseas',
    until: null,
    images: [
      { src: 'images/popup/baekdu-1.jpg', alt: '백두대간 산신재 그 두 번째 이야기, 백두산 성지순례 (2027년 8월 26일~29일) 안내, 동참보시 165만원' },
      { src: 'images/popup/baekdu-2.jpg', alt: '백두산 성지순례 일정 한눈에 (8월 26일~29일), 포함·불포함 사항' },
    ],
  },
  {
    enabled: true,
    id: '2027-10-bhutan',
    title: '부탄 기도성취 성지순례 (2027.10.31~11.7)',
    go: 'overseas',
    until: null,
    images: [
      { src: 'images/popup/bhutan-1.jpg', alt: '수산스님과 떠나는 부탄 기도성취 성지순례 8일 (2027년 10월 31일~11월 7일) 안내, 여행보시금 529만원' },
      { src: 'images/popup/bhutan-2.jpg', alt: '부탄 기도성취 성지순례 일정 (10월 31일~11월 7일), 포함·불포함 사항' },
      { src: 'images/popup/bhutan-3.jpg', alt: '수산스님과 떠나는 부탄 기도성취 성지순례 8일 세부 일정표' },
    ],
  },
];

// 여러 팝업을 차례로 보여 줍니다. (목록 하나만 넘기거나 팝업 하나({…})만 넘겨도 됩니다)
function showEntryPopup(input) {
  const list = (Array.isArray(input) ? input : [input]).filter((c) => c && c.enabled && c.images && c.images.length);
  if (!list.length) return;
  const q = new URLSearchParams(location.search);
  if (q.has('nopopup')) return;
  const force = q.has('popup');
  // 왼쪽 위 "봉불사" 로고를 눌러 새로 고친 직후에는 이번 한 번만 건너뜀 (index.html 이 표시를 남김)
  let skipOnce = false;
  try { skipOnce = sessionStorage.getItem('popup-skip-once') === '1'; sessionStorage.removeItem('popup-skip-once'); } catch (e) {}
  if (skipOnce && !force) return;

  const today = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };

  // "오늘 하루 보지 않기" 기록: 팝업(id)마다 오늘 밤 12시까지만 숨김(localStorage). { 팝업id: 만료시각 }
  // 이 버튼을 누르지 않고 그냥 닫은 경우에는 아무것도 저장하지 않아서, 다시 들어오면 팝업이 또 뜹니다.
  const KEY = 'entry-popup-hide';
  try { sessionStorage.removeItem(KEY); } catch (e) {} // 아주 예전 버전("이번 방문 동안만")의 기록이 있으면 지움
  const readHide = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!v) return {};
      if (v.id && v.until) return { [v.id]: v.until }; // 예전 형식(팝업 하나만 기록)도 읽음
      return v;
    } catch (e) { return {}; }
  };
  const hideToday = (id) => {
    const end = new Date(); end.setHours(24, 0, 0, 0);
    const h = readHide();
    Object.keys(h).forEach((k) => { if (!(h[k] > Date.now())) delete h[k]; }); // 지난 기록 정리
    h[id] = end.getTime();
    try { localStorage.setItem(KEY, JSON.stringify(h)); } catch (e) {}
  };

  const hidden = readHide();
  const queue = list.filter((c) => {
    if (force) return true;
    if (c.until && today() > c.until) return false; // 표시 기간이 지남
    return !(hidden[c.id] > Date.now());
  });
  if (!queue.length) return;

  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  function openOne(idx) {
    if (idx >= queue.length) return;
    const cfg = queue[idx];

    const overlay = mk('div', 'popup-overlay');
    const box = mk('div', 'popup-box');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'popup-title');

    const head = mk('div', 'popup-head');
    const title = mk('h2', 'popup-title', cfg.title || '안내'); title.id = 'popup-title';
    const x = mk('button', 'btn ghost small popup-x', '닫기 ✕'); x.type = 'button'; x.setAttribute('aria-label', '팝업 닫기');
    head.append(title, x);

    const body = mk('div', 'popup-body');
    body.append(mk('p', 'popup-hint', '사진을 누르면 크게 볼 수 있습니다. (확대해서 읽으세요)' + (queue.length > 1 ? ` · 안내 ${idx + 1} / ${queue.length}` : '')));
    cfg.images.forEach((im, i) => {
      const fig = mk('figure', 'popup-fig');
      const a = mk('a'); a.href = im.src; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = '크게 보기';
      const img = mk('img'); img.src = im.src; img.alt = im.alt || (cfg.title + ' ' + (i + 1)); img.loading = i === 0 ? 'eager' : 'lazy';
      a.append(img);
      fig.append(a);
      if (cfg.images.length > 1) fig.append(mk('figcaption', null, `${i + 1} / ${cfg.images.length}`));
      body.append(fig);
    });

    const foot = mk('div', 'popup-foot');
    const skip = mk('button', 'btn ghost', '오늘 하루 보지 않기'); skip.type = 'button';
    let see = null;
    if (cfg.go) { see = mk('button', 'btn', '일정 보기'); see.type = 'button'; foot.append(see); }
    foot.append(skip); // 그냥 닫기는 위쪽 "닫기 ✕", 바깥 누르기, Esc 로

    box.append(head, body, foot);
    overlay.append(box);

    const prevFocus = document.activeElement;
    const closeIt = (stop) => {
      document.removeEventListener('keydown', onKey);
      overlay.remove();
      if (!stop && idx + 1 < queue.length) openOne(idx + 1); // 다음 팝업
      else if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) {} }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { closeIt(); return; }
      if (e.key === 'Tab') { // 팝업 안에서만 Tab 이동
        const items = [...box.querySelectorAll('button, a[href]')];
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    x.addEventListener('click', () => closeIt());
    if (see) see.addEventListener('click', () => { // 남은 팝업은 띄우지 않고, 성지순례 일정의 해당 칸으로 바로 이동
      closeIt(true);
      const h = '#pilgrimage:' + cfg.go;
      if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); // 이미 이 주소면 다시 내려가기만
      else location.hash = h;
    });
    skip.addEventListener('click', () => { hideToday(cfg.id); closeIt(); });
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeIt(); });
    document.addEventListener('keydown', onKey);

    document.body.append(overlay);
    x.focus();
  }

  openOne(0);
}
