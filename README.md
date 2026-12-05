# App PROmediaTAJDID

App untuk kuliah live dan rakaman dari dua channel YouTube:

- **PROmediaTAJDID** (kuliah penuh): `UCaaDiya_nMkD31_ssjV8mcQ`
- **PROmediaTAJDID Short Video** (klip): `UCfHC8HOnBAmA2rqqd25DB5Q`

Video baru masuk ke dalam app dengan sendiri, tanpa perlu dikemas kini secara manual.

## Isi app

| Tab | Isi |
|---|---|
| **Utama** | Kad waktu solat (zon JAKIM, kiraan masa ke waktu seterusnya, Imsak/Syuruk/Dhuha, tukar zon atau guna lokasi), banner live, Sambung tonton, kuliah terbaru, klip pendek dan siri kuliah |
| **Live** (tambahan) | Bila channel sedang live, siaran terus dimainkan dalam tab Live dan butang merah **LIVE** muncul di bar atas |
| **Penuh** | Dua sub-tab. **Semua Kuliah**: video terbaru (RSS) + SEMUA video tab Videos channel (data/semua.json) + semua video dalam playlist, tanpa siaran live (ada dalam tab Live) dan tanpa klip pendek bawah 10 minit (ada dalam tab Klip), kecuali siri Nama-Nama Allah Yang Indah, dengan carian, penapis penceramah dan Disimpan. **Playlist**: semua playlist channel; buka playlist untuk main berturut-turut dalam app |
| **Klip** | Semua video dan Shorts dari channel Short Video (2,600+, dibaca sejam sekali), dengan carian dan penapis penceramah |
| **Donate** | Butang jumlah tetap toyyibPay (RM5–RM1000, bil bersamadakwahsunnah{jumlah}) + Jumlah lain, kod QR sumbangan Pertubuhan PROmediaTAJDID (boleh disimpan ke telefon) dan butang sumbangan ke toyyibpay.com/bersamadakwahsunnah |
| **Tetapan** | Bahasa (Melayu/English), notifikasi waktu solat (biasa atau azan: pilih muazzin, azan penuh atau takbir pertama sahaja), togol notifikasi video baru dan siaran langsung baru. Fail azan di `audio/azan-<fakhri|hassan2|klasik>.mp3` |
| **Live** | Siaran yang sedang berlangsung, jadual live akan datang (dengan butang tambah ke Kalendar Google) dan SEMUA rakaman live channel @PROmediaTAJDIDofficial (5,400+), dengan carian, penapis penceramah dan Tunjuk lagi |
| **Tonton** | Player YouTube rasmi, butang Simpan, kongsi ke WhatsApp dan Buka di YouTube, serta senarai kuliah lain dalam siri yang sama |

App menyusun video secara automatik berdasarkan **format tajuk** yang sudah digunakan:

```
(🔴LIVE) 05-12-2026 Ustaz Rizal Azizan : Al-Adabul Mufrad
02-12-2026 Prof Dr Rozaimi Ramle : Bab Sifat Benar | Syarah Riyadhus Solihin (Siri 38)
```

- `(🔴LIVE)` menandakan rakaman live. Jika tarikh pada tajuk melebihi hari ini, video dikira **live akan datang**.
- `DD-MM-YYYY` ialah tarikh kuliah.
- `Penceramah : Topik` menentukan nama penceramah.
- `(Siri N)` menentukan nombor siri. Nama kitab diambil daripada bahagian selepas `|`.

**Kekalkan format tajuk ini** supaya siri dan penceramah tersusun dengan betul.

## Cara terbitkan (GitHub Pages, percuma)

1. Buat repo baru di GitHub (contoh: `promediatajdid-app`), kemudian muat naik semua fail dalam folder ini. Pastikan folder `.github` turut dimuat naik.
2. Pergi ke **Settings → Pages → Build and deployment → Source** dan pilih **GitHub Actions**.
3. Pergi ke **Actions → "Kemas kini video & terbit app" → Run workflow**.
4. Selepas 1–2 minit, app boleh dibuka di `https://<username>.github.io/promediatajdid-app/`.
5. Selepas itu, GitHub akan semak YouTube setiap ~10 minit dan mengemas kini app sendiri.

**Pasang di telefon:** buka link app dalam Chrome, kemudian pilih menu **⋮ → Add to Home screen / Install app**.

## Disyorkan: kunci YouTube Data API (percuma)

Tanpa kunci API, app tetap berfungsi melalui suapan RSS YouTube. Dengan kunci API, app dapat:

- mengesan siaran yang **sedang live** secara tepat (banner merah "SEDANG LIVE"),
- memaparkan jadual live dengan **jam yang tepat**,
- memaparkan **tempoh** setiap video,
- menarik **semua video lama** ke dalam Pustaka. Suapan RSS hanya memberi 15 video terbaru, tetapi app akan terus mengumpul video dari semasa ke semasa.

Cara dapatkan kunci:

1. Pergi ke Google Cloud Console dan buat projek baru.
2. Pilih **APIs & Services → Library → YouTube Data API v3 → Enable**.
3. Pilih **Credentials → Create credentials → API key**. Hadkan kunci itu kepada YouTube Data API v3 sahaja.
4. Di GitHub, pergi ke **Settings → Secrets and variables → Actions → New repository secret**. Isi nama `YT_API_KEY` dan tampal kunci tadi.
5. Pergi ke **Actions → Run workflow** dan tandakan **backfill** sekali sahaja untuk menarik semua video lama.

Penggunaan kuota sangat kecil (anggaran beberapa ratus unit sehari), jauh di bawah kuota percuma harian.

## Siaran live dalam app

App mengesan siaran live dengan dua cara:

1. **Dalam telefon (serta-merta):** setiap 2 minit app menyemak video live yang bertarikh hari ini (format tajuk `(🔴LIVE) DD-MM-YYYY ...`) atau yang dijadualkan dalam 6 jam. Jadi **jadualkan live lebih awal** di YouTube Studio dengan tajuk berformat tarikh hari itu.
2. **Server GitHub (setiap ~10–20 minit):** menyemak halaman `/live` channel, termasuk siaran yang tidak dijadualkan.

**Wajib:** siaran live mesti **Allow embedding**. Di YouTube Studio: Go Live → Stream settings → tandakan *Allow embedding*, dan semak *Settings → Upload defaults*.

## Perkara yang perlu disemak di YouTube Studio

- Ada video yang **menutup "Allow embedding"**. Video seperti ini hanya boleh dibuka melalui butang "Tonton di YouTube". Untuk membetulkannya, pergi ke YouTube Studio, buka video itu, pilih **Show more** dan tandakan **Allow embedding**. Ia juga boleh ditetapkan sebagai default di **Settings → Upload defaults**.
- Log workflow akan memaparkan amaran jika ada video seperti ini.

## Ubah suai

- **Logo/ikon:** logo PROmediaTAJDID sudah dipasang (`icons/logo.png` di bar atas, `icon-*.png` untuk ikon app). Untuk tukar, gantikan fail-fail itu dengan saiz yang sama.
- **Nama penceramah:** jika seorang penceramah muncul dengan dua nama berbeza (contoh: "Prof Dr Rozaimi" dan "Prof Dr Rozaimi Ramle"), satukan nama tersebut dalam `config/channels.json` → `speakerAliases`.
- **Warna:** ubah di bahagian atas fail `styles.css`.

## Masuk Google Play Store (langkah seterusnya)

App ini ialah PWA, jadi ia boleh dibungkus menjadi app Android menggunakan **PWABuilder** (pwabuilder.com) melalui pakej "Trusted Web Activity".

- Sebaiknya gunakan domain sendiri (contoh: `app.promediatajdid.com`) supaya fail `/.well-known/assetlinks.json` boleh diletakkan di akar domain.
- Anda perlukan akaun Google Play Console. Akaun individu yang baru biasanya perlu menjalankan ujian tertutup terlebih dahulu sebelum app boleh diterbitkan. Sila semak syarat terkini di Play Console.

## Had & syarat YouTube

- Video dimainkan melalui **player YouTube rasmi**. Iklan YouTube kekal seperti biasa.
- Video **tidak boleh dimainkan di latar belakang** atau semasa skrin ditutup. Ini syarat YouTube API.
- Status live dikemas kini setiap ~10 minit. Untuk notifikasi push yang serta-merta, fasa 2 memerlukan server kecil (YouTube WebSub + Firebase Cloud Messaging/OneSignal).

## Struktur fail

```
index.html, styles.css, app.js   app (tiada build step)
solat.js                         waktu solat (data: api.waktusolat.app, takwim JAKIM)
manifest.webmanifest, sw.js      boleh dipasang di telefon & buka laju
icons/                           ikon app (gantikan dengan logo)
data/videos.json                 senarai video (dijana automatik — jangan edit)
data/playlists.json, playlist/   senarai playlist & isinya (dijana automatik, disemak sejam sekali)
data/penuh.json                  semua video unik dari playlist (untuk tab Penuh)
scripts/update-playlists.mjs     penarik playlist channel (tanpa kunci API)
scripts/notify.mjs               hantar notifikasi push OneSignal (video/siaran live baru); perlu secret ONESIGNAL_API_KEY
scripts/update-klip.mjs          (juga data/views.json: bilangan tontonan, setiap 6 jam) penarik semua video & Shorts channel short -> data/klip.json, semua rakaman live channel utama -> data/live.json, dan semua video channel utama -> data/semua.json (tanpa kunci API, sejam sekali)
scripts/update-feed.mjs          penarik data YouTube
config/channels.json             ID channel & nama penceramah
.github/workflows/update.yml     jadual auto-kemas kini & terbit
```

Uji di komputer: `node scripts/update-feed.mjs`, kemudian `python3 -m http.server`, dan buka `http://localhost:8000`.

## Kredit audio azan

Dari Wikimedia Commons, ditukar ke MP3 mono 64 kbps dengan kekuatan bunyi diseragamkan:

- `audio/azan-fakhri.mp3`: [Call to prayer by Sabah Fakhry](https://commons.wikimedia.org/wiki/File:Call_to_prayer_by_Sabah_Fakhry.mp3), domain awam
- `audio/azan-hassan2.mp3`: [Llamada a oración Mezquita Hassan II](https://commons.wikimedia.org/wiki/File:Llamada_a_oraci%C3%B3n_Mezquita_Hassan_II.wav) oleh Fraguando, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- `audio/azan-klasik.mp3`: [Beautiful adhan](https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg) oleh Adam-synagda, CC0

Rakaman imam Masjidil Haram / Masjid Nabawi dilindungi hak cipta; jika ada kebenaran bertulis, letak fail di `audio/` dan tambah dalam senarai `MUAZZIN` dalam `app.js`.
