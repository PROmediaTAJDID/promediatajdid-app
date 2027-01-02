// Service worker: app terbuka pantas & boleh digunakan walaupun internet lemah. Video tetap perlukan internet.
// Notifikasi push OneSignal (video & siaran live baru) dikendalikan oleh skrip ini.
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch { /* luar talian */ }
const CACHE = 'pt-shell-v96';
const DATA = 'pt-data-v1';
const FONT = 'pt-font-v1'; // font Arab zikir (0.8 MB): dimuat turun sekali sahaja, kekal walaupun versi app bertukar
const SHELL = ['./', './index.html', './pasang.html', './styles.css', './intro.js', './i18n.js', './app.js', './solat-id.js', './solat.js', './zikir.js', './kiblat.js', './slide.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/logo.png', './icons/donate-qr-duitnow.png'];
// Senarai besar & ikon: terus guna simpanan dalam telefon, kemas kini di latar belakang hanya jika isinya berubah.
const BIG = /\/data\/(semua|klip|live|penuh|views|playlists|posts|spotify|spotify-semua)\.json$|\/data\/playlist\/|\/icons\/[^/]+\.(png|webp)$/;
// Kerap berubah tetapi tidak mendesak (post terkini datang dari Worker): paling kerap 6 jam sekali.
// views.json tiada di sini: pelayan sendiri hanya mengemas kininya ~6 jam sekali, dan cap jari ver.json sudah
// menghalang muat turun semula. Dulu jeda 6 jam di sini + di pelayan menyebabkan tontonan klip baru lewat 12-18 jam.
const SLOW = /\/data\/posts\.json$/;
const GAP = 6 * 3600e3;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
  e.waitUntil(simpanFont().catch(() => {})); // semasa pemasangan: versi lama terus berjalan sehingga siap
});
// Font zikir disimpan awal supaya zikir nampak betul tanpa internet. Jika gagal, ia dimuat turun apabila zikir dibuka.
async function simpanFont() {
  const c = await caches.open(FONT), u = new URL('./fonts/madina.woff2', self.registration.scope).href;
  if (!(await c.match(u))) await c.add(u);
}

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== DATA && k !== FONT && k !== 'pt-state').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const keyOf = (req) => { const u = new URL(req.url); u.search = ''; return u.href; };
// Kod app: sentiasa semak dengan pelayan (GitHub Pages benarkan cache 10 minit), supaya versi baru terus sampai.
function fromNet(req, cacheName) {
  return fetch(req, cacheName === CACHE ? { cache: 'no-cache' } : undefined).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(cacheName).then((c) => c.put(keyOf(req), copy)); }
    return res;
  });
}
// data/ver.json: cap jari isi setiap fail (scripts/cap-versi.mjs). GitHub Pages menukar ETag semua fail pada setiap
// terbitan, jadi tanpa semakan ini telefon memuat turun semula senarai yang tidak berubah.
let verP = null, verAt = 0;
// segar (pengguna tarik skrin): baca semula ver.json walaupun baru dibaca, kecuali dalam 3 saat (satu tarikan = beberapa fail).
function ver(segar) {
  if (!verP || Date.now() - verAt > (segar ? 3e3 : 60e3)) {
    verAt = Date.now();
    verP = fetch(new URL('./data/ver.json', self.registration.scope).href, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  return verP;
}
async function same(req, hit, segar) {
  try {
    const path = new URL(req.url).pathname;
    const age = Date.now() - Date.parse(hit.headers.get('date'));
    if (SLOW.test(path) && age >= 0 && age < GAP) return true;
    const want = (await ver(segar))?.f?.[path.slice(new URL(self.registration.scope).pathname.length)];
    if (!want) return false;
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await hit.arrayBuffer()));
    return [...h.slice(0, 6)].map((x) => x.toString(16).padStart(2, '0')).join('') === want;
  } catch { return false; } // ragu-ragu: muat turun seperti biasa
}
// Muat turun di latar belakang: tunggu sehingga siap disimpan, supaya tidak perlu diulang.
async function refresh(req, cacheName) {
  const res = await fetch(req);
  if (res.ok) await (await caches.open(cacheName)).put(keyOf(req), res);
}
const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // YouTube & gambar terus ke internet
  if (/\/fonts\/[^/]+\.woff2$/.test(url.pathname)) { // simpanan dahulu; font baru = nama fail baru
    e.respondWith(caches.open(FONT).then((c) => c.match(keyOf(e.request))).then((hit) => hit || fromNet(e.request, FONT)));
    return;
  }
  if (BIG.test(url.pathname)) {
    // stale-while-revalidate
    const name = /\/data\/|\/icons\/intro/.test(url.pathname) ? DATA : CACHE; // gambar intro kekal walaupun versi app bertukar
    // Pengguna menarik skrin untuk muat semula: tunggu data baru (maks 8 saat); senarai yang tidak berubah tidak dimuat turun semula.
    if (url.searchParams.has('segar')) {
      const job = caches.open(name).then((c) => c.match(keyOf(e.request))).then(async (hit) => {
        if (!hit) return fromNet(e.request, name);
        const upd = same(e.request, hit.clone(), true).then(async (ok) => {
          if (ok) return null;
          const res = await fetch(e.request);
          if (!res.ok) return null;
          await (await caches.open(name)).put(keyOf(e.request), res.clone());
          return res;
        }).catch(() => null);
        e.waitUntil(upd);
        return (await Promise.race([upd, timeout(8000).catch(() => null)])) || hit;
      });
      e.respondWith(job);
      return;
    }
    e.respondWith(caches.open(name).then((c) => c.match(keyOf(e.request))).then((hit) => {
      if (!hit) return fromNet(e.request, name);
      const copy = hit.clone();
      e.waitUntil(same(e.request, copy).then((ok) => (ok ? null : refresh(e.request, name))).catch(() => {}));
      return hit;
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
