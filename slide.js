/* Slide: tekan klip dalam tab Klip (#slide/<id>) dan ia dimainkan seperti reel. Leret atas/bawah = klip sebelum/selepas
   dalam senarai yang sama (ikut penapis & carian tab Klip). Undur = kembali ke senarai itu.
   Tatal biasa + scroll-snap: sentuhan di atas pemain YouTube diteruskan oleh pelayar kepada tatalan ini,
   jadi tiada lapisan diletakkan di atas pemain (syarat YouTube). Satu pemain sahaja, dipindahkan ikut klip. */
window.Slide = (() => {
  const INFO = 104; // tinggi ruang tajuk (px)
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  const SAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
  const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z"/></svg>';
  let c = null, list = [], secs = [], i = 0, yt = null, ready = false, fails = 0, auto = true, showT = 0, scrT = 0, run = 0, opened = false, ticks = 0, live = '', seen = null; // seen: saat terakhir klip ini dilihat bermain
  const $ = (id) => document.getElementById(id);
  const feed = () => $('sl-feed');
  // live = klip yang benar-benar sudah bermain: elak masa klip lama disimpan bawah klip baru bila leret laju
  const keep = () => { if (ready && live && live === list[i]?.id) c.done(live); };

  const page = () => `<div class="sl" id="sl"><div class="sl-top"><a class="sl-x" href="#klip" aria-label="Kembali">${X}</a><b class="sl-name" id="sl-name"></b>
    <button type="button" class="sl-auto" id="sl-auto" role="switch" aria-checked="true" aria-label="Main klip seterusnya sendiri">Auto<i></i></button></div>
    <div class="sl-feed" id="sl-feed" tabindex="0" aria-label="Klip"><p class="sl-load" id="sl-load">Memuatkan klip…</p><div class="sl-box off" id="sl-box"><div id="sl-yt"></div></div></div></div>`;

  function dim(v) {
    const W = feed().clientWidth, H = feed().clientHeight - INFO, r = v.short ? 9 / 16 : 16 / 9;
    let w = W, h = w / r;
    if (h > H) { h = H; w = h * r; }
    w = Math.floor(w); h = Math.floor(h);
    return { w, h, x: Math.floor((W - w) / 2), y: Math.floor((H - h) / 2) };
  }
  function fill(j) {
    const v = list[j], el = secs[j];
    if (!v || !el) return;
    if (!el.firstChild) {
      const on = c.saved().has(v.id), e = c.esc;
      el.innerHTML = `<div class="sl-stage"><div class="sl-poster" style="background-image:url(https://i.ytimg.com/vi/${e(v.id)}/${v.short ? 'oar2' : 'hqdefault'}.jpg)"></div></div>
        <div class="sl-info"><div class="sl-txt"><h2 class="t">${e(c.ttl(v))}</h2><p class="m">${e(c.meta(v))}</p></div>
        <button type="button" class="sl-act" data-act="save" data-id="${e(v.id)}" aria-pressed="${on}">${SAVE}${on ? 'Disimpan' : 'Simpan'}</button>
        <a class="sl-act" href="https://wa.me/?text=${encodeURIComponent(v.title + '\n' + c.appUrl('#tonton/' + v.id))}" target="_blank" rel="noopener">${WA}WhatsApp</a></div>`;
    }
    const d = dim(v), p = el.querySelector('.sl-poster');
    p.style.cssText += `;width:${d.w}px;height:${d.h}px;margin:${d.y}px 0 0 ${d.x}px`;
  }
  function around() {
    for (let j = i - 1; j <= i + 2; j++) fill(j);
    secs.forEach((el, j) => { if (el.firstChild && Math.abs(j - i) > 3) el.textContent = ''; });
  }
  const setH = () => feed().style.setProperty('--h', feed().clientHeight + 'px'); // piksel bulat: elak kedudukan lari sedikit demi sedikit
  function place() {
    const d = dim(list[i]);
    $('sl-box').style.cssText = `left:${d.x}px;top:${i * feed().clientHeight + d.y}px;width:${d.w}px;height:${d.h}px`;
  }
  const reveal = () => { clearTimeout(showT); $('sl-box')?.classList.remove('off'); };
  function hint(on) {
    const p = secs[i]?.querySelector('.m');
    if (!p || p.classList.contains('hint') === on) return;
    p.classList.toggle('hint', on);
    p.textContent = on ? 'Tekan video untuk mula' : c.meta(list[i]);
  }
  function show() {
    live = ''; seen = null;
    around();
    $('sl-box').classList.add('off'); place();
    clearTimeout(showT); showT = setTimeout(reveal, 1500);
    if (ready) yt.loadVideoById({ videoId: list[i].id, startSeconds: c.start(list[i]) });
  }
  // Balik ke app (contohnya selepas kongsi ke WhatsApp): sistem sudah menghentikan video, jadi sambung dari saat tadi.
  setInterval(() => {
    if (!ready || document.hidden) return;
    if (++ticks % 7 === 0) keep(); // simpan kemajuan tontonan ~5 saat sekali
    try { if (live && yt.getPlayerState() === 1) seen = { id: list[i].id, t: yt.getCurrentTime(), at: Date.now() }; else if (seen && Date.now() - seen.at > 1500) seen = null; // dijeda sendiri: jangan sambung
    } catch { /* pemain belum sedia */ }
  }, 700);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (seen && Date.now() - seen.at > 2500) seen = null; return; }
    const s = seen;
    if (!ready || !s || s.id !== list[i]?.id) return;
    try { yt.seekTo(s.t, true); yt.playVideo(); } catch { /* pemain sudah tiada */ }
  });
  function settle() {
    const f = feed();
    if (!f || !list.length) return;
    const j = Math.round(f.scrollTop / f.clientHeight);
    if (j === i || !list[j] || Math.abs(f.scrollTop - j * f.clientHeight) > 3) return;
    hint(false); keep(); i = j; show();
  }
  function go(j) {
    if (list[j] && feed()) feed().scrollTo({ top: j * feed().clientHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  async function mount(ctx, id) {
    c = ctx;
    const me = ++run;
    document.body.classList.add('sl-on');
    // Dibuka dari tab Klip: anak panah = undur (kedudukan senarai kekal, Back telefon tidak kembali ke Slide).
    const fromApp = opened; opened = false;
    $('sl').querySelector('.sl-x').addEventListener('click', (e) => { if (fromApp) { e.preventDefault(); history.back(); } });
    $('sl-auto').addEventListener('click', () => { auto = !auto; $('sl-auto').setAttribute('aria-checked', auto); });
    $('sl-auto').setAttribute('aria-checked', auto);
    const [, YT] = await Promise.all([c.loadKlip(), c.loadYT()]);
    if (me !== run || !feed()) return;
    const src = c.list(id);
    list = src.items.filter((v) => v.embed !== false);
    if (!list.length) { $('sl-load').textContent = 'Klip tidak dapat dimuatkan. Semak sambungan internet.'; return; }
    $('sl-load').remove();
    $('sl-name').textContent = src.name;
    i = Math.max(0, list.findIndex((v) => v.id === id)); fails = 0;
    secs = list.map(() => document.createElement('section'));
    const f = feed();
    f.append(...secs); setH(); f.scrollTop = i * f.clientHeight;
    f.addEventListener('scroll', () => { clearTimeout(scrT); scrT = setTimeout(settle, 110); }, { passive: true });
    f.addEventListener('scrollend', settle);
    show();
    const first = list[i].id;
    const p = new YT.Player('sl-yt', {
      width: '100%', height: '100%', videoId: first,
      playerVars: { playsinline: 1, autoplay: 1, rel: 0, start: Math.floor(c.start(list[i])), origin: location.origin },
      events: {
        onReady: () => { if (yt !== p) return; ready = true; if (list[i].id !== first) p.loadVideoById({ videoId: list[i].id, startSeconds: c.start(list[i]) }); else p.playVideo(); },
        onStateChange: (e) => {
          if (yt !== p) return;
          if (e.data === 1) { fails = 0; live = list[i].id; c.playing(); reveal(); hint(false); }
          if (e.data === 0) { keep(); if (auto) go(i + 1); }
        },
        onAutoplayBlocked: () => { if (yt === p) { reveal(); hint(true); } },
        onError: () => { if (yt === p && ++fails < 5) setTimeout(() => { if (yt === p) go(i + 1); }, 900); }
      }
    });
    yt = p;
    c.setPlayer(p);
  }
  // Dipanggil sebelum halaman lain dibuka (pemain sendiri dimusnahkan oleh stopPlayer dalam app.js).
  function stop() {
    keep();
    run++; yt = null; ready = false; seen = null; list = []; secs = [];
    clearTimeout(showT); clearTimeout(scrT);
    document.body.classList.remove('sl-on');
  }
  document.addEventListener('click', (e) => { if (e.target.closest?.('a[href^="#slide/"]')) opened = true; });
  addEventListener('resize', () => {
    if (!feed() || !list.length) return;
    setH(); feed().scrollTop = i * feed().clientHeight; around(); place();
  });
  addEventListener('keydown', (e) => {
    const n = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (n && feed() && list.length) { e.preventDefault(); go(i + n); }
  });
  return { page, mount, stop };
})();
