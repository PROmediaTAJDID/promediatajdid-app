// Tarik episod terkini podcast PROmediaTAJDID di Spotify ke data/spotify.json (bahagian "Audio Spotify" di tab Utama).
// Skrip membaca halaman awam podcast (tiada log masuk atau kunci API).
// Jika Spotify menyekat atau format halaman berubah, data lama dikekalkan (app terus berfungsi).
//
// Guna: node scripts/update-spotify.mjs

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'spotify.json');
const ALL = path.join(ROOT, 'data', 'spotify-semua.json');
const CONFIG = JSON.parse(await fs.readFile(path.join(ROOT, 'config', 'channels.json'), 'utf8'));
const SHOW = CONFIG.spotifyShow;
const UA = 'Mozilla/5.0'; // UA pelayar penuh dapat halaman kosong (kandungan dimuat kemudian); UA ringkas dapat halaman siap

const norm = (x) => x.toLowerCase().replace(/[.'’`,]/g, '').replace(/^ss\s+/, '').replace(/\s+/g, ' ').trim();

// Ejaan nama yang hanya wujud pada tajuk Spotify
const ALIASES = { ...CONFIG.speakerAliases, 'dato prof dr maza': 'prof dato dr maza', 'prof dato drmaza': 'prof dato dr maza', 'dr salman ali': 'ustaz salman ali', 'dato dr abdul basit': 'dato dr abdul basit abdul rahman' };
const NAMES = { ...CONFIG.speakerNames, 'ustaz salman ali': 'Ustaz Salman Ali', 'dato dr abdul basit abdul rahman': "Dato' Dr Abdul Basit Abdul Rahman", 'dr zakir naik': 'Dr Zakir Naik' };
const known = (raw) => { const k = norm(raw); return NAMES[ALIASES[k] || k] || ''; };

// "12-12-2026 SS Prof Dato' Dr MAZA: Kuliah ..." -> { speaker, title }
function parse(name) {
  const t = String(name).replace(/^(\d{1,2}-\d{1,2}-\d{4}\s*)+/, '').replace(/\s+/g, ' ').replace(/^[:\s]+/, '').trim();
  // "PODCAST ~ Fikrah Dan Hujjah (Siri 13) Mengupas Isu: tajuk • Panelis: ..." -> "tajuk (Siri 13) • Panelis: ..."
  const pod = t.match(/^PODCAST\s*~?\s*Fikrah Dan Huj+ah\s*(\(Siri \d+\))?\s*(?:Mengupas Isu|Topik)?\s*:?\s*(.*)$/i);
  if (pod) {
    const [head, ...more] = (pod[2] || 'Fikrah Dan Hujah').split(/\s*•\s*/).filter(Boolean);
    return { speaker: 'PODCAST Fikrah Dan Hujah', title: [pod[1] ? `${head} ${pod[1]}` : head, ...more].join(' • ') };
  }
  // "Prof Dato Dr MAZA - Tajuk" (tanpa titik bertindih, atau sebelum titik bertindih)
  const dash = t.match(/^(.{3,40}?)\s+-\s+(.+)$/);
  if (dash && known(dash[1])) return { speaker: known(dash[1]), title: dash[2].trim() };
  const m = t.match(/^(.{3,60}?)\s?:\s+(.+)$/);
  if (!m) return { speaker: '', title: t };
  return { speaker: known(m[1]) || m[1].replace(/^SS\.?\s+/i, '').trim(), title: m[2].trim() };
}

const usable = (e) => e && /^\w{22}$/.test(e.id) && e.name && e.playability?.playable !== false;
const newest = (a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id);
function toEpisode(e) {
  const src = e.coverArt?.sources || [];
  const img = (src.find((s) => s.width === 300) || src[0])?.url || '';
  return { id: e.id, ...parse(e.name), at: e.releaseDate?.isoString || '', sec: Math.round((e.duration?.totalMilliseconds || 0) / 1000), img: img.startsWith('https://') ? img : '' };
}
async function save(file, data, indent) {
  const next = (indent ? JSON.stringify(data, null, indent) : JSON.stringify(data).replace(/\{"id"/g, '\n{"id"')) + '\n';
  if (next === await fs.readFile(file, 'utf8').catch(() => '')) return false;
  await fs.writeFile(file, next);
  return true;
}

try {
  const res = await fetch(`https://open.spotify.com/show/${SHOW}`, { headers: { 'user-agent': UA, 'accept-language': 'en' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const m = (await res.text()).match(/id="initialState"[^>]*>([^<]+)</);
  if (!m) throw new Error('tiada initialState');
  const show = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')).entities?.items?.[`spotify:show:${SHOW}`];
  const episodes = (show?.pages?.items || []).map((i) => i.entity?.data).filter(usable).map(toEpisode).sort(newest);
  if (!episodes.length) throw new Error('tiada episod');
  // data/spotify-semua.json: semua episod (sub-tab Spotify). Halaman awam hanya memberi 12 terkini, jadi ia digabung
  // dengan senarai sedia ada. Episod lama dalam julat 12 terkini yang sudah tiada = telah dibuang dari Spotify.
  // Bina semula dari awal: node scripts/update-spotify.mjs --benih <fail JSON episod mentah>
  const seed = process.argv.indexOf('--benih');
  const oldAll = seed > 0
    ? JSON.parse(await fs.readFile(process.argv[seed + 1], 'utf8')).filter(usable).map(toEpisode)
    : JSON.parse(await fs.readFile(ALL, 'utf8').catch(() => '{"episodes":[]}')).episodes;
  const ids = new Set(episodes.map((e) => e.id)), oldest = episodes.at(-1).at;
  const all = [...episodes, ...oldAll.filter((e) => !ids.has(e.id) && e.at <= oldest)].sort(newest);
  const changed = await save(ALL, { show: SHOW, episodes: all }, 0);
  await save(OUT, { show: SHOW, total: show.pages.totalCount || all.length, episodes }, 1);
  console.log(`Spotify: ${episodes.length} episod terkini, ${all.length} semuanya (Spotify: ${show.pages.totalCount})${changed ? '' : ' (tiada perubahan)'}`);
} catch (err) {
  console.warn(`Spotify tidak dapat ditarik, data lama dikekalkan: ${err.message}`);
}
