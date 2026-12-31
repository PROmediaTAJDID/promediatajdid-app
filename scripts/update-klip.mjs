// Tarik SEMUA video dan Shorts dari channel PROmediaTAJDID Short Video, simpan ke data/klip.json,
// SEMUA rakaman live (tab Live) channel utama ke data/live.json,
// dan SEMUA video biasa (tab Videos) channel utama ke data/semua.json (untuk tab Penuh).
// RSS YouTube hanya beri 15 video terbaru, jadi tab Klip perlukan senarai penuh ini untuk carian.
// Tidak perlu kunci API (baca halaman awam YouTube).
//
// Guna:
//   node scripts/update-klip.mjs           -> semak sekali sejam (minit 0–9 setiap jam)
//   node scripts/update-klip.mjs --force   -> kemas kini sekarang
//
// Jika YouTube menyekat atau format halaman berubah, data lama dikekalkan (app terus berfungsi).

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'klip.json');
const OUT_LIVE = path.join(ROOT, 'data', 'live.json');
const OUT_ALL = path.join(ROOT, 'data', 'semua.json');
// Video lama channel utama. Tab Videos (susunan "Latest") berhenti pada ~12,000 video, dan setiap video baru
// menolak satu video lama keluar, jadi yang lama dibaca melalui susunan "Oldest" dan digabung ke semua.json.
// Dalam folder kecil supaya app tidak memuat turunnya (app hanya baca semua.json).
const OUT_OLD = path.join(ROOT, 'data', 'sumber', 'lama.json');
const OLD_EVERY = 7 * 24 * 3600e3; // video lama jarang berubah: baca semula seminggu sekali
const OLD_OVERLAP = 10; // halaman (~30 video setiap satu) yang mesti bertindih dengan senarai "Latest"
const OUT_VIEWS = path.join(ROOT, 'data', 'views.json');
const VIEWS_EVERY = 6 * 3600e3; // bilangan tontonan dikemas kini setiap 6 jam (elak fail besar berubah setiap jam)
const VIEWS = {};
let viewsRuns = 0;
// "3.7K", "1.2M views", "12,345 views" -> nombor
function viewsNum(s) {
  const m = String(s || '').replace(/,/g, '').match(/^([\d.]+)\s*([KMB])?(\s*views?)?$/i);
  if (!m) return null;
  return Math.round(parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').toUpperCase()] || 1));
}
const CONFIG = JSON.parse(await fs.readFile(path.join(ROOT, 'config', 'channels.json'), 'utf8'));
const FORCE = process.argv.includes('--force');
// Keputusan "jalan sekarang?" dibuat SEKALI pada permulaan (dulu disemak semula pada setiap langkah: langkah
// live/video yang bermula selepas minit ke-10 dilangkau, jadi tontonan jarang dapat disimpan).
// Jalan dalam 20 minit pertama setiap jam (GitHub kerap lewat), atau terus jika tontonan sudah lebih 6 jam.
const VIEWS_AGE = await fs.readFile(path.join(ROOT, 'data', 'views.json'), 'utf8')
  .then((t) => Date.now() - Date.parse(JSON.parse(t).updated)).catch(() => Infinity);
const DUE = FORCE || VIEWS_AGE >= 6 * 3600e3 || new Date().getUTCMinutes() < 20;
const MAX_PAGES = 400;
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';

let clientVersion = '2.20261203.03.00';

async function page(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const html = await res.text();
  const v = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
  if (v) clientVersion = v[1];
  const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) throw new Error(`tiada ytInitialData: ${url}`);
  return JSON.parse(m[1]);
}

async function more(token) {
  const res = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
    method: 'POST',
    headers: { 'user-agent': UA, 'content-type': 'application/json', 'accept-language': 'en' },
    body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion, hl: 'en', gl: 'MY' } }, continuation: token })
  });
  if (!res.ok) throw new Error(`${res.status} continuation`);
  return res.json();
}

// Kutip kad video (lockupViewModel), kad Shorts (shortsLockupViewModel) dan token sambungan pertama.
function collect(o, out = { items: [], next: null }) {
  if (!o || typeof o !== 'object') return out;
  if (o.lockupViewModel) { out.items.push({ kind: 'video', l: o.lockupViewModel }); return out; }
  if (o.shortsLockupViewModel) { out.items.push({ kind: 'short', l: o.shortsLockupViewModel }); return out; }
  if (o.continuationItemViewModel) { // format baru YouTube (halaman playlist)
    const t = o.continuationItemViewModel.continuationCommand?.innertubeCommand?.continuationCommand?.token;
    if (t && !out.next) out.next = t;
    return out;
  }
  if (o.continuationItemRenderer) {
    const t = o.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token;
    if (t && !out.next) out.next = t;
    return out;
  }
  for (const k in o) collect(o[k], out);
  return out;
}

async function allItems(url) {
  let { items, next } = collect(await page(url));
  let n = 0;
  while (next && n++ < MAX_PAGES) {
    const token = next;
    // halaman sambungan yang kosong/gagal dicuba semula (YouTube kadang-kadang memotong senarai)
    const c = await retry(async () => {
      const r = collect((await more(token)).onResponseReceivedActions || {});
      if (!r.items.length && !r.next) throw new Error('halaman sambungan kosong');
      return r;
    }, 4);
    items = items.concat(c.items);
    next = c.next;
  }
  return items;
}

// Jangan tulis ganti senarai lengkap dengan senarai yang terpotong.
function guard(oldList, list, what) {
  if (oldList?.length && list.length < oldList.length * 0.95) throw new Error(`${what} terpotong (${list.length} berbanding ${oldList.length}), data lama dikekalkan`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function retry(fn, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (err) { if (i >= tries) throw err; await sleep(1500 * i); }
  }
}

// "18 hours ago", "3 weeks ago", "Streamed 2 months ago" -> anggaran tarikh terbit
const UNIT = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2629800, year: 31557600 };
function approxDate(label, now) {
  const m = String(label || '').match(/(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago/i);
  return m ? new Date(now - Number(m[1]) * UNIT[m[2].toLowerCase()] * 1000).toISOString().slice(0, 10) : null;
}
const secs = (t) => (t && /^\d+(:\d+){1,2}$/.test(t) ? t.split(':').map(Number).reduce((a, n) => a * 60 + n, 0) : null);

function find(o, pred) {
  let hit = null;
  (function w(x) {
    if (hit || !x || typeof x !== 'object') return;
    if (pred(x)) { hit = x; return; }
    for (const k in x) w(x[k]);
  })(o);
  return hit;
}

function videoItem(l, now) {
  const id = l.contentId;
  const title = l.metadata?.lockupMetadataViewModel?.title?.content || '';
  const badge = find(l.contentImage, (x) => x.thumbnailBadgeViewModel?.text)?.thumbnailBadgeViewModel.text;
  const parts = find(l.metadata, (x) => Array.isArray(x.metadataRows))?.metadataRows.flatMap((r) => r.metadataParts || []) || [];
  const age = parts.map((p) => p.accessibilityLabel || p.text?.content).find((s) => /ago/i.test(s || ''));
  for (const p of parts) { const n = viewsNum(p.text?.content); if (id && n != null) { VIEWS[id] = n; break; } }
  return id && title ? { id, t: title, d: secs(badge), a: approxDate(age, now) } : null;
}
function shortItem(l) {
  const id = l.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId || (l.entityId || '').replace(/^shorts-shelf-item-/, '');
  const title = l.overlayMetadata?.primaryText?.content || '';
  // Format lama: secondaryText; format baru (Dis 2026): secondRow.metadataParts[].text
  const om = l.overlayMetadata || {};
  const n = [om.secondaryText?.content, ...(om.secondRow?.metadataParts || []).map((p) => p.text?.content)]
    .map(viewsNum).find((x) => x != null);
  if (id && n != null) VIEWS[id] = n;
  return id && title ? { id, t: title, s: 1 } : null;
}

// ---------- penceramah (peraturan sama seperti scripts/update-feed.mjs untuk channel short) ----------
const norm = (s) => s.toLowerCase().replace(/[.'’`,]/g, '').replace(/\s+/g, ' ').trim();
const speakerKey = (raw) => { const k = norm(raw).replace(/^ss\s+/, ''); return CONFIG.speakerAliases[k] || k; };
const SPEAKER_START = /^(ss|prof|dr|ustaz|ustazah|dato|datuk|syeikh|sheikh|tuan guru|imam|al-?fadhil)\b/i;
function speakerOf(raw, known) {
  const t = raw.replace(/\s+HD\s*1080p\s*$/i, '').replace(/\s*#\S+/g, '').trim();
  let m;
  if ((m = t.match(/^(.{3,45}?)\s*-\s+(.+)$/)) && (SPEAKER_START.test(m[1]) || known.has(speakerKey(m[1])))) return { sp: m[1].trim(), tp: m[2].trim() };
  if ((m = t.match(/^(.+)\s+-\s+(.{3,45})$/)) && (SPEAKER_START.test(m[2]) || known.has(speakerKey(m[2])))) return { sp: m[2].trim(), tp: m[1].trim() };
  return null;
}

// "USTAZ SHAMSURI AHMAD" -> "Ustaz Shamsuri Ahmad" (singkatan pendek seperti MAZA kekal)
const tidyName = (s) => s.replace(/^SS\s+/i, '').replace(/\s+/g, ' ').trim()
  .replace(/\S+/g, (w) => (w === w.toUpperCase() && w.length > 4 ? w[0] + w.slice(1).toLowerCase() : w));

async function main() {
  let old = null;
  try { old = JSON.parse(await fs.readFile(OUT, 'utf8')); } catch { /* baru */ }
  if (old && !DUE) {
    console.log('Klip disemak sekali sejam, langkau.');
    return;
  }
  const ch = CONFIG.channels.find((c) => c.key === 'short');
  const now = Date.now();
  const vids = (await retry(() => allItems(`https://www.youtube.com/channel/${ch.id}/videos`)))
    .filter((x) => x.kind === 'video' && x.l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO').map((x) => videoItem(x.l, now)).filter(Boolean);
  await sleep(400);
  const shorts = (await retry(() => allItems(`https://www.youtube.com/channel/${ch.id}/shorts`)))
    .filter((x) => x.kind === 'short').map((x) => shortItem(x.l)).filter(Boolean);
  if (!vids.length && !shorts.length) throw new Error('tiada klip dijumpai (format halaman mungkin berubah)');

  // Shorts tiada tarikh di halaman channel: anggar ikut kedudukan berbanding video biasa (hanya untuk susunan).
  for (let i = 0; i < shorts.length; i++) {
    const ref = vids[Math.min(vids.length - 1, Math.floor(i * vids.length / shorts.length))];
    shorts[i].a = ref?.a || null;
  }

  // Penceramah: guna nama penceramah yang dikenali dari channel kuliah penuh.
  let known = new Set(Object.keys(CONFIG.speakerNames));
  try {
    const vj = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'videos.json'), 'utf8'));
    for (const v of vj.videos || []) if (v.speakerKey) known.add(v.speakerKey);
  } catch { /* tiada */ }
  const names = { ...CONFIG.speakerNames };
  const seen = new Set();
  const list = [];
  for (const v of [...vids, ...shorts]) {
    if (seen.has(v.id)) continue;
    seen.add(v.id);
    const hit = speakerOf(v.t, known);
    if (hit) {
      const k = speakerKey(hit.sp);
      if (!names[k]) names[k] = tidyName(hit.sp);
      v.k = k;
      v.tp = hit.tp;
    }
    list.push(v);
  }
  for (const v of list) if (v.k) v.sp = names[v.k];

  guard(old?.klip, list, 'Senarai klip');
  viewsRuns++;
  const sig = (l) => JSON.stringify((l || []).map((v) => [v.id, v.t, v.d, v.s, v.k, v.sp, v.tp]));
  if (old && sig(old.klip) === sig(list)) { console.log(`Tiada perubahan klip (${list.length}).`); return; }
  const out = { updated: new Date().toISOString(), channel: ch.id, klip: list };
  await fs.writeFile(OUT, JSON.stringify(out).replace(/},{"id"/g, '},\n{"id"') + '\n');
  console.log(`Disimpan: ${list.length} klip (${vids.length} video, ${shorts.length} shorts).`);
}

// Semua rakaman live dari tab /streams channel utama (RSS hanya beri 15 video terbaru).
async function mainLive() {
  let old = null;
  try { old = JSON.parse(await fs.readFile(OUT_LIVE, 'utf8')); } catch { /* baru */ }
  if (old && !DUE) return;
  const now = Date.now();
  const list = [];
  const seen = new Set();
  // rakaman live hanya dari channel utama (@PROmediaTAJDIDofficial)
  for (const ch of CONFIG.channels.filter((c) => c.key === 'full')) {
    await sleep(400);
    const items = (await retry(() => allItems(`https://www.youtube.com/channel/${ch.id}/streams`)))
      .filter((x) => x.kind === 'video' && x.l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO').map((x) => videoItem(x.l, now)).filter(Boolean);
    // tanpa tempoh = sedang live / akan datang (sudah ada dari RSS)
    for (const v of items) if (v.d && !seen.has(v.id)) { seen.add(v.id); list.push({ ...v, c: ch.key }); }
    console.log(`Live ${ch.key}: ${items.length}`);
  }
  if (!list.length) throw new Error('tiada rakaman live dijumpai');
  guard(old?.live, list, 'Senarai live');
  viewsRuns++;
  const sig = (l) => JSON.stringify((l || []).map((v) => [v.id, v.t, v.d]));
  if (old && sig(old.live) === sig(list)) { console.log(`Tiada perubahan live (${list.length}).`); return; }
  await fs.writeFile(OUT_LIVE, JSON.stringify({ updated: new Date().toISOString(), live: list }).replace(/},{"id"/g, '},\n{"id"') + '\n');
  console.log(`Disimpan: ${list.length} rakaman live.`);
}

// Token susunan "Oldest" pada tab /videos.
function oldestToken(o) {
  const chip = find(o, (x) => {
    const c = x.chipViewModel || x.chipCloudChipRenderer;
    return c && /^oldest$/i.test(String(c.text?.simpleText || c.text?.content || c.text?.runs?.[0]?.text || c.text || ''));
  });
  return chip ? find(chip, (x) => typeof x.token === 'string')?.token : null;
}

// Baca dari video paling lama sehingga bertindih dengan senarai "Latest" (ids). Pulangan: terbaru dahulu.
async function readOld(chId, ids) {
  let next = oldestToken(await retry(() => page(`https://www.youtube.com/channel/${chId}/videos`)));
  if (!next) throw new Error('susunan Oldest tidak dijumpai');
  const out = new Map();
  let known = 0;
  for (let n = 0; next && known < OLD_OVERLAP && n < MAX_PAGES; n++) {
    const token = next;
    const c = await retry(async () => {
      const r = collect((await more(token)).onResponseReceivedActions || {});
      if (!r.items.length) throw new Error('halaman video lama kosong');
      return r;
    }, 4);
    const vs = c.items.filter((x) => x.kind === 'video' && x.l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO')
      .map((x) => videoItem(x.l, Date.now())).filter((v) => v && v.d);
    for (const v of vs) if (!out.has(v.id)) out.set(v.id, VIEWS[v.id] != null ? { ...v, n: VIEWS[v.id] } : v);
    known = vs.length && vs.every((v) => ids.has(v.id)) ? known + 1 : 0;
    next = c.next;
  }
  // tidak sampai bertindih = senarai terpotong, jangan guna
  if (known < OLD_OVERLAP) throw new Error(`video lama terpotong (${out.size})`);
  return [...out.values()].reverse();
}

// Video lama dari simpanan; dibaca semula seminggu sekali. Jika gagal, simpanan lama digunakan.
async function oldVideos(chId, ids) {
  let old = null;
  try { old = JSON.parse(await fs.readFile(OUT_OLD, 'utf8')); } catch { /* baru */ }
  if (old && Date.now() - Date.parse(old.updated) < OLD_EVERY) return old.videos;
  try {
    const videos = await readOld(chId, ids);
    await fs.mkdir(path.dirname(OUT_OLD), { recursive: true });
    await fs.writeFile(OUT_OLD, JSON.stringify({ updated: new Date().toISOString(), videos }).replace(/},{"id"/g, '},\n{"id"') + '\n');
    console.log(`Disimpan: ${videos.length} video lama (termasuk yang bertindih).`);
    return videos;
  } catch (err) {
    console.error(`Amaran video lama: ${err.message}`);
    return old?.videos || [];
  }
}

// Semua video biasa (bukan live) dari tab /videos channel utama, digabung dengan video lama.
async function mainVideos() {
  let old = null;
  try { old = JSON.parse(await fs.readFile(OUT_ALL, 'utf8')); } catch { /* baru */ }
  if (old && !DUE) return;
  const ch = CONFIG.channels.find((c) => c.key === 'full');
  await sleep(400);
  const list = (await retry(() => allItems(`https://www.youtube.com/channel/${ch.id}/videos`)))
    .filter((x) => x.kind === 'video' && x.l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO').map((x) => videoItem(x.l, Date.now())).filter((v) => v && v.d);
  if (!list.length) throw new Error('tiada video dijumpai');
  const ids = new Set(list.map((v) => v.id));
  const latest = list.length;
  for (const { n, ...v } of await oldVideos(ch.id, ids)) {
    if (ids.has(v.id)) continue;
    ids.add(v.id);
    list.push(v);
    if (n != null && VIEWS[v.id] == null) VIEWS[v.id] = n;
  }
  console.log(`Video channel utama: ${latest} terkini + ${list.length - latest} lama.`);
  guard(old?.videos, list, 'Senarai video');
  viewsRuns++;
  const sig = (l) => JSON.stringify((l || []).map((v) => [v.id, v.t, v.d]));
  if (old && sig(old.videos) === sig(list)) { console.log(`Tiada perubahan video penuh (${list.length}).`); return; }
  await fs.writeFile(OUT_ALL, JSON.stringify({ updated: new Date().toISOString(), videos: list }).replace(/},{"id"/g, '},\n{"id"') + '\n');
  console.log(`Disimpan: ${list.length} video channel utama.`);
}

main().catch((err) => {
  // Jangan gagalkan workflow: data lama kekal digunakan.
  console.error(`Amaran klip: ${err.message}`);
}).then(() => mainLive()).catch((err) => console.error(`Amaran live: ${err.message}`))
  .then(() => mainVideos()).catch((err) => console.error(`Amaran video: ${err.message}`))
  .then(() => writeViews()).catch((err) => console.error(`Amaran tontonan: ${err.message}`));

// Bilangan tontonan semua video (id -> nombor), hanya bila ketiga-tiga senarai berjaya dibaca.
async function writeViews() {
  if (viewsRuns < 3) return;
  let old = null;
  try { old = JSON.parse(await fs.readFile(OUT_VIEWS, 'utf8')); } catch { /* baru */ }
  if (old && !FORCE && Date.now() - Date.parse(old.updated) < VIEWS_EVERY) return;
  await fs.writeFile(OUT_VIEWS, JSON.stringify({ updated: new Date().toISOString(), v: VIEWS }) + '\n');
  console.log(`Disimpan: tontonan ${Object.keys(VIEWS).length} video.`);
}
