/* App PROmediaTAJDID — tiada build step, terus hos di GitHub Pages. */
{
  const TZ = 'Asia/Kuala_Lumpur';
  const LOC = window.I18N?.loc || 'ms-MY';
  const EN = window.I18N?.lang === 'en';
  const view = document.getElementById('view');
  const S = { data: null, videos: [], byId: new Map(), series: [], lib: { q: '', filter: 'semua', shown: 60 }, klipFilter: 'semua', klipQ: '', postQ: '', klip: null, klipShown: 60, liveQ: '', liveArc: [], liveAll: null, liveShown: 60, liveFilter: 'semua', penuh: null, pls: null, plQ: '', pl: new Map(), views: null, lastTab: null };
  let player = null;
  let tick = null;

  // ---------- simpanan dalam telefon ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('pt.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('pt.' + k, JSON.stringify(v)); } catch { /* storan penuh / disekat */ } }
  };
  // App Android v2 (azan native & widget): LauncherActivity menambah ?app=2 pada URL pertama.
  (() => {
    const q = new URLSearchParams(location.search).get('app');
    if (!q) return;
    try { sessionStorage.setItem('pt.app', q); } catch { /* disekat */ }
    history.replaceState(null, '', location.pathname + location.hash);
  })();
  const NATIVE = (() => { try { return Number(sessionStorage.getItem('pt.app')) >= 2; } catch { return false; } })();
  // App Android v3 (WebView sendiri): objek Java window.PTNative tersedia terus.
  const NJS = typeof window.PTNative?.version === 'function';
  // App iPhone (App Store): jambatan PTNative yang sama, tetapi melaporkan platform 'ios'.
  const IOS_APP = window.PTNative?.platform?.() === 'ios';
  // Versi app (sama dengan versionName app Android). App Android baru melaporkan versinya sendiri.
  // App Android: versi app (cth. Ver. 2.1.8). iPhone & pelayar: versi web dari app.js?v=N (cth. v58).
  const WEB_VER = (document.currentScript?.src.match(/[?&]v=(\d+)/) || [])[1] || '';
  const APP_VER = window.PTNative
    ? (() => { try { return 'Ver. ' + (window.PTNative.appVersion?.() || '2.1.8'); } catch { return 'Ver. 2.1.8'; } })()
    : WEB_VER ? 'v' + WEB_VER : '';
  const progress = () => store.get('progress', {});
  const saved = () => new Set(store.get('saved', []));
  function pct(id) { const p = progress()[id]; return p && p.d ? Math.min(1, p.t / p.d) : 0; }
  const watched = (id) => pct(id) >= 0.9;

  // ---------- format ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const thumb = (id, big) => `https://i.ytimg.com/vi/${id}/${big ? 'hq720' : 'mqdefault'}.jpg`;
  const ytUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
  const appUrl = (hash) => location.origin + location.pathname + hash;

  function rel(iso) {
    const s = (Date.now() - Date.parse(iso)) / 1000;
    if (!isFinite(s)) return '';
    if (s < 0) return 'akan datang';
    if (s < 3600) return `${Math.max(1, Math.round(s / 60))} minit lalu`;
    if (s < 86400) return `${Math.round(s / 3600)} jam lalu`;
    if (s < 86400 * 7) return `${Math.round(s / 86400)} hari lalu`;
    if (s < 86400 * 30) return `${Math.round(s / 86400 / 7)} minggu lalu`;
    if (s < 86400 * 365) return `${Math.round(s / 86400 / 30)} bulan lalu`;
    return `${Math.round(s / 86400 / 365)} tahun lalu`;
  }
  function dur(sec) {
    if (!sec) return '';
    const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  }
  const fmtDate = (ymd) => new Intl.DateTimeFormat(LOC, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(ymd + 'T00:00:00Z'));
  const fmtDateY = (ymd) => new Intl.DateTimeFormat(LOC, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(ymd + 'T00:00:00Z'));
  // Jam siaran ikut zon solat pengguna (Indonesia: WIB/WITA/WIT); zon lain sama dengan waktu Malaysia.
  const tzU = () => window.Solat?.tz?.() || TZ;
  const fmtDay = (iso) => new Intl.DateTimeFormat(LOC, { weekday: 'short', day: 'numeric', month: 'short', timeZone: tzU() }).format(new Date(iso));
  const fmtTime = (iso) => new Intl.DateTimeFormat(LOC, { hour: 'numeric', minute: '2-digit', timeZone: tzU() }).format(new Date(iso));
  // Disimpan seminit: dipanggil untuk setiap tajuk (~20,000), dan Intl.DateTimeFormat baru setiap kali membekukan app 0.4–2 saat.
  let tmAt = 0, tmV = '';
  const todayMY = () => { const n = Math.floor(Date.now() / 60e3); if (n !== tmAt) { tmAt = n; tmV = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()); } return tmV; };

  // Video 4K: penanda "(4K)" dalam tajuk asal YouTube. Penanda dibuang dari tajuk yang dipaparkan, diganti label 4K.
  const FOURK = /(^|[\s(\[|])4k(?=$|[\s)\]|])/i;
  const is4k = (v) => !!v.k4 || FOURK.test(v.rawTitle || '');
  const no4k = (t) => String(t || '').replace(/\s*[(\[]4k[)\]]\s*/ig, ' ').trim();
  const ttl = (v) => no4k(v.speaker && v.topic ? v.topic : v.title);

  // 3700 -> "3.7K", 1250000 -> "1.3M" (seperti YouTube)
  function fmtViews(n) {
    const f = (x, u) => (x < 10 ? x.toFixed(1).replace(/\.0$/, '') : Math.round(x)) + u;
    return n < 1000 ? String(n) : n < 1e6 ? f(n / 1e3, 'K') : n < 1e9 ? f(n / 1e6, 'M') : f(n / 1e9, 'B');
  }
  // Jumlah tontonan seluruh channel di sebelah bilangan video (hanya bila tiada carian/penapis)
  const totalViews = (ch) => { const n = (S.data?.channels || []).find((c) => c.key === ch)?.views; return n ? ` · ${n.toLocaleString(LOC)} tontonan` : ''; };
  const viewsTxt = (id) => { const n = S.views?.[id]; return n != null ? `${fmtViews(n)} tontonan` : ''; };
  function meta(v) {
    const bits = [];
    if (v.speaker) bits.push(v.speaker);
    if (v.fromPl) { if (v.date) bits.push(fmtDateY(v.date)); }
    else if (v.fromKlip) bits.push(v.short ? 'Shorts' : v.published ? rel(v.published) : '');
    else if (v.id === S.liveId) bits.push('Sedang berlangsung');
    else if (v.live === 'upcoming') bits.push(v.scheduled ? `${fmtDay(v.scheduled)}, ${fmtTime(v.scheduled)}` : v.date ? fmtDate(v.date) : 'Akan datang');
    else bits.push(rel(v.startedAt || v.published));
    if (v.live !== 'upcoming' && v.id !== S.liveId) bits.push(viewsTxt(v.id));
    return bits.filter(Boolean).join(' · ');
  }
  // Sentiasa minta salinan terkini (?segar): service worker hanya muat turun jika isi di pelayan berubah.
  // Dulu salinan lama dalam telefon dipakai sepanjang app terbuka, jadi klip baru lama tiada tontonan.
  let viewsAt = 0;
  async function loadViews(fresh) {
    if (S.views && !fresh) return S.views;
    viewsAt = Date.now();
    try { const r = await fetch(`data/views.json?segar=1`, { cache: 'no-cache' }); if (r.ok) S.views = (await r.json()).v || {}; } catch { /* tanpa tontonan */ }
    return S.views;
  }
  function badge(v) {
    if (v.live === 'live' || v.id === S.liveId) return '<span class="badge"><span class="dot"></span>SEDANG LIVE</span>';
    if (v.live === 'upcoming') return '<span class="badge dark">LIVE AKAN DATANG</span>';
    if (v.live === 'recorded') return '<span class="badge soft">Rakaman Live</span>';
    if (v.ch === 'short') return '<span class="badge soft">Klip</span>';
    return '<span class="badge soft">Kuliah</span>';
  }

  // ---------- data ----------
  // Tarik ke bawah untuk muat semula: ?segar=1 menyuruh sw.js menunggu data terbaru, bukan terus guna simpanan telefon.
  const dataUrl = (f, fresh) => `data/${f}.json${fresh ? '?segar=1' : ''}`;
  async function load() {
    try {
      const res = await fetch('data/videos.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      S.data = await res.json();
    } catch (err) {
      if (!S.data) { view.innerHTML = '<p class="empty">Tidak dapat memuatkan senarai kuliah. Semak sambungan internet dan cuba lagi.</p>'; }
      return;
    }
    const ch = S.data.channels || [], sum = (k) => (ch.length && ch.every((c) => c[k]) ? ch.reduce((n, c) => n + c[k], 0) : 0);
    if (sum('count') && sum('views')) store.set('totals', { videos: sum('count'), views: sum('views') }); // untuk intro.js
    S.videos = (S.data.videos || []).filter((v) => v && v.id);
    S.byId = new Map(S.videos.map((v) => [v.id, v]));
    mergeServerVideos();
    S.series = buildSeries(S.videos);
  }

  function buildSeries(videos) {
    const m = new Map();
    for (const v of videos) {
      if (v.ch !== 'full' || !v.seriesKey) continue;
      if (!m.has(v.seriesKey)) m.set(v.seriesKey, { key: v.seriesKey, name: v.series, speaker: v.speaker, speakerKey: v.speakerKey, items: [] });
      m.get(v.seriesKey).items.push(v);
    }
    return [...m.values()]
      .filter((s) => s.items.some((v) => v.ep != null) || new Set(s.items.map((v) => v.date)).size > 1)
      .map((s) => {
        s.items.sort((a, b) => (b.ep ?? -1) - (a.ep ?? -1) || Date.parse(b.published) - Date.parse(a.published));
        s.latest = s.items[0];
        s.code = s.name.replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 3).toUpperCase() || 'KLH';
        if (s.code.length === 1) s.code = s.name.replace(/[^\p{L}]/gu, '').slice(0, 3).toUpperCase();
        return s;
      })
      .sort((a, b) => Date.parse(b.latest.published) - Date.parse(a.latest.published));
  }

  const isLiveTitle = (t) => /\u{1F534}|\blive\b/iu.test(t || '');
  const full = () => S.videos.filter((v) => v.ch === 'full' && v.live !== 'upcoming');
  const clips = () => S.videos.filter((v) => v.ch === 'short');
  const liveNow = () => S.videos.filter((v) => v.id === S.liveId || (v.live === 'live' && S.liveId === undefined));
  // Semua siaran yang sedang live (boleh 2-4 serentak), ikut masa mula; mainLive = yang dimainkan di tab Live.
  const allLive = () => S.videos.filter((v) => v.ch === 'full' && (v.live === 'live' || v.id === S.liveId))
    .sort((a, b) => (Date.parse(a.start || a.published || 0) || 0) - (Date.parse(b.start || b.published || 0) || 0));
  const mainLive = () => { const p = S.livePick && allLive().find((v) => v.id === S.livePick); return p ? [p] : liveNow(); };
  const watching = (v) => v.viewers != null ? `${fmtViews(v.viewers)} sedang menonton` : '';
  const upcoming = () => S.videos.filter((v) => v.live === 'upcoming' && v.id !== S.liveId && (v.scheduled ? Date.parse(v.scheduled) > Date.now() - 3 * 3600e3 : (v.date || '') >= todayMY()))
    .sort((a, b) => (a.scheduled || a.date || '').localeCompare(b.scheduled || b.date || ''));

  // ---------- kepingan HTML ----------
  function thumbBox(v, big) {
    const p = pct(v.id);
    return `<div class="thumb"><img src="${thumb(v.id, big)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg'">` +
      (v.duration && v.live !== 'live' && v.live !== 'upcoming' ? `<span class="dur">${dur(v.duration)}</span>` : '') +
      (is4k(v) ? '<span class="q4k" title="Boleh ditonton dalam kualiti 4K">4K</span>' : '') +
      (p > 0.02 ? `<span class="bar" style="width:${Math.round(p * 100)}%"></span>` : '') + '</div>';
  }
  const row = (v) => `<a class="row" href="#tonton/${esc(v.id)}">${thumbBox(v)}<div><div class="t">${esc(ttl(v))}</div><div class="m">${esc(meta(v))}${watched(v.id) ? ' · ✓ Ditonton' : ''}</div></div></a>`;
  const tile = (v) => `<a class="tile" href="#tonton/${esc(v.id)}">${thumbBox(v)}<div class="t">${esc(ttl(v))}</div><div class="m">${esc(meta(v))}</div></a>`;
  function hero(v) {
    return `<a class="hero" href="#tonton/${esc(v.id)}"><div class="thumb">` +
      `<img src="${thumb(v.id, true)}" alt="" onerror="this.onerror=null;this.src='${thumb(v.id, false)}'"><span class="over">${badge(v)}${is4k(v) ? '<span class="badge q4k-b">4K</span>' : ''}</span></div>` +
      `<div class="body"><div class="t">${esc(ttl(v))}</div><div class="m">${esc(meta(v))}</div></div></a>`;
  }
  function seriesCard(s) {
    const done = s.items.filter((v) => watched(v.id)).length;
    const p = Math.round(done / s.items.length * 100);
    const eps = s.items.filter((v) => v.ep != null).map((v) => v.ep);
    const epTxt = eps.length ? `Siri terkini: ${Math.max(...eps)}` : `${s.items.length} kuliah`;
    return `<a class="series" href="#siri/${encodeURIComponent(s.key)}"><div class="head"><div class="code" aria-hidden="true">${esc(s.code)}</div>` +
      `<div><div class="t">${esc(s.name)}</div><div class="m">${esc(s.speaker || '')} · ${esc(epTxt)}</div></div></div>` +
      `<div class="prog"><div class="track"><div class="fill" style="width:${p}%"></div></div><span>${done}/${s.items.length} ditonton</span></div></a>`;
  }
  const calIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M12 13v5M9.5 15.5h5"/></svg>';
  function calLink(v) {
    const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    let dates;
    if (v.scheduled) { const s = new Date(v.scheduled); dates = `${z(s)}/${z(new Date(s.getTime() + 2 * 3600e3))}`; }
    else if (v.date) { const s = new Date(v.date + 'T00:00:00Z'); const e = new Date(s.getTime() + 86400e3); const d = (x) => x.toISOString().slice(0, 10).replace(/-/g, ''); dates = `${d(s)}/${d(e)}`; }
    else return '';
    const q = new URLSearchParams({ action: 'TEMPLATE', text: `LIVE PROmediaTAJDID: ${v.title}`, dates, details: `${v.speaker ? v.speaker + '\n' : ''}${ytUrl(v.id)}` });
    return `https://calendar.google.com/calendar/render?${q}`;
  }
  function eventRow(v) {
    const day = v.scheduled ? fmtDay(v.scheduled).split(',')[0] : v.date ? fmtDate(v.date).split(',')[0] : '';
    const hr = v.scheduled ? fmtTime(v.scheduled) : v.date ? fmtDate(v.date).split(',').pop().trim() : '';
    const cal = calLink(v);
    return `<div class="event"><div class="when" aria-hidden="true"><span class="day">${esc(day)}</span><span class="hr">${esc(hr)}</span></div>` +
      `<a href="#tonton/${esc(v.id)}"><div class="t">${esc(ttl(v))}</div><div class="m">${esc(meta(v))}</div></a>` +
      (cal ? `<a class="cal" href="${esc(cal)}" target="_blank" rel="noopener" aria-label="Tambah ke Kalendar Google">${calIcon}</a>` : '<span></span>') + '</div>';
  }
  function updatedLine() {
    if (!S.data?.updated) return '';
    return `<p class="foot">Senarai dikemas kini ${esc(rel(S.data.updated))} · <a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener">YouTube PROmediaTAJDID</a></p>`;
  }

  // ---------- skrin ----------
  function pageUtama() {
    const live = liveNow();
    const up = upcoming();
    const fv = full();
    const heroV = live[0] || up[0] || fv[0];
    if (!heroV) return '<p class="empty">Belum ada video.</p>';
    const p = progress();
    const cont = Object.entries(p).filter(([id, x]) => S.byId.has(id) && x.d && x.t / x.d > 0.03 && x.t / x.d < 0.9)
      .sort((a, b) => b[1].at - a[1].at).slice(0, 8).map(([id]) => S.byId.get(id));
    // Kuliah terbaru: tanpa siaran live (rakaman live ada dalam tab Live)
    const latest = fv.filter((v) => v !== heroV && v.live === 'none' && !isLiveTitle(v.title)).slice(0, 6);
    const cl = clips().slice(0, 10);
    return `<div class="stack">
      ${window.Solat ? Solat.shell() : ''}
      ${notifCard()}
      ${hero(heroV)}
      ${live.length > 1 ? `<section class="sec"><div class="list">${live.slice(1).map(row).join('')}</div></section>` : ''}
      ${cont.length ? `<section class="sec"><h2 class="h-sec">Sambung tonton</h2><div class="strip">${cont.map((v) => klipTile(v, 'sambung')).join('')}</div></section>` : ''}
      ${cl.length ? `<section class="sec"><div class="sec-head"><h2 class="h-sec">Klip Pendek</h2><a class="more" href="#klip">Lihat semua</a></div><div class="strip">${cl.map((v) => klipTile(v, 'semua')).join('')}</div></section>` : ''}
      ${homePosts()}
      <section class="sec"><div class="sec-head"><h2 class="h-sec">Kuliah terbaru</h2><a class="more" href="#penuh">Lihat semua</a></div><div class="list">${latest.map(row).join('')}</div></section>
      ${homeSpotify()}
      ${window.Zikir || window.Kiblat ? `<section class="sec"><div class="tools">${window.Zikir ? Zikir.homeCard() : ''}${window.Kiblat ? Kiblat.homeCard() : ''}</div></section>` : ''}
      ${updatedLine()}
    </div>`;
  }

  function speakers(list) {
    const c = new Map();
    // nama diambil dari video terbaru (tajuk lama kerap guna huruf kecil semua atau gelaran lama)
    for (const v of list) if (v.speakerKey) c.set(v.speakerKey, { key: v.speakerKey, name: c.get(v.speakerKey)?.name || v.speaker, n: (c.get(v.speakerKey)?.n || 0) + 1 });
    return [...c.values()].sort((a, b) => b.n - a.n);
  }

  // ---------- Penuh: semua kuliah penuh (RSS terkini + semua video dalam playlist channel) ----------
  const normSp = (x) => String(x || '').toLowerCase().replace(/[.'’`,]/g, '').replace(/^ss\s+/, '').replace(/\s+/g, ' ').trim();
  function parseRaw(raw) {
    let t = String(raw || '').replace(/\s+HD\s*1080p\s*$/i, '').replace(/^[\u{1F534}⭕\s]+/u, '').trim();
    let m;
    while ((m = t.match(/^\(+([^()]{1,20})\)+\s*/))) t = t.slice(m[0].length);
    let date = null;
    if ((m = t.match(/^(\d{1,2})-(\d{1,2})-(\d{4})(?!\d)\s*/))) {
      const d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      const y = Number(m[3]), mo = Number(m[2]), da = Number(m[1]);
      // abaikan tarikh salah taip (contoh 04-11-2108)
      if (y >= 2005 && mo >= 1 && mo <= 12 && da >= 1 && da <= 31 && d <= todayMY()) date = d;
      t = t.slice(m[0].length);
    }
    let speaker = null, topic = t;
    if ((m = t.match(/^(.{3,60}?)\s?:\s+(.+)$/))) { speaker = m[1].replace(/^SS\s+/i, '').trim(); topic = m[2].trim(); }
    return { title: no4k(t), speaker, topic: no4k(topic), date, k4: FOURK.test(String(raw || '')) };
  }
  const MIN_FULL = 600; // saat
  const KEEP_SHORT = /nama-nama allah yang indah/i; // siri kuliah pendek yang tetap dikira kuliah penuh
  async function loadPenuh(fresh) {
    if (S.penuh && !fresh) return S.penuh;
    let extra = [];
    // semua.json = tab Videos channel (semua video biasa); penuh.json = video dalam playlist
    const [a, b] = await Promise.all([
      fetch(dataUrl('semua', fresh), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(dataUrl('penuh', fresh), { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);
    if (fresh && S.penuh && (!a || !b)) return S.penuh; // gagal: kekalkan senarai sedia ada
    S.liveArc = [];
    extra = [...(a?.videos || []), ...(b || [])];
    const map = new Map();
    // Siaran live (sedang/akan datang/rakaman live) ada dalam tab Live, jadi tidak dimasukkan di sini.
    const liveIds = new Set(S.videos.filter((v) => v.live && v.live !== 'none').map((v) => v.id));
    for (const v of S.videos) if (v.ch === 'full' && !liveIds.has(v.id) && !isLiveTitle(v.title)) map.set(v.id, v);
    for (const x of extra) {
      if (isLiveTitle(x.t) && !liveIds.has(x.id)) {
        const p = parseRaw(x.t);
        S.liveArc.push({ id: x.id, ch: 'full', live: 'recorded', title: p.title, speaker: p.speaker, topic: p.topic, k4: p.k4, date: p.date, duration: x.d, speakerKey: p.speaker ? normSp(p.speaker) : null, published: p.date ? p.date + 'T12:00:00+08:00' : null, fromPl: true });
      }
      if (map.has(x.id) || liveIds.has(x.id) || isLiveTitle(x.t)) continue;
      // klip pendek (bawah 10 minit) ada dalam tab Klip, bukan kuliah penuh
      if (x.d && x.d < MIN_FULL && !KEEP_SHORT.test(x.t)) continue;
      const p = parseRaw(x.t);
      const dt = p.date || x.a || null;
      const up = x.a || p.date || null; // tarikh muat naik (x.a) lebih tepat untuk susunan & "x hari lalu"
      map.set(x.id, { id: x.id, ch: 'full', live: 'none', title: p.title, speaker: p.speaker, topic: p.topic, k4: p.k4, date: dt, duration: x.d, speakerKey: p.speaker ? normSp(p.speaker) : null, published: up ? up + 'T12:00:00+08:00' : null, fromPl: true });
    }
    // Susun ikut tarikh muat naik (sama seperti channel YouTube), bukan tarikh kuliah dalam tajuk.
    const when = (v) => Date.parse(v.published || '') || Date.parse((v.date || '') + 'T12:00:00+08:00') || 0;
    const list = [...map.values()].sort((a, b) => when(b) - when(a));
    // satukan nama penceramah yang sama (contoh "SS Prof Dato Dr MAZA" dan "Prof Dato' Dr MAZA")
    for (const v of list) if (v.speaker && !v.speakerKey) v.speakerKey = normSp(v.speaker);
    S.penuh = list;
    S.penuhById = new Map([...list, ...S.liveArc].map((v) => [v.id, v]));
    return list;
  }

  // Sub-tab dalam tab Media: Kuliah | Klip | Playlist | Spotify | Post
  const subTabs = (on) => `<h1 class="h-page">Media</h1><nav class="subtabs n5" aria-label="Media">` +
    `<a href="#penuh"${on === 'penuh' ? ' aria-current="page"' : ''}>${window.I18N?.lang === 'en' ? 'Lectures' : 'Kuliah'}</a>` +
    `<a href="#klip"${on === 'klip' ? ' aria-current="page"' : ''}>Klip</a>` +
    `<a href="#playlist"${on === 'playlist' ? ' aria-current="page"' : ''}>Playlist</a>` +
    `<a href="#spotify"${on === 'spotify' ? ' aria-current="page"' : ''}>Spotify</a>` +
    `<a href="#post"${on === 'post' ? ' aria-current="page"' : ''}>Post</a></nav>`;

  function pagePenuh() {
    if (!S.penuh) {
      loadPenuh().then(() => { if (current() === 'penuh') render(); });
      return `<div class="stack">${subTabs('penuh')}<p class="loading">Memuatkan semua kuliah…</p></div>`;
    }
    const sp = speakers(S.penuh).slice(0, 15);
    const f = S.lib.filter;
    const chip = (key, label) => `<button type="button" class="chip" data-act="lib-filter" data-key="${esc(key)}" aria-pressed="${f === key}">${esc(label)}</button>`;
    return `<div class="stack">
      ${subTabs('penuh')}
      <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input id="lib-q" type="search" placeholder="Cari tajuk, kitab atau penceramah" value="${esc(S.lib.q)}" autocomplete="off" aria-label="Cari kuliah"></label>
      <div class="chips" role="group" aria-label="Penapis">${chip('semua', 'Semua')}${chip('disimpan', 'Disimpan')}${sp.map((x) => chip(x.key, x.name)).join('')}</div>
      <div id="lib-results">${libResults()}</div>
    </div>`;
  }

  function libResults() {
    const q = S.lib.q.trim().toLowerCase();
    const f = S.lib.filter;
    const sv = saved();
    let all = S.penuh || [];
    if (f === 'disimpan') {
      if (S.liveAll) { const ids = new Set(all.map((v) => v.id)); all = all.concat(S.liveAll.filter((v) => !ids.has(v.id))).sort((a, b) => (b.published || '').localeCompare(a.published || '')); }
      else loadLive().then(() => { const box = document.getElementById('lib-results'); if (box && S.lib.filter === 'disimpan') box.innerHTML = libResults(); }).catch(() => {});
    }
    const vids = all.filter((v) => (!q || `${v.title} ${v.speaker || ''} ${v.series || ''}`.toLowerCase().includes(q)) &&
      (f === 'semua' || (f === 'disimpan' ? sv.has(v.id) : v.speakerKey === f)));
    if (!vids.length) return `<p class="empty">${f === 'disimpan' ? 'Belum ada video disimpan. Tekan "Simpan" semasa menonton.' : 'Tiada kuliah sepadan.'}</p>`;
    const shown = vids.slice(0, S.lib.shown);
    return `<p class="muted">${vids.length.toLocaleString(LOC)} kuliah${!q && f === 'semua' ? totalViews('full') : ''}</p><div class="list" style="margin-top:10px">${shown.map(row).join('')}</div>` +
      (vids.length > shown.length ? `<button type="button" class="btn ghost more-btn" data-act="lib-more">Tunjuk lagi (${(vids.length - shown.length).toLocaleString(LOC)} lagi)</button>` : '');
  }

  // ---------- Playlist ----------
  async function loadPlaylists(fresh) {
    if (S.pls && !fresh) return S.pls;
    const r = await fetch(dataUrl('playlists', fresh), { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    S.pls = (await r.json()).playlists || [];
    return S.pls;
  }
  async function loadPlaylist(id) {
    if (S.pl.has(id)) return S.pl.get(id);
    let j = { id, videos: [] };
    try { const r = await fetch(`data/playlist/${encodeURIComponent(id)}.json`, { cache: 'no-cache' }); if (r.ok) j = await r.json(); } catch { /* main terus dari YouTube */ }
    S.pl.set(id, j);
    return j;
  }
  const plThumb = (p) => p.first ? thumb(p.first) : (p.thumb || '');
  function plRow(p) {
    return `<a class="row pl-row" href="#playlist/${esc(p.id)}"><div class="thumb">${plThumb(p) ? `<img src="${esc(plThumb(p))}" alt="" loading="lazy">` : ''}` +
      `<span class="pl-count"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h11M4 12h11M4 18h7M17 14l5 3-5 3z"/></svg>${p.count || ''}</span></div>` +
      `<div><div class="t">${esc(p.title)}</div><div class="m">${p.count ? `${p.count} video` : 'Playlist'}</div></div></a>`;
  }
  function pagePlaylists() {
    if (!S.pls) {
      loadPlaylists().then(() => { if (current() === 'playlist') render(); })
        .catch(() => { if (current() === 'playlist') view.innerHTML = '<p class="empty">Senarai playlist tidak dapat dimuatkan. Semak sambungan internet.</p>'; });
      return `<div class="stack">${subTabs('playlist')}<p class="loading">Memuatkan playlist…</p></div>`;
    }
    return `<div class="stack">
      ${subTabs('playlist')}
      <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input id="pl-q" type="search" placeholder="Cari playlist, kitab atau penceramah" value="${esc(S.plQ)}" autocomplete="off" aria-label="Cari playlist"></label>
      <div id="pl-results">${plResults()}</div>
    </div>`;
  }
  function plResults() {
    const q = S.plQ.trim().toLowerCase();
    const list = (S.pls || []).filter((p) => !q || p.title.toLowerCase().includes(q));
    if (!list.length) return '<p class="empty">Tiada playlist sepadan.</p>';
    return `<p class="muted">${list.length} playlist</p><div class="list" style="margin-top:10px">${list.map(plRow).join('')}</div>`;
  }
  function pagePlaylist(id) {
    const meta0 = (S.pls || []).find((p) => p.id === id);
    const pl = S.pl.get(id);
    if (!pl) {
      Promise.all([loadPlaylist(id), S.pls ? null : loadPlaylists().catch(() => null)]).then(() => { if (current() === 'playlist/' + id) render(); });
      return '<p class="loading">Memuatkan playlist…</p>';
    }
    const name = meta0?.title || pl.title || 'Playlist';
    const vids = pl.videos || [];
    return `<div class="stack">
      <div class="player-wrap"><div id="yt"></div></div>
      <div class="sec">
        <a class="back" href="#playlist"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Playlist</a>
        <h1 class="watch-title">${esc(name)}</h1>
        <p class="muted" style="margin:0">${vids.length || meta0?.count || ''} video · main berturut-turut</p>
      </div>
      <div class="actions">
        <a class="act" href="https://wa.me/?text=${encodeURIComponent(name + '\n' + appUrl('#playlist/' + id))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/></svg>WhatsApp</a>
        <a class="act" href="https://www.youtube.com/playlist?list=${esc(id)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>Buka YouTube</a>
        <span></span>
      </div>
      ${vids.length ? `<section class="sec"><h2 class="h-sec">Kandungan playlist</h2><div class="list" id="pl-items">${vids.map((v, i) => {
        const p = parseRaw(v.title);
        return `<button type="button" class="row pl-item" data-act="pl-play" data-i="${i}" data-id="${esc(v.id)}">${thumbBox({ id: v.id, duration: v.duration })}` +
          `<div><div class="t"><span class="pl-n">${i + 1}</span>${esc(p.speaker ? p.topic : p.title)}</div><div class="m">${esc([p.speaker, p.date ? fmtDate(p.date) : '', viewsTxt(v.id)].filter(Boolean).join(' · '))}</div></div></button>`;
      }).join('')}</div></section>` : ''}
    </div>`;
  }
  async function mountPlaylist(id) {
    const YT = await loadYT();
    if (!document.getElementById('yt') || current() !== 'playlist/' + id) return;
    let curId = null;
    const mark = () => {
      try {
        const i = player.getPlaylistIndex();
        curId = player.getVideoData()?.video_id || curId;
        document.querySelectorAll('#pl-items .pl-item').forEach((b) => {
          if (Number(b.dataset.i) === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
      } catch { /* belum sedia */ }
    };
    player = new YT.Player('yt', {
      playerVars: { listType: 'playlist', list: id, playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: mark,
        onStateChange: (e) => {
          mark();
          clearInterval(tick);
          if (e.data === YT.PlayerState.PLAYING) spPause();
          if (e.data === YT.PlayerState.PLAYING && curId) { const vid = curId; tick = setInterval(() => saveProgress(vid), 5000); }
          if ((e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) && curId) saveProgress(curId);
        }
      }
    });
  }

  // ---------- Derma ----------
  const DONATE_URL = 'https://toyyibpay.com/bersamadakwahsunnah';
  // Bil toyyibPay berjumlah tetap: https://toyyibpay.com/bersamadakwahsunnah{jumlah}
  const DONATE_AMOUNTS = [5, 10, 30, 50, 100, 500, 1000];
  function pageDonate() {
    return `<div class="stack">
      <section class="donate">
        <div class="donate-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></div>
        <h1 class="h-page">Bersama Dakwah Sunnah</h1>
        <p>Sumbangan anda membantu PROmediaTAJDID terus menyiarkan kuliah secara langsung dan merakam ilmu untuk dikongsi bersama umat.</p>
      </section>
      <section class="donate">
        <h2 class="h-sec" style="margin:0">Sumbang dalam talian</h2>
        <p>Pilih jumlah sumbangan:</p>
        <div class="amounts">${DONATE_AMOUNTS.map((n) => `<a class="amt" href="${DONATE_URL}${n}" target="_blank" rel="noopener">RM${n.toLocaleString(LOC)}</a>`).join('')}</div>
        <a class="btn ghost donate-btn" href="${DONATE_URL}" target="_blank" rel="noopener">Jumlah lain</a>
        <p class="muted" style="margin:0">Anda akan dibawa ke halaman sumbangan rasmi di toyyibPay (FPX) untuk melengkapkan pembayaran.</p>
      </section>
      ${IOS_APP ? '' /* Garis panduan App Store 3.2.2(iv): sumbangan hanya dikutip di luar app (Safari) */ : `<section class="donate">
        <h2 class="h-sec" style="margin:0">Atau imbas kod QR</h2>
        <img class="donate-qr" src="icons/donate-qr-duitnow.png" width="600" height="720" alt="Kod QR DuitNow sumbangan kepada Pertubuhan PROmediaTAJDID">
        <p>Imbas kod QR ini menggunakan aplikasi bank anda. Jika anda membuka app ini di telefon yang sama, simpan gambar QR dahulu, kemudian muat naik dalam aplikasi bank.</p>
        <a class="btn ghost donate-btn" href="icons/donate-qr-duitnow.png" download="QR-Sumbangan-PROmediaTAJDID.png"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Simpan gambar QR</a>
      </section>`}
      <p class="foot">${esc(DONATE_URL.replace('https://', ''))}</p>
    </div>`;
  }

  function pageSiri(key) {
    const s = S.series.find((x) => x.key === key);
    if (!s) return '<p class="empty">Siri tidak dijumpai.</p>';
    const next = [...s.items].reverse().find((v) => !watched(v.id)) || s.items[0];
    return `<div class="stack">
      <a class="back" href="#utama"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Utama</a>
      ${seriesCard(s).replace('<a class="series"', '<div class="series"').replace(/<\/a>$/, '</div>').replace(/ href="[^"]*"/, '')}
      <a class="btn" href="#tonton/${esc(next.id)}">${watched(next.id) ? 'Tonton semula' : 'Tonton seterusnya'}: ${next.ep != null ? 'Siri ' + next.ep : esc(next.date ? fmtDate(next.date) : '')}</a>
      <section class="sec"><h2 class="h-sec">Semua kuliah dalam siri</h2><div class="list">${s.items.map(row).join('')}</div></section>
    </div>`;
  }

  const searchBox = (id, val, ph, label) => `<label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input id="${id}" type="search" placeholder="${ph}" value="${esc(val)}" autocomplete="off" aria-label="${label}"></label>`;
  const matchQ = (v, q) => !q || `${v.title} ${v.speaker || ''} ${v.series || ''}`.toLowerCase().includes(q);

  // Semua klip channel short: RSS (tarikh tepat, paling baru) + data/klip.json (semua video & Shorts channel).
  async function loadKlip(fresh) {
    if (S.klip && !fresh) return S.klip;
    let extra = [];
    try { const r = await fetch(dataUrl('klip', fresh), { cache: 'no-cache' }); if (r.ok) extra = (await r.json()).klip || []; } catch { /* guna RSS sahaja */ }
    if (fresh && S.klip && !extra.length) return S.klip;
    const byId = new Map(extra.map((x) => [x.id, x]));
    const list = [];
    const seen = new Set();
    for (const v of clips()) {
      const x = byId.get(v.id);
      // nama penceramah dari klip.json (sudah diseragamkan) jika ada
      list.push(x?.k ? { ...v, speaker: x.sp, speakerKey: x.k, topic: x.tp || v.topic, duration: v.duration || x.d, short: !!x.s } : { ...v, duration: v.duration || x?.d, short: !!x?.s });
      seen.add(v.id);
    }
    for (const x of extra) {
      if (seen.has(x.id)) continue;
      seen.add(x.id);
      list.push({ id: x.id, ch: 'short', live: 'none', title: no4k(x.t), k4: FOURK.test(x.t), speaker: x.sp || null, speakerKey: x.k || null, topic: x.tp || x.t, duration: x.d || null, published: x.a ? x.a + 'T12:00:00+08:00' : null, short: !!x.s, fromKlip: true });
    }
    S.klip = list;
    S.klipById = new Map(list.map((v) => [v.id, v]));
    return list;
  }

  // ---------- Post (tab Posts channel YouTube) ----------
  // Senarai penuh dari data/posts.json (GitHub, 1–2 jam), ditambah post terkini dari Worker (setiap 2 minit):
  // post baru terus muncul, dan post yang dipadam di YouTube terus hilang.
  const POSTS_API = 'https://push.promediatajdid.tv/posts';
  function mergePosts(list, w) {
    if (!w?.ids?.length) return list;
    const ids = new Set(w.ids);
    const last = list.findIndex((p) => p.id === w.ids[w.ids.length - 1]);
    const out = list.filter((p, i) => ids.has(p.id) || last < 0 || i > last);
    const have = new Set(out.map((p) => p.id));
    for (const p of w.posts || []) if (!have.has(p.id)) out.push(p);
    return out.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }
  async function loadPosts(fresh) {
    if (S.posts && !fresh) return S.posts;
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
    const [r, w] = await Promise.all([
      fetch('data/posts.json', { cache: 'no-cache' }),
      fetch(POSTS_API, { signal: ctl.signal }).then((x) => (x.ok ? x.json() : null)).catch(() => null)
    ]);
    if (!r.ok) throw new Error(r.status);
    S.posts = mergePosts((await r.json()).posts || [], w);
    return S.posts;
  }
  const postImg = (u, size) => String(u).replace(/=s\d+(-[^/]*)?$/, `=s${size}$1`).replace(/=s\d+-c-/, `=s${size}-c-`);
  // Carian post: setiap perkataan mesti ada (tidak kira huruf besar/kecil)
  const postWords = () => S.postQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const postHay = (p) => `${(p.text || []).map((r) => r.t).join('')} ${p.video?.title || ''} ${(p.poll?.choices || []).join(' ')}`.toLowerCase();
  const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function hl(t, words) {
    if (!words.length) return esc(t);
    const re = new RegExp(`(${words.map(reEsc).join('|')})`, 'gi');
    return String(t).split(re).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join('');
  }
  function postText(runs, words = []) {
    return (runs || []).map((r) => r.u
      ? `<a href="${esc(r.u)}" target="_blank" rel="noopener">${hl(r.t, words)}</a>`
      : hl(r.t, words)).join('');
  }
  function postCard(p) {
    const words = postWords();
    const len = (p.text || []).reduce((n, r) => n + r.t.length, 0);
    const long = len > 280 && !words.length; // semasa mencari: tunjuk teks penuh supaya perkataan dicari kelihatan
    const imgs = p.images || [];
    const media = imgs.length === 1
      ? `<div class="post-img"><img src="${esc(postImg(imgs[0], 800))}" alt="" loading="lazy"></div>`
      : imgs.length > 1 ? `<div class="post-imgs">${imgs.map((u) => `<img src="${esc(postImg(u, 600))}" alt="" loading="lazy">`).join('')}</div>` : '';
    const video = p.video ? `<a class="row post-vid" href="#tonton/${esc(p.video.id)}">${thumbBox({ id: p.video.id })}<div><div class="t">${esc(p.video.title || 'Video')}</div><div class="m">Tonton video</div></div></a>` : '';
    const poll = p.poll ? `<ul class="post-poll">${p.poll.choices.map((c) => `<li>${esc(c)}</li>`).join('')}</ul><p class="muted" style="margin:6px 0 0;font-size:13px">${esc(p.poll.votes || '')} · Undi di YouTube</p>` : '';
    return `<article class="post" data-pid="${esc(p.id)}">
      <header class="post-h"><img src="icons/icon-192.png" alt="" width="36" height="36"><div><b>PROmediaTAJDID</b><small>${esc(rel(p.at))}</small></div></header>
      ${len ? `<div class="post-tx${long ? ' clamp' : ''}">${postText(p.text, words)}</div>${long ? '<button type="button" class="post-more" data-act="post-more">Baca lagi</button>' : ''}` : ''}
      ${media}${video}${poll}
      <footer class="post-f"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10zM7 10l4-8c1.7 0 3 1.3 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7"/></svg>${esc(p.likes || '0')}</span>
      <a href="https://www.youtube.com/post/${esc(p.id)}" target="_blank" rel="noopener">Buka di YouTube</a></footer>
    </article>`;
  }
  // Kad post kecil untuk tab Utama (jalur mendatar, sama seperti Klip Pendek)
  function postTile(p) {
    const tx = (p.text || []).map((r) => r.t).join('').trim();
    const img = p.images?.[0];
    return `<a class="ptile${img ? '' : ' noimg'}" href="#post" data-act="post-open" data-pid="${esc(p.id)}">` +
      (img ? `<div class="ptile-img"><img src="${esc(postImg(img, 480))}" alt="" loading="lazy">${p.images.length > 1 ? `<span class="dur">1/${p.images.length}</span>` : ''}</div>` : '') +
      `<div class="ptile-tx">${esc(tx || (p.poll ? 'Undian' : 'Post'))}</div><div class="m">${esc(rel(p.at))}${p.likes ? ` · 👍 ${esc(p.likes)}` : ''}</div></a>`;
  }
  function homePostsInner() {
    const list = (S.posts || []).slice(0, 8);
    if (!list.length) return '';
    return `<div class="sec-head"><h2 class="h-sec">Post terkini</h2><a class="more" href="#post">Lihat semua</a></div><div class="strip">${list.map(postTile).join('')}</div>`;
  }
  function homePosts() {
    if (!S.posts) {
      // muat di latar belakang; isi bahagian ini sahaja (tanpa lukis semula skrin Utama)
      loadPosts().then(() => { const el = document.getElementById('home-posts'); if (el) { el.innerHTML = homePostsInner(); el.hidden = !el.innerHTML; } }).catch(() => {});
      return '<section class="sec" id="home-posts" hidden></section>';
    }
    const inner = homePostsInner();
    return inner ? `<section class="sec" id="home-posts">${inner}</section>` : '';
  }

  // ---------- Audio Spotify (episod terkini podcast PROmediaTAJDID, data/spotify.json) ----------
  const spIcon = '<svg class="sp-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1ED760"/><path d="M5.4 8.4c4.4-1.3 9.6-.8 13.2 1.4M6 12.1c3.8-1.1 8-.6 11.2 1.3M6.6 15.5c3.1-.9 6.4-.5 9.1 1.1" fill="none" stroke="#111" stroke-width="1.9" stroke-linecap="round"/></svg>';
  const ppIcon = '<svg class="pp" viewBox="0 0 24 24" aria-hidden="true"><path class="i1" d="M8 5.5v13l10.5-6.5z"/><path class="i2" d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z"/></svg>';
  const spUrl = (kind, id) => `https://open.spotify.com/${kind}/${encodeURIComponent(id)}`;
  const spDur = (s) => { const m = Math.max(1, Math.round(s / 60)); return (m < 60 ? `${m} min` : `${Math.floor(m / 60)}j${m % 60 ? ` ${m % 60}m` : ''}`).replace(/ /g, '\u00a0'); };
  const spMeta = (e) => [e.sec ? spDur(e.sec) : '', e.at ? rel(e.at) : ''].filter(Boolean).join(' · ');
  const spCover = (e) => `<span class="sp-cover">${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
  async function loadSpotify(fresh) {
    if (S.spotify && !fresh) return S.spotify;
    const r = await fetch(dataUrl('spotify', fresh), { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    S.spotify = await r.json();
    return S.spotify;
  }
  // Pautan biasa ke Spotify; tekanan ditangkap oleh act "sp-play" untuk main terus dalam app jika boleh.
  const spLink = (e, cls) => `class="${cls}${S.spNow?.id === e.id && S.spNow.on ? ' on' : ''}" data-act="sp-play" data-sp="${esc(e.id)}" href="${spUrl('episode', e.id)}" target="_blank" rel="noopener"`;
  const spRow = (e) => `<a ${spLink(e, 'sp-row')}>${spCover(e)}<div><div class="t">${esc(e.title)}</div><div class="m">${esc([e.speaker, spMeta(e)].filter(Boolean).join(' · '))}</div></div><span class="sp-play">${ppIcon}</span></a>`;
  function homeSpotifyInner() {
    const d = S.spotify;
    const [top, ...rest] = (d?.episodes || []).slice(0, 5);
    if (!top) return '';
    return `<div class="sec-head"><h2 class="h-sec">Audio Spotify</h2><a class="more" href="#spotify">Semua episod</a></div>
      <div class="sp">
        <div class="sp-top"><a ${spLink(top, 'sp-main')}>${spCover(top)}
          <div class="sp-tx"><span class="sp-tag">Episod terkini</span><div class="t">${esc(top.title)}</div><div class="m">${esc(top.speaker)}</div><div class="m">${esc(spMeta(top))}</div></div></a>
          <div class="sp-acts"><a ${spLink(top, 'sp-btn')}>${ppIcon}<span class="sp-l1">Dengar sekarang</span><span class="sp-l2">Jeda</span></a>
          <a class="sp-open" href="${spUrl('episode', top.id)}" target="_blank" rel="noopener" aria-label="Buka di Spotify">${spIcon}</a></div></div>
        <div class="sp-list">${rest.map(spRow).join('')}</div>
      </div>`;
  }
  // Sub-tab Spotify (tab Media): semua episod podcast, data/spotify-semua.json
  const SP_CHIPS = [
    ['maza', "Prof Dato' Dr MAZA", /maza/i], ['rozaimi', 'Prof Dr Rozaimi Ramle', /rozaimi/i], ['fikrah', 'PODCAST Fikrah Dan Hujah', /fikrah dan huj/i],
    ['salman', 'Ustaz Salman Ali', /salman ali/i], ['forum', 'Forum', /forum/i], ['basit', "Dato' Dr Abdul Basit", /abdul basit/i], ['zakir', 'Dr Zakir Naik', /zakir naik/i]
  ];
  const spText = (e) => `${e.speaker} ${e.title}`;
  async function loadSpAll(fresh) {
    if (S.spAll && !fresh) return S.spAll;
    const r = await fetch(dataUrl('spotify-semua', fresh), { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    S.spAll = await r.json();
    return S.spAll;
  }
  function pageSpotify() {
    if (!S.spAll) {
      loadSpAll().then(() => { if (current() === 'spotify') render(); })
        .catch(() => { const p = view.querySelector('.loading'); if (p && current() === 'spotify') p.textContent = 'Episod tidak dapat dimuatkan. Semak sambungan internet.'; });
      return `<div class="stack">${subTabs('spotify')}<p class="loading">Memuatkan semua episod…</p></div>`;
    }
    const f = S.spFilter || 'semua';
    const chip = (key, label) => `<button type="button" class="chip" data-act="sp-filter" data-key="${key}" aria-pressed="${f === key}">${esc(label)}</button>`;
    return `<div class="stack">
      ${subTabs('spotify')}
      ${searchBox('sp-q', S.spQ || '', 'Cari tajuk atau penceramah', 'Cari episod')}
      <div class="chips" role="group" aria-label="Penapis">${chip('semua', 'Semua')}${SP_CHIPS.map(([k, n]) => chip(k, n)).join('')}</div>
      <div id="sp-results">${spResults()}</div>
    </div>`;
  }
  function spResults() {
    const words = (S.spQ || '').toLowerCase().split(/\s+/).filter(Boolean);
    const re = SP_CHIPS.find(([k]) => k === S.spFilter)?.[2];
    const all = S.spAll.episodes.filter((e) => (!re || re.test(spText(e))) && (!words.length || words.every((w) => spText(e).toLowerCase().includes(w))));
    if (!all.length) return '<p class="empty">Tiada episod sepadan.</p>';
    const shown = all.slice(0, S.spShown || 40);
    return `<div class="sp-count"><p class="muted">${all.length.toLocaleString(LOC)} episod</p><a class="sp-ext" href="${spUrl('show', S.spAll.show)}" target="_blank" rel="noopener">${spIcon}<span>Buka di Spotify</span></a></div>
      <div class="sp sp-all"><div class="sp-list">${shown.map(spRow).join('')}</div></div>` +
      (all.length > shown.length ? `<button type="button" class="btn ghost more-btn" data-act="sp-more">Tunjuk lagi (${(all.length - shown.length).toLocaleString(LOC)} lagi)</button>` : '');
  }
  // Pemain rasmi Spotify (iFrame API) dalam bar di atas menu bawah; kekal berbunyi walaupun bertukar tab.
  // App Android sebelum 2.1.12 tidak membenarkan audio berkunci Spotify dalam WebView, jadi pautan dibuka di luar.
  const spCan = () => !NJS || typeof window.PTNative.spotify === 'function';
  let spApi, spCtl = null;
  const loadSpApi = () => (spApi ||= new Promise((ok, no) => {
    window.onSpotifyIframeApiReady = ok;
    const sc = Object.assign(document.createElement('script'), { src: 'https://open.spotify.com/embed/iframe-api/v1', async: true });
    sc.onerror = () => { spApi = null; sc.remove(); no(new Error('spotify')); };
    document.head.append(sc);
  }));
  function spMark(on) {
    if (S.spNow) S.spNow.on = on;
    document.querySelectorAll('[data-sp]').forEach((el) => el.classList.toggle('on', on && el.dataset.sp === S.spNow?.id));
    spIdle();
  }
  // Pemain Spotify memaparkan skrin "Follow" sebaik audio terhenti (jeda, lompat masa) atau melepasi separuh episod,
  // dan skrin itu tidak boleh ditutup dari luar. Mulai saat itu bar kita mengambil alih paparan; audio tetap dari Spotify.
  function spIdle() {
    const box = document.getElementById('sp-idle'), n = S.spNow;
    if (!box) return;
    if (n?.started && (!n.on || (n.dur && n.pos > n.dur / 2 - 3000))) n.cover = true;
    const show = !!(n?.started && n.cover);
    box.parentElement.classList.toggle('idle', show);
    if (!show) { box.innerHTML = ''; return; }
    if (box.dataset.id !== n.id || !box.firstChild) {
      box.dataset.id = n.id;
      const e = [...(S.spotify?.episodes || []), ...(S.spAll?.episodes || [])].find((x) => x.id === n.id) || { title: '', speaker: '', img: '' };
      const skip = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M8 3 4.5 6.5 8 10M5 6.5h8a6.5 6.5 0 0 1 4.6 11.1' : 'M16 3l3.5 3.5L16 10M19 6.5h-8a6.5 6.5 0 0 0-4.6 11.1'}"/><text x="12" y="20.5">15</text></svg>`;
      box.innerHTML = `${spCover(e)}<div class="sp-itx"><div class="t">${esc(e.title)}</div><div class="m">${esc(e.speaker)}</div>
        <div class="sp-ctl"><button type="button" data-skip="-15" aria-label="Undur 15 saat">${skip(-1)}</button><input type="range" min="0" max="1000" aria-label="Masa"><button type="button" data-skip="15" aria-label="Maju 15 saat">${skip(1)}</button><span></span></div></div>
        <div class="sp-side"><a href="${spUrl('episode', n.id)}" target="_blank" rel="noopener" aria-label="Buka di Spotify">${spIcon}</a><button type="button" class="sp-ires">${ppIcon}</button></div>`;
      box.querySelector('.sp-ires').addEventListener('click', () => spPlay(n.id));
      box.querySelectorAll('[data-skip]').forEach((b) => b.addEventListener('click', () => spSeek(n.pos + b.dataset.skip * 1000)));
      const r = box.querySelector('input');
      r.addEventListener('input', () => { n.drag = true; spTime(r.value / 1000 * n.dur); });
      r.addEventListener('change', () => { n.drag = false; spSeek(r.value / 1000 * n.dur); });
    }
    const b = box.querySelector('.sp-ires');
    b.classList.toggle('on', n.on);
    b.setAttribute('aria-label', n.on ? 'Jeda' : 'Sambung');
    if (!n.drag) spTime(n.pos);
  }
  function spTime(pos) {
    const n = S.spNow, box = document.getElementById('sp-idle'), r = box?.querySelector('input');
    if (!r || !n?.dur) return;
    const k = Math.min(1, Math.max(0, pos / n.dur));
    r.value = k * 1000;
    r.style.setProperty('--k', `${(k * 100).toFixed(2)}%`);
    box.querySelector('.sp-ctl span').textContent = '-' + (dur(Math.round((n.dur - pos) / 1000)) || '0:00');
  }
  function spSeek(pos) {
    const n = S.spNow;
    if (!n?.dur || !spCtl) return;
    n.pos = Math.min(n.dur - 1000, Math.max(0, pos));
    n.seekAt = Date.now();
    spCtl.seek(Math.floor(n.pos / 1000));
    spTime(n.pos);
  }
  function spClose() {
    try { spCtl?.destroy(); } catch { /* sudah tiada */ }
    spCtl = null;
    spMark(false); S.spNow = null;
    document.getElementById('sp-dock')?.remove();
    document.body.classList.remove('has-sp');
  }
  let spPausedAt = 0;
  function spPause() { if (S.spNow?.on) { spPausedAt = Date.now(); try { spCtl?.pause(); } catch { /* belum sedia */ } spMark(false); } }
  async function spPlay(id) {
    if (!(S.spNow?.id === id && S.spNow.on)) { try { player?.pauseVideo(); } catch { /* tiada video */ } }
    if (S.spNow?.id === id) {
      const n = S.spNow;
      if (n.on) { spPause(); return; }
      stopAzan();
      if (n.dur && n.pos >= n.dur - 1500) spSeek(0); // sudah tamat: main dari mula
      spCtl?.resume(); spMark(true);
      return;
    }
    stopAzan();
    spMark(false);
    S.spNow = { id, on: false };
    spMark(true);
    if (spCtl) { spCtl.loadUri(`spotify:episode:${id}`); spCtl.play(); return; }
    if (document.getElementById('sp-dock')) return; // pemain sedang dimuatkan; episod terakhir yang ditekan akan dimainkan
    const dock = Object.assign(document.createElement('div'), { id: 'sp-dock', className: 'sp-dock' });
    dock.innerHTML = '<button type="button" aria-label="Tutup pemain"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="sp-frame"><div></div><div id="sp-idle" class="sp-idle"></div></div>';
    dock.firstChild.addEventListener('click', spClose);
    document.body.append(dock);
    document.body.classList.add('has-sp');
    try {
      const api = await loadSpApi();
      if (!dock.isConnected) return;
      const first = S.spNow.id;
      api.createController(dock.querySelector('.sp-frame > div'), { uri: `spotify:episode:${first}`, width: '100%', height: 80 }, (c) => {
        if (!dock.isConnected) { c.destroy(); return; }
        spCtl = c;
        c.addListener('ready', () => {
          if (spCtl !== c || c.ptPlayed) return;
          c.ptPlayed = true;
          if (S.spNow.id !== first) c.loadUri(`spotify:episode:${S.spNow.id}`);
          if (S.spNow.on) c.play();
        });
        c.addListener('playback_update', ({ data }) => {
          const n = S.spNow;
          if (spCtl !== c || !n) return;
          if (data.playingURI === `spotify:episode:${n.id}` && data.position > 0) {
            if (n.started && data.isPaused) n.cover = true; // terhenti walau sekejap: skrin "Follow" akan keluar
            if (data.duration && !(Date.now() - n.seekAt < 1500)) { n.pos = data.position; n.dur = data.duration; }
            if (!data.isPaused) n.started = true;
          }
          // Di hujung episod Spotify tidak melaporkan jeda; ia hanya melaporkan masa = tempoh penuh.
          if (data.duration && data.position >= data.duration && data.playingURI === `spotify:episode:${n.id}`) {
            n.pos = n.dur = data.duration;
            if (n.on) spMark(false); else spIdle();
            return;
          }
          if (data.isBuffering) { spIdle(); return; }
          const on = !data.isPaused;
          if (on && Date.now() - spPausedAt < 1500) return; // berita lewat sebelum jeda berkuat kuasa
          if (!on && n.on && Date.now() - n.seekAt < 1500) return; // terhenti sekejap semasa lompat masa
          if (on && !n.on) { try { player?.pauseVideo(); } catch { /* tiada video */ } } // dimainkan semula dari bar
          if (on !== n.on) spMark(on); else spIdle();
        });
      });
    } catch { spClose(); window.open(spUrl('episode', id), '_blank', 'noopener'); }
  }
  function homeSpotify() {
    if (!S.spotify) {
      loadSpotify().then(() => { const el = document.getElementById('home-spotify'); if (el) { el.innerHTML = homeSpotifyInner(); el.hidden = !el.innerHTML; } }).catch(() => {});
      return '<section class="sec" id="home-spotify" hidden></section>';
    }
    const inner = homeSpotifyInner();
    return inner ? `<section class="sec" id="home-spotify">${inner}</section>` : '';
  }

  function postResults() {
    const words = postWords();
    const all = words.length ? S.posts.filter((p) => { const h = postHay(p); return words.every((w) => h.includes(w)); }) : S.posts;
    if (!all.length) return `<p class="empty">${words.length ? 'Tiada post sepadan.' : 'Belum ada post.'}</p>`;
    const n = S.postShown || 15;
    const list = all.slice(0, n);
    return (words.length ? `<p class="muted" style="margin:0 0 10px">${all.length.toLocaleString(LOC)} post</p>` : '') +
      `<div class="posts">${list.map(postCard).join('')}</div>` +
      (all.length > n ? `<button type="button" class="btn ghost more-btn" data-act="post-show">Tunjuk lagi (${(all.length - n).toLocaleString(LOC)} lagi)</button>` : '');
  }
  function pagePost() {
    if (!S.posts) {
      loadPosts().then(() => {
        const i = S.postFocus ? S.posts.findIndex((x) => x.id === S.postFocus) : -1;
        if (i >= (S.postShown || 15)) S.postShown = i + 5;
        if (current() === 'post') render();
      })
        .catch(() => { if (current() === 'post') view.innerHTML = `<div class="stack">${subTabs('post')}<p class="empty">Post tidak dapat dimuatkan. Semak sambungan internet.</p></div>`; });
      return `<div class="stack">${subTabs('post')}<p class="loading">Memuatkan post…</p></div>`;
    }
    return `<div class="stack">${subTabs('post')}
      ${searchBox('post-q', S.postQ, 'Cari dalam post', 'Cari post')}
      <div id="post-results">${postResults()}</div>
    </div>`;
  }

  function pageKlip() {
    if (!S.klip) {
      loadKlip().then(() => { if (current() === 'klip') render(); });
      return `<div class="stack">${subTabs('klip')}<p class="loading">Memuatkan semua klip…</p></div>`;
    }
    const list = S.klip;
    const sp = speakers(list).filter((x) => x.n >= 3).slice(0, 15);
    const f = S.klipFilter;
    const chip = (key, label) => `<button type="button" class="chip" data-act="klip-filter" data-key="${esc(key)}" aria-pressed="${f === key}">${esc(label)}</button>`;
    return `<div class="stack">
      ${subTabs('klip')}
      ${searchBox('klip-q', S.klipQ, 'Cari tajuk atau penceramah', 'Cari klip')}
      <div class="chips" role="group" aria-label="Penapis klip">${chip('semua', 'Semua')}${chip('disimpan', 'Disimpan')}${sp.map((s) => chip(s.key, s.name)).join('')}${list.some((v) => !v.speakerKey) ? chip('lain', 'Lain-lain') : ''}</div>
      <div id="klip-results">${klipResults()}</div>
      ${updatedLine()}
    </div>`;
  }
  function klipList() {
    const q = S.klipQ.trim().toLowerCase();
    const f = S.klipFilter;
    const sv = saved();
    return (S.klip || clips()).filter((v) => matchQ(v, q) && (f === 'semua' || (f === 'disimpan' ? sv.has(v.id) : f === 'lain' ? !v.speakerKey : v.speakerKey === f)));
  }
  // Tekan klip = main seperti reel (slide.js). Klip yang tidak boleh dimainkan dalam app kekal ke skrin tonton.
  const klipRow = (v) => (window.Slide && v.embed !== false ? row(v).replace('href="#tonton/', 'href="#slide/') : row(v));
  // Klip di halaman Utama: #slide/semua/<id> atau #slide/sambung/<id> = leret dalam semua klip, bukan penapis tab Klip.
  const klipTile = (v, from) => (window.Slide && v.ch === 'short' && v.embed !== false ? tile(v).replace('href="#tonton/', `href="#slide/${from}/`) : tile(v));
  const slideCtx = (from, first) => ({
    esc, ttl, meta, saved, loadKlip, loadYT, appUrl, playing: spPause, done: saveProgress, setPlayer: (p) => { player = p; },
    // senarai & susunan yang sama seperti dalam tab Klip; pautan terus ke klip di luar senarai itu: guna semua klip
    list: (id) => {
      const items = klipList(), q = S.klipQ.trim(), f = S.klipFilter;
      if (from || !items.some((v) => v.id === id)) return { items: S.klip || clips(), name: 'Semua klip' };
      return { items, name: q ? `"${q}"` : f === 'semua' ? 'Semua klip' : f === 'disimpan' ? 'Disimpan' : f === 'lain' ? 'Lain-lain' : items[0].speaker };
    },
    // klip melebihi 3 minit (atau yang dipilih dalam "Sambung tonton") disambung dari tempat terakhir ditonton
    start: (v) => { const p = progress()[v.id]; return p && (p.d > 180 || (from === 'sambung' && v.id === first)) && p.t / p.d < 0.9 ? Math.max(0, p.t - 3) : 0; }
  });
  function klipResults() {
    const q = S.klipQ.trim().toLowerCase();
    const f = S.klipFilter;
    const all = klipList();
    if (!all.length) return `<p class="empty">${f === 'disimpan' && !q ? 'Belum ada klip disimpan. Tekan "Simpan" semasa menonton.' : q ? 'Tiada klip sepadan.' : 'Tiada klip.'}</p>`;
    const shown = all.slice(0, S.klipShown);
    return `<p class="muted">${all.length.toLocaleString(LOC)} klip${!q && f === 'semua' ? totalViews('short') : ''}</p><div class="list" style="margin-top:10px">${shown.map(klipRow).join('')}</div>` +
      (all.length > shown.length ? `<button type="button" class="btn ghost more-btn" data-act="klip-more">Tunjuk lagi (${(all.length - shown.length).toLocaleString(LOC)} lagi)</button>` : '');
  }

  // Semua rakaman live channel utama: RSS (terkini) + data/live.json (tab Live YouTube, semua siaran).
  async function loadLive(fresh) {
    if (S.liveAll && !fresh) return S.liveAll;
    let extra = [];
    try { const r = await fetch(dataUrl('live', fresh), { cache: 'no-cache' }); if (r.ok) extra = (await r.json()).live || []; } catch { /* guna RSS sahaja */ }
    if (fresh && S.liveAll && !extra.length) return S.liveAll;
    const seen = new Set();
    const list = [];
    for (const v of S.videos) if (v.live === 'recorded' && !seen.has(v.id)) { seen.add(v.id); list.push(v); }
    for (const x of extra) {
      if (seen.has(x.id) || S.byId.get(x.id)?.live === 'upcoming' || x.id === S.liveId) continue;
      seen.add(x.id);
      const p = parseRaw(x.t);
      list.push({ id: x.id, ch: 'full', live: 'recorded', title: p.title, speaker: p.speaker, topic: p.topic, k4: p.k4, date: p.date || x.a, duration: x.d, speakerKey: p.speaker ? normSp(p.speaker) : null, published: (p.date || x.a) ? (p.date || x.a) + 'T12:00:00+08:00' : null, fromPl: true });
    }
    for (const v of list) if (v.speaker && !v.speakerKey) v.speakerKey = normSp(v.speaker);
    S.liveAll = list;
    S.liveById = new Map(list.map((v) => [v.id, v]));
    return list;
  }

  // Jadual akan datang + semua rakaman live, dengan carian, penapis penceramah dan "Tunjuk lagi".
  function liveResults() {
    const q = S.liveQ.trim().toLowerCase();
    const f = S.liveFilter;
    const sv = saved();
    const pass = (v) => f === 'semua' || (f === 'disimpan' ? sv.has(v.id) : v.speakerKey === f);
    const up = upcoming().filter((v) => matchQ(v, q) && pass(v));
    const upHtml = !q && f === 'semua'
      ? `<section class="sec"><h2 class="h-sec">Akan datang</h2>
        ${up.length ? `<div class="list">${up.map(eventRow).join('')}</div><p class="muted">Tekan ikon kalendar untuk peringatan di telefon.</p>` : '<p class="muted">Tiada jadual live diumumkan buat masa ini.</p>'}</section>`
      : up.length ? `<section class="sec"><h2 class="h-sec">Akan datang</h2><div class="list">${up.map(eventRow).join('')}</div></section>` : '';
    if (!S.liveAll) return upHtml + '<p class="loading">Memuatkan rakaman live…</p>';
    const rec = S.liveAll.filter((v) => matchQ(v, q) && pass(v));
    if (!up.length && !rec.length) return `<p class="empty">${f === 'disimpan' && !q ? 'Belum ada rakaman live disimpan. Tekan "Simpan" semasa menonton.' : 'Tiada siaran live sepadan.'}</p>`;
    const shown = rec.slice(0, S.liveShown);
    return upHtml + (rec.length ? `<section class="sec"><h2 class="h-sec">Rakaman Live</h2><p class="muted">${rec.length.toLocaleString(LOC)} siaran</p><div class="list" style="margin-top:10px">${shown.map(row).join('')}</div>` +
      (rec.length > shown.length ? `<button type="button" class="btn ghost more-btn" data-act="live-more">Tunjuk lagi (${(rec.length - shown.length).toLocaleString(LOC)} lagi)</button>` : '') + '</section>' : '');
  }
  function liveChips() {
    if (!S.liveAll) return '';
    const f = S.liveFilter;
    const chip = (key, label) => `<button type="button" class="chip" data-act="live-filter" data-key="${esc(key)}" aria-pressed="${f === key}">${esc(label)}</button>`;
    return `<div class="chips" role="group" aria-label="Penapis penceramah">${chip('semua', 'Semua')}${chip('disimpan', 'Disimpan')}${speakers(S.liveAll).slice(0, 15).map((x) => chip(x.key, x.name)).join('')}</div>`;
  }
  function liveSearch() { const box = document.getElementById('live-results'); if (box) box.innerHTML = liveResults(); }

  function liveNowList(cur) {
    const all = allLive();
    if (all.length < 2) return '';
    return `<section class="sec"><h2 class="h-sec">Live sekarang</h2><div class="list">${all.map((v) => {
      const on = cur && v.id === cur.id;
      return `<button type="button" class="row live-row${on ? ' on' : ''}" data-act="live-pick" data-id="${esc(v.id)}">${thumbBox(v)}<div><div class="t">${esc(ttl(v))}</div>` +
        `<div class="m">${esc([v.speaker, watching(v)].filter(Boolean).join(' · '))}</div>` +
        `${on ? '<div class="m now">Sedang dimainkan</div>' : ''}</div></button>`;
    }).join('')}</div></section>`;
  }

  // Kemas kini bilangan penonton / senarai tanpa memulakan semula pemain video.
  function refreshLiveList() {
    const old = document.querySelector('.live-row')?.closest('section');
    const cur = mainLive()[0];
    const html = liveNowList(cur);
    if (old) { if (html) old.outerHTML = html; else old.remove(); }
    else if (html) render();
    const w = document.getElementById('live-viewers');
    if (w && cur) w.textContent = watching(cur);
  }

  function pageLive() {
    const live = mainLive();
    const up = upcoming();
    if (!S.liveAll) loadLive().then(() => { if (current() === 'live' && document.activeElement?.type !== 'search') render(); else liveSearch(); }).catch(() => {});
    return `<div class="stack">
      <h1 class="h-page">Live</h1>
      ${searchBox('live-q', S.liveQ, 'Cari siaran live atau penceramah', 'Cari siaran live')}
      ${liveChips()}
      ${live.length ? `<section class="sec"><div class="player-wrap live-wrap"><div id="yt"></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${badge(live[0])}<span class="muted" id="live-viewers" style="font-size:13px;font-weight:600">${esc(watching(live[0]))}</span></div>
        <h2 class="watch-title">${esc(ttl(live[0]))}</h2>
        <p class="muted" style="margin:0">${esc(live[0].speaker || 'PROmediaTAJDID')}</p>
        <div class="actions">
          <a class="act" href="#tonton/${esc(live[0].id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4z"/><path d="m10 9 5 3-5 3z"/></svg>Skrin tonton</a>
          <a class="act" href="https://wa.me/?text=${encodeURIComponent('SEDANG LIVE: ' + live[0].title + '\n' + appUrl('#live'))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/></svg>Kongsi</a>
          <a class="act" href="${ytUrl(live[0].id)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>Buka YouTube</a>
        </div></section>${liveNowList(live[0])}` : S.liveChecking ? '<p class="note" style="margin:0">Menyemak siaran langsung…</p>' : `
        <div class="note"><p style="margin:0 0 10px">Tiada siaran langsung sekarang. Bila PROmediaTAJDID mula live, siaran akan terus dimainkan di sini.</p>
        <a class="btn" href="https://www.youtube.com/channel/${esc(S.data?.channels?.find((c) => c.key === 'full')?.id || '')}/live" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#fff" stroke="none"/><path d="M10 8.8v6.4l5.6-3.2z" fill="#D7261E" stroke="none"/></svg>Semak di YouTube</a></div>`}
      <div id="live-results">${liveResults()}</div>
      ${updatedLine()}
    </div>`;
  }

  function pageTonton(id) {
    const v = S.byId.get(id) || S.penuhById?.get(id) || S.klipById?.get(id) || S.liveById?.get(id) || { id, title: 'Video YouTube', ch: 'full', live: 'none', unknown: true };
    if (v.unknown) setTimeout(checkLive, 0); // mungkin video baru dari notifikasi: ambil butirannya dari pelayan
    const isSaved = saved().has(id);
    let more = [];
    let moreTitle = '';
    const s = v.seriesKey && S.series.find((x) => x.key === v.seriesKey);
    if (s) { more = s.items.filter((x) => x.id !== id); moreTitle = 'Dalam siri ini'; }
    if (!more.length && v.speakerKey) { more = (S.penuh || S.videos).filter((x) => x.speakerKey === v.speakerKey && x.id !== id && x.live !== 'upcoming').slice(0, 8); moreTitle = `Lagi dari ${v.speaker}`; }
    if (!more.length) { more = S.videos.filter((x) => x.ch === v.ch && x.id !== id && x.live !== 'upcoming').slice(0, 8); moreTitle = 'Video lain'; }
    return `<div class="stack">
      <div class="player-wrap">${v.embed === false ? noEmbed(id) : '<div id="yt"></div>'}</div>
      <div class="sec">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${badge(v)}${v.live === 'live' ? `<span class="muted" id="tonton-viewers" data-id="${esc(id)}" style="font-size:13px;font-weight:600">${esc(watching(v))}</span>` : ''}${is4k(v) ? '<span class="badge q4k-b" title="Pilih 2160p dalam tetapan kualiti pemain">4K</span>' : ''}${v.series && s ? `<span class="badge soft">${esc(s.name)}${v.ep != null ? ' · Siri ' + v.ep : ''}</span>` : ''}</div>
        <h1 class="watch-title">${esc(ttl(v))}</h1>
        <p class="muted" style="margin:0">${esc(meta(v))}${v.date && v.live !== 'upcoming' ? ' · Kuliah ' + esc(fmtDate(v.date)) : ''}</p>
      </div>
      <div class="actions">
        <button type="button" class="act" data-act="save" data-id="${esc(id)}" aria-pressed="${isSaved}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>${isSaved ? 'Disimpan' : 'Simpan'}</button>
        <a class="act" href="https://wa.me/?text=${encodeURIComponent(v.title + '\n' + appUrl('#tonton/' + id))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/></svg>WhatsApp</a>
        <a class="act" href="${ytUrl(id)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>Buka YouTube</a>
      </div>
      ${v.live === 'upcoming' && calLink(v) ? `<a class="btn ghost" href="${esc(calLink(v))}" target="_blank" rel="noopener">${calIcon}Tambah ke kalendar</a>` : ''}
      <section class="sec"><h2 class="h-sec">${esc(moreTitle)}</h2><div class="list">${more.slice(0, 12).map(row).join('')}</div></section>
    </div>`;
  }

  function noEmbed(id) {
    return `<div class="noembed"><img src="${thumb(id, true)}" alt="" onerror="this.onerror=null;this.src='${thumb(id, false)}'">` +
      `<div class="noembed-msg"><p>Video ini hanya boleh ditonton di YouTube.</p><a class="btn" href="${ytUrl(id)}" target="_blank" rel="noopener">Tonton di YouTube</a></div></div>`;
  }

  // ---------- pemain YouTube ----------
  let ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise((resolve) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
    return ytReady;
  }
  function stopPlayer() {
    clearInterval(tick); tick = null;
    try { player?.destroy(); } catch { /* sudah tiada */ }
    player = null;
  }
  function saveProgress(id) {
    try {
      const t = player.getCurrentTime(), d = player.getDuration();
      if (!d || !isFinite(d) || t < 5) return;
      const p = progress();
      p[id] = { t: Math.round(t), d: Math.round(d), at: Date.now() };
      const keys = Object.keys(p);
      if (keys.length > 400) keys.sort((a, b) => p[a].at - p[b].at).slice(0, keys.length - 400).forEach((k) => delete p[k]);
      store.set('progress', p);
    } catch { /* pemain belum sedia */ }
  }
  async function mountPlayer(id, route = 'tonton/' + id, extra = {}) {
    const YT = await loadYT();
    if (!document.getElementById('yt') || current() !== route) return;
    const p = progress()[id];
    const start = p && p.d && p.t / p.d < 0.9 ? Math.max(0, p.t - 3) : 0;
    player = new YT.Player('yt', {
      videoId: id,
      playerVars: { playsinline: 1, rel: 0, start, origin: location.origin, ...extra },
      events: {
        onError: (e) => {
          if (e.data !== 101 && e.data !== 150 && e.data !== 153) return;
          stopPlayer();
          const wrap = document.querySelector('.player-wrap');
          if (wrap && current() === route) wrap.innerHTML = noEmbed(id);
        },
        onStateChange: (e) => {
          clearInterval(tick);
          if (e.data === YT.PlayerState.PLAYING) spPause(); // jangan berbunyi serentak
          if (e.data === YT.PlayerState.PLAYING) tick = setInterval(() => saveProgress(id), 5000);
          if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) saveProgress(id);
        }
      }
    });
  }

  // ---------- Tetapan & notifikasi ----------
  // Fail audio azan: audio/azan-<key>.mp3. "takbir" = saat tamat takbir pertama (Allahu Akbar x4).
  // Pilihan "Azan" hanya dipaparkan bila senarai ini ada rakaman (rakaman azan Malaysia sedang disediakan).
  // Contoh: { key: 'malaysia', name: 'Azan Malaysia', place: '...', takbir: 30, credit: '...' }
  const MUAZZIN = [];
  const AZAN_READY = MUAZZIN.length > 0;
  const DEF_SET = { solat: false, solatStyle: 'default', muazzin: MUAZZIN[0]?.key || 'malaysia', azanType: 'full', video: true, live: true };
  const prefs = () => {
    const p = { ...DEF_SET, ...store.get('set', {}) };
    if (!AZAN_READY) p.solatStyle = 'default';
    if (!MUAZZIN.some((m) => m.key === p.muazzin)) p.muazzin = DEF_SET.muazzin; // muazzin lama yang sudah dibuang
    return p;
  };
  const NOTIF = 'Notification' in window && 'serviceWorker' in navigator;
  // iPhone/iPad: notifikasi web hanya ada bila app dibuka dari ikon Skrin Utama (bukan dalam Safari)
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const STANDALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const perm = () => (NJS ? String(window.PTNative.permission()) : NOTIF ? Notification.permission : 'unsupported');

  // Keadaan dikongsi dengan service worker (semakan latar belakang) melalui Cache Storage.
  async function stateGet(k, d) { try { const r = await (await caches.open('pt-state')).match('/__' + k); return r ? await r.json() : d; } catch { return d; } }
  async function stateSet(k, v) { try { await (await caches.open('pt-state')).put('/__' + k, new Response(JSON.stringify(v))); } catch { /* tiada storan */ } }
  async function savePrefs(p) {
    store.set('set', p);
    await stateSet('prefs', p);
  }
  // Hantar tetapan, zon dan bahasa kepada app Android.
  // v3: terus melalui window.PTNative (Java). v2 (app 1.1): pautan intent ke BridgeActivity.
  if (NJS || NATIVE) {
    window.PTSync = (p = prefs(), lang = window.I18N?.lang || 'ms') => {
      const z = window.Solat ? Solat.native(!NJS) : {};
      if (NJS) { window.PTNative.setPrefs(JSON.stringify({ ...p, lang, theme: store.get('theme', 'auto'), ...z })); return; }
      const q = new URLSearchParams({ solat: p.solat ? '1' : '0', style: p.solatStyle, m: p.muazzin, t: p.azanType, lang, zone: z.zone || '', zn: z.zn || '', zs: z.zs || '' });
      location.href = `intent://set?${q}#Intent;scheme=ptapp;package=tv.promediatajdid.app;end`;
    };
  }
  // Jawapan dari app v3 (contohnya keputusan kebenaran notifikasi).
  let permWait = null, lastPerm = NJS ? perm() : null;
  // ---------- tema cerah / gelap (Tetapan > Paparan) ----------
  const themePref = () => store.get('theme', 'auto');
  const DARK_MQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function sysDark() {
    try { return typeof window.PTNative?.systemDark === 'function' ? !!window.PTNative.systemDark() : !!DARK_MQ?.matches; } catch { return false; }
  }
  // Warna bar status telefon (app Android) ikut tema; mod bacaan zikir ikut latar skrinnya.
  function syncBars() {
    const sl = document.body.classList.contains('sl-on'); // Slide sentiasa gelap
    const dark = sl || document.documentElement.dataset.theme === 'dark';
    const focus = document.body.classList.contains('zk-on');
    const c = sl ? '#0F0F0F' : dark ? (focus ? '#0E0E0E' : '#141414') : (focus ? '#F6F5F3' : '#FFFFFF');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c);
    try { window.PTNative?.setBars?.(c, !dark); } catch { /* app versi lama */ }
  }
  function applyTheme() {
    const t = themePref();
    document.documentElement.dataset.theme = t === 'dark' || (t === 'auto' && sysDark()) ? 'dark' : 'light';
    syncBars();
  }
  DARK_MQ?.addEventListener?.('change', () => { if (themePref() === 'auto') applyTheme(); });
  applyTheme();

  window.PTNativeCb = (name, val) => {
    if (name === 'sysdark') { if (themePref() === 'auto') applyTheme(); return; }
    if (name === 'loc') { window.Solat?.onLoc(val); return; }
    if (name !== 'perm') return;
    if (permWait) { permWait(val); permWait = null; }
    if (lastPerm !== null && val !== lastPerm && current() === 'tetapan') render();
    notifCardSync();
    if (val === 'granted' && lastPerm !== null && lastPerm !== 'granted') solatOnGrant();
    lastPerm = val;
  };
  if (NJS) S.osOn = true; // video & live dihantar dari pelayan terus ke app
  const SOLAT_KEYS = ['solat', 'solatStyle', 'muazzin', 'azanType'];

  async function notify(title, body, tag, url) {
    if (perm() !== 'granted') return;
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { pt: true, url: url || './#utama' } });
    } catch { try { new Notification(title, { body, tag, icon: 'icons/icon-192.png' }); } catch { /* tidak disokong */ } }
  }

  // Video & siaran live baru: bandingkan dengan senarai yang pernah dilihat.
  async function checkNew() {
    const ids = S.videos.map((v) => v.id);
    const seen = await stateGet('seen', null);
    if (!seen) { await stateSet('seen', ids); return; }
    const old = new Set(seen);
    const fresh = S.videos.filter((v) => !old.has(v.id));
    if (fresh.length) await stateSet('seen', [...new Set([...ids, ...seen])].slice(0, 500));
    const p = prefs();
    if (perm() !== 'granted' || S.osOn) return; // bila OneSignal aktif, notifikasi dihantar dari pelayan
    const vids = fresh.filter((v) => v.live === 'none' && p.video && (!v.published || Date.now() - Date.parse(v.published) < 3 * 86400e3));
    const lives = fresh.filter((v) => v.live !== 'none' && p.live);
    const send = async (list, kind) => {
      if (!list.length) return;
      if (list.length > 3) { await notify((kind === 'live' ? (EN ? 'New live broadcasts' : 'Siaran langsung baru') : (EN ? 'New videos' : 'Video baru')).toUpperCase(), `${list.length} ${kind === 'live' ? (EN ? 'new live broadcasts' : 'siaran langsung baru') : (EN ? 'new videos' : 'video baru')} · PROmediaTAJDID`, 'pt-' + kind, kind === 'live' ? './#live' : './#utama'); return; }
      for (const v of list) {
        const head = kind === 'live'
          ? (v.live === 'upcoming' ? (EN ? 'Live broadcast scheduled' : 'Siaran langsung dijadualkan') : v.live === 'live' ? (EN ? 'Live now' : 'Sedang live sekarang') : (EN ? 'New live recording' : 'Rakaman siaran langsung baru'))
          : v.ch === 'short' ? (EN ? 'New clip' : 'Klip baru') : (EN ? 'New lecture' : 'Kuliah baru');
        await notify(head.toUpperCase(), v.title, 'pt-' + v.id, kind === 'live' && v.live !== 'recorded' ? './#live' : './#tonton/' + v.id);
      }
    };
    await send(vids, 'video');
    await send(lives, 'live');
  }
  // Bila siaran yang dijadualkan bertukar menjadi live.
  function notifyLiveStart(id) {
    const done = store.get('liveNotified', []);
    if (!id || done.includes(id) || !prefs().live || S.osOn) return;
    store.set('liveNotified', [id, ...done].slice(0, 50));
    const v = S.byId.get(id);
    notify((EN ? 'PROmediaTAJDID is live now' : 'PROmediaTAJDID sedang live').toUpperCase(), v ? v.title : '', 'pt-live-' + id, './#live');
  }

  // Waktu solat: notifikasi tepat pada waktunya selagi app dibuka atau berjalan di latar belakang.
  // (App Android native akan menjadualkan notifikasi dan azan walaupun app ditutup.)
  let solatTimer = null;
  let azanAudio = null;
  const PRAYER_EN = { Subuh: 'Fajr', Zohor: 'Dhuhr', Asar: 'Asr', Maghrib: 'Maghrib', Isyak: 'Isha' };
  async function scheduleSolat() {
    clearTimeout(solatTimer); solatTimer = null;
    const p = prefs();
    if (!p.solat || !window.Solat || window.PTNative) return;
    try {
      const d = await Solat.days();
      const nx = d.today && Solat.nextPrayer(d.today, d.tomorrow);
      if (!nx) return;
      const ms = nx.at * 1000 - Date.now();
      if (ms > 24 * 3600e3) return;
      solatTimer = setTimeout(() => {
        // Lewat lebih 2 minit = app dibekukan (iPhone) lalu dibuka semula: jangan keluarkan notifikasi lapuk.
        if (Date.now() - nx.at * 1000 > 120e3) { setTimeout(scheduleSolat, 60 * 1000); return; }
        const z = Solat.zone();
        const fromServer = S.osOn && !NATIVE; // pelayan sudah hantar notifikasi waktu solat
        if (fromServer) { if (p.solatStyle === 'azan' && !document.hidden) playAzan(p.muazzin, p.azanType); setTimeout(scheduleSolat, 60 * 1000); return; }
        const name = EN ? PRAYER_EN[nx.label] || nx.label : nx.label;
        notify((EN ? `${name} prayer time` : `Waktu ${name}`).toUpperCase(), EN ? `It is now time for ${name} prayer (${z.name}).` : `Telah masuk waktu solat ${name} bagi ${z.name}.`, 'pt-solat', './#utama');
        if (p.solatStyle === 'azan') playAzan(p.muazzin, p.azanType);
        setTimeout(scheduleSolat, 60 * 1000);
      }, Math.max(0, ms));
    } catch { /* cuba lagi bila app dibuka semula */ }
  }
  function stopAzan() { S.azanLive = false; if (azanAudio) { azanAudio.pause(); azanAudio = null; } document.querySelectorAll('[data-act="azan-test"]').forEach((b) => { b.lastChild.textContent = 'Dengar contoh'; }); }
  function playAzan(key, type, btn) {
    stopAzan();
    const m = MUAZZIN.find((x) => x.key === key) || MUAZZIN[0]; // pilihan lama yang sudah tiada -> pilihan pertama
    if (!m) return;
    const a = new Audio(`audio/azan-${m.key}.mp3`);
    azanAudio = a;
    S.azanLive = !btn; // azan sebenar (bukan contoh) terus berbunyi walaupun bertukar skrin
    if (type === 'takbir') a.addEventListener('timeupdate', () => { if (a.currentTime >= m.takbir) stopAzan(); });
    a.addEventListener('ended', stopAzan);
    a.addEventListener('error', () => {
      stopAzan();
      const msg = document.getElementById('azan-msg');
      if (msg) msg.textContent = 'Audio azan belum tersedia untuk muazzin ini.';
    });
    a.play().then(() => { if (btn) btn.lastChild.textContent = 'Henti'; }).catch(() => {});
  }

  // OneSignal: langganan push dari pelayan. Tag "video"/"live" ikut togol dalam Tetapan.
  const OS_APP = '500371b2-d766-424b-a4e7-c896d8019dda';
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  if (!NJS) OneSignalDeferred.push(async (OneSignal) => {
    try {
      // 'origin' + 'navigate': tekan notifikasi guna tetingkap app yang sedia terbuka dan terus ke pautannya
      // (tanpa ini, iPhone hanya bawa app ke depan tanpa buka video).
      await OneSignal.init({ appId: OS_APP, serviceWorkerPath: 'sw.js', serviceWorkerParam: { scope: './' }, autoResubscribe: true, notifyButton: { enable: false },
        notificationClickHandlerMatch: 'origin', notificationClickHandlerAction: 'navigate' });
      S.os = OneSignal;
      OneSignal.Notifications.addEventListener('click', (e) => {
        const u = e?.result?.url || e?.notification?.launchURL || '';
        const h = u.includes('#') ? u.slice(u.indexOf('#')) : '';
        if (h && location.hash !== h) location.hash = h;
      });
      OneSignal.User.PushSubscription.addEventListener('change', () => { S.osOn = !!OneSignal.User.PushSubscription.optedIn; stateSet('os', S.osOn); if (current() === 'tetapan') render(); });
      syncOS();
    } catch { /* OneSignal tidak dapat dimuatkan: guna semakan dalam app */ }
  });
  window.PTOSSync = () => syncOS();
  async function syncOS() {
    if (NJS) { if (!S.zonAsk) window.PTSync(); return; }
    const OS = S.os;
    if (!OS) return;
    const p = prefs();
    try {
      const want = p.video || p.live || (p.solat && !NATIVE);
      if (want && perm() === 'granted' && !OS.User.PushSubscription.optedIn) await OS.User.PushSubscription.optIn();
      if (!want && OS.User.PushSubscription.optedIn) await OS.User.PushSubscription.optOut();
      // Waktu solat dari pelayan (iPhone tidak benarkan app web berjalan di latar belakang):
      // tag "solat" dan "zon" dipakai oleh scripts/solat-push.mjs. App Android menjadualkan sendiri.
      const z = window.Solat?.zone?.() || {};
      await OS.User.addTags({ video: p.video ? '1' : '0', live: p.live ? '1' : '0', solat: p.solat && !NATIVE ? '1' : '0', zon: z.code || '' });
      OS.User.setLanguage?.(EN ? 'en' : 'ms');
    } catch { /* cuba lagi kemudian */ }
    S.osOn = !!OS.User.PushSubscription.optedIn;
    stateSet('os', S.osOn);
  }

  async function askPermission() {
    if (NJS) {
      if (perm() !== 'default') return perm();
      return new Promise((res) => { permWait = res; window.PTNative.requestPermission(); setTimeout(() => { if (permWait === res) { permWait = null; res(perm()); } }, 60000); });
    }
    if (!NOTIF || perm() !== 'default') return perm();
    try { return await Notification.requestPermission(); } catch { return perm(); }
  }
  // App Android: minta kebenaran notifikasi terus pada kali pertama app dibuka (Android 13+ mematikannya secara lalai).
  // Jika ditolak, kad peringatan dipaparkan di Utama; dialog tidak diulang sendiri.
  const wantsContent = () => { const p = prefs(); return p.video || p.live || p.solat; };
  function askFirstOpen() {
    if (!NJS || store.get('notifAsked', 0) || perm() !== 'default' || !wantsContent()) return;
    store.set('notifAsked', Date.now());
    askPermission().then(notifCardSync);
  }
  // Selepas "Allow": hidupkan juga notifikasi waktu solat, kecuali pengguna sudah pernah mengubah tetapan notifikasi sendiri.
  // Zon belum dipilih -> buka halaman zon dahulu (lalai Kuala Lumpur); app diberitahu selepas zon dipilih atau halaman itu ditinggalkan.
  function solatOnGrant() {
    if (!NJS || store.get('set', null)) return;
    savePrefs({ ...prefs(), solat: true });
    scheduleSolat();
    if (store.get('zone', null)) { window.PTSync(); if (current() === 'tetapan') render(); return; }
    S.zonAsk = true; store.set('zonPend', 1);
    if (current() === 'zon') render(); else location.hash = '#zon';
  }
  function notifCard() {
    if (!NJS) return '';
    const pm = perm(), show = store.get('notifAsked', 0) && !store.get('notifCardOff', 0) && (pm === 'default' || pm === 'denied') && wantsContent();
    return `<div id="notif-card"${show ? '' : ' hidden'}>${show ? `<section class="set-card notif-card">
      <button type="button" class="notif-x" data-act="notif-card-off" aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <h2 class="h-sec">Notifikasi belum dihidupkan</h2>
      <p class="muted">Hidupkan supaya anda tahu bila ada kuliah baru atau siaran langsung.</p>
      ${pm === 'default' ? '<button type="button" class="btn" data-act="notif-allow">Benarkan notifikasi</button>' : '<button type="button" class="btn" data-act="notif-settings">Buka tetapan notifikasi</button>'}
    </section>` : ''}</div>`;
  }
  function notifCardSync() { const el = document.getElementById('notif-card'); if (el) el.outerHTML = notifCard(); }
  async function registerPeriodic() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!reg.periodicSync) return;
      const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
      if (st.state === 'granted') await reg.periodicSync.register('pt-new', { minInterval: 60 * 60 * 1000 });
    } catch { /* tidak disokong */ }
  }

  const sw = (key, on, title, sub) => `<label class="sw-row"><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>` +
    `<input type="checkbox" role="switch" class="switch" data-set="${key}"${on ? ' checked' : ''}></label>`;
  const seg = (act, cur, opts, label) => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) =>
    `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</div>`;
  function pageTetapan() {
    const p = prefs();
    const pm = perm();
    const wantsNotif = p.solat || p.video || p.live;
    const shareIcon = '<svg class="ios-share" viewBox="0 0 24 24" aria-label="Kongsi"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v9h14v-9"/></svg>';
    const permNote = IOS && !STANDALONE && !NJS ? `<div class="note ios-note"><b>Notifikasi di iPhone</b><ol><li>Tekan butang Kongsi ${shareIcon} di bawah skrin Safari.</li><li>Pilih <b>Tambah ke Skrin Utama</b>, kemudian tekan <b>Tambah</b>.</li><li>Buka app dari ikon PROmediaTAJDID di Skrin Utama, kemudian hidupkan notifikasi di sini.</li></ol></div>`
      : pm === 'unsupported' ? '<p class="note">Telefon ini tidak menyokong notifikasi.</p>'
      : pm === 'denied' ? '<p class="note">Notifikasi disekat untuk app ini. Benarkan dalam tetapan telefon.</p>' + (NJS ? '<button type="button" class="btn ghost" data-act="notif-settings">Buka tetapan notifikasi</button>' : '')
      : pm === 'default' && wantsNotif ? '<button type="button" class="btn" data-act="notif-allow">Benarkan notifikasi</button>'
      // Web (terutama iPhone): kebenaran ada tetapi langganan pelayan belum aktif -> perlu tekan butang (iPhone mahu tekanan pengguna)
      : pm === 'granted' && wantsNotif && !NJS && !NATIVE && S.os && !S.osOn ? '<p class="note">Notifikasi belum disambungkan ke pelayan, jadi ia hanya keluar bila app dibuka.</p><button type="button" class="btn" data-act="os-optin">Sambungkan notifikasi</button>' : '';
    return `<div class="stack settings">
      <h1 class="h-page">Tetapan</h1>
      <section class="set-card"><h2 class="h-sec">Bahasa</h2>
        ${seg('lang', window.I18N?.lang || 'ms', [['ms', 'Bahasa Melayu'], ['en', 'English']], 'Bahasa')}</section>
      <section class="set-card"><h2 class="h-sec">Paparan</h2>
        ${seg('theme', themePref(), [['auto', 'Ikut telefon'], ['light', 'Cerah'], ['dark', 'Gelap']], 'Paparan')}</section>
      <section class="set-card"><h2 class="h-sec">Notifikasi waktu solat</h2>
        ${sw('solat', p.solat, 'Notifikasi waktu solat', 'Beritahu setiap kali masuk waktu solat')}
        ${p.solat && AZAN_READY ? `<div class="set-sub"><p class="set-label">Gaya notifikasi</p>
          ${seg('solat-style', p.solatStyle, [['default', 'Notifikasi biasa'], ['azan', 'Azan']], 'Gaya notifikasi')}
          ${p.solatStyle === 'azan' ? `${MUAZZIN.length > 1 ? `<p class="set-label">Muazzin</p>
            <div class="opts" role="radiogroup" aria-label="Muazzin">${MUAZZIN.map((m) =>
              `<button type="button" class="opt" role="radio" data-act="muazzin" data-v="${m.key}" aria-checked="${p.muazzin === m.key}"><b>${esc(m.name)}</b><small>${esc(m.place)}</small></button>`).join('')}</div>` : ''}
            <p class="set-label">Jenis azan</p>
            ${seg('azan-type', p.azanType, [['full', 'Azan penuh'], ['takbir', 'Takbir pertama sahaja']], 'Jenis azan')}
            <button type="button" class="btn ghost" data-act="azan-test"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v6h4l5 4V5L9 9z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>Dengar contoh</button>
            <p class="muted" id="azan-msg" role="status" style="margin:0"></p>
            ${NATIVE ? '<p class="muted" style="margin:0">Azan tetap berbunyi walaupun app ditutup.</p>' : ''}
            ${MUAZZIN.filter((m) => m.credit).map((m) => `<p class="credit">${esc(m.credit)}</p>`).join('')}` : ''}</div>` : ''}
      </section>
      ${NATIVE ? `<section class="set-card"><h2 class="h-sec">Widget waktu solat</h2>
        <p class="muted" style="margin:0">${IOS_APP ? 'Tekan lama pada Skrin Utama, tekan Edit, pilih Tambah Widget, kemudian cari PROmediaTAJDID.' : 'Tekan lama pada skrin utama telefon, pilih Widget, kemudian pilih PROmediaTAJDID.'}</p></section>` : ''}
      <section class="set-card"><h2 class="h-sec">Notifikasi kandungan</h2>
        ${sw('video', p.video, 'Video & post baru', 'Beritahu bila video atau post baru dimuat naik di channel')}
        ${sw('live', p.live, 'Siaran langsung baru', 'Beritahu bila siaran langsung baru dijadualkan atau bermula')}
      </section>
      ${permNote}
      <section class="set-card"><h2 class="h-sec">Ikuti kami</h2>
        <div class="follow">${FOLLOW.map((f) => `<a class="follow-row" href="${f.url}" target="_blank" rel="noopener">
          <span class="follow-ic" style="background:${f.bg}">${f.icon}</span>
          <span class="follow-tx"><b>${f.name}</b><small>${f.sub}</small></span>
          <svg class="follow-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>`).join('')}</div>
      </section>
      <a class="btn ghost" href="${feedbackUrl()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>Kongsi maklum balas</a>
      <footer class="set-foot">
        ${APP_VER ? `<p class="ver">${esc(APP_VER)}</p>` : ''}
        <p class="copy">© ${new Date().getFullYear()} PROmediaTAJDID</p>
        <p>Seliaan penuh <a href="mailto:lokman@promediatajdid.tv">lokman@promediatajdid.tv</a></p>
        <p><a href="privacy.html" target="_blank" rel="noopener">Dasar Privasi</a></p>
      </footer>
    </div>`;
  }
  // Emel maklum balas: dibuka dalam app emel pengguna, tajuk & versi app sudah diisi.
  const feedbackUrl = () => 'mailto:lokman@promediatajdid.tv?subject=' +
    encodeURIComponent((EN ? 'PROmediaTAJDID app feedback' : 'Maklum balas app PROmediaTAJDID') + (APP_VER ? ` (${APP_VER})` : ''));
  const FOLLOW = [
    { name: 'WhatsApp Channel', sub: 'Dapatkan update terkini terus di WhatsApp', url: 'https://whatsapp.com/channel/0029Va69vTOJf05aBcwZuN3k', bg: '#25D366',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm5.7 13.9c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.1.1.3 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 .9c.3.2.5.2.6.4.1.1.1.7-.1 1.4z"/></svg>' },
    { name: 'Facebook', sub: 'PROmediaTAJDID', url: 'https://www.facebook.com/promediatajdid3', bg: '#1877F2',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M13.4 21v-7.6H16l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.7v3h2.6V21z"/></svg>' },
    { name: 'TikTok', sub: '@promediatajdidofficial', url: 'https://www.tiktok.com/@promediatajdidofficial', bg: '#000000',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M16.6 3h-3.1v12.3a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.9 5.9 0 1 0 5 5.8V9.1a7.6 7.6 0 0 0 4.4 1.4V7.4a4.5 4.5 0 0 1-4.4-4.4z"/></svg>' },
  ];
  async function setPref(k, v) {
    const p = { ...prefs(), [k]: v };
    await savePrefs(p);
    if (NJS) { window.PTSync(p); if (v === true || k === 'solatStyle') await askPermission(); }
    else if (NATIVE && SOLAT_KEYS.includes(k)) window.PTSync(p); // app 1.1 minta kebenaran sendiri
    else if (v === true || k === 'solatStyle') { await askPermission(); registerPeriodic(); }
    if (k === 'video' || k === 'live' || k === 'solat') syncOS();
    scheduleSolat();
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  // Leret jari ke kiri/kanan untuk tukar sub-tab dalam tab Media (Kuliah | Klip | Playlist | Spotify | Post)
  const SUB_ROUTES = ['penuh', 'klip', 'playlist', 'spotify', 'post'];
  let swipe = null;
  view.addEventListener('touchstart', (e) => {
    swipe = null;
    if (e.touches.length !== 1 || SUB_ROUTES.indexOf(current()) < 0) return;
    const t = e.touches[0];
    // abaikan tepi skrin (gerak isyarat "kembali" telefon) dan baris yang boleh ditatal ke sisi
    if (t.clientX < 24 || t.clientX > innerWidth - 24) return;
    if (e.target.closest('.chips, .strip, input, textarea, iframe, #yt')) return;
    swipe = { x: t.clientX, y: t.clientY, t: Date.now() };
  }, { passive: true });
  view.addEventListener('touchend', (e) => {
    if (!swipe) return;
    const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, dt = Date.now() - swipe.t;
    swipe = null;
    if (dt > 700 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const i = SUB_ROUTES.indexOf(current()) + (dx < 0 ? 1 : -1);
    if (i >= 0 && i < SUB_ROUTES.length) location.hash = '#' + SUB_ROUTES[i];
  }, { passive: true });
  view.addEventListener('touchcancel', () => { swipe = null; }, { passive: true });

  // ---------- laluan ----------
  const TAB_ORDER = ['utama', 'penuh', 'live', 'donate', 'tetapan'];
  const current = () => decodeURIComponent(location.hash.slice(1)) || 'utama';
  function loadAdmin() {
    if (document.getElementById('admin-js')) return;
    const sc = Object.assign(document.createElement('script'), { id: 'admin-js', src: 'admin.js?v=96' });
    sc.onload = () => { if (current() === 'admin') render(); };
    document.head.append(sc);
  }
  function render() {
    // pautan notifikasi #post/ID -> buka senarai Post dan tatal ke post itu
    if (current().startsWith('post/')) {
      const id = current().slice(5);
      S.postFocus = id; S.postQ = '';
      const i = (S.posts || []).findIndex((x) => x.id === id);
      if (i >= (S.postShown || 15)) S.postShown = i + 5;
      history.replaceState(null, '', '#post');
    }
    const r = current();
    const reel = r.startsWith('slide/') && !!window.Slide;
    if (reel && S.reel === r && document.getElementById('sl')) return; // jangan mulakan semula klip yang sedang dimainkan
    S.reel = r;
    window.Slide?.stop();
    stopPlayer();
    if (r !== 'tetapan' && azanAudio && !S.azanLive) stopAzan();
    const tab = r.startsWith('siri/') || r === 'zon' || r === 'zikir' || r.startsWith('zikir/') || r === 'kiblat' ? 'utama' : r === 'pustaka' || r === 'klip' || (reel && r.split('/').length < 3) || r === 'spotify' || r === 'post' || r.startsWith('playlist') ? 'penuh' : r.split('/')[0];
    // peralihan: tab di kanan masuk dari kanan, tab di kiri masuk dari kiri
    const iNew = TAB_ORDER.indexOf(tab), iOld = TAB_ORDER.indexOf(S.lastTab);
    const slide = !reel && S.lastTab && tab !== S.lastTab && iNew >= 0 && iOld >= 0 ? (iNew > iOld ? 'from-right' : 'from-left') : '';
    S.lastTab = tab;
    // sub-tab dalam tab Video (Kuliah | Klip | Playlist | Spotify | Post): kandungan meluncur ikut arah, penanda putih turut bergerak
    const sub = r === 'penuh' ? 0 : r === 'klip' ? 1 : r === 'playlist' || r.startsWith('playlist/') ? 2 : r === 'spotify' ? 3 : r === 'post' ? 4 : undefined;
    const prevSub = S.lastSub;
    S.lastSub = sub;
    const subMove = !slide && sub !== undefined && prevSub !== undefined && sub !== prevSub && r.indexOf('/') < 0;
    document.querySelectorAll('.tabs a').forEach((a) => {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (!S.data) return;
    let html;
    if (r === 'pustaka') { location.replace('#penuh'); return; }
    if (r === 'penuh') html = pagePenuh();
    else if (r === 'playlist') html = pagePlaylists();
    else if (r.startsWith('playlist/')) html = pagePlaylist(r.slice(9));
    else if (r === 'donate') html = pageDonate();
    else if (r === 'tetapan') html = pageTetapan();
    else if (r === 'klip') html = pageKlip();
    else if (reel) html = Slide.page();
    else if (r === 'spotify') html = pageSpotify();
    else if (r === 'post') html = pagePost();
    else if (r === 'live') html = pageLive();
    else if (r === 'tonton-live') { location.replace('#live'); return; }
    else if (r === 'zon' && window.Solat) html = (S.zonAsk ? '<p class="note" style="margin:0 0 14px"><b>Notifikasi waktu solat sudah dihidupkan.</b> Pilih zon anda supaya waktunya tepat.</p>' : '') + Solat.zonePage();
    else if ((r === 'zikir' || r.startsWith('zikir/')) && window.Zikir) html = Zikir.page(r);
    else if (r === 'kiblat' && window.Kiblat) html = Kiblat.page();
    else if (r.startsWith('siri/')) html = pageSiri(r.slice(5));
    else if (r.startsWith('tonton/')) html = pageTonton(r.slice(7));
    else if (r === 'admin') {
      // halaman admin (tersembunyi): dimuatkan bila perlu; jangan lukis semula borang yang sedang diisi
      if (view.querySelector('#adm')) return;
      if (!window.Admin) { loadAdmin(); html = '<p class="muted" style="text-align:center;padding:40px 0">Memuatkan…</p>'; }
      else html = Admin.page();
    }
    else html = pageUtama();
    view.innerHTML = html;
    window.Zikir?.after(r);
    window.Kiblat?.after(r);
    if (reel) { const [id, from] = r.slice(6).split('/').reverse(); Slide.mount(slideCtx(from, id), id); }
    syncBars();
    if (slide) { view.classList.remove('from-right', 'from-left'); void view.offsetWidth; view.classList.add(slide); }
    const nav = view.querySelector('.subtabs');
    if (nav && sub !== undefined) {
      nav.style.setProperty('--i', subMove ? prevSub : sub);
      if (subMove) {
        requestAnimationFrame(() => requestAnimationFrame(() => nav.style.setProperty('--i', sub)));
        const dir = sub > prevSub ? 'from-right' : 'from-left';
        for (let el = nav.nextElementSibling; el; el = el.nextElementSibling) el.classList.add(dir);
      }
    }
    window.scrollTo(0, 0);
    if (r.startsWith('tonton/')) mountPlayer(r.slice(7));
    if (r.startsWith('playlist/') && S.pl.has(r.slice(9))) mountPlaylist(r.slice(9));
    if (r === 'live' && mainLive()[0]) mountPlayer(mainLive()[0].id, 'live', { autoplay: 1 });
    if (r === 'utama' && window.Solat) Solat.fill();
    if (r === 'post' && S.postFocus && S.posts) { const el = view.querySelector(`[data-pid="${CSS.escape(S.postFocus)}"]`); S.postFocus = null; if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 0); }
    if (r === 'zon' && window.Solat) Solat.zoneList();
    livePill();
    const t = S.byId.get(r.slice(7)) || S.penuhById?.get(r.slice(7)) || S.klipById?.get(r.slice(7)) || S.liveById?.get(r.slice(7));
    document.title = r.startsWith('tonton/') && t ? `${ttl(t)} · PROmediaTAJDID` : 'PROmediaTAJDID';
  }

  view.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'sp-play') { if (spCan()) { e.preventDefault(); spPlay(b.dataset.sp); } }
    else if (act === 'sp-filter') { S.spFilter = b.dataset.key; S.spShown = 40; render(); }
    else if (act === 'sp-more') { S.spShown = (S.spShown || 40) + 60; document.getElementById('sp-results').innerHTML = spResults(); }
    else if (act === 'lib-filter') { S.lib.filter = b.dataset.key; S.lib.shown = 60; render(); }
    else if (act === 'lib-more') { S.lib.shown += 100; document.getElementById('lib-results').innerHTML = libResults(); }
    else if (act === 'pl-play') {
      const i = Number(b.dataset.i);
      try { player.playVideoAt(i); } catch { location.hash = '#tonton/' + b.dataset.id; return; }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    else if (act === 'klip-filter') { S.klipFilter = b.dataset.key; S.klipShown = 60; render(); }
    else if (act === 'live-filter') { S.liveFilter = b.dataset.key; S.liveShown = 60; render(); }
    else if (act === 'live-more') { S.liveShown += 100; liveSearch(); }
    else if (act === 'live-pick') { S.livePick = b.dataset.id; render(); }
    else if (act === 'post-open') {
      const i = (S.posts || []).findIndex((x) => x.id === b.dataset.pid);
      S.postFocus = b.dataset.pid; S.postQ = ''; if (i >= (S.postShown || 15)) S.postShown = i + 5;
      return; // pautan #post meneruskan navigasi
    }
    else if (act === 'post-more') { b.previousElementSibling?.classList.remove('clamp'); b.remove(); }
    else if (act === 'post-show') { S.postShown = (S.postShown || 15) + 15; document.getElementById('post-results').innerHTML = postResults(); }
    else if (act === 'klip-more') { S.klipShown += 100; document.getElementById('klip-results').innerHTML = klipResults(); }
    else if (act === 'zon-gps') Solat.gps();
    else if (act === 'lang') {
      const l = b.dataset.v;
      if (l === (window.I18N?.lang || 'ms')) return;
      if (NJS) { window.PTSync(prefs(), l); window.I18N?.set(l); }
      else if (NATIVE) { window.PTSync(prefs(), l); setTimeout(() => window.I18N?.set(l), 600); } else window.I18N?.set(l);
    }
    else if (act === 'theme') { store.set('theme', b.dataset.v); applyTheme(); if (NJS) window.PTSync?.(); /* widget ikut tema */ const y = window.scrollY; render(); window.scrollTo(0, y); }
    else if (act === 'solat-style') setPref('solatStyle', b.dataset.v);
    else if (act === 'muazzin') setPref('muazzin', b.dataset.v);
    else if (act === 'azan-type') setPref('azanType', b.dataset.v);
    else if (act === 'azan-test') { if (azanAudio) stopAzan(); else { const p = prefs(); playAzan(p.muazzin, p.azanType, b); } }
    else if (act === 'os-optin') {
      // terus dalam tekanan butang (tanpa await dahulu) supaya iPhone benarkan langganan push
      const ps = S.os?.User?.PushSubscription;
      Promise.resolve(ps?.optIn()).catch(() => {}).then(() => syncOS()).then(() => render());
    }
    else if (act === 'notif-allow') askPermission().then(() => { if (!NJS) registerPeriodic(); syncOS(); render(); });
    else if (act === 'notif-card-off') { store.set('notifCardOff', Date.now()); notifCardSync(); }
    else if (act === 'notif-settings') window.PTNative?.openSettings?.();
    else if (act === 'zon-pick') Solat.pick(b.dataset.code);
    else if (act === 'save') {
      const sv = saved();
      const id = b.dataset.id;
      sv.has(id) ? sv.delete(id) : sv.add(id);
      store.set('saved', [...sv]);
      const on = sv.has(id);
      b.setAttribute('aria-pressed', on);
      b.lastChild.textContent = on ? 'Disimpan' : 'Simpan';
    }
  });
  view.addEventListener('change', (e) => {
    if (e.target.matches('.switch[data-set]')) setPref(e.target.dataset.set, e.target.checked);
    else if (e.target.id === 'zon-auto') Solat.setAuto(e.target.checked);
  });
  view.addEventListener('input', (e) => {
    if (e.target.id === 'zon-q') { Solat.zoneList(e.target.value); return; }
    if (e.target.id === 'post-q') { S.postQ = e.target.value; S.postShown = 15; document.getElementById('post-results').innerHTML = postResults(); return; }
    if (e.target.id === 'sp-q') { S.spQ = e.target.value; S.spShown = 40; document.getElementById('sp-results').innerHTML = spResults(); return; }
    if (e.target.id === 'klip-q') { S.klipQ = e.target.value; S.klipShown = 60; document.getElementById('klip-results').innerHTML = klipResults(); return; }
    if (e.target.id === 'live-q') { S.liveQ = e.target.value; S.liveShown = 60; liveSearch(); return; }
    if (e.target.id === 'pl-q') { S.plQ = e.target.value; document.getElementById('pl-results').innerHTML = plResults(); return; }
    if (e.target.id !== 'lib-q') return;
    S.lib.q = e.target.value; S.lib.shown = 60;
    document.getElementById('lib-results').innerHTML = libResults();
  });
  // Butang back: kembali ke halaman tadi pada kedudukan skrol yang sama.
  // Setiap entri sejarah diberi kunci; jika kunci sudah ada, pengguna sedang back/forward.
  const scrollPos = new Map();
  let navKey;
  const markNav = () => {
    navKey = history.state?.k;
    const back = !!navKey;
    if (!back) { navKey = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); history.replaceState({ k: navKey }, ''); }
    return back;
  };
  history.scrollRestoration = 'manual';
  window.addEventListener('scroll', () => { scrollPos.set(navKey, window.scrollY); }, { passive: true });
  markNav();
  window.addEventListener('hashchange', () => {
    const y = history.state?.k ? scrollPos.get(history.state.k) || 0 : 0;
    const focus = current().startsWith('post/') || S.postFocus;
    if (S.zonAsk && current() !== 'zon') { S.zonAsk = false; store.set('zonPend', 0); window.PTSync?.(); }
    render();
    const back = markNav(), k = navKey;
    if (!back || !y || focus) return;
    // sesetengah bahagian dimuatkan selepas halaman dilukis: betulkan semula, kecuali pengguna sudah menyentuh skrin
    let touched = false;
    const stop = () => { touched = true; };
    for (const ev of ['touchstart', 'wheel', 'keydown']) window.addEventListener(ev, stop, { passive: true, once: true });
    const fix = () => { if (!touched && navKey === k) window.scrollTo(0, y); };
    fix();
    for (const ms of [60, 250, 600]) setTimeout(fix, ms);
  });
  window.addEventListener('pagehide', () => { const r = current(); if (player && r.startsWith('tonton/')) saveProgress(r.slice(7)); });

  // ---------- kesan siaran langsung terus dari YouTube ----------
  // Calon: video live yang dijadualkan/bertarikh hari ini, atau yang server tandakan sedang live.
  // Setiap calon diuji dengan pemain YouTube tersembunyi (senyap); YouTube memberitahu sama ada ia sedang live.
  function liveCandidates() {
    const today = todayMY();
    const now = Date.now();
    return S.videos.filter((v) => v.ch === 'full' && v.embed !== false && (
      v.live === 'live' ||
      ((v.live === 'upcoming' || v.live === 'recorded') && v.date === today) ||
      (v.live === 'upcoming' && v.scheduled && Math.abs(Date.parse(v.scheduled) - now) < 6 * 3600e3)
    )).slice(0, 4);
  }
  async function probe(id) {
    const YT = await loadYT();
    return new Promise((resolve) => {
      const host = document.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText = 'position:fixed;left:-10000px;top:0;width:320px;height:180px;pointer-events:none;';
      const inner = document.createElement('div');
      host.appendChild(inner);
      document.body.appendChild(host);
      let done = false, p = null, iv = null;
      const finish = (v) => {
        if (done) return; done = true;
        clearInterval(iv); clearTimeout(timer);
        try { p?.destroy(); } catch { /* sudah tiada */ }
        host.remove(); resolve(v);
      };
      const timer = setTimeout(() => finish(undefined), 20000);
      p = new YT.Player(inner, {
        videoId: id,
        playerVars: { mute: 1, playsinline: 1, origin: location.origin },
        events: {
          onReady: () => {
            try { p.mute(); p.playVideo(); } catch { /* abaikan */ }
            const t0 = Date.now();
            iv = setInterval(() => {
              let st = -1, d = {};
              try { st = p.getPlayerState(); d = p.getVideoData() || {}; } catch { /* belum sedia */ }
              if (st === 1 || st === 3) finish(d.isLive === true);
              else if (Date.now() - t0 > 10000) finish(false); // belum bermula / sudah tamat
            }, 500);
          },
          onError: () => finish(undefined)
        }
      });
    });
  }
  // Status live dari Worker pt-push (semak YouTube setiap 2 minit). data/videos.json dikemas kini oleh GitHub,
  // yang kadang-kadang lewat 1–2 jam, jadi siaran baru / jadual baru diambil terus dari sini.
  const LIVE_API = 'https://push.promediatajdid.tv/live';
  const ymdOf = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(iso));
  const liveTitle = (t) => String(t || '').replace(/^\s*\(?\s*\u{1F534}?\s*live\s*\)?\s*/iu, '').replace(/^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\s*/, '').trim() || t;
  // Klip & kuliah baru dari Worker (semakan setiap 2 minit): masuk senarai terus, tanpa tunggu GitHub.
  function mergeServerVideos() {
    let n = 0;
    for (const x of S.srvVideos || []) {
      if (!x?.id || S.byId.has(x.id)) continue;
      const p = x.ch === 'full' ? parseRaw(x.title) : { title: x.title };
      const v = { id: x.id, ch: x.ch, rawTitle: x.title, title: p.title, speaker: p.speaker || null, topic: p.topic || p.title, date: p.date || null,
        speakerKey: p.speaker ? normSp(p.speaker) : null, published: x.published, duration: x.duration || null, embed: x.embed, live: 'none' };
      S.videos.push(v); S.byId.set(v.id, v); n++;
      if (v.ch === 'short' && S.klip && !S.klipById.has(v.id)) { S.klip.unshift(v); S.klipById.set(v.id, v); }
      if (v.ch === 'full' && S.penuh && !S.penuhById.has(v.id)) { S.penuh.unshift(v); S.penuhById.set(v.id, v); }
      // Video ini sedang dibuka dari notifikasi: lengkapkan tajuk tanpa memulakan semula pemain.
      const h = current() === 'tonton/' + v.id && view.querySelector('.watch-title');
      if (h) { h.textContent = ttl(v); if (h.nextElementSibling) h.nextElementSibling.textContent = meta(v); document.title = `${ttl(v)} · PROmediaTAJDID`; }
    }
    if (n) S.videos.sort((a, b) => Date.parse(b.published || 0) - Date.parse(a.published || 0));
    return n;
  }
  async function syncLiveServer() {
    let j;
    try {
      const r = await fetch(LIVE_API, { cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
      if (!r.ok) return false;
      j = await r.json();
    } catch { return false; }
    if (!Array.isArray(j.live) || !Array.isArray(j.upcoming)) return false;
    if (Array.isArray(j.videos)) { S.srvVideos = j.videos; if (mergeServerVideos()) S.vidDirty = true; }
    const on = new Set(j.live.map((x) => x.id));
    for (const x of [...j.live, ...j.upcoming]) {
      const state = on.has(x.id) ? 'live' : 'upcoming';
      let v = S.byId.get(x.id);
      if (!v) {
        v = { id: x.id, ch: 'full', rawTitle: x.title, title: liveTitle(x.title), published: x.published, embed: true, live: state,
          date: ymdOf(x.scheduled || x.start || x.published || Date.now()), scheduled: x.scheduled || undefined };
        S.videos.unshift(v); S.byId.set(v.id, v);
      } else {
        v.live = state;
        if (x.scheduled) v.scheduled = x.scheduled;
      }
      v.viewers = x.viewers ?? null; v.start = x.start || null;
    }
    const listed = new Set([...j.live, ...j.upcoming].map((x) => x.id));
    for (const v of S.videos) {
      if (v.live === 'live' && !on.has(v.id)) v.live = 'recorded';
      // Jadual yang waktunya sudah lepas & tiada lagi dalam senarai pelayan: siaran sudah tamat (atau dibatalkan).
      else if (v.live === 'upcoming' && !listed.has(v.id) && Date.parse(v.scheduled || v.date || 0) < Date.now()) { v.live = 'recorded'; S.liveDirty = true; }
    }
    return true;
  }

  async function checkLive() {
    if (document.hidden || S.liveBusy || !S.data) return;
    S.liveBusy = true; const server = await syncLiveServer(); S.liveBusy = false;
    if (server) {
      // Pelayan (YouTube API) ialah sumber rasmi: tiada semakan pemain di telefon.
      const before = S.liveId, was = S.liveChecking;
      const all = allLive().filter((v) => v.live === 'live');
      S.liveId = all.find((v) => v.id === before)?.id || all[0]?.id || null;
      S.liveChecking = false;
      if (S.liveId && S.liveId !== before) notifyLiveStart(S.liveId);
      const r = current();
      const dirty = S.liveDirty; S.liveDirty = false;
      if ((r === 'live' || r === 'utama') && (before !== S.liveId || was || dirty)) render();
      else {
        if (r === 'live') refreshLiveList();
        if (S.vidDirty && ['utama', 'klip', 'penuh'].includes(r) && document.activeElement?.type !== 'search') { const y = window.scrollY; render(); window.scrollTo(0, y); }
        livePill();
      }
      S.vidDirty = false;
      // Skrin tonton siaran live: kemas kini bilangan penonton tanpa memulakan semula pemain.
      const tw = document.getElementById('tonton-viewers');
      if (tw) { const tv = S.byId.get(tw.dataset.id); if (tv) tw.textContent = tv.live === 'live' ? watching(tv) : ''; }
      return;
    }
    const cands = liveCandidates();
    const before = S.liveId;
    if (!cands.length) { const was = S.liveChecking; S.liveId = null; S.liveChecking = false; if (before || (was && current() === 'live')) render(); return; }
    S.liveBusy = true;
    let found = null, unknown = false;
    for (const v of cands) {
      let r;
      try { r = await probe(v.id); } catch { r = undefined; }
      if (r === true) { found = v.id; break; }
      if (r === undefined) unknown = true;
    }
    S.liveBusy = false;
    // Jika YouTube tidak menjawab, percaya status dari server.
    S.liveId = found || (unknown ? (cands.find((v) => v.live === 'live')?.id || null) : null);
    if (S.liveId && S.liveId !== before) notifyLiveStart(S.liveId);
    if (!found && !unknown) for (const v of cands) if (v.live === 'live') v.live = 'recorded';
    S.liveChecking = false;
    const r = current();
    if (before !== S.liveId && (r === 'utama' || r === 'live')) render(); else livePill();
  }
  function livePill() {
    const pill = document.getElementById('live-pill');
    if (!pill) return;
    const on = liveNow().length > 0 && current() !== 'live';
    pill.hidden = !on;
  }

  // ---------- tarik ke bawah untuk muat semula (seperti Facebook & YouTube) ----------
  // Hanya halaman senarai: halaman tonton, tetapan, donate, zikir & kiblat tiada data untuk dimuat semula.
  const PTR_LISTS = {
    utama: [loadPosts, loadSpotify], penuh: [loadPenuh], klip: [loadKlip], live: [loadLive],
    playlist: [loadPlaylists], spotify: [loadSpAll], post: [loadPosts]
  };
  const PTR_FIRE = 64, PTR_MAX = 104; // jarak bulatan turun (px)
  let ptr = null, ptrBusy = false, ptrArmed = false;
  const ptrEl = Object.assign(document.createElement('div'), { id: 'ptr', hidden: true });
  ptrEl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" pathLength="100"/></svg>';
  ptrEl.setAttribute('role', 'status');
  document.body.append(ptrEl);
  function ptrPos(d, ease) {
    ptrEl.style.transition = ease ? '' : 'none';
    ptrEl.style.setProperty('--d', d.toFixed(1) + 'px');
    ptrEl.style.setProperty('--p', Math.min(1, d / PTR_FIRE).toFixed(3));
  }
  function ptrHide() {
    ptrPos(0, true);
    setTimeout(() => { if (!ptr && !ptrBusy) { ptrEl.hidden = true; ptrEl.classList.remove('spin', 'ready'); ptrEl.removeAttribute('aria-label'); } }, 260);
  }
  async function ptrRefresh() {
    const r = current(), t0 = Date.now(), offline = navigator.onLine === false;
    ptrBusy = true;
    ptrEl.classList.add('spin'); ptrEl.setAttribute('aria-label', I18N.t('Memuat semula'));
    ptrPos(PTR_FIRE, true);
    if (!offline) {
      const job = (async () => {
        await load();
        await checkLive(); // status live, video & jadual terbaru dari pelayan
        await Promise.allSettled([...(PTR_LISTS[r] || []), loadViews].map((f) => f(true)));
        if (r === 'playlist') S.pl.clear();
      })().catch(() => {});
      await Promise.race([job, new Promise((ok) => setTimeout(ok, 12e3))]);
    }
    await new Promise((ok) => setTimeout(ok, Math.max(0, 700 - (Date.now() - t0)))); // elak kelipan
    ptrBusy = false;
    // Jangan ganggu: halaman sudah bertukar, sedang menaip, atau siaran live sedang dimainkan.
    if (current() === r && document.activeElement?.type !== 'search') {
      if (r === 'live' && player) { refreshLiveList(); liveSearch(); }
      else { const y = window.scrollY; render(); window.scrollTo(0, y); }
    }
    ptrHide();
    if (offline) {
      const n = Object.assign(document.createElement('div'), { className: 'ptr-msg', textContent: I18N.t('Tiada sambungan internet') });
      n.setAttribute('role', 'status');
      document.body.append(n); setTimeout(() => n.remove(), 2600);
    }
  }
  function ptrMove(e) {
    if (!ptr) return;
    const t = e.touches[0], dx = t.clientX - ptr.x, dy = t.clientY - ptr.y;
    if (!ptr.on) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (e.touches.length !== 1 || dy < Math.abs(dx) * 1.3 || window.scrollY > 0) { ptr = null; return; } // leret sisi atau tatal biasa
      ptr.on = true; ptr.y = t.clientY; swipe = null;
      ptrEl.style.top = Math.round(document.querySelector('.top').getBoundingClientRect().bottom) + 'px';
      ptrEl.hidden = false;
    }
    if (e.cancelable) e.preventDefault();
    ptr.d = PTR_MAX * (1 - Math.exp(-Math.max(0, t.clientY - ptr.y) / 130)); // makin ditarik makin berat
    ptrEl.classList.toggle('ready', ptr.d >= PTR_FIRE);
    ptrPos(ptr.d, false);
  }
  function ptrEnd(e) {
    const p = ptr; ptr = null;
    if (!p?.on) return;
    if (e.type === 'touchend' && p.d >= PTR_FIRE) ptrRefresh(); else ptrHide();
  }
  document.addEventListener('touchstart', (e) => {
    if (ptr?.on) { ptr = null; ptrHide(); return; } // jari kedua: batalkan
    ptr = null;
    if (ptrBusy || e.touches.length !== 1 || window.scrollY > 0 || !S.data || !PTR_LISTS[current()]) return;
    if (!e.target.closest?.('#view, .top') || e.target.closest('input, textarea, select, iframe')) return;
    ptr = { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, on: false };
  }, { passive: true });
  // Pendengar "touchmove" yang boleh menahan tatal hanya dipasang di puncak halaman, supaya tatal biasa kekal lancar.
  function ptrArm() {
    const on = window.scrollY <= 0;
    if (on === ptrArmed) return;
    ptrArmed = on;
    if (on) document.addEventListener('touchmove', ptrMove, { passive: false }); else if (!ptr?.on) document.removeEventListener('touchmove', ptrMove); else ptrArmed = true;
  }
  window.addEventListener('scroll', ptrArm, { passive: true });
  ptrArm();
  document.addEventListener('touchend', ptrEnd, { passive: true });
  document.addEventListener('touchcancel', ptrEnd, { passive: true });

  function viewsRender() { if (S.views && document.activeElement?.type !== 'search' && !player) { const y = window.scrollY; render(); window.scrollTo(0, y); } }

  // ---------- mula ----------
  // Kerja berat & dialog menunggu intro (intro.js) selesai supaya animasi lancar.
  const afterIntro = (f) => (document.getElementById('intro') ? window.addEventListener('pt-intro-end', f, { once: true }) : f());
  load().then(() => {
    S.liveChecking = true; render(); checkLive(); // status live dari pelayan dahulu, baru tahu ada live atau tidak
    checkNew(); scheduleSolat(); stateSet('prefs', prefs());
    // Muat awal senarai besar di latar belakang supaya tab Penuh/Klip/Live terus terbuka.
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    idle(() => {
      loadViews().then(viewsRender);
    });
    let heavy = false; // sekali sahaja: semasa intro menunggu sentuhan, atau selepas ia selesai
    const lists = () => { if (heavy) return; heavy = true; idle(() => {
      loadPenuh().catch(() => {}); loadKlip().catch(() => {}); loadLive().catch(() => {});
    }); };
    window.addEventListener('pt-intro-hold', lists, { once: true });
    afterIntro(lists);
  });
  // App ditutup semasa halaman zon masih terbuka: beritahu app Android sekarang.
  if (NJS && store.get('zonPend', 0)) { store.set('zonPend', 0); window.PTSync(); }
  setTimeout(() => afterIntro(askFirstOpen), 1500);
  window.addEventListener('pt-zone', scheduleSolat);
  afterIntro(() => window.Solat?.autoCheck());
  setInterval(checkLive, 2 * 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    checkLive(); scheduleSolat(); window.Solat?.autoCheck();
    if (viewsAt && Date.now() - viewsAt > 30 * 60e3) loadViews(true).then(viewsRender); // app dibiarkan terbuka lama
  });
  setInterval(async () => {
    if (document.hidden) return;
    await load();
    checkNew();
    if (S.klip) { S.klip = null; await loadKlip(); } // masukkan klip baru dari RSS
    if (S.liveAll) { S.liveAll = null; await loadLive(); }
    const r = current();
    // jangan ganggu pengguna yang sedang menaip dalam kotak carian
    if ((r === 'utama' || r === 'live' || r === 'klip') && document.activeElement?.type !== 'search') render();
  }, 5 * 60 * 1000);
  // Daftar sw.js hanya jika belum ada. OneSignal mendaftar fail yang sama (dengan ?appId=...) bila pengguna melanggan;
  // jangan daftar semula supaya kedua-duanya tidak bertukar ganti setiap kali app dibuka.
  if ('serviceWorker' in navigator) window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistration('./').then((r) => { if (!r) navigator.serviceWorker.register('sw.js').catch(() => {}); }).catch(() => {});
  });
}
