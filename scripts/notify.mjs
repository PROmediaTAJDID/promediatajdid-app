// Hantar notifikasi push (OneSignal) bila ada video baru atau siaran langsung baru.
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

async function send({ tag, headMs, headEn, bodyMs, bodyEn, url, id, vid, idem }) {
  const img = await thumb(vid);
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

async function main() {
  if (!KEY) { console.log('Tiada ONESIGNAL_API_KEY, langkau notifikasi.'); return; }
  if (process.argv.includes('--check')) return check();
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

  if (vids.length > MAX_EACH) {
    await send({ tag: 'video', headMs: 'Video baru', headEn: 'New videos', bodyMs: `${vids.length} video baru dari PROmediaTAJDID`, bodyEn: `${vids.length} new videos from PROmediaTAJDID`, url: SITE + '#utama', vid: vids[0].id });
  } else {
    for (const v of vids) {
      const short = v.ch === 'short';
      await send({ tag: 'video', id: v.id, headMs: short ? 'Klip baru' : 'Kuliah baru', headEn: short ? 'New clip' : 'New lecture', bodyMs: v.title, bodyEn: v.title, url: `${SITE}#tonton/${v.id}`, vid: v.id });
    }
  }
  for (const { v, kind } of lives.slice(0, MAX_EACH)) {
    const on = kind === 'live';
    await send({ tag: 'live', id: v.id + (on ? '-on' : ''), headMs: on ? 'PROmediaTAJDID sedang live' : 'Siaran langsung dijadualkan', headEn: on ? 'PROmediaTAJDID is live now' : 'Live broadcast scheduled', bodyMs: v.title, bodyEn: v.title, url: SITE + '#live', vid: v.id, idem: `pt-live-${v.id}-${on ? 'on' : 'up'}` });
  }
  if (!vids.length && !lives.length) console.log('Tiada video atau siaran baru.');
}

main().catch((err) => console.error(`Amaran notifikasi: ${err.message}`));
