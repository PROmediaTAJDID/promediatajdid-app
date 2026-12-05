// Tarik semua playlist channel kuliah penuh PROmediaTAJDID dan video dalam setiap playlist,
// simpan ke data/playlists.json. Tidak perlu kunci API (baca halaman awam YouTube).
//
// Guna:
//   node scripts/update-playlists.mjs           -> semak senarai sekali sejam (minit 0–9 setiap jam);
//                                                 video playlist dibaca semula hanya jika bilangannya berubah
//   node scripts/update-playlists.mjs --force   -> kemas kini sekarang
//
// Jika YouTube menyekat atau format halaman berubah, data lama dikekalkan (app terus berfungsi).

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'playlists.json');
const PL_DIR = path.join(ROOT, 'data', 'playlist');
const CONFIG = JSON.parse(await fs.readFile(path.join(ROOT, 'config', 'channels.json'), 'utf8'));
const FORCE = process.argv.includes('--force');
const MAX_VIDEOS = 5000;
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

// Kutip semua lockup (kad) dan token sambungan dalam satu objek JSON.
function collect(o, out = { lockups: [], next: null }) {
  if (!o || typeof o !== 'object') return out;
  if (o.lockupViewModel) { out.lockups.push(o.lockupViewModel); return out; }
  if (o.playlistVideoRenderer) { // format lama YouTube (sesetengah playlist)
    const r = o.playlistVideoRenderer;
    out.lockups.push({
      contentType: 'LOCKUP_CONTENT_TYPE_VIDEO', contentId: r.videoId,
      metadata: { lockupMetadataViewModel: { title: { content: r.title?.runs?.map((x) => x.text).join('') || r.title?.simpleText || '' } } },
      contentImage: { thumbnailBadgeViewModel: { text: r.lengthText?.simpleText || '' } }
    });
    return out;
  }
  if (o.continuationItemViewModel) { // format baru YouTube (halaman playlist)
    const t = o.continuationItemViewModel.continuationCommand?.innertubeCommand?.continuationCommand?.token;
    if (t && !out.next) out.next = t;
    return out;
  }
  if (o.continuationItemRenderer) {
    const t = o.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token;
    if (t && !out.next) out.next = t; // token pertama = sambungan senarai (yang lain untuk halaman About)
    return out;
  }
  for (const k in o) collect(o[k], out);
  return out;
}

const badgeText = (l) => {
  let t = null;
  (function w(o) {
    if (!o || typeof o !== 'object' || t) return;
    if (o.thumbnailBadgeViewModel?.text) { t = o.thumbnailBadgeViewModel.text; return; }
    for (const k in o) w(o[k]);
  })(l.contentImage);
  return t;
};
const firstImage = (l) => {
  let src = null;
  (function w(o) {
    if (!o || typeof o !== 'object' || src) return;
    if (Array.isArray(o.sources) && o.sources[0]?.url) { src = (o.sources.find((s) => s.width >= 400) || o.sources[0]).url; return; }
    for (const k in o) w(o[k]);
  })(l.contentImage);
  return src;
};
const title = (l) => l.metadata?.lockupMetadataViewModel?.title?.content || '';
const secs = (t) => {
  if (!t || !/^\d+(:\d+){1,2}$/.test(t)) return null;
  return t.split(':').map(Number).reduce((a, n) => a * 60 + n, 0);
};

async function allLockups(firstData, type, limit) {
  let { lockups, next } = collect(firstData);
  let items = lockups.filter((l) => l.contentType === type);
  let guard = 0;
  while (next && items.length < limit && guard++ < 200) {
    const j = await more(next);
    const c = collect(j.onResponseReceivedActions || j);
    items = items.concat(c.lockups.filter((l) => l.contentType === type));
    next = c.next;
  }
  return items;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function retry(fn, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (err) { if (i >= tries) throw err; await sleep(1500 * i); }
  }
}
const plFile = (id) => path.join(PL_DIR, `${id}.json`);
async function readJson(f) { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return null; } }

// Senarai semua video unik dari semua playlist, untuk tab "Penuh" (RSS hanya beri 15 video terbaru).
async function writePenuh(playlists) {
  const seen = new Map();
  for (const p of playlists) {
    const pl = await readJson(plFile(p.id));
    for (const v of pl?.videos || []) if (!seen.has(v.id) && v.title && !/^\[(private|deleted)/i.test(v.title)) seen.set(v.id, { id: v.id, t: v.title, d: v.duration || null });
  }
  const list = [...seen.values()];
  const file = path.join(ROOT, 'data', 'penuh.json');
  const next = JSON.stringify(list).replace(/},{"id"/g, '},\n{"id"') + '\n';
  let prev = '';
  try { prev = await fs.readFile(file, 'utf8'); } catch { /* baru */ }
  if (prev !== next) await fs.writeFile(file, next);
  console.log(`penuh.json: ${list.length} video unik.`);
}

async function main() {
  const old = await readJson(OUT);
  // Workflow berjalan setiap ~10 minit; semak playlist sekali sejam sahaja (minit 0–9).
  if (old && !FORCE && new Date().getUTCMinutes() >= 10) {
    console.log('Playlist disemak sekali sejam, langkau.');
    return;
  }
  const ch = CONFIG.channels.find((c) => c.key === 'full');
  const lists = await retry(async () => allLockups(await page(`https://www.youtube.com/channel/${ch.id}/playlists`), 'LOCKUP_CONTENT_TYPE_PLAYLIST', 1000));
  if (!lists.length) throw new Error('tiada playlist dijumpai (format halaman mungkin berubah)');

  const oldById = new Map((old?.playlists || []).map((p) => [p.id, p]));
  await fs.mkdir(PL_DIR, { recursive: true });
  const playlists = [];
  let fetched = 0, failed = 0;
  for (const l of lists) {
    const id = l.contentId;
    const p = { id, title: title(l), count: Number((badgeText(l) || '').replace(/[^\d]/g, '')) || null, thumb: firstImage(l) };
    const prev = oldById.get(id);
    const have = await readJson(plFile(id));
    // Baca semula video playlist jika bilangan berubah, fail tiada/tak lengkap, atau --force.
    if (FORCE || !have || !prev || prev.count !== p.count || !have.videos?.length || (p.count && have.videos.length < p.count - 2)) {
      try {
        await sleep(400);
        const vids = await retry(async () => allLockups(await page(`https://www.youtube.com/playlist?list=${id}`), 'LOCKUP_CONTENT_TYPE_VIDEO', MAX_VIDEOS));
        const videos = vids.map((v) => ({ id: v.contentId, title: title(v), duration: secs(badgeText(v)) })).filter((v) => v.id);
        await fs.writeFile(plFile(id), JSON.stringify({ id, title: p.title, videos }) + '\n');
        p.first = videos[0]?.id || null;
        fetched++;
      } catch (err) {
        failed++;
        console.error(`Gagal baca playlist ${id}: ${err.message}`);
        p.first = have?.videos?.[0]?.id || prev?.first || null;
      }
    } else {
      p.first = have.videos[0]?.id || null;
    }
    if (!p.thumb && p.first) p.thumb = `https://i.ytimg.com/vi/${p.first}/mqdefault.jpg`;
    playlists.push(p);
  }
  // buang fail playlist yang sudah dipadam dari channel
  const keep = new Set(playlists.map((p) => `${p.id}.json`));
  for (const f of await fs.readdir(PL_DIR)) if (f.endsWith('.json') && !keep.has(f)) await fs.unlink(path.join(PL_DIR, f));

  await writePenuh(playlists);

  // Bandingkan tanpa URL gambar (URL gambar YouTube berubah setiap kali dibaca).
  const sig = (list) => JSON.stringify((list || []).map((p) => [p.id, p.title, p.count, p.first]));
  if (old && fetched === 0 && sig(old.playlists) === sig(playlists)) {
    console.log(`Tiada perubahan playlist (${playlists.length}).`);
    return;
  }
  const out = { updated: new Date().toISOString(), channel: ch.id, playlists };
  await fs.writeFile(OUT, JSON.stringify(out).replace(/},{"id"/g, '},\n{"id"') + '\n');
  console.log(`Disimpan: ${playlists.length} playlist (${fetched} dibaca semula, ${failed} gagal).`);
}

main().catch((err) => {
  // Jangan gagalkan workflow: data lama kekal digunakan.
  console.error(`Amaran playlist: ${err.message}`);
});
