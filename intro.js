// Intro app: dinding video, jumlah video & tontonan dua-dua channel (5 saat), kemudian menunggu "Tap to continue".
// Bila disentuh, garis merah naik menjadi garis header dan Utama muncul (0.6 saat).
// Sekali sehari sahaja, hanya bila app dibuka di Utama (bukan dari notifikasi), sentuhan semasa animasi masih berjalan = terus masuk app, tiada bunyi.
// Angka diambil dari simpanan pt.totals (ditulis oleh app.js setiap kali videos.json dimuatkan). Uji: buka dengan ?intro=1
(function () {
  'use strict';
  const force = /[?&]intro=1\b/.test(location.search), root = document.documentElement, today = new Date().toDateString();
  const get = (k) => { try { return JSON.parse(localStorage.getItem('pt.' + k)); } catch { return null; } };
  const hash = location.hash.slice(1);
  if ((hash && hash !== 'utama') || document.hidden || root.classList.contains('fit')) return;
  if (!force && (get('intro') === today || matchMedia('(prefers-reduced-motion: reduce)').matches)) return;

  const el = document.createElement('div');
  el.id = 'intro';
  el.setAttribute('aria-hidden', 'true');
  document.body.prepend(el);
  let raf = 0, done = false, onTap = null, turned = null;
  const end = () => { if (done) return; done = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', end); removeEventListener('hashchange', end); removeEventListener('keydown', skip); removeEventListener('resize', turned); el.remove(); dispatchEvent(new Event('pt-intro-end')); };
  const skip = () => { if (onTap && onTap()) return; if (done || el.classList.contains('bye')) return; el.classList.add('bye'); setTimeout(end, 170); };
  el.addEventListener('pointerdown', skip);
  el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  addEventListener('keydown', skip);
  addEventListener('hashchange', end); // notifikasi ditekan semasa intro menunggu
  document.addEventListener('visibilitychange', end);

  const load = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  const bitmap = (i) => (window.createImageBitmap ? createImageBitmap(i).catch(() => i) : i); // dinyahkod sekali sahaja
  // Internet lambat: jangan buat pengguna menunggu. Gambar terus dimuat turun untuk kali seterusnya.
  // Dikira dari saat app siap dimuatkan (telefon lama lambat memuatkan app), paling lama 3 saat.
  let wait = setTimeout(end, 3000);
  // Mula selepas kod app selesai dimuatkan, supaya animasi tidak tersekat di permulaan.
  const ready = new Promise((r) => document.addEventListener('DOMContentLoaded', () => { clearTimeout(wait); if (!done) wait = setTimeout(end, 900); setTimeout(r, 0); }, { once: true }));
  Promise.all([load('icons/intro.webp').then(bitmap), load('icons/intro-logo.webp'), ready]).then(([sheet, logo]) => { clearTimeout(wait); if (!done) play(sheet, logo); }).catch(end);

  function play(sheet, logo) {
    try { localStorage.setItem('pt.intro', JSON.stringify(today)); } catch { /* mod peribadi */ }
    const t0 = get('totals') || {};
    const fmt = (n) => Number(n).toLocaleString('en-US');
    const videos = fmt(t0.videos || 26282), views = fmt(t0.views || 117109750);
    el.innerHTML = `<div class="in-clip"><canvas></canvas><div class="in-box"><div class="in-g in-a"><div class="in-n"></div><p>videos</p></div><div class="in-g in-b"><div class="in-n"></div><p>views</p></div></div><div class="in-tap"><span>Tap to continue</span></div></div><div class="in-line"></div><div class="in-logo"></div>`;
    const $ = (s) => el.querySelector(s);
    const clip = $('.in-clip'), cv = $('canvas'), box = $('.in-box'), ga = $('.in-a'), gb = $('.in-b'), line = $('.in-line'), lg = $('.in-logo'), tap = $('.in-tap');
    lg.append(logo);

    const W = innerWidth, H = innerHeight;
    turned = () => { if (innerWidth !== W) end(); }; // skrin dipusing semasa menunggu: terus masuk app
    addEventListener('resize', turned);
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(1.5e6 / (W * H)))); // tablet: hadkan piksel supaya lancar
    const s = Math.min(W / 360, H / (W > H ? 520 : 700), 1.6), cy0 = H / 2;
    const k = Math.max(s, W / 1080, H / 1130); // dinding sentiasa menutup skrin
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d', { alpha: false });
    box.style.transform = `scale(${s})`;
    // Di tengah-tengah ruang kosong antara baris terakhir dan bawah skrin
    tap.style.cssText = `top:${(cy0 + 148 * s + H) / 2}px;font-size:${16 * Math.min(s, 1.25)}px`;
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, 'rgba(10,10,10,.93)'); grad.addColorStop(.45, 'rgba(10,10,10,.86)'); grad.addColorStop(1, 'rgba(10,10,10,.55)');

    // Setiap digit ialah lajur nombor yang berpusing
    const reel = (node, str) => {
      let j = 0;
      const n = str.replace(/\D/g, '').length, out = [];
      for (const c of str) {
        const d = document.createElement('span');
        if (!/\d/.test(c)) { d.textContent = c; node.append(d); continue; }
        const v = +c + 10 * (2 + Math.min(2, Math.floor(j / 3)));
        d.className = 'in-c';
        d.innerHTML = `<b>0</b><span>${Array.from({ length: v + 1 }, (_, i) => `<b>${i % 10}</b>`).join('')}</span>`;
        node.append(d); out.push({ w: d.lastChild, v, j: j++, n });
      }
      node.style.fontSize = Math.min(node.parentNode === ga ? 50 : 53, 510 / str.length) + 'px';
      return out;
    };
    const A = reel(ga.firstChild, videos), B = reel(gb.firstChild, views);

    const cl = (x) => Math.max(0, Math.min(1, x)), P = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p;
    const out = (p) => 1 - Math.pow(1 - p, 4), io = (p) => (p < .5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2);
    const roll = (R, t, a, b) => { for (const r of R) r.w.style.transform = `translateY(${-r.v * (1 - (1 - P(t, a + r.j * .02, b - (r.n - 1 - r.j) * .06)) ** 2.6)}em)`; };
    const HOLD = 5, READY = 4.3; // berhenti di HOLD; sentuhan selepas READY = teruskan ke Utama
    const z0 = Math.max(1.6, Math.min(W, 700) * .97 / (72 * k));

    function wall(t, x) {
      const z = out(P(t, .12, 4.4)), sc = k * mix(z0, 1, z) * mix(1, .94, x) * dpr, a = mix(0, -6, z) * Math.PI / 180;
      const R = Math.hypot(W, H) / 2 * dpr / sc + 45;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#0f0f0f'; g.fillRect(0, 0, cv.width, cv.height);
      g.globalAlpha = P(t, 0, .14);
      g.setTransform(sc * Math.cos(a), sc * Math.sin(a), -sc * Math.sin(a), sc * Math.cos(a), cv.width / 2 + mix(0, -10, z) * s * dpr, cv.height / 2 + mix(0, -14, out(P(t, .1, HOLD))) * s * dpr);
      const my = Math.min(16, Math.ceil(R / 43.5)), mx = Math.min(9, Math.ceil(R / 75));
      for (let y = -my; y <= my; y++) for (let c = -mx; c <= mx; c++) {
        if (Math.hypot(c * 75, y * 43.5) > R) continue;
        const i = ((45 + c + y * 10 + (y % 2 ? 3 : 0)) % 100 + 100) % 100;
        if (!c && Math.abs(y) < 3) g.drawImage(sheet, (y + 2) * 384, 1080, 384, 216, -36, y * 43.5 - 20.25, 72, 40.5);
        else g.drawImage(sheet, i % 10 * 192, Math.floor(i / 10) * 108, 192, 108, c * 75 - 36, y * 43.5 - 20.25, 72, 40.5);
      }
      g.globalAlpha = out(P(t, .5, 1.6));
      g.setTransform(W * 1.2 * dpr, 0, 0, H * .62 * dpr, cv.width / 2, cv.height * .54);
      g.fillStyle = grad; g.fillRect(-2, -2, 4, 4);
    }

    let to = null; // kedudukan logo & garis header sebenar
    function frame(t) {
      const u = t - HOLD; // masa selepas sentuhan
      const x = io(P(u, .08, .7));
      if (x > 0 && !to) {
        const h = document.querySelector('header.top'), i = h?.querySelector('.brand img');
        if (!i) return end();
        const r = i.getBoundingClientRect(); scrollTo(0, 0);
        to = { x: r.x, y: r.y, w: r.width, h: r.height, l: h.getBoundingClientRect().bottom - 3 };
      }
      wall(t, x);
      roll(A, t, .9, 2.7); roll(B, t, 2, 4.2);
      const ia = out(P(t, .95, 1.5)), ib = out(P(t, 2.1, 2.65));
      ga.style.opacity = ia * (1 - P(u, .06, .26)); ga.style.transform = `translateY(${mix(26, 0, ia) - 70 * x}px)`;
      gb.style.opacity = ib * (1 - P(u, .06, .2)); gb.style.transform = `translateY(${mix(26, 0, ib)}px)`;
      const l0 = cy0 + 39 * s, ly = to ? mix(l0, to.l, x) : l0;
      tap.style.opacity = P(t, 4.3, 4.8) * (1 - P(u, .06, .2));
      line.style.transform = `translateY(${ly}px) scaleX(${io(P(t, 1.5, 2.5))})`;
      // di bawah garis: app sebenar muncul
      const show = P(u, .1, .28);
      clip.style.webkitMaskImage = clip.style.maskImage = show ? `linear-gradient(#000 ${ly}px, rgba(0,0,0,${1 - show}) ${ly}px)` : '';
      const is = out(P(t, .5, 1.2)), w0 = 196 * s, h0 = 108.6 * s;
      const L = { x: (W - w0) / 2, y: cy0 - 209 * s + mix(40, 0, is), w: w0, h: h0 }, T = to || L;
      const lw = mix(L.w, T.w, x);
      lg.style.cssText = `opacity:${P(t, .5, .7)};width:${w0}px;height:${h0}px;border-radius:${mix(20 * s, 10, x) * w0 / lw}px;transform:translate(${mix(L.x, T.x, x)}px,${mix(L.y, T.y, x)}px) scale(${lw / w0},${mix(L.h, T.h, x) / h0})`;
      const bye = P(u, .5, .68);
      if (bye) clip.style.opacity = 1 - bye;
    }
    let start = 0, prev = 0, t = 0, go = false;
    onTap = () => {
      if (go) return true; // sudah disentuh, peralihan sedang berjalan
      if (t < READY) return false;
      go = true;
      if (t >= HOLD) { start = prev = 0; raf = requestAnimationFrame(tick); }
      return true;
    };
    const tick = (now) => {
      if (done) return;
      // Jika telefon tersekat seketika (app sedang dimuatkan), animasi sambung, tidak melompat.
      if (!start) start = prev = now;
      t += Math.min(now - prev, 70) / 1000; prev = now;
      if (!go && t >= HOLD) { // berhenti sepenuhnya (tiada kerja, jimat bateri) sehingga disentuh
        frame(t = HOLD);
        setTimeout(() => dispatchEvent(new Event('pt-intro-hold')), 300);
        return;
      }
      if (t >= HOLD + .7 || now - start > 12000) return end();
      frame(t);
      raf = requestAnimationFrame(tick);
    };
    window.ptIntroFrame = force ? (x) => { cancelAnimationFrame(raf); frame(x); } : undefined;
    // Panaskan dahulu (gambar dihantar ke GPU, lapisan dibina) sebelum jam animasi bermula.
    frame(1); frame(0);
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(tick); });
  }
})();
