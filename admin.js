// Halaman admin (#admin): hantar notifikasi push kepada semua user melalui pelayan kecil (Cloudflare Worker).
// Kunci OneSignal TIDAK ada di sini; ia disimpan di pelayan. Halaman ini hanya hantar nama, kata laluan,
// tajuk, mesej dan pautan. Dimuatkan hanya bila #admin dibuka.
(() => {
  const API = (location.hostname === 'localhost' && localStorage.getItem('pt.admin.api')) || 'https://push.promediatajdid.tv';
  const view = document.getElementById('view');
  const SS = sessionStorage, LS = localStorage;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = (k, d) => { try { return JSON.parse(SS.getItem(k)) ?? d; } catch { return d; } };

  // Sesi biasa: { name, password }, hilang bila app ditutup.
  // "Ingat saya": { name, token, exp } dalam localStorage. Pas 90 hari dari pelayan; kata laluan TIDAK disimpan.
  const KEEP = 'pt.admin.ingat';
  function kept() {
    try {
      const k = JSON.parse(LS.getItem(KEEP));
      if (k?.token && k.exp > Date.now()) return { name: k.name, token: k.token, exp: k.exp };
      LS.removeItem(KEEP);
    } catch { /* storan disekat atau rosak */ }
    return null;
  }
  function forget() { auth = null; SS.removeItem('pt.admin'); try { LS.removeItem(KEEP); } catch { /* storan disekat */ } }
  let auth = load('pt.admin', null) || kept();
  let remember = false;
  const draft = load('pt.admin.draft', { title: '', message: '', route: '#utama', yt: '' });
  let busy = false, confirmAll = false, msg = null;

  const ROUTES = [
    ['#utama', 'Utama'], ['#donate', 'Donate (sumbangan)'], ['#live', 'Live'],
    ['#penuh', 'Video: Kuliah'], ['#klip', 'Video: Klip'], ['#playlist', 'Video: Playlist'],
    ['#zikir', 'Zikir pagi & petang'], ['#tetapan', 'Tetapan (Ikuti kami)'], ['yt', 'Satu video YouTube…']
  ];
  const TPL = [
    { k: 'Kempen sumbangan', title: 'Bersama sokong dakwah PROmediaTAJDID', message: 'Sumbangan anda membantu PROmediaTAJDID terus menyiarkan kuliah secara langsung dan merakam ilmu untuk dikongsi bersama umat.', route: '#donate' },
    { k: 'Siaran langsung', title: 'PROmediaTAJDID sedang live', message: '', route: '#live' },
    { k: 'Update channel', title: 'Update terkini PROmediaTAJDID', message: '', route: '#utama' }
  ];
  const MAX_T = 80, MAX_M = 400;

  const ytId = (s) => (String(s).match(/(?:youtu\.be\/|v=|\/shorts\/|\/live\/|\/embed\/)([\w-]{11})/) || String(s).match(/^([\w-]{11})$/) || [])[1] || '';
  const route = () => draft.route === 'yt' ? (ytId(draft.yt) ? '#tonton/' + ytId(draft.yt) : '') : draft.route;
  const saveDraft = () => SS.setItem('pt.admin.draft', JSON.stringify(draft));
  const history = () => { try { return JSON.parse(LS.getItem('pt.admin.log')) || []; } catch { return []; } };

  /** ID langganan push peranti ini (untuk "Uji pada telefon ini"), atau '' jika belum melanggan. */
  function subId() {
    try {
      if (typeof window.PTNative?.pushId === 'function') return window.PTNative.pushId() || '';
      const ps = window.OneSignal?.User?.PushSubscription;
      return ps?.optedIn && ps.id ? ps.id : '';
    } catch { return ''; }
  }

  async function call(body) {
    const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...(auth.token ? { token: auth.token } : auth), ...body }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) forget();
    if (!r.ok) throw new Error(j.error || `Ralat pelayan (${r.status})`);
    return j;
  }

  const note = () => msg ? `<p class="adm-msg ${msg.ok ? 'ok' : 'err'}" role="status">${esc(msg.text)}</p>` : '';

  function loginPage() {
    return `<div class="stack adm" id="adm">
      <h1 class="h-page">Admin</h1>
      <form class="set-card" data-adm-form="login">
        <h2 class="h-sec">Log masuk admin</h2>
        <label class="adm-f"><span>Nama admin</span><input name="name" autocomplete="username" required></label>
        <label class="adm-f"><span>Kata laluan</span><input name="password" type="password" autocomplete="current-password" required></label>
        <label class="adm-rem"><input type="checkbox" name="remember" ${remember ? 'checked' : ''}><span><b>Ingat saya di peranti ini (90 hari)</b><small>Jangan tanda pada peranti yang dikongsi.</small></span></label>
        ${note()}
        <button class="btn" ${busy ? 'disabled' : ''}>${busy ? 'Menyemak…' : 'Log masuk'}</button>
      </form>
    </div>`;
  }

  function preview() {
    return `<div class="adm-prev" aria-label="Pratonton notifikasi">
      <img src="icons/icon-192.png" alt="">
      <div><b>${esc(draft.title) || 'Tajuk notifikasi'}</b><p>${esc(draft.message) || 'Mesej akan dipaparkan di sini.'}</p></div>
    </div>`;
  }

  function sendPage() {
    const sid = subId();
    const log = history();
    const ready = draft.title.trim() && draft.message.trim() && route();
    return `<div class="stack adm" id="adm">
      <div class="adm-head"><h1 class="h-page">Hantar notifikasi</h1><button type="button" class="adm-out" data-adm="logout">Log keluar</button></div>
      <p class="muted" style="margin:-12px 0 0">Log masuk sebagai <b>${esc(auth.name)}</b>. Notifikasi dihantar kepada semua user yang menghidupkan notifikasi.${auth.exp ? ` Peranti ini diingati hingga ${esc(new Date(auth.exp).toLocaleDateString('ms-MY', { dateStyle: 'long' }))}.` : ''}</p>
      <section class="set-card">
        <h2 class="h-sec">Templat</h2>
        <div class="adm-tpl">${TPL.map((t, i) => `<button type="button" class="chip" data-adm="tpl" data-i="${i}">${esc(t.k)}</button>`).join('')}</div>
      </section>
      <section class="set-card">
        <label class="adm-f"><span>Tajuk <i data-cnt="title">${draft.title.length}/${MAX_T}</i></span>
          <input name="title" maxlength="${MAX_T}" value="${esc(draft.title)}" placeholder="Contoh: Kuliah khas malam ini"></label>
        <label class="adm-f"><span>Mesej <i data-cnt="message">${draft.message.length}/${MAX_M}</i></span>
          <textarea name="message" maxlength="${MAX_M}" rows="5" placeholder="Tampal teks di sini">${esc(draft.message)}</textarea></label>
        <label class="adm-f"><span>Bila ditekan, buka</span>
          <select name="route">${ROUTES.map(([v, l]) => `<option value="${v}" ${v === draft.route ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="adm-f" ${draft.route === 'yt' ? '' : 'hidden'} data-yt><span>Pautan video YouTube</span>
          <input name="yt" inputmode="url" value="${esc(draft.yt)}" placeholder="https://youtu.be/…"></label>
      </section>
      <section class="set-card">
        <h2 class="h-sec">Pratonton</h2>
        ${preview()}
      </section>
      ${note()}
      ${confirmAll ? `<div class="adm-confirm" role="alertdialog">
          <p><b>Hantar kepada SEMUA user?</b><br>Notifikasi tidak boleh ditarik balik selepas dihantar.</p>
          <div><button type="button" class="btn ghost" data-adm="cancel">Batal</button><button type="button" class="btn" data-adm="send-all" ${busy ? 'disabled' : ''}>${busy ? 'Menghantar…' : 'Ya, hantar'}</button></div>
        </div>`
      : `<div class="adm-actions">
          <button type="button" class="btn ghost" data-adm="test" ${ready && sid && !busy ? '' : 'disabled'}>Uji pada telefon ini</button>
          <button type="button" class="btn" data-adm="ask" ${ready && !busy ? '' : 'disabled'}>Hantar ke semua user</button>
        </div>
        ${sid ? '' : '<p class="muted" style="margin:-10px 0 0">Untuk uji dahulu, hidupkan notifikasi pada peranti ini dalam tab Tetapan.</p>'}`}
      ${log.length ? `<section class="set-card"><h2 class="h-sec">Dihantar dari peranti ini</h2>
        <ul class="adm-log">${log.slice(0, 10).map((h) => `<li><b>${esc(h.title)}</b><small>${esc(new Date(h.at).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' }))} · ${esc(h.by)}</small></li>`).join('')}</ul></section>` : ''}
    </div>`;
  }

  const page = () => auth ? sendPage() : loginPage();
  function redraw() { const y = window.scrollY; view.innerHTML = page(); window.scrollTo(0, y); }

  async function send(test) {
    busy = true; msg = null; redraw();
    try {
      await call({ action: 'send', test, subId: test ? subId() : undefined, title: draft.title, message: draft.message, route: route() });
      if (test) msg = { ok: true, text: 'Notifikasi uji dihantar ke peranti ini. Semak dalam beberapa saat.' };
      else {
        msg = { ok: true, text: 'Berjaya! Notifikasi sedang dihantar kepada semua user.' };
        LS.setItem('pt.admin.log', JSON.stringify([{ title: draft.title, at: Date.now(), by: auth.name }, ...history()].slice(0, 20)));
        Object.assign(draft, { title: '', message: '', route: '#utama', yt: '' }); saveDraft();
      }
    } catch (e) { msg = { ok: false, text: e.message || 'Tidak dapat dihantar. Semak sambungan internet.' }; }
    busy = false; confirmAll = false; redraw();
  }

  // ---------- peristiwa ----------
  view.addEventListener('submit', async (e) => {
    const f = e.target.closest('[data-adm-form="login"]');
    if (!f) return;
    e.preventDefault();
    const name = f.name.value.trim(), password = f.password.value;
    remember = f.remember.checked;
    auth = null; busy = true; msg = null; redraw();
    try {
      auth = { name, password };
      const j = await call({ action: 'login', remember });
      let saved = false;
      if (remember && j.token) {
        const k = { name: j.name, token: j.token, exp: j.exp };
        try { LS.setItem(KEEP, JSON.stringify(k)); auth = k; saved = true; } catch { /* storan penuh atau disekat */ }
      }
      if (!saved) {
        auth = { name: j.name, password }; SS.setItem('pt.admin', JSON.stringify(auth));
        if (remember) msg = { ok: false, text: 'Log masuk berjaya, tetapi “Ingat saya” belum dapat digunakan. Anda perlu log masuk semula selepas app ditutup.' };
      }
    } catch (err) { auth = null; msg = { ok: false, text: err.message || 'Tidak dapat log masuk. Semak sambungan internet.' }; }
    busy = false; redraw();
  });

  view.addEventListener('click', (e) => {
    const b = e.target.closest('[data-adm]');
    if (!b || !document.getElementById('adm')) return;
    const a = b.dataset.adm;
    if (a === 'logout') { forget(); msg = null; redraw(); }
    else if (a === 'tpl') { const t = TPL[+b.dataset.i]; Object.assign(draft, { title: t.title, message: t.message || draft.message, route: t.route }); saveDraft(); msg = null; redraw(); }
    else if (a === 'test') send(true);
    else if (a === 'ask') { confirmAll = true; msg = null; redraw(); }
    else if (a === 'cancel') { confirmAll = false; redraw(); }
    else if (a === 'send-all') send(false);
  });

  function onField(e) {
    const el = e.target;
    if (!document.getElementById('adm') || !el.name || !(el.name in draft)) return;
    draft[el.name] = el.value; saveDraft();
    const c = view.querySelector(`[data-cnt="${el.name}"]`);
    if (c) c.textContent = `${el.value.length}/${el.name === 'title' ? MAX_T : MAX_M}`;
    if (el.name === 'route') view.querySelector('[data-yt]').hidden = el.value !== 'yt';
    const p = view.querySelector('.adm-prev'); if (p) p.outerHTML = preview();
    const ready = draft.title.trim() && draft.message.trim() && route();
    const sid = subId();
    const t = view.querySelector('[data-adm="test"]'), s = view.querySelector('[data-adm="ask"]');
    if (t) t.disabled = !(ready && sid && !busy);
    if (s) s.disabled = !(ready && !busy);
  }
  view.addEventListener('input', onField);
  view.addEventListener('change', onField);

  window.Admin = { page };
})();
