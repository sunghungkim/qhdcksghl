/* 성지순례 안내 전단(사진) — "성지순례 일정" 페이지 위쪽과 홈 팝업이 같은 목록을 씁니다.
   ▶ 전단을 바꾸는 방법: 아래 FLYERS 만 고치면 두 곳이 함께 바뀝니다.
     1) 새 전단 사진을 images/flyer/ 폴더에 넣고(파일 이름은 자유),
     2) images 목록의 src 를 그 파일 이름으로 바꾸거나 줄을 더하고 뺍니다. (한 장도, 여러 장도 됩니다)
     3) id 를 새 값으로 바꿉니다. (예: '2027-01') → "오늘 하루 보지 않기"를 누른 방문자에게도 팝업이 다시 보입니다.
   ▶ 사진을 모두 지우면(images: []) 성지순례 페이지의 전단 칸이 사라집니다.
   홈 팝업 중 "12월" 팝업이 이 전단 사진을 함께 씁니다. 팝업을 끄거나 다른 팝업을 바꾸려면 popup.js 의 POPUPS 에서 고치세요. */
const FLYERS = {
  id: '2026-12-sample',                 // 전단이 바뀌면 이 값도 바꿔 주세요
  title: '성지순례 일정 안내',
  images: [
    { src: 'images/flyer/flyer-1.jpg', alt: '2026년 12월 성지순례 일정 안내 (1~2쪽): 점안법회, 영천 은해사, 청도 사리암, 문수기도, 청평암, 향일암, 영산재 회향법회, 남도 성지순례, 팔공산 갓바위, 12월 정기법회, 자비실천 방생법회' },
    { src: 'images/flyer/flyer-2.jpg', alt: '해맞이 일출법회 안내와 2027년 정월 삼사순례(삼보종찰, 삼대보궁) 안내 (3~4쪽)' },
    // 아래 두 장은 2027년 1월 일정표입니다. 성지순례 페이지에만 보이고, 홈 팝업의 "12월" 팝업에는 나오지 않습니다(popup: false).
    // (1월 일정표는 홈 팝업에 따로 있습니다 → popup.js)
    { src: 'images/flyer/flyer-3.jpg', popup: false, alt: '2027년(정미년) 1월 성지순례 일정 (1~2쪽): 여수 용월사, 청도 사리암, 오선암, 청평암 무료운행, 구룡사, 향일암, 갑사, 두타산, 문수기도, 열암곡, 지리산 서암정사, 팔공산 갓바위, 1월 정기법회' },
    { src: 'images/flyer/flyer-4.jpg', popup: false, alt: '2027년(정미년) 1월 성지순례 일정 (3~4쪽): 경주 불국사, 각연사, 방생 및 운맞이 축원법회, 건봉사, 간월암, 봉정사, 통영 연화도, 낙산사, 입춘기도, 설 합동 차례재, 정월 신중기도, 운맞이 천도재' },
  ],
};

// 성지순례 일정 페이지 위쪽에 놓는 전단 칸. 사진이 없으면 null.
function buildFlyerBox() {
  if (!FLYERS.images || !FLYERS.images.length) return null;
  const mk = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const box = mk('section', 'flyers');
  box.setAttribute('aria-labelledby', 'flyers-title');
  const h = mk('h2', 'flyers-title', FLYERS.title); h.id = 'flyers-title';
  box.append(h, mk('p', 'flyers-hint', '사진을 누르면 크게 볼 수 있습니다. (확대해서 읽으세요)'));
  const grid = mk('div', 'flyers-grid');
  FLYERS.images.forEach((im, i) => {
    const fig = mk('figure', 'flyers-fig');
    const a = mk('a'); a.href = im.src; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = '크게 보기';
    const img = mk('img'); img.src = im.src; img.alt = im.alt || (FLYERS.title + ' ' + (i + 1)); img.loading = i === 0 ? 'eager' : 'lazy';
    a.append(img); fig.append(a);
    grid.append(fig);
  });
  box.append(grid);
  return box;
}
