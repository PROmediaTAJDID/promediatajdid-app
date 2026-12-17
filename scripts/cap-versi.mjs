// Cap jari (hash) isi setiap senarai & ikon, ditulis ke data/ver.json semasa terbit (tidak di-commit).
// GitHub Pages menukar ETag semua fail pada setiap terbitan, jadi sw.js membandingkan cap jari ini
// untuk muat turun hanya fail yang isinya benar-benar berubah.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const f = {};
const add = (dir, ext) => {
  for (const n of readdirSync(dir).sort()) {
    if (n.endsWith(ext) && n !== 'ver.json') f[`${dir}/${n}`] = createHash('sha256').update(readFileSync(`${dir}/${n}`)).digest('hex').slice(0, 12);
  }
};
add('data', '.json');
// data/playlist/*.json tidak dimasukkan: setiap satu kecil (~2 KB), senarai cap jarinya lebih besar daripada penjimatan.
add('icons', '.png');
add('icons', '.webp');
writeFileSync('data/ver.json', JSON.stringify({ f }));
console.log(`Cap versi: ${Object.keys(f).length} fail`);
