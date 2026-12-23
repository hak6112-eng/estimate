// 새 판을 먼저 가져오고, 인터넷이 없거나 4초 넘게 걸리면 저장해 둔 판을 연다. 새 판은 다 받아지면 다음에 열 때 보인다.
const C = 'dongne-quote';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const saved = caches.match(req, { ignoreSearch: true });
  // GitHub Pages는 10분 동안 옛 파일을 기억하게 하므로 매번 다시 확인한다
  const net = fetch(req.url, { cache: 'no-cache' }).then(async r => {
    if (!r.ok) throw r;
    await (await caches.open(C)).put(req, r.clone());
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(saved.then(s => s
    ? Promise.race([net.catch(() => s), new Promise(done => setTimeout(done, 4000, s))])
    : net.catch(x => x instanceof Response ? x : Response.error())));
});
