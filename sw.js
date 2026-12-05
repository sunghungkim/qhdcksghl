/* 서비스 워커 (앱 설치용). 일부러 아주 단순하게 만들었습니다:
   - 평소에는 항상 인터넷에서 새로 받아 오므로, 홈페이지를 고치면 앱에도 바로 반영됩니다. (저장해 둔 옛 화면이 남지 않음)
   - 인터넷이 끊겼을 때 화면을 열면 offline.html("인터넷 연결을 확인해 주세요")만 보여 줍니다.
   파일 내용을 바꾸면 아래 VERSION 숫자를 올려 주세요. */
const VERSION = 'v1';
const CACHE = 'bong-offline-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/offline.html', '/images/icons/icon-192.png'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return; // 페이지 이동만 처리, 나머지(사진·API 등)는 브라우저가 평소처럼
  e.respondWith(fetch(req).catch(() => caches.match('/offline.html')));
});
