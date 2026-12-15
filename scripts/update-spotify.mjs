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
const CONFIG = JSON.parse(await fs.readFile(path.join(ROOT, 'config', 'channels.json'), 'utf8'));
const SHOW = CONFIG.spotifyShow;
const UA = 'Mozilla/5.0'; // UA pelayar penuh dapat halaman kosong (kandungan dimuat kemudian); UA ringkas dapat halaman siap

const norm = (x) => x.toLowerCase().replace(/[.'’`,]/g, '').replace(/^ss\s+/, '').replace(/\s+/g, ' ').trim();

// "12-12-2026 SS Prof Dato' Dr MAZA: Kuliah ..." -> { speaker, title }
function parse(name) {
  const t = String(name).replace(/^\d{1,2}-\d{1,2}-\d{4}\s*/, '').replace(/\s+/g, ' ').trim();
  const m = t.match(/^(.{3,60}?)\s?:\s+(.+)$/);
  if (!m) return { speaker: '', title: t };
  const raw = m[1].replace(/^SS\s+/i, '').trim();
  const key = CONFIG.speakerAliases[norm(raw)] || norm(raw);
  return { speaker: CONFIG.speakerNames[key] || raw, title: m[2].trim() };
}

try {
  const res = await fetch(`https://open.spotify.com/show/${SHOW}`, { headers: { 'user-agent': UA, 'accept-language': 'en' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const m = (await res.text()).match(/id="initialState"[^>]*>([^<]+)</);
  if (!m) throw new Error('tiada initialState');
  const show = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')).entities?.items?.[`spotify:show:${SHOW}`];
  const episodes = (show?.pages?.items || []).map((i) => i.entity?.data)
    .filter((e) => e && /^\w{22}$/.test(e.id) && e.name && e.playability?.playable !== false)
    .map((e) => {
      const src = e.coverArt?.sources || [];
      const img = (src.find((s) => s.width === 300) || src[0])?.url || '';
      return { id: e.id, ...parse(e.name), at: e.releaseDate?.isoString || '', sec: Math.round((e.duration?.totalMilliseconds || 0) / 1000), img: img.startsWith('https://') ? img : '' };
    })
    .sort((a, b) => b.at.localeCompare(a.at));
  if (!episodes.length) throw new Error('tiada episod');
  const next = JSON.stringify({ show: SHOW, total: show.pages.totalCount || episodes.length, episodes }, null, 1) + '\n';
  const old = await fs.readFile(OUT, 'utf8').catch(() => '');
  if (next !== old) await fs.writeFile(OUT, next);
  console.log(`Spotify: ${episodes.length} episod terkini${next === old ? ' (tiada perubahan)' : ''}`);
} catch (err) {
  console.warn(`Spotify tidak dapat ditarik, data lama dikekalkan: ${err.message}`);
}
