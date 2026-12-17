// Tarik video terbaru dari channel YouTube PROmediaTAJDID dan simpan ke data/videos.json.
//
// Guna:
//   node scripts/update-feed.mjs              -> kemas kini dari suapan RSS (15 video terbaru setiap channel)
//   node scripts/update-feed.mjs --backfill   -> tarik SEMUA video lama (perlu YT_API_KEY)
//
// Pilihan (environment variable):
//   YT_API_KEY  kunci YouTube Data API v3. Tanpa kunci, app tetap jalan, tetapi status
//               "sedang live", jadual live yang tepat dan tempoh video tidak tersedia.
//   FEED_DIR    folder berisi <channelId>.xml untuk ujian tanpa internet.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = path.join(ROOT, 'data', 'videos.json');
const CONFIG = JSON.parse(await fs.readFile(path.join(ROOT, 'config', 'channels.json'), 'utf8'));
const API_KEY = process.env.YT_API_KEY || '';
const BACKFILL = process.argv.includes('--backfill');
const MAX_BACKFILL = 3000;
const MAX_KEEP = 5000;

// ---------- utiliti ----------
const decode = (s) => s
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const norm = (s) => s.toLowerCase()
  .replace(/[.'’`,]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

function speakerKey(raw) {
  let k = norm(raw).replace(/^ss\s+/, '');
  return CONFIG.speakerAliases[k] || k;
}

function todayMY() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: CONFIG.timezone }).format(new Date());
}

async function getText(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'promediatajdid-app/1.0' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url.replace(API_KEY, '***')}`);
  return res.json();
}

// ---------- suapan RSS ----------
async function readFeed(channel) {
  if (process.env.FEED_DIR) {
    return fs.readFile(path.join(process.env.FEED_DIR, `${channel.id}.xml`), 'utf8');
  }
  // YouTube kadang-kadang memulangkan 503/404 untuk suapan channel_id (16 Dis 2026: berjam-jam),
  // tetapi suapan senarai muat naik (UU...) bagi channel yang sama masih berfungsi.
  const base = 'https://www.youtube.com/feeds/videos.xml?';
  let last;
  for (const q of [`channel_id=${channel.id}`, `playlist_id=UU${channel.id.slice(2)}`]) {
    try {
      const xml = await getText(base + q);
      if (xml.includes('<yt:videoId>')) return xml;
      last = new Error(`suapan kosong ${q}`);
    } catch (err) { last = err; }
    console.log(`Suapan gagal, cuba sumber lain: ${last.message}`);
  }
  throw last;
}

// Sandaran terakhir bila kedua-dua suapan RSS gagal: YouTube Data API (1 unit kuota).
async function recentFromApi(channel) {
  const j = await getJson(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=15&playlistId=UU${channel.id.slice(2)}&key=${API_KEY}`);
  return (j.items || []).filter((it) => it.contentDetails?.videoId).map((it) => ({
    id: it.contentDetails.videoId,
    ch: channel.key,
    rawTitle: (it.snippet?.title || '').trim(),
    published: (it.contentDetails.videoPublishedAt || it.snippet?.publishedAt || '').replace(/Z$/, '+00:00')
  }));
}

function parseFeed(xml, chKey) {
  const out = [];
  for (const [, e] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const pick = (re) => (e.match(re) || [])[1] || '';
    const id = pick(/<yt:videoId>([^<]+)</);
    if (!id) continue;
    out.push({
      id,
      ch: chKey,
      rawTitle: decode(pick(/<title>([\s\S]*?)<\/title>/)).trim(),
      published: pick(/<published>([^<]+)</)
    });
  }
  return out;
}

// ---------- fahami tajuk ----------
// Contoh: "(🔴LIVE) 05-12-2026 Ustaz Rizal Azizan : Al-Adabul Mufrad"
//         "02-12-2026 Prof Dr Rozaimi Ramle : Bab Sifat Benar | Syarah Riyadhus Solihin (Siri 38)"
//         "Prof Dato Dr MAZA - Bolehkah Ibu Bapa ... ?"
const SPEAKER_START = /^(ss|prof|dr|ustaz|ustazah|dato|datuk|syeikh|sheikh|tuan guru|imam|al-?fadhil)\b/i;

function parseTitle(raw, ch, knownSpeakers) {
  let t = raw.replace(/\s+HD\s*1080p\s*$/i, '').trim();
  const tags = [];
  let m;
  while ((m = t.match(/^\(([^)]{1,20})\)\s*/))) { tags.push(m[1]); t = t.slice(m[0].length); }
  const liveTag = tags.some((x) => /live/i.test(x));
  const quality = tags.find((x) => /^\s*(4k|hd|8k)\s*$/i.test(x));

  let date = null;
  if ((m = t.match(/^(\d{1,2})-(\d{1,2})-(\d{4})\s*/))) {
    date = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    t = t.slice(m[0].length);
  }

  let speaker = '';
  let topic = t;
  if (ch === 'full') {
    if ((m = t.match(/^(.{3,60}?)\s?:\s+(.+)$/))) { speaker = m[1].trim(); topic = m[2].trim(); }
  } else {
    if ((m = t.match(/^(.{3,45}?)\s+-\s+(.+)$/)) && (SPEAKER_START.test(m[1]) || knownSpeakers.has(speakerKey(m[1])))) {
      speaker = m[1].trim(); topic = m[2].trim();
    } else if ((m = t.match(/^(.+)\s+-\s+(.{3,45})$/)) && (SPEAKER_START.test(m[2]) || knownSpeakers.has(speakerKey(m[2])))) {
      speaker = m[2].trim(); topic = m[1].trim();
    }
  }

  let ep = null;
  if ((m = topic.match(/\(\s*siri\s*(\d+)\s*\)/i))) ep = Number(m[1]);

  let series = topic
    .replace(/\(\s*siri\s*\d+\s*\)/ig, '')
    .replace(/\|\s*(BM|BI|EN|BAHASA MELAYU|ENGLISH)\s*(?=\||$)/ig, '')
    .replace(/\s*\|\s*$/, '')
    .trim();
  if (series.includes('|')) series = series.split('|').map((s) => s.trim()).filter(Boolean).pop();
  if (series.includes(' - ')) series = series.split(' - ')[0].trim();

  return { title: t, speaker, topic, series, ep, date, liveTag, quality: quality || null };
}

// ---------- YouTube Data API (pilihan) ----------
async function backfill(channel, byId) {
  const playlist = 'UU' + channel.id.slice(2);
  let token = '';
  let n = 0;
  do {
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${playlist}&key=${API_KEY}${token ? '&pageToken=' + token : ''}`;
    const j = await getJson(url);
    for (const it of j.items || []) {
      const id = it.snippet?.resourceId?.videoId;
      if (!id || byId.has(id)) continue;
      byId.set(id, { id, ch: channel.key, rawTitle: it.snippet.title, published: it.snippet.publishedAt });
      n++;
    }
    token = j.nextPageToken || '';
  } while (token && n < MAX_BACKFILL);
  console.log(`backfill ${channel.name}: +${n}`);
}

async function enrich(videos) {
  // Semak status live/akan datang dan tempoh. 1 unit kuota setiap 50 video.
  const recentCut = Date.now() - 4 * 86400e3;
  const ids = videos
    .filter((v) => !v.duration || v.live === 'live' || v.live === 'upcoming' || Date.parse(v.published) > recentCut)
    .map((v) => v.id);
  const byId = new Map(videos.map((v) => [v.id, v]));
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,liveStreamingDetails,status&id=${batch.join(',')}&key=${API_KEY}`;
    const j = await getJson(url);
    const seen = new Set();
    for (const it of j.items || []) {
      const v = byId.get(it.id);
      seen.add(it.id);
      const lb = it.snippet?.liveBroadcastContent;
      const ls = it.liveStreamingDetails;
      v.live = lb === 'live' ? 'live' : lb === 'upcoming' ? 'upcoming' : ls ? 'recorded' : 'none';
      v.scheduled = ls?.scheduledStartTime || null;
      v.startedAt = ls?.actualStartTime || null;
      v.duration = isoDur(it.contentDetails?.duration);
      if (typeof it.status?.embeddable === 'boolean') v.embed = it.status.embeddable;
      v.checked = true;
    }
    for (const id of batch) if (!seen.has(id)) byId.get(id).gone = true; // dipadam / dijadikan peribadi
  }
}

// Jumlah tontonan & video seluruh channel (angka sama seperti di halaman channel YouTube). 1 unit kuota untuk semua channel.
async function channelViews() {
  try {
    const j = await getJson(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${CONFIG.channels.map((c) => c.id).join(',')}&key=${API_KEY}`);
    return new Map((j.items || []).map((it) => [it.id, { views: Number(it.statistics?.viewCount) || undefined, count: Number(it.statistics?.videoCount) || undefined }]));
  } catch (err) { console.error(`Gagal baca jumlah tontonan: ${err.message}`); return new Map(); }
}

async function checkEmbed(videos) {
  // Tanpa API: semak melalui oEmbed sama ada video boleh dimainkan dalam app (401 = embed ditutup).
  const todo = videos.filter((v) => typeof v.embed !== 'boolean').slice(0, 120);
  for (const v of todo) {
    try {
      const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(ytWatch(v.id))}`);
      if (res.status === 200) v.embed = true;
      else if (res.status === 401 || res.status === 403) v.embed = false;
    } catch { /* cuba lagi lain kali */ }
  }
  const off = videos.filter((v) => v.embed === false).length;
  if (off) console.log(`Amaran: ${off} video menutup "Allow embedding" (hanya boleh ditonton di YouTube).`);
}
// Tanpa API: halaman /live channel menunjuk terus ke video yang sedang live.
async function liveNowFromPage(channel) {
  try {
    const res = await fetch(`https://www.youtube.com/channel/${channel.id}/live`, {
      headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36', 'accept-language': 'en' }
    });
    if (!res.ok) return null;
    const html = await res.text();
    const id = (html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/) || [])[1];
    const live = /"isLiveNow":true|"isLive":true/.test(html) && !/"isUpcoming":true/.test(html);
    if (!id || !live) return null;
    const title = decode((html.match(/<meta name="title" content="([^"]*)"/) || [])[1] || '');
    return { id, title };
  } catch { return null; }
}
const ytWatch = (id) => `https://www.youtube.com/watch?v=${id}`;

function isoDur(d) {
  const m = (d || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return null;
  return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0) || null;
}

// ---------- utama ----------
async function main() {
  let old = { videos: [] };
  try { old = JSON.parse(await fs.readFile(DATA_FILE, 'utf8')); } catch { /* fail baru */ }
  const byId = new Map(old.videos.map((v) => [v.id, v]));

  const feeds = []; // { key, ids, oldest } untuk kesan video yang dipadam / dijadikan peribadi
  for (const ch of CONFIG.channels) {
    try {
      let items;
      try { items = parseFeed(await readFeed(ch), ch.key); } catch (err) {
        if (!API_KEY || process.env.FEED_DIR) throw err;
        items = await recentFromApi(ch);
      }
      for (const it of items) byId.set(it.id, { ...(byId.get(it.id) || {}), ...it });
      if (items.length) feeds.push({ key: ch.key, ids: new Set(items.map((i) => i.id)), oldest: Math.min(...items.map((i) => Date.parse(i.published) || Infinity)) });
      console.log(`${ch.name}: ${items.length} dalam suapan`);
    } catch (err) {
      console.error(`Gagal baca suapan ${ch.name}: ${err.message}`);
    }
    if (API_KEY && BACKFILL) await backfill(ch, byId);
  }

  // Siaran yang sedang live (tanpa API). Video live baru mungkin belum masuk suapan RSS.
  const liveIds = new Set();
  if (!API_KEY && !process.env.FEED_DIR) {
    for (const ch of CONFIG.channels.filter((c) => c.key === 'full')) {
      const lv = await liveNowFromPage(ch);
      if (!lv) continue;
      liveIds.add(lv.id);
      if (!byId.has(lv.id)) byId.set(lv.id, { id: lv.id, ch: ch.key, rawTitle: lv.title || 'Siaran langsung', published: new Date().toISOString() });
      console.log(`SEDANG LIVE: ${lv.id} ${lv.title}`);
    }
  }

  // Video yang sepatutnya masih ada dalam suapan (lebih baru dari video tertua suapan) tetapi sudah tiada:
  // mungkin dipadam atau dijadikan peribadi. Sahkan dengan oEmbed (404/401) sebelum dibuang dari app.
  if (!API_KEY && !process.env.FEED_DIR) {
    for (const f of feeds) {
      for (const v of byId.values()) {
        if (v.ch !== f.key || f.ids.has(v.id) || liveIds.has(v.id) || !(Date.parse(v.published) >= f.oldest)) continue;
        try {
          const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(ytWatch(v.id))}`);
          if (res.status === 404 || res.status === 401 || res.status === 403) { v.gone = true; console.log(`Dibuang (dipadam/peribadi): ${v.id} ${v.rawTitle}`); }
        } catch { /* cuba lagi lain kali */ }
      }
    }
  }

  let videos = [...byId.values()];
  if (API_KEY) await enrich(videos);
  videos = videos.filter((v) => !v.gone);
  if (!process.env.FEED_DIR) await checkEmbed(videos);

  const known = new Set(videos.filter((v) => v.ch === 'full')
    .map((v) => parseTitle(v.rawTitle, 'full', new Set()).speaker).filter(Boolean).map(speakerKey));
  const today = todayMY();
  const names = { ...CONFIG.speakerNames };

  for (const v of videos) {
    const p = parseTitle(v.rawTitle, v.ch, known);
    const sk = p.speaker ? speakerKey(p.speaker) : '';
    if (sk && !names[sk]) names[sk] = p.speaker.replace(/^SS\s+/i, '').replace(/\s+/g, ' ');
    Object.assign(v, p, { speakerKey: sk || null });
    v.seriesKey = sk && p.series ? `${sk}|${norm(p.series)}` : null;
    if (!v.checked) {
      // Tanpa API: teka dari tajuk. Tarikh tajuk melebihi hari ini = live akan datang.
      v.live = p.liveTag ? (p.date && p.date > today ? 'upcoming' : 'recorded') : 'none';
      if (liveIds.has(v.id)) v.live = 'live';
    }
    delete v.liveTag;
    delete v.views;
  }
  for (const v of videos) v.speaker = v.speakerKey ? names[v.speakerKey] : null;

  videos.sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
  videos = videos.slice(0, MAX_KEEP);

  const totals = API_KEY && !process.env.FEED_DIR ? await channelViews() : new Map();
  const stat = (id, k) => totals.get(id)?.[k] || (old.channels || []).find((c) => c.id === id)?.[k]; // gagal: kekal angka lama
  const out = {
    updated: new Date().toISOString(),
    apiStatus: API_KEY ? 'api' : 'rss',
    channels: CONFIG.channels.map(({ key, id, name, handle }) => ({ key, id, name, handle, views: stat(id, 'views'), count: stat(id, 'count') })),
    videos
  };
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const next = JSON.stringify(out, null, 0).replace(/},{"id"/g, '},\n{"id"');
  const prev = JSON.stringify({ ...old, updated: out.updated }, null, 0).replace(/},{"id"/g, '},\n{"id"');
  if (next === prev) { console.log('Tiada perubahan.'); return; }
  await fs.writeFile(DATA_FILE, next + '\n');
  console.log(`Disimpan: ${videos.length} video (${out.apiStatus}).`);
}

main().catch((err) => { console.error(err); process.exit(1); });
