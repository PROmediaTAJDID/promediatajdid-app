// Tarik post dari tab "Posts" channel utama (youtube.com/@PROmediaTAJDIDofficial/posts) ke data/posts.json,
// untuk sub-tab Post dalam tab Media. YouTube tiada API rasmi untuk post, jadi skrip ini membaca halaman awam.
//
// Guna:
//   node scripts/update-posts.mjs          -> halaman pertama setiap kali; semua post setiap 6 jam
//   node scripts/update-posts.mjs --full   -> tarik semua post sekarang
//
// Jika YouTube menyekat atau format halaman berubah, data lama dikekalkan (app terus berfungsi).

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'posts.json');
const CONFIG = JSON.parse(await fs.readFile(path.join(ROOT, 'config', 'channels.json'), 'utf8'));
const CH = CONFIG.channels.find((c) => c.key === 'full');
const URL_POSTS = `https://www.youtube.com/${CH.handle}/posts`;
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
const FULL_EVERY = 6 * 3600e3;
const MAX_PAGES = 60;
let clientVersion = '2.20261203.03.00';

async function page(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en', cookie: 'SOCS=CAI; CONSENT=YES+1' } });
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

function collect(o, out = { posts: [], next: null }) {
  if (!o || typeof o !== 'object') return out;
  if (o.backstagePostRenderer) { out.posts.push(o.backstagePostRenderer); return out; }
  if (o.sharedPostRenderer) return out; // post kongsi dari channel lain: abaikan
  if (o.continuationItemRenderer) {
    const t = o.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token;
    if (t && !out.next) out.next = t;
    return out;
  }
  for (const k in o) collect(o[k], out);
  return out;
}

const plain = (t) => t?.simpleText ?? (t?.runs || []).map((r) => r.text).join('');

// Pautan dalam teks: buka redirect YouTube, hashtag dan video ke URL penuh.
function link(ep) {
  if (!ep) return undefined;
  const u = ep.urlEndpoint?.url || ep.commandMetadata?.webCommandMetadata?.url;
  if (ep.watchEndpoint?.videoId) return `https://www.youtube.com/watch?v=${ep.watchEndpoint.videoId}`;
  if (!u) return undefined;
  try {
    const full = new URL(u, 'https://www.youtube.com');
    if (full.pathname === '/redirect') return full.searchParams.get('q') || undefined;
    return full.href;
  } catch { return undefined; }
}

function biggest(thumbs) {
  const t = [...(thumbs || [])].sort((a, b) => (b.width || 0) - (a.width || 0))[0];
  if (!t?.url) return undefined;
  return t.url.startsWith('//') ? 'https:' + t.url : t.url;
}

// "4 months ago" -> anggaran masa (ms). Post lama tidak beri tarikh tepat.
function agoToMs(s, now) {
  const m = String(s || '').match(/(\d+)\s*(second|minute|hour|day|week|month|year)/i);
  if (!m) return now;
  const unit = { second: 1e3, minute: 6e4, hour: 3.6e6, day: 864e5, week: 6048e5, month: 2592e6, year: 31536e6 }[m[2].toLowerCase()];
  return now - Number(m[1]) * unit;
}

function toPost(p, now) {
  const runs = (p.contentText?.runs || []).map((r) => {
    const u = link(r.navigationEndpoint);
    return u ? { t: r.text, u } : { t: r.text };
  });
  const att = p.backstageAttachment || {};
  const images = [];
  if (att.backstageImageRenderer) images.push(biggest(att.backstageImageRenderer.image?.thumbnails));
  for (const im of att.postMultiImageRenderer?.images || []) images.push(biggest(im.backstageImageRenderer?.image?.thumbnails));
  const video = att.videoRenderer?.videoId ? { id: att.videoRenderer.videoId, title: plain(att.videoRenderer.title) } : undefined;
  const poll = att.pollRenderer ? { choices: (att.pollRenderer.choices || []).map((c) => plain(c.text)), votes: plain(att.pollRenderer.totalVotes) } : undefined;
  const ago = plain(p.publishedTimeText);
  return {
    id: p.postId,
    text: runs,
    images: images.filter(Boolean),
    video,
    poll,
    likes: plain(p.voteCount) || '',
    ago,
    at: new Date(agoToMs(ago, now)).toISOString(),
    edited: /edited/i.test(ago) || undefined
  };
}

async function main() {
  let old = { posts: [], fullAt: null };
  try { old = JSON.parse(await fs.readFile(OUT, 'utf8')); } catch { /* fail pertama */ }
  const now = Date.now();
  const full = process.argv.includes('--full') || !old.fullAt || now - Date.parse(old.fullAt) > FULL_EVERY;

  let { posts, next } = collect(await page(URL_POSTS));
  let n = 0;
  while (full && next && n++ < MAX_PAGES) {
    const r = collect(await more(next));
    posts.push(...r.posts);
    next = r.next;
  }
  if (!posts.length) { console.log('Post: tiada post ditemui, data lama dikekalkan.'); return; }

  const prev = new Map((old.posts || []).map((p) => [p.id, p]));
  const fresh = posts.map((p) => toPost(p, now));
  const byId = new Map();
  for (const p of fresh) {
    const o = prev.get(p.id);
    // anggaran tarikh pertama kali dilihat lebih tepat (unit masa lebih kecil); kekalkan yang lama
    if (o?.at && Date.parse(o.at) < now - 864e5) p.at = o.at;
    byId.set(p.id, p);
  }
  // halaman pertama sahaja: kekalkan post lama selepas post terakhir halaman ini.
  // Post lama yang sepatutnya berada dalam halaman ini (sebelum post terakhirnya) tetapi tiada = sudah dipadam.
  const oldList = old.posts || [];
  const cut = oldList.findIndex((o) => o.id === fresh[fresh.length - 1].id);
  if (!full) oldList.forEach((o, i) => { if (!byId.has(o.id) && (cut < 0 || i > cut)) byId.set(o.id, o); });
  const list = [...byId.values()].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  const same = JSON.stringify(list) === JSON.stringify(old.posts);
  if (same && !full) { console.log(`Post: tiada perubahan (${list.length} post).`); return; }
  const out = { updated: new Date().toISOString(), fullAt: full ? new Date().toISOString() : old.fullAt, channel: CH.handle, posts: list };
  await fs.writeFile(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`Post: ${list.length} post disimpan${full ? ' (penuh)' : ''}.`);
}

main().catch((e) => console.log(`Amaran post: ${e.message} (data lama dikekalkan)`));
