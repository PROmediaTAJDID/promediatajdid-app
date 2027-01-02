/* Bahasa antara muka: Melayu (asal) atau English. Teks UI ditulis dalam Bahasa Melayu dalam kod;
   bila English dipilih, teks di skrin diterjemah selepas setiap paparan. Tajuk video tidak diterjemah. */
window.I18N = (() => {
  let lang = 'ms';
  try { lang = JSON.parse(localStorage.getItem('pt.lang')) || 'ms'; } catch { /* asal */ }
  if (lang !== 'en') lang = 'ms';
  const loc = lang === 'en' ? 'en-GB' : 'ms-MY';
  document.documentElement.lang = lang;

  // Padanan tepat (seluruh teks / atribut)
  const D = {
    'Memuat semula': 'Refreshing', 'Tiada sambungan internet': 'No internet connection',
    'Utama': 'Home', 'Penuh': 'Full', 'Klip': 'Clips', 'Tetapan': 'Settings',
    'Kuliah Penuh': 'Full Lectures', 'Media': 'Media', 'Post': 'Posts', 'Post terkini': 'Latest posts', 'Undian': 'Poll', 'Cari dalam post': 'Search posts', 'Notifikasi di iPhone': 'Notifications on iPhone', 'Tekan butang Kongsi': 'Tap the Share button', 'di bawah skrin Safari.': 'at the bottom of the Safari screen.', 'Pilih': 'Choose', 'Tambah ke Skrin Utama': 'Add to Home Screen', ', kemudian tekan': ', then tap', 'Tambah': 'Add', 'Buka app dari ikon PROmediaTAJDID di Skrin Utama, kemudian hidupkan notifikasi di sini.': 'Open the app from the PROmediaTAJDID icon on your Home Screen, then turn on notifications here.', 'Cari post': 'Search posts', 'Tiada post sepadan.': 'No matching posts.', 'Baca lagi': 'Read more', 'Buka di YouTube': 'Open on YouTube', 'Tonton video': 'Watch video', 'Memuatkan post…': 'Loading posts…', 'Belum ada post.': 'No posts yet.', 'Post tidak dapat dimuatkan. Semak sambungan internet.': 'Posts could not be loaded. Check your internet connection.', 'Semua Kuliah': 'All Lectures', 'Klip Pendek': 'Short Clips',
    'Kuliah terbaru': 'Latest lectures', 'Lihat semua': 'See all', 'Sambung tonton': 'Continue watching',
    'Siri kuliah': 'Lecture series', 'Semua playlist': 'All playlists', 'Kuliah': 'Lecture',
    'Akan datang': 'Upcoming', 'Rakaman Live': 'Live Recording',
    'Dasar Privasi': 'Privacy Policy', 'Audio Spotify': 'Spotify Audio', 'Semua episod': 'All episodes', 'Memuatkan semua episod…': 'Loading all episodes…', 'Tiada episod sepadan.': 'No matching episodes.', 'Cari episod': 'Search episodes', 'Episod tidak dapat dimuatkan. Semak sambungan internet.': 'Episodes could not be loaded. Check your internet connection.', 'Episod terkini': 'Latest episode', 'Dengar sekarang': 'Listen now', 'Jeda': 'Pause', 'Sambung': 'Resume', 'Undur 15 saat': 'Back 15 seconds', 'Maju 15 saat': 'Forward 15 seconds', 'Masa': 'Position', 'Buka di Spotify': 'Open in Spotify', 'Tutup pemain': 'Close player', 'Rakaman Live terkini': 'Latest live recordings',
    'SEDANG LIVE': 'LIVE NOW', 'Live sekarang': 'Live now', 'Sedang dimainkan': 'Now playing', 'LIVE AKAN DATANG': 'UPCOMING LIVE', 'Sedang berlangsung': 'Live now',
    'Semua klip': 'All clips', 'Memuatkan klip…': 'Loading clips…',
    'Tekan video untuk mula': 'Tap the video to start', 'Kembali': 'Back', 'Main klip seterusnya sendiri': 'Play the next clip automatically',
    'Klip tidak dapat dimuatkan. Semak sambungan internet.': 'Clips could not be loaded. Check your internet connection.',
    'Semua': 'All', 'Disimpan': 'Saved', 'Simpan': 'Save', 'Lain-lain': 'Others',
    'Kongsi': 'Share', 'Buka YouTube': 'Open YouTube', 'Skrin tonton': 'Watch screen', 'Tonton di YouTube': 'Watch on YouTube',
    'Semak di YouTube': 'Check on YouTube', 'Tambah ke kalendar': 'Add to calendar', 'Kandungan playlist': 'Playlist contents',
    'Semua kuliah dalam siri': 'All lectures in series', 'Dalam siri ini': 'In this series', 'Video lain': 'Other videos',
    'Siri tidak dijumpai.': 'Series not found.', 'Belum ada video.': 'No videos yet.',
    'Memuatkan kuliah…': 'Loading lectures…', 'Memuatkan playlist…': 'Loading playlists…', 'Memuatkan rakaman live…': 'Loading live recordings…',
    'Memuatkan semua klip…': 'Loading all clips…', 'Memuatkan semua kuliah…': 'Loading all lectures…', 'Memuatkan senarai zon…': 'Loading zones…',
    'Memuatkan waktu solat…': 'Loading prayer times…', 'Menyemak siaran langsung…': 'Checking for live broadcast…',
    'Tiada klip sepadan.': 'No matching clips.', 'Tiada klip.': 'No clips.', 'Tiada kuliah sepadan.': 'No matching lectures.',
    'Tiada playlist sepadan.': 'No matching playlists.', 'Tiada siaran live sepadan.': 'No matching live broadcasts.', 'Tiada zon sepadan.': 'No matching zones.',
    'Belum ada video disimpan. Tekan "Simpan" semasa menonton.': 'No saved videos yet. Tap "Save" while watching.',
    'Belum ada klip disimpan. Tekan "Simpan" semasa menonton.': 'No saved clips yet. Tap "Save" while watching.',
    'Belum ada rakaman live disimpan. Tekan "Simpan" semasa menonton.': 'No saved live recordings yet. Tap "Save" while watching.',
    'Notifikasi belum disambungkan ke pelayan, jadi ia hanya keluar bila app dibuka.': 'Notifications are not connected to the server yet, so they only appear when the app is open.', 'Sambungkan notifikasi': 'Connect notifications',
    'Tiada jadual live diumumkan buat masa ini.': 'No live schedule announced at the moment.',
    'Tekan ikon kalendar untuk peringatan di telefon.': 'Tap the calendar icon to get a reminder on your phone.',
    'Tiada siaran langsung sekarang. Bila PROmediaTAJDID mula live, siaran akan terus dimainkan di sini.': 'No live broadcast right now. When PROmediaTAJDID goes live, it will play here automatically.',
    'Video ini hanya boleh ditonton di YouTube.': 'This video can only be watched on YouTube.',
    'Tidak dapat memuatkan senarai kuliah. Semak sambungan internet dan cuba lagi.': 'Could not load the lecture list. Check your internet connection and try again.',
    'Senarai playlist tidak dapat dimuatkan. Semak sambungan internet.': 'Could not load playlists. Check your internet connection.',
    'Senarai zon tidak dapat dimuatkan. Semak sambungan internet.': 'Could not load zones. Check your internet connection.',
    'Waktu solat tidak dapat dimuatkan. Semak sambungan internet.': 'Could not load prayer times. Check your internet connection.',
    'Notifikasi waktu solat sudah dihidupkan.': 'Prayer time notifications are now on.', 'Pilih zon anda supaya waktunya tepat.': 'Choose your zone so the times are accurate.',
    'Tukar zon': 'Change zone', 'Zon waktu solat': 'Prayer time zone', 'Sekarang:': 'Current:', 'Guna lokasi saya': 'Use my location',
    'Kesan lokasi automatik': 'Auto-detect location', 'Zon dikemas kini sendiri setiap kali app dibuka': 'Updates your zone each time you open the app', 'Zon sudah ikut lokasi semasa.': 'Your zone matches your current location.',
    'Lokasi tidak dapat dikesan. Cuba lagi atau pilih zon dari senarai.': 'Could not find your location. Try again or choose a zone from the list.',
    'Cari daerah atau negeri': 'Search district or state', 'Waktu solat ikut takwim rasmi JAKIM (Malaysia), MUIS (Singapura) dan KHEU (Brunei). Indonesia dikira ikut kaedah Kementerian Agama RI.': 'Prayer times follow the official JAKIM (Malaysia), MUIS (Singapore) and KHEU (Brunei) calendars. Indonesia is calculated using the method of its Ministry of Religious Affairs.', 'Singapura': 'Singapore', 'Kemas kini app di Play Store supaya notifikasi solat dan widget ikut zon ini.': 'Update the app on the Play Store so prayer notifications and the widget follow this zone.',
    'Mencari lokasi. Ini boleh ambil beberapa minit. Anda boleh terus guna app.': 'Finding your location. This can take a few minutes. You can keep using the app.', 'Akses lokasi tidak dibenarkan. Pilih zon dari senarai.': 'Location access denied. Choose a zone from the list.',
    'Telefon ini tidak menyokong lokasi. Pilih zon dari senarai.': 'This phone does not support location. Choose a zone from the list.',
    'Lokasi di luar Malaysia, Singapura, Brunei dan Indonesia, atau tidak dapat disemak. Pilih zon dari senarai.': 'Location is outside Malaysia, Singapore, Brunei and Indonesia, or could not be checked. Choose a zone from the list.',
    'Cari tajuk, kitab atau penceramah': 'Search title, book or speaker', 'Cari tajuk atau penceramah': 'Search title or speaker',
    'Cari siaran live atau penceramah': 'Search live broadcasts or speaker', 'Cari playlist, kitab atau penceramah': 'Search playlist, book or speaker',
    'Cari kuliah': 'Search lectures', 'Cari klip': 'Search clips', 'Cari siaran live': 'Search live broadcasts', 'Cari playlist': 'Search playlists', 'Cari zon': 'Search zones',
    'Menu utama': 'Main menu', 'Jadual live': 'Live schedule', 'Penapis': 'Filter', 'Penapis klip': 'Clip filter', 'Penapis penceramah': 'Speaker filter',
    'Waktu solat': 'Prayer times', 'Masa berbaki': 'Time remaining', 'Tambah ke Kalendar Google': 'Add to Google Calendar', 'PROmediaTAJDID, ke Utama': 'PROmediaTAJDID, go to Home',
    // Derma
    'Bersama Dakwah Sunnah': 'Support Dakwah Sunnah',
    'Sumbangan anda membantu PROmediaTAJDID terus menyiarkan kuliah secara langsung dan merakam ilmu untuk dikongsi bersama umat.': 'Your donation helps PROmediaTAJDID keep broadcasting lectures live and recording knowledge to share with the ummah.',
    'Sumbang dalam talian': 'Donate online', 'Pilih jumlah sumbangan:': 'Choose an amount:', 'Jumlah lain': 'Other amount',
    'Anda akan dibawa ke halaman sumbangan rasmi di toyyibPay (FPX) untuk melengkapkan pembayaran.': 'You will be taken to the official toyyibPay (FPX) donation page to complete the payment.',
    'Atau imbas kod QR': 'Or scan the QR code', 'Simpan gambar QR': 'Save QR image',
    'Imbas kod QR ini menggunakan aplikasi bank anda. Jika anda membuka app ini di telefon yang sama, simpan gambar QR dahulu, kemudian muat naik dalam aplikasi bank.': 'Scan this QR code with your banking app. If you are using this app on the same phone, save the QR image first, then upload it in your banking app.',
    // Tetapan
    'Bahasa': 'Language', 'Bahasa Melayu': 'Bahasa Melayu', 'English': 'English',
    'Paparan': 'Display', 'Ikuti kami': 'Follow us', 'Kongsi maklum balas': 'Share your feedback', 'Dapatkan update terkini terus di WhatsApp': 'Get the latest updates on WhatsApp', 'Ikut telefon': 'System', 'Cerah': 'Light', 'Gelap': 'Dark',
    'Azan tetap berbunyi walaupun app ditutup.': 'The azan plays even when the app is closed.',
    'Widget waktu solat': 'Prayer times widget',
    'Buka tetapan notifikasi': 'Open notification settings',
    'Tekan lama pada skrin utama telefon, pilih Widget, kemudian pilih PROmediaTAJDID.': 'Long-press your home screen, choose Widgets, then pick PROmediaTAJDID.',
    'Tekan lama pada Skrin Utama, tekan Edit, pilih Tambah Widget, kemudian cari PROmediaTAJDID.': 'Touch and hold the Home Screen, tap Edit, choose Add Widget, then search for PROmediaTAJDID.',
    'Notifikasi waktu solat': 'Prayer time notifications', 'Beritahu setiap kali masuk waktu solat': 'Notify me at every prayer time',
    'Gaya notifikasi': 'Notification style', 'Notifikasi biasa': 'Default notification', 'Azan': 'Azan',
    'Muazzin': 'Muazzin', 'Jenis azan': 'Azan type', 'Azan penuh': 'Full azan', 'Takbir pertama sahaja': 'First takbir only',
    'Dengar contoh': 'Play sample', 'Henti': 'Stop', 'Notifikasi kandungan': 'Content notifications',
    'Video baru': 'New videos', 'Siaran langsung baru': 'New live broadcasts',
    'Beritahu bila video baru dimuat naik di kedua-dua channel': 'Notify me when a new video is uploaded on either channel', 'Video & post baru': 'New videos & posts', 'Beritahu bila video atau post baru dimuat naik di channel': 'Notify me when a new video or post is uploaded on the channel',
    'Beritahu bila siaran langsung baru dijadualkan atau bermula': 'Notify me when a new live broadcast is scheduled or starts',
    'Tutup': 'Close',     'Benarkan notifikasi': 'Allow notifications', 'Notifikasi belum dihidupkan': 'Notifications are off',
    'Hidupkan supaya anda tahu bila ada kuliah baru atau siaran langsung.': 'Turn them on to know when there is a new lecture or live stream.',
    'Notifikasi disekat untuk app ini. Benarkan dalam tetapan telefon.': 'Notifications are blocked for this app. Allow them in your phone settings.',
    'Telefon ini tidak menyokong notifikasi.': 'This phone does not support notifications.',
    'Audio azan belum tersedia untuk muazzin ini.': 'Azan audio is not available yet for this muazzin.',
    'Tentang': 'About', 'Seliaan penuh': 'Managed by'
  };
  // Padanan seluruh teks dengan corak
  const P = [
    [/^([\d,.]+) kuliah$/, '$1 lectures'], [/^([\d,.]+) episod$/, '$1 episodes'], [/^([\d,.]+) klip$/, '$1 clips'], [/^([\d,.]+) siaran$/, '$1 broadcasts'],
    [/^([\d,.]+) playlist$/, '$1 playlists'], [/^([\d,.]+) video$/, '$1 videos'],
    [/^Tunjuk lagi \(([\d,.]+) lagi\)$/, 'Show more ($1 more)'], [/^Lagi dari (.+)$/, 'More from $1'],
    [/^(\d+)j (\d+)m (\d+)s$/, '$1h $2m $3s'],
    [/^Versi (.+)$/, 'Version $1']
  ];
  // Penggantian dalam teks (hanya pada baris maklumat, bukan tajuk video)
  const SUB = [
    [/(\d+) minit lalu/g, '$1 min ago'], [/(\d+) jam lalu/g, '$1 hours ago'], [/(\d+) hari lalu/g, '$1 days ago'],
    [/(\d+) minggu lalu/g, '$1 weeks ago'], [/(\d+) bulan lalu/g, '$1 months ago'], [/(\d+) tahun lalu/g, '$1 years ago'],
    [/\b1 (hour|day|week|month|year)s ago/g, '1 $1 ago'], [/akan datang/g, 'upcoming'], [/ tontonan/g, ' views'], [/ sedang menonton/g, ' watching'], [/^([\d,.]+) post$/, '$1 posts'], [/ · Undi di YouTube/g, ' · Vote on YouTube'],
    [/Sedang berlangsung/g, 'Live now'], [/✓ Ditonton/g, '✓ Watched'], [/Siri terkini:/g, 'Latest episode:'],
    [/(\d+)\/(\d+) ditonton/g, '$1/$2 watched'], [/ kuliah\b/g, ' lectures'], [/ klip(?= · )/g, ' clips'], [/ video · main berturut-turut/g, ' videos · plays in order'],
    [/Senarai dikemas kini/g, 'List updated'], [/Tonton seterusnya/g, 'Watch next'], [/Tonton semula/g, 'Watch again'],
    [/\b(\d+)j(?=\s(\d+m\b|·)|$)/g, '$1h'], [/· Kuliah /g, '· Lecture '], [/(Subuh|Zohor|Asar|Maghrib|Isyak) esok/g, '$1 tomorrow'], [/Siri (\d+)/g, 'Episode $1']
  ];
  const INFO = '.m, .muted, .foot, .solat, .btn, .prog, .badge, .post-h small';
  const SKIP = '.t, .watch-title, script, style, textarea';

  function text(node) {
    const raw = node.nodeValue;
    const s = raw.trim();
    if (!s) return;
    let out = D[s];
    if (out == null) for (const [re, to] of P) { re.lastIndex = 0; if (re.test(s)) { re.lastIndex = 0; out = s.replace(re, to); break; } }
    const el = node.parentElement;
    if (out == null && el && el.closest(INFO) && !el.closest(SKIP)) {
      let x = s;
      for (const [re, to] of SUB) x = x.replace(re, to);
      if (x !== s) out = x;
    }
    if (out != null && out !== s) node.nodeValue = raw.replace(s, out);
  }
  function attrs(el) {
    for (const a of ['placeholder', 'aria-label', 'title']) {
      const v = el.getAttribute?.(a);
      if (v && D[v]) el.setAttribute(a, D[v]);
    }
  }
  function apply(root) {
    if (lang !== 'en' || !root) return;
    if (root.nodeType === 3) { if (!root.parentElement?.closest(SKIP)) text(root); return; }
    if (root.nodeType !== 1) return;
    if (root.closest(SKIP) && root.matches(SKIP)) return;
    attrs(root);
    root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(attrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    for (let n = w.nextNode(); n; n = w.nextNode()) text(n);
  }
  if (lang === 'en') {
    const start = () => {
      apply(document.body);
      new MutationObserver((ms) => {
        for (const m of ms) {
          if (m.type === 'characterData') apply(m.target);
          else m.addedNodes.forEach(apply);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  function set(l) { try { localStorage.setItem('pt.lang', JSON.stringify(l)); } catch { /* storan disekat */ } location.reload(); }
  // t(): untuk teks yang tidak melalui DOM (contoh notifikasi)
  const t = (s) => (lang === 'en' ? (D[s] ?? s) : s);
  return { lang, loc, set, t, apply };
})();
