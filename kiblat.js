// Arah kiblat (#kiblat): kompas yang berpusing ikut arah telefon, dengan penanda Kaabah pada sudut kiblat.
// Lokasi dari GPS telefon (disimpan dalam peranti sahaja), arah dari sensor kompas (deviceorientation).
window.Kiblat = (() => {
  const EN = () => window.I18N?.lang === 'en';
  const L = (ms, en) => (EN() ? en : ms);
  const KAABA = { lat: 21.422487, lon: 39.826206 };
  const KL = { lat: 3.139, lon: 101.6869 }; // anggaran jika lokasi tidak dapat dikesan
  const KEY = 'pt.kiblat.loc';
  const ALIGN = 5; // darjah: dikira "menghadap kiblat"

  const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
  function bearing(p) {
    const f1 = rad(p.lat), f2 = rad(KAABA.lat), dl = rad(KAABA.lon - p.lon);
    return (deg(Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl))) + 360) % 360;
  }
  function distance(p) {
    const a = Math.sin(rad(KAABA.lat - p.lat) / 2) ** 2 + Math.cos(rad(p.lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(rad(KAABA.lon - p.lon) / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const loc = () => saved() || { ...KL, approx: true };

  const KAABA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6.5v10.5l8 4 8-4V6.5z" fill="#111" stroke="#111"/><path d="M4 9.5l8 3.6 8-3.6" stroke="#D9A93A" stroke-width="2.2" fill="none"/><path d="M12 13.1V21" stroke="#3A3A3A" stroke-width="1"/></svg>';
  const ICON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m14.8 9.2-1.9 3.7-3.7 1.9 1.9-3.7z" fill="currentColor"/></svg>';
  const CHEV = '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>';
  const PIN = '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>';
  const fmt = (n, d = 0) => n.toLocaleString(EN() ? 'en-MY' : 'ms-MY', { maximumFractionDigits: d, minimumFractionDigits: d });

  function homeCard() {
    const s = saved();
    return `<a class="zk-home kb-home" href="#kiblat">
      <span class="zk-ic">${ICON}</span>
      <span class="zk-hb"><span class="zk-ht">${L('Arah Kiblat', 'Qibla Direction')}</span>
        <span class="zk-hs">${s ? L(`${fmt(bearing(s))}° dari utara`, `${fmt(bearing(s))}° from north`) : L('Kompas ke Kaabah', 'Compass to the Kaaba')}</span></span>
      <span class="zk-go">${CHEV}</span></a>`;
  }

  function rose() {
    let ticks = '';
    for (let a = 0; a < 360; a += 5) {
      const major = a % 30 === 0;
      ticks += `<line x1="100" y1="${major ? 9 : 11}" x2="100" y2="${major ? 19 : 15}" transform="rotate(${a} 100 100)" class="${major ? 'mj' : ''}"/>`;
    }
    const lbl = [['U', 'N', 0], ['T', 'E', 90], ['S', 'S', 180], ['B', 'W', 270]];
    return `<svg class="kb-ticks" viewBox="0 0 200 200" aria-hidden="true">${ticks}</svg>
      ${lbl.map(([m, e, a]) => `<span class="kb-lbl${a === 0 ? ' n' : ''}" style="--a:${a}"><i>${L(m, e)}</i></span>`).join('')}`;
  }

  function page() {
    const p = loc(), b = bearing(p);
    return `<div class="stack kb" id="kb">
      <div class="zk-head"><a class="zk-back" href="#utama" aria-label="${L('Kembali', 'Back')}">${BACK}</a>
        <div><h1 class="h-page">${L('Arah Kiblat', 'Qibla Direction')}</h1><p class="muted">${L('Kompas ke Kaabah, Makkah', 'Compass to the Kaaba, Makkah')}</p></div></div>
      <section class="kb-card">
        <p class="kb-status" id="kb-status" aria-live="polite">${L('Memulakan kompas…', 'Starting compass…')}</p>
        <div class="kb-dial" id="kb-dial" style="--rot:0;--q:${b.toFixed(1)}">
          <span class="kb-pointer" aria-hidden="true"></span>
          <div class="kb-rose">${rose()}
            <span class="kb-kaaba" title="Kaabah"><i>${KAABA_SVG}</i></span>
          </div>
          <span class="kb-dot" aria-hidden="true"></span>
        </div>
        <button type="button" class="btn" id="kb-perm" data-kb="perm" hidden>${L('Hidupkan kompas', 'Enable compass')}</button>
      </section>
      <div class="kb-stats">
        <div><span>${L('Arah kiblat', 'Qibla bearing')}</span><b id="kb-b">${fmt(b)}°</b></div>
        <div><span>${L('Jarak ke Kaabah', 'Distance to Kaaba')}</span><b id="kb-d">${fmt(distance(p))} km</b></div>
      </div>
      <p class="kb-loc muted" id="kb-loc">${p.approx ? L('Lokasi belum dikesan: menggunakan anggaran Kuala Lumpur.', 'Location not found yet: using Kuala Lumpur as an estimate.') : L(`Lokasi dikesan ${new Date(p.at).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' })}`, `Location found ${new Date(p.at).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })}`)}</p>
      <button type="button" class="btn ghost" data-kb="locate">${PIN}${L('Kesan semula lokasi', 'Detect location again')}</button>
      <p class="kb-tip">${L('Letakkan telefon mendatar, jauh daripada magnet atau besi. Jika arah tidak stabil, gerakkan telefon membentuk angka 8 untuk menentukur kompas.', 'Hold the phone flat, away from magnets or metal. If the direction is unstable, move the phone in a figure-8 to calibrate the compass.')}</p>
    </div>`;
  }

  // ---------- sensor ----------
  let on = false, granted = false, rot = 0, smooth = null, aligned = false, gotHeading = false, waitT = 0;
  const $ = (id) => document.getElementById(id);
  const screenAngle = () => (screen.orientation?.angle ?? window.orientation ?? 0) || 0;

  function status(text, cls) {
    const s = $('kb-status'); if (!s) return;
    s.textContent = text; s.className = 'kb-status' + (cls ? ' ' + cls : '');
  }

  function setHeading(h) {
    const dial = $('kb-dial'); if (!dial) return;
    h = (h + screenAngle() + 360) % 360;
    // lancarkan bacaan sensor (purata vektor supaya 359° -> 0° tidak melompat)
    const v = [Math.cos(rad(h)), Math.sin(rad(h))];
    smooth = smooth ? [smooth[0] * 0.75 + v[0] * 0.25, smooth[1] * 0.75 + v[1] * 0.25] : v;
    const hs = (deg(Math.atan2(smooth[1], smooth[0])) + 360) % 360;
    const prev = ((rot % 360) + 360) % 360;
    rot += ((hs - prev + 540) % 360) - 180; // pusing ikut jalan terdekat
    dial.style.setProperty('--rot', rot.toFixed(1));
    gotHeading = true;
    const diff = Math.abs(((hs - bearing(loc()) + 540) % 360) - 180);
    const now = diff <= ALIGN;
    dial.classList.toggle('ok', now);
    if (now) status(L('Anda menghadap kiblat ✓', 'You are facing the Qibla ✓'), 'ok');
    else status(L(`Pusing ${fmt(diff)}° ke ${((bearing(loc()) - hs + 360) % 360) < 180 ? 'kanan' : 'kiri'}`, `Turn ${fmt(diff)}° ${((bearing(loc()) - hs + 360) % 360) < 180 ? 'right' : 'left'}`));
    if (now && !aligned) { try { navigator.vibrate?.([25, 60, 25]); } catch { /* tiada getaran */ } }
    aligned = now;
  }

  function onAbs(e) { if (e.alpha != null) setHeading(360 - e.alpha); }
  function onRel(e) {
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) setHeading(e.webkitCompassHeading); // iPhone
    else if (e.absolute && e.alpha != null) setHeading(360 - e.alpha);
  }

  function start() {
    if (on) return;
    on = true; gotHeading = false; smooth = null; aligned = false;
    if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', onAbs);
    window.addEventListener('deviceorientation', onRel);
    clearTimeout(waitT);
    waitT = setTimeout(() => {
      if (gotHeading || !$('kb')) return;
      status(L(`Kompas tidak dikesan pada peranti ini. Hadapkan bahagian atas telefon ke ${fmt(bearing(loc()))}° dari utara.`, `No compass found on this device. Point the top of the phone ${fmt(bearing(loc()))}° from north.`), 'warn');
    }, 3000);
  }
  function stop() {
    if (!on) return;
    on = false; clearTimeout(waitT);
    window.removeEventListener('deviceorientationabsolute', onAbs);
    window.removeEventListener('deviceorientation', onRel);
  }

  function needsPermission() { return typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'; }

  function refresh() {
    const p = loc(), dial = $('kb-dial');
    if (dial) dial.style.setProperty('--q', bearing(p).toFixed(1));
    if ($('kb-b')) $('kb-b').textContent = `${fmt(bearing(p))}°`;
    if ($('kb-d')) $('kb-d').textContent = `${fmt(distance(p))} km`;
  }

  function locate(force) {
    const m = $('kb-loc');
    if (!navigator.geolocation) { if (m) m.textContent = L('Telefon ini tidak menyokong lokasi: menggunakan anggaran Kuala Lumpur.', 'Location is not supported: using Kuala Lumpur as an estimate.'); return; }
    if (m) m.textContent = L('Mengesan lokasi…', 'Finding location…');
    navigator.geolocation.getCurrentPosition((pos) => {
      const p = { lat: +pos.coords.latitude.toFixed(4), lon: +pos.coords.longitude.toFixed(4), at: Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* simpanan penuh */ }
      if ($('kb-loc')) $('kb-loc').textContent = L('Lokasi dikesan sekarang', 'Location found just now');
      refresh();
    }, (err) => {
      const why = err && err.code === 1
        ? L('Akses lokasi tidak dibenarkan', 'Location access denied')
        : L('Lokasi tidak dapat dikesan (pastikan lokasi telefon dihidupkan)', 'Could not get location (make sure location is turned on)');
      if ($('kb-loc')) $('kb-loc').textContent = saved()
        ? why + L(': menggunakan lokasi terakhir.', ': using the last known location.')
        : why + L(': menggunakan anggaran Kuala Lumpur.', ': using Kuala Lumpur as an estimate.');
    }, { enableHighAccuracy: false, timeout: 20000, maximumAge: force ? 0 : 6 * 3600 * 1000 });
  }

  function after(r) {
    if (r !== 'kiblat') { stop(); return; }
    if (needsPermission() && !granted) {
      $('kb-perm').hidden = false;
      status(L('Tekan "Hidupkan kompas" untuk mula.', 'Tap "Enable compass" to start.'));
    } else start();
    const s = saved();
    if (!s || Date.now() - s.at > 6 * 3600 * 1000) locate(false);
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kb]');
    if (!b) return;
    if (b.dataset.kb === 'locate') locate(true);
    else if (b.dataset.kb === 'perm') {
      DeviceOrientationEvent.requestPermission().then((res) => {
        if (res === 'granted') { granted = true; b.hidden = true; status(L('Memulakan kompas…', 'Starting compass…')); start(); }
        else status(L('Akses kompas tidak dibenarkan.', 'Compass access was denied.'), 'warn');
      }).catch(() => status(L('Akses kompas tidak dibenarkan.', 'Compass access was denied.'), 'warn'));
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (location.hash === '#kiblat' && (granted || !needsPermission())) start(); });

  return { homeCard, page, after, bearing, distance };
})();
