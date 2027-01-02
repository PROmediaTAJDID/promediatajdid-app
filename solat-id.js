/* Waktu solat Indonesia, dikira dalam telefon ikut kaedah Kementerian Agama RI (tiada API, tiada fail bulanan).
   Subuh 20° dan Isyak 18° di bawah ufuk, Asar bayang sekali tinggi, syuruk/Maghrib 1°, Dhuha 4.5°.
   Tanah tinggi (1): syuruk/Maghrib 2°. Gunung tinggi (2): Subuh 21° dan Isyak 19° juga.
   Minit ihtiyat: +2 selepas dibundarkan ke atas (Zohor +3), syuruk -2 selepas dibundarkan ke bawah.
   Kiraan yang sama ada dalam app Android (PrayerCalc.java): ubah kedua-duanya sekali.
   Dipakai oleh app web dan skrip notifikasi (scripts/solat-push.mjs). */
globalThis.SolatID = (() => {
  const R = Math.PI / 180;
  const TZ = { 7: 'Asia/Jakarta', 8: 'Asia/Makassar', 9: 'Asia/Jayapura' };
  // Hari pertama setiap bulan Hijrah, Kalender Hijriah Indonesia (sihat.kemenag.go.id). Ramadan, Syawal dan Zulhijjah
  // boleh berubah selepas sidang isbat. Baris terakhir = hujung jadual. Tambah setiap Disember.
  const BULAN = [
    ['1448-07', '2026-12-10'], ['1448-08', '2027-01-09'], ['1448-09', '2027-02-08'], ['1448-10', '2027-03-10'],
    ['1448-11', '2027-04-08'], ['1448-12', '2027-05-08'], ['1449-01', '2027-06-06'], ['1449-02', '2027-07-06'],
    ['1449-03', '2027-08-04'], ['1449-04', '2027-09-02'], ['1449-05', '2027-10-02'], ['1449-06', '2027-10-31'],
    ['1449-07', '2027-11-30'], ['1449-08', '2027-12-29'], ['', '2028-01-28']
  ];
  const two = (n) => String(n).padStart(2, '0');

  // Kedudukan matahari (NOAA): deklinasi (radian) dan persamaan masa (minit).
  function sun(jd) {
    const T = (jd - 2451545) / 36525;
    const L = (280.46646 + T * (36000.76983 + T * .0003032)) * R, M = (357.52911 + T * (35999.05029 - .0001537 * T)) * R;
    const e = .016708634 - T * (.000042037 + .0000001267 * T);
    const C = Math.sin(M) * (1.914602 - T * (.004817 + .000014 * T)) + Math.sin(2 * M) * (.019993 - .000101 * T) + Math.sin(3 * M) * .000289;
    const O = (125.04 - 1934.136 * T) * R, lam = L + (C - .00569 - .00478 * Math.sin(O)) * R;
    const eps = (23 + (26 + (21.448 - T * (46.815 + T * (.00059 - T * .001813))) / 60) / 60 + .00256 * Math.cos(O)) * R;
    const y = Math.tan(eps / 2) ** 2;
    return {
      dec: Math.asin(Math.sin(eps) * Math.sin(lam)),
      eq: 4 / R * (y * Math.sin(2 * L) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(2 * L) - .5 * y * y * Math.sin(4 * L) - 1.25 * e * e * Math.sin(2 * M))
    };
  }

  // Satu hari, saat epoch. p = [lat, lon, zon waktu (7/8/9), tinggi (0/1/2)]
  function day(p, y, m, d) {
    const [lat, lon, , high] = p, utc = Date.UTC(y, m - 1, d) / 1000, jd = utc / 86400 + 2440587.5, ph = lat * R;
    const noon = 720 - 4 * lon;
    const at = (guess, side, alt) => {
      let t = noon + guess;
      for (let i = 0; i < 4; i++) {
        const { dec, eq } = sun(jd + t / 1440);
        t = noon - eq;
        if (side) t += side * 4 / R * Math.acos((Math.sin(alt(dec)) - Math.sin(ph) * Math.sin(dec)) / (Math.cos(ph) * Math.cos(dec)));
      }
      return t;
    };
    const deg = (x) => () => x * R, ufuk = deg(high ? -2 : -1), malam = high === 2 ? 1 : 0;
    const up = (t, n) => utc + (Math.ceil(t) + n) * 60;
    const fajr = up(at(-290, -1, deg(-20 - malam)), 2);
    return {
      day: d, hijri: hijri(y, m, d), imsak: fajr - 600, fajr,
      syuruk: utc + (Math.floor(at(-360, -1, ufuk)) - 2) * 60,
      dhuha: up(at(-330, -1, deg(4.5)), 2),
      dhuhr: up(at(0, 0), 3),
      asr: up(at(200, 1, (dec) => Math.atan(1 / (1 + Math.tan(Math.abs(ph - dec))))), 2),
      maghrib: up(at(360, 1, ufuk), 2),
      isha: up(at(435, 1, deg(-18 - malam)), 2)
    };
  }
  const month = (p, y, m) => Array.from({ length: new Date(Date.UTC(y, m, 0)).getUTCDate() }, (_, i) => day(p, y, m, i + 1));

  // "1448-07-24", atau '' di luar jadual
  function hijri(y, m, d) {
    const s = `${y}-${two(m)}-${two(d)}`;
    for (let i = BULAN.length - 2; i >= 0; i--) {
      if (s < BULAN[i][1]) continue;
      return s < BULAN[i + 1][1] ? `${BULAN[i][0]}-${two((Date.parse(s) - Date.parse(BULAN[i][1])) / 864e5 + 1)}` : '';
    }
    return '';
  }
  // Untuk app Android: "lat,lon,tz,tinggi|1448-07=2026-12-10;…;=2028-01-28"
  const pack = (p) => `${p.join(',')}|${BULAN.map((b) => b.join('=')).join(';')}`;

  // Zon terdekat dalam zon waktu telefon yang sama (sempadan WIB/WITA di Kalimantan dekat dengan bandar), atau null.
  // list: [[kod, nama, provinsi, lat, lon, tz, tinggi]]
  function near(list, { lat, lon }, jam) {
    if (!TZ[jam] || lat < -11.5 || lat > 6.5 || lon < 94.5 || lon > 141.1) return null;
    if (lon > 118 && lon < 126.3 && lat > 4.6) return null;                  // selatan Filipina
    if (lon > 125.1 && lon < 127.4 && lat < -8.12 && lat > -9.6) return null; // Timor-Leste
    let best = null, min = 250;
    for (const z of list) {
      if (z[5] !== jam) continue;
      const km = 111.2 * Math.hypot(z[3] - lat, (z[4] - lon) * Math.cos(lat * R));
      if (km < min) { min = km; best = z; }
    }
    return best;
  }
  return { TZ, day, month, hijri, pack, near };
})();
