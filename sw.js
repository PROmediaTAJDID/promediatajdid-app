// Service worker: app terbuka pantas & boleh digunakan walaupun internet lemah. Video tetap perlukan internet.
// Notifikasi push OneSignal (video & siaran live baru) dikendalikan oleh skrip ini.
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch { /* luar talian */ }
const CACHE = 'pt-shell-v70';
const DATA = 'pt-data-v1';
const SHELL = ['./', './index.html', './styles.css', './i18n.js', './app.js', './solat.js', './zikir.js', './kiblat.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/logo.png', './icons/donate-qr-duitnow.png'];
// Senarai besar: terus guna simpanan dalam telefon, kemas kini di latar belakang.
const BIG = /\/data\/(semua|klip|live|penuh|views|playlists|posts|spotify|spotify-semua)\.json$|\/data\/playlist\//;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== DATA && k !== 'pt-state').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const keyOf = (req) => { const u = new URL(req.url); u.search = ''; return u.href; };
// Kod app: sentiasa semak dengan pelayan (GitHub Pages benarkan cache 10 minit), supaya versi baru terus sampai.
function fromNet(req, cacheName) {
  return fetch(req, cacheName === CACHE ? { cache: 'no-cache' } : undefined).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(cacheName).then((c) => c.put(keyOf(req), copy)); }
    return res;
  });
}
const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // YouTube & gambar terus ke internet
  if (BIG.test(url.pathname)) {
    // stale-while-revalidate
    e.respondWith(caches.open(DATA).then((c) => c.match(keyOf(e.request))).then((hit) => {
      const net = fromNet(e.request, DATA).catch(() => hit);
      if (hit) { e.waitUntil(net); return hit; }
      return net;
    }));
    return;
  }
  // Kod & videos.json: internet dahulu (maks 4 saat), kemudian simpanan.
  const cacheName = url.pathname.includes('/data/') ? DATA : CACHE;
  e.respondWith(
    Promise.race([fromNet(e.request, cacheName), timeout(4000)])
      .catch(() => caches.match(keyOf(e.request)).then((r) => r || caches.match(e.request, { ignoreSearch: true }))
        .then((r) => r || fromNet(e.request, cacheName))
        .catch(() => caches.match('./index.html')))
  );
});

// ---------- notifikasi ----------
self.addEventListener('notificationclick', (e) => {
  if (!e.notification.data?.pt) return; // notifikasi OneSignal dikendalikan oleh OneSignal
  e.notification.close();
  const target = new URL(e.notification.data?.url || './#utama', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { c.navigate(target).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(target);
  }));
});

// Semakan berkala di latar belakang (Chrome Android, app dipasang): video & siaran live baru.
async function stateGet(k, d) { try { const r = await (await caches.open('pt-state')).match('/__' + k); return r ? await r.json() : d; } catch { return d; } }
async function stateSet(k, v) { await (await caches.open('pt-state')).put('/__' + k, new Response(JSON.stringify(v))); }
async function checkNew() {
  const prefs = await stateGet('prefs', null);
  if (!prefs || (!prefs.video && !prefs.live) || (await stateGet('os', false))) return; // OneSignal sudah hantar
  const res = await fetch('./data/videos.json', { cache: 'no-cache' });
  if (!res.ok) return;
  const videos = ((await res.json()).videos || []).filter((v) => v && v.id);
  const seen = await stateGet('seen', null);
  const ids = videos.map((v) => v.id);
  if (!seen) { await stateSet('seen', ids); return; }
  const old = new Set(seen);
  const fresh = videos.filter((v) => !old.has(v.id));
  if (!fresh.length) return;
  await stateSet('seen', [...new Set([...ids, ...seen])].slice(0, 500));
  const pick = fresh.filter((v) => (v.live === 'none' ? prefs.video && (!v.published || Date.now() - Date.parse(v.published) < 3 * 86400e3) : prefs.live)).slice(0, 3);
  for (const v of pick) {
    const head = v.live === 'upcoming' ? 'Siaran langsung dijadualkan' : v.live === 'live' ? 'Sedang live sekarang' : v.live === 'recorded' ? 'Rakaman siaran langsung baru' : v.ch === 'short' ? 'Klip baru' : 'Kuliah baru';
    await self.registration.showNotification(head.toUpperCase(), { body: v.title, image: 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg', tag: 'pt-' + v.id, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { pt: true, url: v.live === 'none' || v.live === 'recorded' ? './#tonton/' + v.id : './#live' } });
  }
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'pt-new') e.waitUntil(checkNew().catch(() => {})); });
