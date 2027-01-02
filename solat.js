/* Waktu solat ikut zon JAKIM. Data dari api.waktusolat.app (salinan takwim rasmi e-Solat JAKIM).
   Singapura (MUIS) dan Brunei (KHEU): jadual rasmi disimpan dalam data/solat/, perlu ditambah setiap tahun.
   Indonesia: dikira dalam telefon (solat-id.js), zonnya dalam data/zon-id.json dan pada zon pengguna: z.p = [lat, lon, tz, tinggi]. */
window.Solat = (() => {
  const TZ = 'Asia/Kuala_Lumpur';
  const API = 'https://api.waktusolat.app';
  const DEFAULT = { code: 'WLY01', name: 'Kuala Lumpur, Putrajaya', state: 'Wilayah Persekutuan' };
  // Zon luar Malaysia: waktunya dari fail kita sendiri, bukan API.
  const LUAR = [
    { code: 'SGP01', state: 'Singapura', name: 'Singapura' },
    { code: 'BRN01', state: 'Brunei', name: 'Brunei-Muara, Temburong' },
    { code: 'BRN02', state: 'Brunei', name: 'Tutong' },
    { code: 'BRN03', state: 'Brunei', name: 'Belait' }
  ];
  const luar = (code) => LUAR.some((z) => z.code === code);
  const indo = (code) => /^IDN\d{4}$/.test(code || '');
  // Notifikasi solat & widget app Android: Singapura/Brunei mulai 2.1.21, Indonesia mulai 2.1.22.
  const appLama = (code) => {
    let v = '';
    try { v = window.PTNative ? window.PTNative.appVersion?.() || '2.1.8' : ''; } catch { /* bukan app Android */ }
    const n = v.split('.').map(Number);
    return n.length === 3 && n.every(Number.isFinite) && n[0] * 1e6 + n[1] * 1e3 + n[2] < (indo(code) ? 2001022 : luar(code) ? 2001021 : 0);
  };
  const FIVE = [['fajr', 'Subuh'], ['dhuhr', 'Zohor'], ['asr', 'Asar'], ['maghrib', 'Maghrib'], ['isha', 'Isyak']];
  const HIJRI = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban', 'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah'];

  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('pt.' + k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem('pt.' + k, JSON.stringify(v)); } catch { /* storan penuh */ } };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const zone = () => get('zone', DEFAULT);
  // Zon waktu jam ikut zon solat: Malaysia, Singapura, Brunei sama; Indonesia WIB, WITA atau WIT.
  const tz = (z = zone()) => (z.p && SolatID.TZ[z.p[2]]) || TZ;
  const ymd = (z) => new Intl.DateTimeFormat('en-CA', { timeZone: tz(z) }).format(new Date());
  const hm = (sec) => new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz() })
    .format(new Date(sec * 1000)).replace(/\s?[ap]m$/i, '');

  function hijri(s) {
    const m = String(s || '').match(/^(\d+)-(\d+)-(\d+)$/);
    return m ? `${Number(m[3])} ${HIJRI[Number(m[2]) - 1] || ''} ${m[1]}H` : '';
  }
  // Kod Indonesia panjang dan tidak dikenali pengguna: tunjuk provinsi.
  const label = (z) => (indo(z.code) ? z.state : z.code);
  const greet = () => 'Assalamualaikum';

  // Takwim sebulan, disimpan dalam telefon supaya terus keluar walaupun internet lemah.
  const pending = new Map();
  async function month({ code, p }, y, m) {
    if (indo(code)) return SolatID.month(p, y, m).map(({ day, hijri: h, ...t }) => ({ d: day, h, ...t }));
    const key = `solat.${code}.${y}-${m}`;
    const cached = get(key, null);
    if (cached) return cached;
    const k = key;
    if (!pending.has(k)) {
      pending.set(k, fetch(luar(code) ? `data/solat/${code}/${y}-${m}.json` : `${API}/v2/solat/${code}?year=${y}&month=${m}`)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then((j) => {
          const days = (j.prayers || []).map((p) => ({ d: p.day, h: p.hijri, imsak: p.imsak, fajr: p.fajr, syuruk: p.syuruk, dhuha: p.dhuha, dhuhr: p.dhuhr, asr: p.asr, maghrib: p.maghrib, isha: p.isha }));
          if (days.length) {
            // buang takwim zon lain supaya storan tidak penuh
            const stale = [];
            for (let i = 0; i < localStorage.length; i++) {
              const old = localStorage.key(i);
              if (old && old.startsWith('pt.solat.') && !old.startsWith(`pt.solat.${code}.`)) stale.push(old);
            }
            stale.forEach((o) => localStorage.removeItem(o));
            set(key, days);
          }
          return days;
        })
        .finally(() => pending.delete(k)));
    }
    return pending.get(k);
  }

  async function days() {
    const z = zone();
    const [y, m, d] = ymd(z).split('-').map(Number);
    const list = await month(z, y, m);
    const today = list.find((x) => x.d === d);
    let tomorrow = list.find((x) => x.d === d + 1);
    if (!tomorrow) {
      const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
      try { tomorrow = (await month(z, ny, nm)).find((x) => x.d === 1); } catch { /* esok belum ada */ }
    }
    return { z, today, tomorrow };
  }

  function nextPrayer(today, tomorrow) {
    const now = Date.now() / 1000;
    for (const [k, label] of FIVE) if (today[k] > now) return { k, label, at: today[k], day: 'today' };
    if (tomorrow) return { k: 'fajr', label: 'Subuh', at: tomorrow.fajr, day: 'tomorrow' };
    return null;
  }
  function countdown(at) {
    const s = Math.max(0, Math.round(at - Date.now() / 1000));
    const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60), se = s % 60;
    return (h ? `${h}j ` : '') + `${mi}m ${String(se).padStart(2, '0')}s`;
  }

  const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>';
  const clock = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

  function shell() {
    return '<section class="solat" id="solat" aria-label="Waktu solat"><p class="solat-load">Memuatkan waktu solat…</p></section>';
  }

  function cardHTML({ z, today, tomorrow }) {
    const nx = nextPrayer(today, tomorrow);
    const chips = FIVE.map(([k, label]) => {
      const on = nx && nx.day === 'today' && nx.k === k;
      return `<li class="${on ? 'on' : ''}"${on ? ' aria-current="true"' : ''}><span>${label}</span><b>${hm(today[k])}</b></li>`;
    }).join('');
    return `<div class="solat-top">
        <div class="solat-greet">${greet()} · ${esc(hijri(today.h))}</div>
        <a class="solat-zone-btn" href="#zon">Tukar zon</a>
      </div>
      <a class="solat-loc" href="#zon">${pin}<span><b>${esc(z.name)}</b><small>${esc(label(z))}</small></span></a>
      ${nx ? `<div class="solat-next">
        <div><span class="dot" aria-hidden="true"></span><span class="lbl">${nx.label}${nx.day === 'tomorrow' ? ' esok' : ''}</span><span class="tm">${hm(nx.at)}</span></div>
        <div class="cd" role="timer" aria-label="Masa berbaki">${clock}<span id="solat-cd" data-at="${nx.at}">${countdown(nx.at)}</span></div>
      </div>` : ''}
      <ul class="solat-five">${chips}</ul>
      <p class="solat-extra">Syuruk <b>${hm(today.syuruk)}</b>${today.dhuha ? ` · Dhuha <b>${hm(today.dhuha)}</b>` : ''}</p>
      ${appLama(z.code) ? '<p class="solat-extra">Kemas kini app di Play Store supaya notifikasi solat dan widget ikut zon ini.</p>' : ''}`;
  }

  async function fill() {
    const el = document.getElementById('solat');
    if (!el) return;
    try {
      const d = await days();
      if (!d.today) throw new Error('tiada data');
      const el2 = document.getElementById('solat');
      if (el2) el2.innerHTML = cardHTML(d);
    } catch {
      const el2 = document.getElementById('solat');
      if (el2) el2.innerHTML = `<p class="solat-load">Waktu solat tidak dapat dimuatkan. Semak sambungan internet. <a href="#zon">Tukar zon</a></p>`;
    }
  }

  // Detik kiraan setiap saat; bila waktu masuk, kad dikira semula.
  setInterval(() => {
    const cd = document.getElementById('solat-cd');
    if (!cd || document.hidden) return;
    const at = Number(cd.dataset.at);
    if (Date.now() / 1000 >= at) fill(); else cd.textContent = countdown(at);
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fill(); });

  // ---------- pilih zon ----------
  let zonesCache = null;
  async function zones() {
    if (zonesCache) return zonesCache;
    const c = get('zones', null);
    if (c && c.at > Date.now() - 30 * 86400e3) return (zonesCache = [...c.list, ...LUAR]);
    const r = await fetch(`${API}/zones`);
    if (!r.ok) throw new Error(r.status);
    const list = (await r.json()).map((x) => ({ code: x.jakimCode, state: x.negeri, name: x.daerah }));
    set('zones', { at: Date.now(), list });
    return (zonesCache = [...list, ...LUAR]);
  }
  let indoP = null;
  const indoList = () => indoP ||= fetch('data/zon-id.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((j) => j.zon.map(([code, name, p, ...q]) => ({ code, name, state: j.prov[p], p: q })))
    .catch((e) => { indoP = null; throw e; });
  // Koordinat atau nama zon Indonesia dibetulkan dalam senarai: kemas kini zon yang pengguna sudah simpan.
  async function segar() {
    const z = zone();
    if (!indo(z.code)) return;
    try {
      const n = (await indoList()).find((x) => x.code === z.code);
      if (n && zone().code === z.code && JSON.stringify([n.name, n.state, n.p]) !== JSON.stringify([z.name, z.state, z.p])) { use(n); fill(); }
    } catch { /* luar talian: guna yang disimpan */ }
  }
  function use(z) { set('zone', z); window.PTSync?.(); window.PTOSSync?.(); window.dispatchEvent(new Event('pt-zone')); }
  function choose(z) { location.hash = '#utama'; use(z); }
  // Kesan lokasi automatik: zon disemak setiap kali app dibuka (tiada jejak lokasi semasa app ditutup).
  const auto = () => get('zonAuto', false) === true;
  const nowHTML = (z) => `<b>${esc(label(z))}</b> · ${esc(z.name)}`;

  function zonePage() {
    const z = zone();
    return `<div class="stack">
      <a class="back" href="#utama"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Utama</a>
      <h1 class="h-page caps">Zon waktu solat</h1>
      <p class="muted" style="margin:0">Sekarang: <span id="zon-now">${nowHTML(z)}</span></p>
      <button type="button" class="btn" data-act="zon-gps">${pin}Guna lokasi saya</button>
      <section class="set-card"><label class="sw-row"><span><b>Kesan lokasi automatik</b><small>Zon dikemas kini sendiri setiap kali app dibuka</small></span>
        <input type="checkbox" role="switch" class="switch" id="zon-auto"${auto() ? ' checked' : ''}></label></section>
      <p class="muted" id="zon-msg" role="status" style="margin:0">${loud ? FINDING : ''}</p>
      <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input id="zon-q" type="search" placeholder="Cari daerah atau negeri" autocomplete="off" aria-label="Cari zon"></label>
      <div id="zon-list"><p class="muted">Memuatkan senarai zon…</p></div>
      <p class="foot">Waktu solat ikut takwim rasmi JAKIM (Malaysia), MUIS (Singapura) dan KHEU (Brunei). Indonesia dikira ikut kaedah Kementerian Agama RI.</p>
    </div>`;
  }
  async function zoneList(q = '') {
    const box = document.getElementById('zon-list');
    if (!box) return;
    try {
      const [all, id] = await Promise.all([zones(), indoList().catch(() => [])]);
      const s = q.trim().toLowerCase();
      const ada = (x) => !s || `${x.state} ${x.name} ${x.code}${indo(x.code) ? ' indonesia' : ''}`.toLowerCase().includes(s);
      const list = all.filter(ada), idl = id.filter(ada);
      const groups = new Map();
      for (const x of list) { if (!groups.has(x.state)) groups.set(x.state, []); groups.get(x.state).push(x); }
      const cur = zone().code;
      // Indonesia: 514 kabupaten/kota, dilipat ikut provinsi supaya senarai tidak panjang.
      const prov = new Map();
      for (const x of idl) { if (!prov.has(x.state)) prov.set(x.state, []); prov.get(x.state).push(x); }
      const buka = s && idl.length <= 60;
      const indoHTML = prov.size ? `<section class="sec"><h2 class="h-sec">Indonesia</h2><div class="zones">${[...prov].map(([st, xs]) =>
        `<details class="zprov"${buka || xs.some((x) => x.code === cur) ? ' open' : ''}><summary>${esc(st)}<small>${xs.length}</small></summary><div class="zones">${xs.map((x) =>
        `<button type="button" class="zone id${x.code === cur ? ' on' : ''}" data-act="zon-pick" data-code="${esc(x.code)}"><span>${esc(x.name)}</span></button>`).join('')}</div></details>`).join('')}</div></section>` : '';
      box.innerHTML = list.length || idl.length ? [...groups].map(([st, xs]) => `<section class="sec"><h2 class="h-sec">${esc(st)}</h2><div class="zones">${xs.map((x) =>
        `<button type="button" class="zone${x.code === cur ? ' on' : ''}" data-act="zon-pick" data-code="${esc(x.code)}"><b>${esc(x.code)}</b><span>${esc(x.name)}</span></button>`).join('')}</div></section>`).join('') + indoHTML
        : '<p class="empty">Tiada zon sepadan.</p>';
    } catch {
      box.innerHTML = '<p class="empty">Senarai zon tidak dapat dimuatkan. Semak sambungan internet.</p>';
    }
  }
  const byCode = async (code) => {
    if (indo(code)) return (await indoList()).find((z) => z.code === code) || null;
    const x = LUAR.find((z) => z.code === code) || (await zones()).find((z) => z.code === code);
    return x ? { code: x.code, name: x.name, state: x.state } : null;
  };
  // Pilih sendiri dari senarai: matikan auto supaya pilihan ini tidak ditukar semula.
  async function pick(code) {
    const z = await byCode(code);
    if (z) { ask++; set('zonAuto', false); choose(z); }
  }
  const say = (t) => { const msg = document.getElementById('zon-msg'); if (msg) msg.textContent = t; };
  const FINDING = 'Mencari lokasi. Ini boleh ambil beberapa minit. Anda boleh terus guna app.';
  // Lokasi semasa -> zon. Gagal: ralat dengan mesej untuk pengguna (denied = kebenaran ditolak).
  const fail = (text, denied) => Object.assign(new Error(text), { denied: !!denied });
  // Android memberi lokasi baharu kepada app berkebenaran anggaran paling kerap 10 minit sekali: permintaan tidak ditolak,
  // cuma lambat dijawab. Jadi tunggu di belakang tabir selagi app dibuka.
  const WAIT = 10 * 60e3;
  const DENIED = 'Akses lokasi tidak dibenarkan. Pilih zon dari senarai.';
  // App Android 2.1.16+ (belum diterbitkan): lokasi terakhir yang telefon sudah simpan. Jawapan: { lat, lon, age (saat) } atau null.
  let lastWait = [];
  function onLoc(val) {
    let p = null;
    try { p = JSON.parse(val); } catch { /* none / denied */ }
    const all = lastWait; lastWait = [];
    for (const w of all) w(val === 'denied' ? 'denied' : p && isFinite(p.lat) && isFinite(p.lon) ? p : null);
  }
  const lastKnown = () => new Promise((res) => {
    if (typeof window.PTNative?.lastLocation !== 'function') { res(null); return; }
    lastWait.push(res);
    if (lastWait.length === 1) window.PTNative.lastLocation();
  });
  const fresh = (timeout) => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(
    (p) => ok({ lat: p.coords.latitude, lon: p.coords.longitude }),
    (e) => no(e.code === 1 ? fail(DENIED, true) : fail('Lokasi tidak dapat dikesan. Cuba lagi atau pilih zon dari senarai.')),
    { timeout, maximumAge: 600000 }));
  async function position() {
    const last = await lastKnown();
    if (last === 'denied') throw fail(DENIED, true);
    if (last && last.age <= 30 * 60) return last;
    if (!navigator.geolocation) throw fail('Telefon ini tidak menyokong lokasi. Pilih zon dari senarai.', true);
    // Lokasi simpanan agak lama: cuba dapatkan yang baharu sekejap, kemudian guna simpanan (paling lama 6 jam).
    const ok = last && last.age <= 6 * 3600;
    try { return await fresh(ok ? 15000 : WAIT); } catch (e) { if (ok && !e.denied) return last; throw e; }
  }
  // Titik yang API sahkan bukan dalam mana-mana zon JAKIM: Singapura atau Brunei? (sempadan dengan Johor & Sarawak
  // sudah ditentukan oleh API). Garis Tutong dipermudah daripada peta daerah, dipanjangkan ke laut.
  const TUTONG = [[114.86, 4.32], [114.89, 4.42], [114.84, 4.45], [114.83, 4.64], [114.77, 4.79], [114.8, 4.86], [114.8, 4.93], [114.7, 5.1], [114.4, 4.95], [114.52, 4.71], [114.53, 4.67], [114.76, 4.36], [114.81, 4.32]];
  function zonLuar({ lat, lon }) {
    if (lat > 1.195 && lat < 1.48 && lon > 103.58 && lon < 104.1) return 'SGP01';
    if (lat < 3.95 || lat > 5.15 || lon < 114 || lon > 115.45) return null;
    let di = false;
    for (let i = 0, j = TUTONG.length - 1; i < TUTONG.length; j = i++) {
      const [xi, yi] = TUTONG[i], [xj, yj] = TUTONG[j];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) di = !di;
    }
    if (di) return 'BRN02';
    return lon < 114.53 || (lat < 4.72 && lon < 114.87) ? 'BRN03' : 'BRN01';
  }
  // Indonesia: bandar rujukan terdekat dalam zon waktu yang sama dengan jam telefon.
  async function zonIndo(p) {
    const list = await indoList();
    const z = SolatID.near(list.map((x) => [x.code, 0, 0, ...x.p]), p, -new Date().getTimezoneOffset() / 60);
    return z && list.find((x) => x.code === z[0]);
  }
  async function locate() {
    const p = await position();
    let z = null;
    try {
      const r = await fetch(`${API}/zones/${p.lat.toFixed(4)}/${p.lon.toFixed(4)}`);
      const j = await r.json();
      if (r.ok) z = await byCode(j.zone);
      else if (/no zone/i.test(j.error || '')) { const k = zonLuar(p); z = k ? await byCode(k) : await zonIndo(p); }
    } catch { /* mesej di bawah */ }
    if (!z) throw fail('Lokasi di luar Malaysia, Singapura, Brunei dan Indonesia, atau tidak dapat disemak. Pilih zon dari senarai.');
    return z;
  }
  let ask = 0; // permintaan lama terbatal jika pengguna pilih zon sendiri, tekan semula atau ubah togol
  async function gps() {
    const id = ++ask;
    say(FINDING);
    try {
      const z = await locate();
      if (id !== ask) return;
      if (document.getElementById('zon-msg')) choose(z);
      else { use(z); fill(); } // sudah buka halaman lain: tukar zon tanpa pindah halaman
    } catch (e) { if (id === ask) say(e.message); }
  }
  // Semakan auto: zon lama kekal jika lokasi gagal; kebenaran ditolak -> togol dimatikan.
  let checking = null, checkedAt = 0, loud = false; // loud: pengguna menunggu jawapan di halaman zon
  function autoCheck(force) {
    if (!auto() || (!force && Date.now() - checkedAt < 5 * 60e3)) return Promise.resolve();
    if (force) loud = true;
    return checking ||= locate().then((z) => {
      if (!auto()) return; // dimatikan atau zon dipilih sendiri semasa lokasi dicari
      checkedAt = Date.now();
      if (get('zone', null)?.code !== z.code) {
        use(z);
        fill();
        const el = document.getElementById('zon-now');
        if (el) { el.innerHTML = nowHTML(z); zoneList(document.getElementById('zon-q')?.value || ''); }
      }
      if (loud) say('Zon sudah ikut lokasi semasa.');
    }).catch((e) => {
      if (!auto()) return;
      if (e.denied) { set('zonAuto', false); const c = document.getElementById('zon-auto'); if (c) c.checked = false; }
      if (loud || e.denied) say(e.message);
    }).finally(() => { checking = null; loud = false; });
  }
  function setAuto(on) {
    ask++;
    set('zonAuto', on);
    say(on ? FINDING : '');
    if (on) autoCheck(true); else loud = false;
  }

  // Zon untuk app Android. zc: kiraan Indonesia. App lama tidak kenal zon Indonesia dan akan terus guna zon lama:
  // beri kod kosong supaya ia tidak memberi waktu yang salah (tiada notifikasi sehingga app dikemas kini).
  function native(lama) {
    const z = zone(), id = indo(z.code);
    return { zone: id && (lama || appLama(z.code)) ? 'IDN00' : z.code || '', zn: z.name || '', zs: z.state || '', zc: id ? SolatID.pack(z.p) : '' };
  }
  setTimeout(segar, 4000);

  return { tz, native, shell, fill, zonePage, zoneList, pick, gps, setAuto, autoCheck, onLoc, days, nextPrayer, hm, zone };
})();
