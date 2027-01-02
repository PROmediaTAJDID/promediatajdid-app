// Notifikasi waktu solat dari pelayan, untuk app web (terutama iPhone, yang tidak benarkan app web
// berjalan di latar belakang). Dijalankan sekali sehari (lepas tengah malam waktu Malaysia): untuk setiap
// zon JAKIM, jadualkan notifikasi OneSignal (send_after) bagi waktu solat hari ini yang belum tiba.
// Sasaran: pengguna dengan tag solat=1 dan zon=<kod zon>. App Android menjadualkan notifikasinya sendiri
// dan tidak meletakkan tag solat=1, jadi tiada notifikasi berganda.
//
// Singapura & Brunei: jadual rasmi dalam data/solat/ (bukan dari API).
// Indonesia (514 kabupaten/kota): dikira oleh solat-id.js. Zon yang waktunya jatuh pada minit yang sama dihantar
// dalam satu notifikasi, supaya bilangan panggilan OneSignal tidak menjadi ribuan.
//
// Perlu secret GitHub ONESIGNAL_API_KEY. --dry: papar sahaja, tiada notifikasi dijadualkan.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import '../solat-id.js';

const APP_ID = process.env.ONESIGNAL_APP_ID || '500371b2-d766-424b-a4e7-c896d8019dda';
const KEY = process.env.ONESIGNAL_API_KEY;
const DRY = process.argv.includes('--dry');
const SITE = 'https://app.promediatajdid.tv/';
const API = 'https://api.waktusolat.app';
const LUAR = [['SGP01', 'Singapura'], ['BRN01', 'Brunei-Muara, Temburong'], ['BRN02', 'Tutong, Brunei'], ['BRN03', 'Belait, Brunei']];
const FIVE = [['fajr', 'Subuh', 'Fajr'], ['dhuhr', 'Zohor', 'Dhuhr'], ['asr', 'Asar', 'Asr'], ['maghrib', 'Maghrib', 'Maghrib'], ['isha', 'Isyak', 'Isha']];

const ymdMY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur' }).format(new Date());
const [Y, M, D] = ymdMY.split('-').map(Number);

// UUID tetap untuk zon + tarikh + waktu: jika skrip berjalan dua kali, OneSignal tidak hantar dua kali.
function uuid(s) {
  const h = createHash('sha1').update(s).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

async function json(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch { /* cuba lagi */ }
    await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error('Gagal tarik ' + url);
}

const tag = (key, value) => ({ field: 'tag', key, relation: '=', value });
// zones: satu kod atau lebih. id: kunci tetap notifikasi ini.
async function schedule(zones, id, name, key, ms, en, at) {
  const titleMs = `WAKTU ${ms.toUpperCase()}`, titleEn = `${en} PRAYER TIME`.toUpperCase();
  const body = {
    app_id: APP_ID,
    target_channel: 'push',
    idempotency_key: uuid(`pt-solat-${id}-${ymdMY}-${key}`),
    name: `Solat ${id} ${ymdMY} ${ms}`,
    filters: zones.flatMap((z, i) => [...(i ? [{ operator: 'OR' }] : []), tag('solat', '1'), { operator: 'AND' }, tag('zon', z)]),
    headings: { en: titleEn, ms: titleMs },
    contents: { en: `It is now time for ${en} prayer (${name || 'your area'}).`, ms: `Telah masuk waktu solat ${ms} bagi ${name || 'kawasan anda'}.` },
    url: SITE + '#utama',
    send_after: new Date(at * 1000).toISOString(),
    web_push_topic: 'pt-solat',
    chrome_web_icon: SITE + 'icons/icon-192.png',
    chrome_web_badge: SITE + 'icons/icon-192.png',
    ttl: 1800, // notifikasi yang lewat lebih 30 minit tidak berguna lagi
    priority: 10
  };
  if (DRY) return 'dry';
  const r = await fetch('https://api.onesignal.com/notifications?c=push', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Key ${KEY}` },
    body: JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`OneSignal ${r.status}: ${t.slice(0, 200)}`);
  return 'ok';
}

async function main() {
  if (!KEY && !DRY) { console.log('Tiada ONESIGNAL_API_KEY: langkau.'); return; }
  const zones = [...await json(`${API}/zones`), ...LUAR.map(([jakimCode, daerah]) => ({ jakimCode, daerah, luar: true }))];
  const now = Date.now() / 1000;
  let n = 0, fail = 0;
  for (const z of zones) {
    try {
      const m = z.luar ? JSON.parse(readFileSync(new URL(`../data/solat/${z.jakimCode}/${Y}-${M}.json`, import.meta.url), 'utf8'))
        : await json(`${API}/v2/solat/${z.jakimCode}?year=${Y}&month=${M}`);
      const day = (m.prayers || []).find((p) => p.day === D);
      if (!day) { console.log(`${z.jakimCode}: tiada data hari ini`); continue; }
      for (const [key, ms, en] of FIVE) {
        const at = day[key];
        if (!at || at < now + 120) continue; // sudah lepas
        await schedule([z.jakimCode], z.jakimCode, z.daerah, key, ms, en, at);
        n++;
      }
    } catch (e) { fail++; console.log(`${z.jakimCode}: ${e.message}`); }
  }
  // Indonesia: kumpul ikut waktu + minit, paling banyak 40 zon (had penapis OneSignal) setiap notifikasi.
  const indo = JSON.parse(readFileSync(new URL('../data/zon-id.json', import.meta.url), 'utf8')).zon;
  const sama = new Map();
  for (const [code, , , ...p] of indo) {
    const day = SolatID.day(p, Y, M, D);
    for (const [key, ms, en] of FIVE) {
      if (day[key] < now + 120) continue;
      const k = `${key}-${day[key]}`;
      if (!sama.has(k)) sama.set(k, { key, ms, en, at: day[key], zones: [] });
      sama.get(k).zones.push(code);
    }
  }
  const kerja = [...sama.values()].flatMap((g) => Array.from({ length: Math.ceil(g.zones.length / 40) }, (_, i) => ({ ...g, zones: g.zones.slice(i * 40, i * 40 + 40) })));
  for (const g of kerja) {
    try { await schedule(g.zones, `${g.zones[0]}+${g.zones.length - 1}`, null, g.key, g.ms, g.en, g.at); n++; } catch (e) { fail++; console.log(`Indonesia ${g.key} ${g.zones[0]}: ${e.message}`); }
  }
  console.log(`Indonesia: ${kerja.length} notifikasi untuk ${indo.length} zon.`);
  console.log(`${ymdMY}: ${n} notifikasi waktu solat dijadualkan${DRY ? ' (dry)' : ''} untuk ${zones.length} zon, ${fail} zon gagal.`);
  if (fail && !n) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
