// Hantar notifikasi push (OneSignal) bila ada video baru atau siaran langsung baru.
// --posts: notifikasi post baru (tab Posts channel), bandingkan data/posts.json dengan HEAD. Dihantar kepada tag "video".
// Bandingkan data/videos.json yang baru ditarik dengan versi terakhir dalam git (HEAD).
// Perlu secret GitHub ONESIGNAL_API_KEY; tanpa kunci, skrip ini tidak buat apa-apa.
//
// Pengguna memilih dalam tab Tetapan: tag "video" = 1 (video baru) dan "live" = 1 (siaran langsung baru).

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP_ID = process.env.ONESIGNAL_APP_ID || '500371b2-d766-424b-a4e7-c896d8019dda';
const KEY = process.env.ONESIGNAL_API_KEY;
const SITE = 'https://app.promediatajdid.tv/';
const MAX_EACH = 4; // lebih dari ini -> satu notifikasi ringkasan

// UUID tetap dari teks: notifikasi live guna kunci yang sama dengan Worker pt-push (semakan setiap 2 minit),
// jadi OneSignal tidak hantar dua kali walaupun kedua-duanya mengesan siaran yang sama.
function uuidOf(s) {
  const h = createHash('sha1').update(s).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

// Thumbnail video untuk notifikasi: maxresdefault (1280x720) jika ada, jika tidak hqdefault (sentiasa ada).
async function thumb(id) {
  if (!id) return undefined;
  const max = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  try { const r = await fetch(max, { method: 'HEAD' }); if (r.ok) return max; } catch { /* guna hqdefault */ }
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

async function send({ tag, headMs, headEn, bodyMs, bodyEn, url, id, vid, idem, image }) {
  const img = image || await thumb(vid);
  const res = await fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Key ${KEY}` },
    body: JSON.stringify({
      app_id: APP_ID,
      target_channel: 'push',
      idempotency_key: idem ? uuidOf(idem) : undefined,
      filters: [{ field: 'tag', key: tag, relation: '=', value: '1' }],
      headings: { en: headEn.toUpperCase(), ms: headMs.toUpperCase() },
      contents: { en: bodyEn, ms: bodyMs },
      url,
      chrome_web_icon: SITE + 'icons/icon-192.png',
      chrome_web_badge: SITE + 'icons/icon-192.png',
      web_push_topic: id ? 'pt-' + id : undefined,
      // gambar besar dalam notifikasi: app Android (big_picture), pelayar Chrome (chrome_web_image), iOS (ios_attachments)
      big_picture: img,
      large_icon: img, // gambar kecil di kanan notifikasi, nampak walaupun notifikasi belum dibuka penuh
      chrome_web_image: img,
      ios_attachments: img ? { thumb: img } : undefined
    })
  });
  const txt = await res.text();
  if (!res.ok) throw new Error(`OneSignal ${res.status}: ${txt.slice(0, 200)}`);
  console.log(`Notifikasi ${tag}: ${headMs} · ${bodyMs.slice(0, 60)}`);
}

// --check: sahkan kunci API tanpa menghantar kepada sesiapa (tag pt_check tiada pada mana-mana pengguna).
async function check() {
  const res = await fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Key ${KEY}` },
    body: JSON.stringify({ app_id: APP_ID, target_channel: 'push', filters: [{ field: 'tag', key: 'pt_check', relation: '=', value: '1' }], contents: { en: 'check' } })
  });
  const txt = await res.text();
  console.log(`Semakan OneSignal: HTTP ${res.status} ${txt.slice(0, 200)}`);
  if (res.status === 401 || res.status === 403) process.exitCode = 1;
}

// Post baru: hanya yang berusia kurang sehari ("5 minutes ago", "3 hours ago") supaya post lama tidak dihantar.
async function posts() {
  let before;
  try { before = JSON.parse(execFileSync('git', ['show', 'HEAD:data/posts.json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 })); } catch { console.log('Tiada versi lama post, langkau.'); return; }
  let after;
  try { after = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'posts.json'), 'utf8')); } catch { return; }
  const old = new Set((before.posts || []).map((p) => p.id));
  const fresh = (after.posts || []).filter((p) => !old.has(p.id) && /second|minute|hour/i.test(p.ago || ''));
  if (!fresh.length) { console.log('Tiada post baru.'); return; }
  const text = (p) => (p.text || []).map((r) => r.t).join('').replace(/\s+/g, ' ').trim();
  const cut = (s, n = 150) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
  const img = (u) => u && u.replace(/=s\d+/, '=s1200');
  if (fresh.length > MAX_EACH) {
    await send({ tag: 'video', headMs: 'Post baru', headEn: 'New posts', bodyMs: `${fresh.length} post baru dari PROmediaTAJDID`, bodyEn: `${fresh.length} new posts from PROmediaTAJDID`, url: SITE + '#post', image: img(fresh[0].images?.[0]) });
    return;
  }
  for (const p of fresh.reverse()) {
    const body = cut(text(p)) || (p.images?.length ? 'Post bergambar baru' : 'Post baru');
    await send({ tag: 'video', id: 'post-' + p.id, headMs: 'Post baru', headEn: 'New post', bodyMs: body, bodyEn: body, url: `${SITE}#post/${p.id}`, image: img(p.images?.[0]) || (p.video ? await thumb(p.video.id) : undefined), idem: `pt-post-${p.id}` });
  }
}

async function main() {
  if (!KEY) { console.log('Tiada ONESIGNAL_API_KEY, langkau notifikasi.'); return; }
  if (process.argv.includes('--check')) return check();
  if (process.argv.includes('--posts')) return posts();
  let before;
  try { before = JSON.parse(execFileSync('git', ['show', 'HEAD:data/videos.json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 })); } catch { console.log('Tiada versi lama, langkau.'); return; }
  const after = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'videos.json'), 'utf8'));
  const old = new Map((before.videos || []).map((v) => [v.id, v]));
  const now = Date.now();
  const recent = (v) => !v.published || now - Date.parse(v.published) < 2 * 86400e3;

  const vids = [], lives = [];
  for (const v of after.videos || []) {
    const o = old.get(v.id);
    if (!o) {
      if (v.live === 'upcoming' || v.live === 'live') lives.push({ v, kind: v.live });
      else if (v.live === 'none' && recent(v)) vids.push(v);
    } else if (v.live === 'live' && o.live !== 'live') {
      lives.push({ v, kind: 'live' }); // siaran yang dijadualkan kini bermula
    }
  }

  // Ramai video serentak: yang sudah dikendalikan oleh Worker pt-push (semakan setiap 2 minit) tidak perlu dalam ringkasan.
  if (vids.length > MAX_EACH) {
    try {
      const r = await fetch('https://push.promediatajdid.tv/live', { signal: AbortSignal.timeout(8000) });
      const done = new Set(((await r.json()).videos || []).map((v) => v.id));
      for (let i = vids.length; i--;) if (done.has(vids[i].id)) vids.splice(i, 1);
    } catch { /* Worker tidak menjawab: hantar ringkasan seperti biasa */ }
  }
  if (vids.length > MAX_EACH) {
    await send({ tag: 'video', headMs: 'Video baru', headEn: 'New videos', bodyMs: `${vids.length} video baru dari PROmediaTAJDID`, bodyEn: `${vids.length} new videos from PROmediaTAJDID`, url: SITE + '#utama', vid: vids[0].id });
  } else {
    for (const v of vids) {
      const short = v.ch === 'short';
      await send({ tag: 'video', id: v.id, headMs: short ? 'Klip baru' : 'Kuliah baru', headEn: short ? 'New clip' : 'New lecture', bodyMs: v.title, bodyEn: v.title, url: `${SITE}#tonton/${v.id}`, vid: v.id, idem: `pt-video-${v.id}` }); // kunci sama dengan Worker pt-push
    }
  }
  for (const { v, kind } of lives.slice(0, MAX_EACH)) {
    const on = kind === 'live';
    await send({ tag: 'live', id: v.id + (on ? '-on' : ''), headMs: on ? 'PROmediaTAJDID sedang live' : 'Siaran langsung dijadualkan', headEn: on ? 'PROmediaTAJDID is live now' : 'Live broadcast scheduled', bodyMs: v.title, bodyEn: v.title, url: SITE + '#live', vid: v.id, idem: `pt-live-${v.id}-${on ? 'on' : 'up'}` });
  }
  if (!vids.length && !lives.length) console.log('Tiada video atau siaran baru.');
}

main().catch((err) => console.error(`Amaran notifikasi: ${err.message}`));
