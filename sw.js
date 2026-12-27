/* Can't Let Go 연습장 — 오프라인용 서비스 워커
   앱 셸과 악보 PNG를 모두 캐시해서 피아노 옆에서 인터넷 없이도 열리게 합니다.
   파일을 고쳤을 때는 아래 CACHE 이름의 버전(v1 → v2)을 올려 주세요. */
var CACHE = 'clg-piano-v1';
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './sheets/p1_m01-05.png',
  './sheets/p1_m06-10.png',
  './sheets/p1_m11-15.png',
  './sheets/p1_m16.png',
  './sheets/p1_m17.png',
  './sheets/p1_m18-20.png',
  './sheets/p1_m21-25.png',
  './sheets/p1_m26-30.png',
  './sheets/p2_m31-33.png',
  './sheets/p2_m34-35.png',
  './sheets/p2_m36-40.png',
  './sheets/p2_m41-45.png',
  './sheets/p2_m46-49.png',
  './sheets/p2_m50.png',
  './sheets/p2_m51-54.png',
  './sheets/p2_m55-58.png'
];

self.addEventListener('install', function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch(err){ return; }
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function(hit){
      if (hit) return hit;
      return fetch(req).then(function(res){
        if (res && res.ok){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return res;
      }).catch(function(){
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
