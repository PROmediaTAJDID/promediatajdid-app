/* Zikir pagi & petang. Teks: Hisnul Muslim (Sa'id bin Ali bin Wahf al-Qahtani), bab Azkar Pagi dan Petang.
   Teks al-Quran: Tanzil (tanzil.net), ejaan Rasm Uthmani. Tanwin idgham/ikhfa' ditulis U+08F0-08F2 dan tanda waqaf
   dirapatkan pada huruf, seperti mushaf Madinah; disemak silang dengan teks Kompleks Raja Fahd. Doa hadis: ejaan biasa.
   Font: fonts/madina.woff2 (DigitalKhatt, lesen OFL). Terjemahan al-Quran: Abdullah Basmeih (Tafsir Pimpinan Ar-Rahman).
   Kiraan disimpan dalam telefon untuk hari ini sahaja; mula semula setiap hari. */
window.Zikir = (() => {
  const DATA = [{"id":75,"n":1,"w":"both","ar":"أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ\nٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُۚ لَا تَأْخُذُهُۥ سِنَةࣱ وَلَا نَوْمࣱۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْۖ وَلَا يُحِيطُونَ بِشَىْءࣲ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَاۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ ۝٢٥٥","tr":"A'uzu billahi minasy-syaitanir-rajim. Allahu la ilaha illa huwal-hayyul-qayyum, la ta'khuzuhu sinatuw-wa la naum, lahu ma fis-samawati wa ma fil-ard, man zal-lazi yasyfa'u 'indahu illa bi-iznih, ya'lamu ma baina aidihim wa ma khalfahum, wa la yuhituna bisyai'im-min 'ilmihi illa bima sya', wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifzuhuma, wa huwal-'aliyyul-'azim.","ms":"Aku berlindung dengan Allah daripada syaitan yang direjam. Allah, tiada Tuhan (yang berhak disembah) melainkan Dia, Yang Tetap hidup, Yang Kekal selama-lamanya mentadbirkan (sekalian makhlukNya). Yang tidak mengantuk usahkan tidur. Yang memiliki segala yang ada di langit dan yang ada di bumi. Tiada sesiapa yang dapat memberi syafaat (pertolongan) di sisiNya melainkan dengan izinNya. yang mengetahui apa yang ada di hadapan mereka dan apa yang ada di belakang mereka, sedang mereka tidak mengetahui sesuatu pun dari (kandungan) ilmu Allah melainkan apa yang Allah kehendaki (memberitahu kepadanya). Luasnya Kursi Allah (ilmuNya dan kekuasaanNya) meliputi langit dan bumi; dan tiadalah menjadi keberatan kepada Allah menjaga serta memelihara keduanya. Dan Dia lah Yang Maha Tinggi (darjat kemuliaanNya), lagi Maha Besar (kekuasaanNya). (Al-Baqarah: 255)","en":"I seek refuge in Allah from Satan the outcast. Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great. (Al-Baqarah 2:255)","ref":"al-Hakim; at-Tabarani","nm":"Ayat al-Kursi","ne":"Ayat al-Kursi","fm":"Sesiapa membacanya pada waktu pagi, dia dilindungi daripada (gangguan) jin hingga petang; dan sesiapa membacanya pada waktu petang, dia dilindungi hingga pagi.","fe":"Whoever recites it in the morning is protected from the jinn until evening, and whoever recites it in the evening is protected until morning."},{"id":76,"n":3,"w":"both","ar":"بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\nقُلْ هُوَ ٱللَّهُ أَحَدٌ ۝١ ٱللَّهُ ٱلصَّمَدُ ۝٢ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝٣ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدُۢ ۝٤\n\nبِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ۝١ مِن شَرِّ مَا خَلَقَ ۝٢ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝٣ وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ ۝٤ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ۝٥\n\nبِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\nقُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ۝١ مَلِكِ ٱلنَّاسِ ۝٢ إِلَٰهِ ٱلنَّاسِ ۝٣ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ۝٤ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ۝٥ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ ۝٦","tr":"Bismillahir-rahmanir-rahim. Qul huwallahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakul-lahu kufuwan ahad.\n\nBismillahir-rahmanir-rahim. Qul a'uzu birabbil-falaq. Min syarri ma khalaq. Wa min syarri ghasiqin iza waqab. Wa min syarrin-naffasati fil-'uqad. Wa min syarri hasidin iza hasad.\n\nBismillahir-rahmanir-rahim. Qul a'uzu birabbin-nas. Malikin-nas. Ilahin-nas. Min syarril-waswasil-khannas. Allazi yuwaswisu fi sudurin-nas. Minal-jinnati wan-nas.","ms":"Al-Ikhlas: Katakanlah (wahai Muhammad): \"(Tuhanku) ialah Allah Yang Maha Esa; \"Allah Yang menjadi tumpuan sekalian makhluk untuk memohon sebarang hajat; \"Ia tiada beranak, dan Ia pula tidak diperanakkan; \"Dan tidak ada sesiapapun yang serupa denganNya\".\n\nAl-Falaq: Katakanlah (wahai Muhammad); \"Aku berlindung kepada (Allah) Tuhan yang menciptakan sekalian makhluk, \"Dari bencana makhluk-makhluk yang Ia ciptakan; \"Dan dari bahaya gelap apabila ia masuk; \"Dan dari kejahatan makhluk-makhluk yang menghembus-hembus pada simpulan-simpulan (dan ikatan-ikatan); \"Dan dari kejahatan orang yang dengki apabila ia melakukan dengkinya\".\n\nAn-Nas: Katakanlah (wahai Muhammad): \"Aku berlindung kepada (Allah) Pemulihara sekalian manusia. \"Yang Menguasai sekalian manusia, \"Tuhan yang berhak disembah oleh sekalian manusia, \"Dari kejahatan pembisik penghasut yang timbul tenggelam, - \"Yang melemparkan bisikan dan hasutannya ke dalam hati manusia, - \"(Iaitu pembisik dan penghasut) dari kalangan jin dan manusia\".","en":"Al-Ikhlas: Say, He is Allah, [who is] One. Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent.\n\nAl-Falaq: Say, I seek refuge in the Lord of daybreak, from the evil of that which He created, and from the evil of darkness when it settles, and from the evil of the blowers in knots, and from the evil of an envier when he envies.\n\nAn-Nas: Say, I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer, who whispers [evil] into the breasts of mankind, from among the jinn and mankind.","ref":"Abu Daud; at-Tirmizi","nm":"Baca ketiga-tiga surah ini, 3 kali.","ne":"Recite all three surahs, 3 times.","fm":"Membacanya tiga kali pada waktu pagi dan petang mencukupi bagimu daripada segala sesuatu.","fe":"Reciting them three times morning and evening will suffice you against everything."},{"id":77,"n":1,"w":"both","ar":{"pagi":"أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ","petang":"أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ"},"tr":{"pagi":"Asbahna wa asbahal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli syai'in qadir. Rabbi as'aluka khaira ma fi hazal-yaumi wa khaira ma ba'dah, wa a'uzu bika min syarri ma fi hazal-yaumi wa syarri ma ba'dah. Rabbi a'uzu bika minal-kasali wa su'il-kibar. Rabbi a'uzu bika min 'azabin fin-nari wa 'azabin fil-qabr.","petang":"Amsaina wa amsal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli syai'in qadir. Rabbi as'aluka khaira ma fi hazihil-lailati wa khaira ma ba'daha, wa a'uzu bika min syarri ma fi hazihil-lailati wa syarri ma ba'daha. Rabbi a'uzu bika minal-kasali wa su'il-kibar. Rabbi a'uzu bika min 'azabin fin-nari wa 'azabin fil-qabr."},"ms":{"pagi":"Kami telah memasuki waktu pagi dan kerajaan (seluruh alam) milik Allah. Segala puji bagi Allah. Tiada tuhan yang berhak disembah melainkan Allah, Yang Maha Esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan bagi-Nya segala puji, dan Dia Maha Berkuasa atas segala sesuatu. Wahai Tuhanku, aku memohon kepada-Mu kebaikan pada hari ini dan kebaikan selepasnya, dan aku berlindung dengan-Mu daripada kejahatan pada hari ini dan kejahatan selepasnya. Wahai Tuhanku, aku berlindung dengan-Mu daripada sifat malas dan keburukan usia tua. Wahai Tuhanku, aku berlindung dengan-Mu daripada azab neraka dan azab kubur.","petang":"Kami telah memasuki waktu petang dan kerajaan (seluruh alam) milik Allah. Segala puji bagi Allah. Tiada tuhan yang berhak disembah melainkan Allah, Yang Maha Esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan bagi-Nya segala puji, dan Dia Maha Berkuasa atas segala sesuatu. Wahai Tuhanku, aku memohon kepada-Mu kebaikan pada malam ini dan kebaikan selepasnya, dan aku berlindung dengan-Mu daripada kejahatan pada malam ini dan kejahatan selepasnya. Wahai Tuhanku, aku berlindung dengan-Mu daripada sifat malas dan keburukan usia tua. Wahai Tuhanku, aku berlindung dengan-Mu daripada azab neraka dan azab kubur."},"en":{"pagi":"We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this day and the good of what follows it, and I take refuge in You from the evil of this day and the evil of what follows it. My Lord, I take refuge in You from laziness and the misery of old age. My Lord, I take refuge in You from punishment in the Fire and punishment in the grave.","petang":"We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this night and the good of what follows it, and I take refuge in You from the evil of this night and the evil of what follows it. My Lord, I take refuge in You from laziness and the misery of old age. My Lord, I take refuge in You from punishment in the Fire and punishment in the grave."},"ref":"Muslim","nm":"","ne":"","fm":"","fe":""},{"id":78,"n":1,"w":"both","ar":{"pagi":"اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ","petang":"اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ"},"tr":{"pagi":"Allahumma bika asbahna, wa bika amsaina, wa bika nahya, wa bika namutu, wa ilaikan-nusyur.","petang":"Allahumma bika amsaina, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaikal-masir."},"ms":{"pagi":"Ya Allah, dengan-Mu kami memasuki waktu pagi dan dengan-Mu kami memasuki waktu petang. Dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu kami akan dibangkitkan.","petang":"Ya Allah, dengan-Mu kami memasuki waktu petang dan dengan-Mu kami memasuki waktu pagi. Dengan-Mu kami hidup, dengan-Mu kami mati, dan kepada-Mu tempat kembali."},"en":{"pagi":"O Allah, by You we have reached the morning and by You we have reached the evening, by You we live and by You we die, and unto You is the resurrection.","petang":"O Allah, by You we have reached the evening and by You we have reached the morning, by You we live and by You we die, and unto You is the final return."},"ref":"at-Tirmizi; Abu Daud","nm":"","ne":"","fm":"","fe":""},{"id":79,"n":1,"w":"both","ar":"اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنوبَ إِلاَّ أَنْتَ","tr":"Allahumma anta rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'uzu bika min syarri ma sana'tu, abu'u laka bini'matika 'alayya, wa abu'u bizanbi, faghfir li fa innahu la yaghfiruz-zunuba illa anta.","ms":"Ya Allah, Engkaulah Tuhanku, tiada tuhan yang berhak disembah melainkan Engkau. Engkau telah menciptakanku dan aku adalah hamba-Mu. Aku berpegang pada perjanjian dan janji-Mu sedaya upayaku. Aku berlindung dengan-Mu daripada kejahatan perbuatanku. Aku mengakui nikmat-Mu ke atasku dan aku mengakui dosaku, maka ampunilah aku, kerana sesungguhnya tiada yang mengampunkan dosa melainkan Engkau.","en":"O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I take refuge in You from the evil of what I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for verily none forgives sins except You.","ref":"al-Bukhari","nm":"Sayyidul Istighfar","ne":"Sayyid al-Istighfar","fm":"Sesiapa membacanya pada waktu siang dengan penuh yakin lalu meninggal dunia pada hari itu sebelum petang, dia termasuk ahli syurga; demikian juga sesiapa membacanya pada waktu malam.","fe":"Whoever says it during the day with firm faith and dies that day before evening will be among the people of Paradise, and likewise whoever says it at night."},{"id":80,"n":4,"w":"both","ar":{"pagi":"اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتِكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّداً عَبْدُكَ وَرَسُولُكَ","petang":"اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتِكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّداً عَبْدُكَ وَرَسُولُكَ"},"tr":{"pagi":"Allahumma inni asbahtu usyhiduka, wa usyhidu hamalata 'arsyika, wa mala'ikataka, wa jami'a khalqika, annaka antallahu la ilaha illa anta wahdaka la syarika laka, wa anna Muhammadan 'abduka wa rasuluk.","petang":"Allahumma inni amsaitu usyhiduka, wa usyhidu hamalata 'arsyika, wa mala'ikataka, wa jami'a khalqika, annaka antallahu la ilaha illa anta wahdaka la syarika laka, wa anna Muhammadan 'abduka wa rasuluk."},"ms":{"pagi":"Ya Allah, sesungguhnya pada pagi ini aku mempersaksikan Engkau, para malaikat pemikul Arasy-Mu, para malaikat-Mu dan seluruh makhluk-Mu, bahawa sesungguhnya Engkaulah Allah, tiada tuhan yang berhak disembah melainkan Engkau, Yang Maha Esa, tiada sekutu bagi-Mu, dan bahawa Muhammad adalah hamba-Mu dan rasul-Mu.","petang":"Ya Allah, sesungguhnya pada petang ini aku mempersaksikan Engkau, para malaikat pemikul Arasy-Mu, para malaikat-Mu dan seluruh makhluk-Mu, bahawa sesungguhnya Engkaulah Allah, tiada tuhan yang berhak disembah melainkan Engkau, Yang Maha Esa, tiada sekutu bagi-Mu, dan bahawa Muhammad adalah hamba-Mu dan rasul-Mu."},"en":{"pagi":"O Allah, I have reached the morning and call on You, the bearers of Your Throne, Your angels and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your servant and Messenger.","petang":"O Allah, I have reached the evening and call on You, the bearers of Your Throne, Your angels and all of Your creation to witness that You are Allah, none has the right to be worshipped except You, alone, without partner, and that Muhammad is Your servant and Messenger."},"ref":"Abu Daud; al-Bukhari (al-Adab al-Mufrad); an-Nasa'i ('Amal al-Yaum wal-Lailah)","nm":"","ne":"","fm":"","fe":""},{"id":81,"n":1,"w":"both","ar":{"pagi":"اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ","petang":"اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ"},"tr":{"pagi":"Allahumma ma asbaha bi min ni'matin au bi-ahadin min khalqika, faminka wahdaka la syarika laka, falakal-hamdu wa lakasy-syukr.","petang":"Allahumma ma amsa bi min ni'matin au bi-ahadin min khalqika, faminka wahdaka la syarika laka, falakal-hamdu wa lakasy-syukr."},"ms":{"pagi":"Ya Allah, nikmat apa pun yang ada padaku atau pada sesiapa pun daripada makhluk-Mu pada pagi ini, maka ia daripada-Mu semata-mata, tiada sekutu bagi-Mu. Maka bagi-Mu segala puji dan bagi-Mu segala syukur.","petang":"Ya Allah, nikmat apa pun yang ada padaku atau pada sesiapa pun daripada makhluk-Mu pada petang ini, maka ia daripada-Mu semata-mata, tiada sekutu bagi-Mu. Maka bagi-Mu segala puji dan bagi-Mu segala syukur."},"en":{"pagi":"O Allah, whatever blessing I or any of Your creation have risen upon this morning is from You alone, without partner, so for You is all praise and unto You all thanks.","petang":"O Allah, whatever blessing I or any of Your creation have reached this evening with is from You alone, without partner, so for You is all praise and unto You all thanks."},"ref":"Abu Daud; an-Nasa'i ('Amal al-Yaum wal-Lailah); Ibn Hibban","nm":"","ne":"","fm":"Sesiapa membacanya pada waktu pagi, dia telah menunaikan kesyukuran harinya; dan sesiapa membacanya pada waktu petang, dia telah menunaikan kesyukuran malamnya.","fe":"Whoever says it in the morning has given thanks for his day, and whoever says it in the evening has given thanks for his night."},{"id":82,"n":3,"w":"both","ar":"اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لاَ إِلَهَ إِلاَّ أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ، وَالفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ القَبْرِ، لاَ إِلَهَ إِلاَّ أَنْتَ","tr":"Allahumma 'afini fi badani, Allahumma 'afini fi sam'i, Allahumma 'afini fi basari, la ilaha illa anta. Allahumma inni a'uzu bika minal-kufri wal-faqr, wa a'uzu bika min 'azabil-qabr, la ilaha illa anta.","ms":"Ya Allah, sejahterakanlah tubuh badanku. Ya Allah, sejahterakanlah pendengaranku. Ya Allah, sejahterakanlah penglihatanku. Tiada tuhan yang berhak disembah melainkan Engkau. Ya Allah, sesungguhnya aku berlindung dengan-Mu daripada kekufuran dan kefakiran, dan aku berlindung dengan-Mu daripada azab kubur. Tiada tuhan yang berhak disembah melainkan Engkau.","en":"O Allah, grant my body health. O Allah, grant my hearing health. O Allah, grant my sight health. None has the right to be worshipped except You. O Allah, I take refuge with You from disbelief and poverty, and I take refuge with You from the punishment of the grave. None has the right to be worshipped except You.","ref":"Abu Daud; Ahmad; al-Bukhari (al-Adab al-Mufrad)","nm":"","ne":"","fm":"","fe":""},{"id":83,"n":7,"w":"both","ar":"حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيهِ تَوَكَّلتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ","tr":"Hasbiyallahu la ilaha illa huwa, 'alaihi tawakkaltu wa huwa rabbul-'arsyil-'azim.","ms":"Cukuplah Allah bagiku, tiada tuhan yang berhak disembah melainkan Dia. Kepada-Nya aku bertawakal, dan Dialah Tuhan yang memiliki Arasy yang agung.","en":"Allah is sufficient for me; none has the right to be worshipped except Him. Upon Him I rely, and He is the Lord of the mighty Throne.","ref":"Abu Daud; Ibn as-Sunni","nm":"","ne":"","fm":"Allah akan mencukupkan baginya apa yang merunsingkannya.","fe":"Allah will suffice him in whatever concerns him."},{"id":84,"n":1,"w":"both","ar":"اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ: فِي دِينِي وَدُنْيَايَ وَأَهْلِي، وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَينِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي","tr":"Allahumma inni as'alukal-'afwa wal-'afiyah fid-dunya wal-akhirah. Allahumma inni as'alukal-'afwa wal-'afiyah fi dini wa dunyaya wa ahli wa mali. Allahummastur 'aurati, wa amin rau'ati. Allahummahfazni min baini yadayya, wa min khalfi, wa 'an yamini, wa 'an syimali, wa min fauqi, wa a'uzu bi'azamatika an ughtala min tahti.","ms":"Ya Allah, sesungguhnya aku memohon kepada-Mu keampunan dan kesejahteraan di dunia dan di akhirat. Ya Allah, sesungguhnya aku memohon kepada-Mu keampunan dan kesejahteraan dalam agamaku, duniaku, keluargaku dan hartaku. Ya Allah, tutuplah keaibanku dan tenteramkanlah ketakutanku. Ya Allah, peliharalah aku dari hadapanku, dari belakangku, dari kananku, dari kiriku dan dari atasku, dan aku berlindung dengan keagungan-Mu daripada dibinasakan dari bawahku.","en":"O Allah, I ask You for pardon and well-being in this world and the Hereafter. O Allah, I ask You for pardon and well-being in my religion, my worldly affairs, my family and my wealth. O Allah, conceal my faults and calm my fears. O Allah, protect me from in front of me and behind me, from my right and my left, and from above me, and I seek refuge in Your greatness from being struck down from beneath me.","ref":"Abu Daud; Ibn Majah","nm":"","ne":"","fm":"","fe":""},{"id":85,"n":1,"w":"both","ar":"اللَّهُمَّ عَالِمَ الغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطانِ وَشَرَكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءاً، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ","tr":"Allahumma 'alimal-ghaibi wasy-syahadah, fatiras-samawati wal-ard, rabba kulli syai'in wa malikah, asyhadu al-la ilaha illa anta, a'uzu bika min syarri nafsi, wa min syarrisy-syaitani wa syarakih, wa an aqtarifa 'ala nafsi su'an au ajurrahu ila muslim.","ms":"Ya Allah, Yang Maha Mengetahui perkara ghaib dan yang nyata, Pencipta langit dan bumi, Tuhan dan Pemilik segala sesuatu. Aku bersaksi bahawa tiada tuhan yang berhak disembah melainkan Engkau. Aku berlindung dengan-Mu daripada kejahatan diriku, daripada kejahatan syaitan dan perangkapnya, dan daripada melakukan keburukan terhadap diriku atau menimpakannya kepada seorang Muslim.","en":"O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, Lord and Sovereign of all things, I bear witness that none has the right to be worshipped except You. I take refuge in You from the evil of my soul, from the evil of Satan and his snares, and from committing wrong against myself or bringing it upon a Muslim.","ref":"at-Tirmizi; Abu Daud","nm":"","ne":"","fm":"","fe":""},{"id":86,"n":3,"w":"both","ar":"بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلاَ فِي السّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ","tr":"Bismillahil-lazi la yadurru ma'asmihi syai'un fil-ardi wa la fis-sama'i wa huwas-sami'ul-'alim.","ms":"Dengan nama Allah yang bersama nama-Nya tiada sesuatu pun di bumi dan di langit yang dapat memberi mudarat, dan Dialah Yang Maha Mendengar lagi Maha Mengetahui.","en":"In the name of Allah, with whose name nothing on earth or in the heaven can cause harm, and He is the All-Hearing, the All-Knowing.","ref":"Abu Daud; at-Tirmizi; Ibn Majah","nm":"","ne":"","fm":"Tiada sesuatu pun yang dapat memudaratkannya.","fe":"Nothing will harm him."},{"id":87,"n":3,"w":"both","ar":"رَضِيتُ بِاللَّهِ رَبَّاً، وَبِالْإِسْلاَمِ دِيناً، وَبِمُحَمَّدٍ ﷺ نَبِيّاً","tr":"Raditu billahi rabba, wa bil-islami dina, wa bi-Muhammadin sallallahu 'alaihi wa sallama nabiyya.","ms":"Aku reda Allah sebagai Tuhan, Islam sebagai agama, dan Muhammad ﷺ sebagai nabi.","en":"I am pleased with Allah as my Lord, with Islam as my religion and with Muhammad ﷺ as my Prophet.","ref":"Abu Daud; at-Tirmizi; Ahmad","nm":"","ne":"","fm":"Menjadi hak Allah untuk meredainya pada hari kiamat.","fe":"It is a right upon Allah to please him on the Day of Resurrection."},{"id":88,"n":1,"w":"both","ar":"يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغيثُ أَصْلِحْ لِي شَأْنِيَ كُلَّهُ وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ","tr":"Ya hayyu ya qayyum, birahmatika astaghith, aslih li sya'ni kullah, wa la takilni ila nafsi tarfata 'ain.","ms":"Wahai Tuhan Yang Maha Hidup, wahai Tuhan Yang Berdiri Sendiri lagi mentadbir sekalian makhluk, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah segala urusanku dan janganlah Engkau serahkan aku kepada diriku walaupun sekelip mata.","en":"O Ever-Living, O Self-Subsisting, by Your mercy I seek help. Rectify all of my affairs and do not leave me to myself even for the blink of an eye.","ref":"al-Hakim","nm":"","ne":"","fm":"","fe":""},{"id":89,"n":1,"w":"both","ar":{"pagi":"أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ: فَتْحَهُ، وَنَصْرَهُ، وَنورَهُ، وَبَرَكَتَهُ، وَهُدَاهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهِ وَشَرِّ مَا بَعْدَهُ","petang":"أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: فَتْحَهَا، وَنَصْرَهَا، وَنُورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا"},"tr":{"pagi":"Asbahna wa asbahal-mulku lillahi rabbil-'alamin. Allahumma inni as'aluka khaira hazal-yaum, fat-hahu, wa nasrahu, wa nurahu, wa barakatahu, wa hudahu, wa a'uzu bika min syarri ma fihi wa syarri ma ba'dah.","petang":"Amsaina wa amsal-mulku lillahi rabbil-'alamin. Allahumma inni as'aluka khaira hazihil-lailah, fat-haha, wa nasraha, wa nuraha, wa barakataha, wa hudaha, wa a'uzu bika min syarri ma fiha wa syarri ma ba'daha."},"ms":{"pagi":"Kami telah memasuki waktu pagi dan kerajaan milik Allah, Tuhan sekalian alam. Ya Allah, sesungguhnya aku memohon kepada-Mu kebaikan hari ini: kemenangannya, pertolongannya, cahayanya, keberkatannya dan petunjuknya. Dan aku berlindung dengan-Mu daripada kejahatan yang ada padanya dan kejahatan selepasnya.","petang":"Kami telah memasuki waktu petang dan kerajaan milik Allah, Tuhan sekalian alam. Ya Allah, sesungguhnya aku memohon kepada-Mu kebaikan malam ini: kemenangannya, pertolongannya, cahayanya, keberkatannya dan petunjuknya. Dan aku berlindung dengan-Mu daripada kejahatan yang ada padanya dan kejahatan selepasnya."},"en":{"pagi":"We have reached the morning and all sovereignty belongs to Allah, Lord of the worlds. O Allah, I ask You for the good of this day: its triumph, its victory, its light, its blessings and its guidance, and I take refuge in You from the evil in it and the evil that follows it.","petang":"We have reached the evening and all sovereignty belongs to Allah, Lord of the worlds. O Allah, I ask You for the good of this night: its triumph, its victory, its light, its blessings and its guidance, and I take refuge in You from the evil in it and the evil that follows it."},"ref":"Abu Daud","nm":"","ne":"","fm":"","fe":""},{"id":90,"n":1,"w":"both","ar":{"pagi":"أَصْبَحْنا عَلَى فِطْرَةِ الْإِسْلاَمِ، وَعَلَى كَلِمَةِ الْإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفاً مُسْلِماً وَمَا كَانَ مِنَ الْمُشرِكِينَ","petang":"أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلاَمِ، وَعَلَى كَلِمَةِ الْإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفاً مُسْلِماً وَمَا كَانَ مِنَ الْمُشرِكِينَ"},"tr":{"pagi":"Asbahna 'ala fitratil-islam, wa 'ala kalimatil-ikhlas, wa 'ala dini nabiyyina Muhammadin sallallahu 'alaihi wa sallam, wa 'ala millati abina Ibrahim, hanifan musliman wa ma kana minal-musyrikin.","petang":"Amsaina 'ala fitratil-islam, wa 'ala kalimatil-ikhlas, wa 'ala dini nabiyyina Muhammadin sallallahu 'alaihi wa sallam, wa 'ala millati abina Ibrahim, hanifan musliman wa ma kana minal-musyrikin."},"ms":{"pagi":"Kami memasuki waktu pagi di atas fitrah Islam, di atas kalimah ikhlas, di atas agama nabi kami Muhammad ﷺ dan di atas millah bapa kami Ibrahim, yang lurus lagi berserah diri, dan dia bukanlah daripada golongan musyrikin.","petang":"Kami memasuki waktu petang di atas fitrah Islam, di atas kalimah ikhlas, di atas agama nabi kami Muhammad ﷺ dan di atas millah bapa kami Ibrahim, yang lurus lagi berserah diri, dan dia bukanlah daripada golongan musyrikin."},"en":{"pagi":"We have reached the morning upon the fitrah of Islam, the word of sincerity, the religion of our Prophet Muhammad ﷺ and the way of our father Ibrahim, who was upright and a Muslim, and was not of the polytheists.","petang":"We have reached the evening upon the fitrah of Islam, the word of sincerity, the religion of our Prophet Muhammad ﷺ and the way of our father Ibrahim, who was upright and a Muslim, and was not of the polytheists."},"ref":"Ahmad; Ibn as-Sunni","nm":"","ne":"","fm":"","fe":""},{"id":91,"n":100,"w":"both","ar":"سُبْحَانَ اللَّهِ وَبِحَمْدِهِ","tr":"Subhanallahi wa bihamdih.","ms":"Maha Suci Allah dan segala puji bagi-Nya.","en":"Glory be to Allah and praise be to Him.","ref":"Muslim","nm":"","ne":"","fm":"Tiada seorang pun yang datang pada hari kiamat dengan amalan yang lebih baik daripadanya, kecuali orang yang membaca seumpamanya atau lebih.","fe":"No one will come on the Day of Resurrection with anything better, except one who said the same or more."},{"id":92,"n":10,"w":"both","ar":"لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ","tr":"La ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli syai'in qadir.","ms":"Tiada tuhan yang berhak disembah melainkan Allah, Yang Maha Esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan bagi-Nya segala puji, dan Dia Maha Berkuasa atas segala sesuatu.","en":"None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.","ref":"Abu Daud; Ibn Majah; Ahmad","nm":"10 kali.","ne":"10 times.","fm":"","fe":""},{"id":93,"n":100,"w":"pagi","ar":"لاَ إِلَهَ إِلاَّ اللَّهُ، وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ","tr":"La ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli syai'in qadir.","ms":"Tiada tuhan yang berhak disembah melainkan Allah, Yang Maha Esa, tiada sekutu bagi-Nya. Bagi-Nya kerajaan dan bagi-Nya segala puji, dan Dia Maha Berkuasa atas segala sesuatu.","en":"None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.","ref":"al-Bukhari; Muslim","nm":"100 kali sehari, pada waktu pagi.","ne":"100 times a day, in the morning.","fm":"Pahalanya menyamai memerdekakan sepuluh hamba, dicatat baginya seratus kebaikan, dihapuskan seratus keburukan, dan ia menjadi pelindung daripada syaitan pada hari itu hingga petang.","fe":"It equals freeing ten slaves; a hundred good deeds are recorded for him, a hundred bad deeds are erased, and it is a protection from Satan that day until evening."},{"id":94,"n":3,"w":"pagi","ar":"سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ","tr":"Subhanallahi wa bihamdih, 'adada khalqih, wa rida nafsih, wa zinata 'arsyih, wa midada kalimatih.","ms":"Maha Suci Allah dan segala puji bagi-Nya, sebanyak bilangan makhluk-Nya, sebanyak keredaan diri-Nya, seberat timbangan Arasy-Nya dan sebanyak tinta kalimah-kalimah-Nya.","en":"Glory be to Allah and praise be to Him, as many times as the number of His creation, as much as pleases Him, as much as the weight of His Throne and the ink of His words.","ref":"Muslim","nm":"","ne":"","fm":"","fe":""},{"id":95,"n":1,"w":"pagi","ar":"اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نَافِعاً، وَرِزْقاً طَيِّباً، وَعَمَلاً مُتَقَبَّلاً","tr":"Allahumma inni as'aluka 'ilman nafi'a, wa rizqan tayyiba, wa 'amalan mutaqabbala.","ms":"Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik dan amalan yang diterima.","en":"O Allah, I ask You for beneficial knowledge, good provision and accepted deeds.","ref":"Ibn Majah; Ibn as-Sunni","nm":"","ne":"","fm":"","fe":""},{"id":96,"n":100,"w":"pagi","ar":"أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ","tr":"Astaghfirullaha wa atubu ilaih.","ms":"Aku memohon keampunan kepada Allah dan aku bertaubat kepada-Nya.","en":"I seek the forgiveness of Allah and repent to Him.","ref":"al-Bukhari; Muslim","nm":"100 kali sehari.","ne":"100 times a day.","fm":"","fe":""},{"id":97,"n":3,"w":"petang","ar":"أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ","tr":"A'uzu bikalimatillahit-tammati min syarri ma khalaq.","ms":"Aku berlindung dengan kalimah-kalimah Allah yang sempurna daripada kejahatan makhluk yang diciptakan-Nya.","en":"I seek refuge in the perfect words of Allah from the evil of what He has created.","ref":"Ahmad; at-Tirmizi; an-Nasa'i ('Amal al-Yaum wal-Lailah)","nm":"","ne":"","fm":"Tiada sengatan (binatang berbisa) yang dapat memudaratkannya pada malam itu.","fe":"No sting will harm him that night."},{"id":98,"n":10,"w":"both","ar":"اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ","tr":"Allahumma salli wa sallim 'ala nabiyyina Muhammad.","ms":"Ya Allah, limpahkanlah selawat dan salam ke atas nabi kami Muhammad.","en":"O Allah, send blessings and peace upon our Prophet Muhammad.","ref":"at-Tabarani","nm":"","ne":"","fm":"Sesiapa berselawat ke atas Nabi ﷺ sepuluh kali pada waktu pagi dan sepuluh kali pada waktu petang, dia akan mendapat syafaat baginda pada hari kiamat.","fe":"Whoever sends blessings upon the Prophet ﷺ ten times in the morning and ten times in the evening will receive his intercession on the Day of Resurrection."}];
  const tz = () => window.Solat?.tz?.() || 'Asia/Kuala_Lumpur'; // ikut zon solat pengguna
  const EN = () => window.I18N?.lang === 'en';
  const L = (ms, en) => (EN() ? en : ms);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = (s) => esc(s).replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');
  const ymd = () => new Intl.DateTimeFormat('en-CA', { timeZone: tz() }).format(new Date());
  const hourMY = () => Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: tz() }).format(new Date()));
  // Zikir pagi: selepas Subuh hingga sebelum Asar; zikir petang: selepas Asar hingga malam.
  const auto = () => { const h = hourMY(); return h >= 4 && h < 16 ? 'pagi' : 'petang'; };
  const MODES = ['pagi', 'petang'];
  const name = (m) => (m === 'pagi' ? L('Zikir Pagi', 'Morning Adhkar') : L('Zikir Petang', 'Evening Adhkar'));

  const items = (m) => DATA.filter((x) => x.w === 'both' || x.w === m);
  const f = (x, k, m) => (x[k] && typeof x[k] === 'object' ? x[k][m] : x[k]);

  // ---------- kiraan hari ini ----------
  const key = (m) => `pt.zikir.${ymd()}.${m}`;
  const counts = (m) => { try { return JSON.parse(localStorage.getItem(key(m))) || {}; } catch { return {}; } };
  const save = (m, c) => { try { localStorage.setItem(key(m), JSON.stringify(c)); } catch { /* storan penuh */ } };
  try { // buang kiraan hari-hari lepas
    const today = `pt.zikir.${ymd()}.`;
    Object.keys(localStorage).forEach((k) => { if (k.startsWith('pt.zikir.') && !k.startsWith(today)) localStorage.removeItem(k); });
  } catch { /* abaikan */ }
  const doneCount = (m) => { const c = counts(m); return items(m).filter((x) => (c[x.id] || 0) >= x.n).length; };
  const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch { /* tiada getaran */ } };

  const SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const CHEV = '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>';
  const BACK = '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>';
  const CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>';
  const RESET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg>';
  const GEAR = '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
  const FLAME = '<svg viewBox="0 0 24 24"><path d="M12 22c4 0 7-2.8 7-6.8 0-3.6-2.5-5.6-4-8.2-.4 2-1.4 3.2-2.6 3.8.2-3-1.2-6-4.4-8.8.3 3.6-3 6.4-3 11.2C5 19.2 8 22 12 22z"/></svg>';

  // Tajuk ringkas setiap bacaan (untuk kandungan dan kepala bacaan)
  const TITLE = {
    75: ['Ayat al-Kursi', 'Ayat al-Kursi'], 76: ['Tiga Qul', 'The Three Quls'], 77: ['Kerajaan milik Allah', 'Dominion belongs to Allah'],
    78: ['Dengan-Mu kami hidup', 'By You we live'], 79: ['Sayyidul Istighfar', 'The master of seeking forgiveness'], 80: ['Penyaksian tauhid', 'Bearing witness to tawhid'],
    81: ['Syukur atas nikmat', 'Gratitude for blessings'], 82: ['Afiat tubuh, pendengaran & penglihatan', 'Well-being of body, hearing and sight'], 83: ['Hasbiyallah', 'Allah suffices me'],
    84: ['Memohon keampunan & afiat', 'Asking for pardon and well-being'], 85: ['Berlindung daripada kejahatan diri', 'Refuge from the evil of the self'], 86: ['Bismillahilladzi', 'In the name of Allah'],
    87: ['Reda Allah sebagai Tuhan', 'Content with Allah as Lord'], 88: ['Ya Hayyu Ya Qayyum', 'O Ever-Living, O Sustainer'], 89: ['Kebaikan hari ini', 'The good of this day'],
    90: ['Di atas fitrah Islam', 'Upon the fitrah of Islam'], 91: ['Subhanallah wa bihamdih', 'Subhanallah wa bihamdih'], 92: ['Tahlil 10 kali', 'Tahlil 10 times'],
    93: ['Tahlil 100 kali', 'Tahlil 100 times'], 94: ['Tasbih sebanyak makhluk-Nya', 'Glory as many as His creation'], 95: ['Ilmu, rezeki & amalan', 'Knowledge, provision and deeds'],
    96: ['Istighfar 100 kali', 'Seeking forgiveness 100 times'], 97: ['Kalimah Allah yang sempurna', "Allah's perfect words"], 98: ['Selawat ke atas Nabi ﷺ', 'Salawat upon the Prophet ﷺ']
  };
  const title = (x) => { const t = TITLE[x.id]; return t ? L(t[0], t[1]) : L(x.nm, x.ne) || '—'; };
  const when = (m) => (m === 'pagi' ? L('Selepas Subuh', 'After Fajr') : L('Selepas Asar', 'After Asr'));

  // ---------- rekod hari berturut-turut (disimpan dalam telefon) ----------
  const LOG = 'pt.zklog';
  const log = () => { try { return JSON.parse(localStorage.getItem(LOG)) || {}; } catch { return {}; } };
  const dayKey = (off) => new Intl.DateTimeFormat('en-CA', { timeZone: tz() }).format(new Date(Date.now() - off * 864e5));
  function mark(m) {
    const g = log(), d = ymd();
    g[d] = Array.from(new Set([...(g[d] || []), m]));
    Object.keys(g).sort().slice(0, -60).forEach((k) => delete g[k]); // simpan 60 hari sahaja
    try { localStorage.setItem(LOG, JSON.stringify(g)); } catch { /* storan penuh */ }
  }
  function streak() {
    const g = log();
    let n = 0, off = g[dayKey(0)]?.length ? 0 : 1; // hari ini belum selesai: kira dari semalam
    while (g[dayKey(off)]?.length) { n++; off++; }
    return n;
  }
  function week() {
    const g = log(), names = EN() ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
    let out = '';
    for (let off = 6; off >= 0; off--) {
      const k = dayKey(off), v = g[k] || [], wd = new Date(k + 'T12:00:00').getDay();
      out += `<li class="${off === 0 ? 'today' : ''}"><span class="zk-dd"><i class="${v.includes('pagi') ? 'on' : ''}"></i><i class="${v.includes('petang') ? 'on' : ''}"></i></span><small>${names[wd]}</small></li>`;
    }
    return `<ul class="zk-days" aria-label="${L('7 hari lepas', 'Last 7 days')}">${out}</ul>`;
  }
  function streakBox() {
    const s = streak();
    return `<section class="zk-streak"><div class="zk-sh"><span class="zk-fl${s ? ' on' : ''}">${FLAME}</span>
      <div><b>${s ? L(`${s} hari berturut-turut`, `${s}-day streak`) : L('Mulakan rentak harian', 'Start a daily streak')}</b>
      <small>${L('Separuh kiri: pagi · separuh kanan: petang', 'Left half: morning · right half: evening')}</small></div></div>${week()}</section>`;
  }

  // ---------- pilihan paparan bacaan ----------
  const PREF = 'pt.zkpref';
  const pref = () => { try { return { tr: true, ms: true, fs: 1, ...JSON.parse(localStorage.getItem(PREF)) }; } catch { return { tr: true, ms: true, fs: 1 }; } };
  const setPref = (p) => { try { localStorage.setItem(PREF, JSON.stringify(p)); } catch { /* abaikan */ } };

  // ---------- butang di tab Utama ----------
  function homeCard() {
    const m = auto(), n = items(m).length, d = doneCount(m), all = d >= n;
    return `<a class="zk-home${all ? ' all' : ''}" href="#zikir/${m}">
      <span class="zk-ic">${m === 'pagi' ? SUN : MOON}</span>
      <span class="zk-hb"><span class="zk-ht">${L('Zikir Pagi &amp; Petang', 'Morning &amp; Evening Adhkar')}</span>
        <span class="zk-hs">${all ? L(`${name(m)} selesai hari ini`, `${name(m)} completed today`) : d ? L(`${name(m)} · ${d}/${n} selesai`, `${name(m)} · ${d}/${n} done`) : L(`Masa untuk ${name(m).toLowerCase()} · ${n} bacaan`, `Time for ${name(m)} · ${n} readings`)}</span>
        <span class="zk-bar"><i style="width:${Math.round(d / n * 100)}%"></i></span></span>
      <span class="zk-go">${all ? CHECK : CHEV}</span></a>`;
  }

  // ---------- halaman utama zikir: tasbih + kandungan ----------
  function tasbih(m) {
    const all = items(m), c = counts(m), n = all.length, nx = nextOpen(0, m);
    const d0 = doneCount(m), R = 108, C = 2 * Math.PI * R;
    const arc = `<circle cx="130" cy="130" r="${R}" class="zk-track"/><circle cx="130" cy="130" r="${R}" class="zk-arc" transform="rotate(-90 130 130)" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C * (1 - d0 / n)).toFixed(1)}"/>`;
    const d = doneCount(m), started = d > 0 || Object.keys(c).length > 0;
    const btn = d >= n ? L('Baca semula', 'Read again') : started ? L(`Sambung · bacaan ${nx + 1}`, `Continue · reading ${nx + 1}`) : L('Mula membaca', 'Start reading');
    return `<section class="zk-tasbih">
      <div class="zk-tring"><svg viewBox="0 0 260 260" aria-hidden="true">${arc}</svg>
        <div class="zk-tc"><span class="zk-tic">${m === 'pagi' ? SUN : MOON}</span><b>${d}<small>/${n}</small></b><span>${L('bacaan selesai', 'readings done')}</span></div></div>
      <a class="zk-go-btn" href="#zikir/${m}/fokus" data-zk="${d >= n ? 'again' : 'go'}" data-m="${m}" data-i="${d >= n ? 0 : nx}">${btn}</a>
    </section>`;
  }
  function hub(m) {
    const all = items(m), c = counts(m);
    const modeCard = (x) => {
      const n = items(x).length, d = doneCount(x);
      return `<a class="zk-mode${x === m ? ' on' : ''}" href="#zikir/${x}"${x === m ? ' aria-current="page"' : ''}>
        <span class="zk-mi">${x === 'pagi' ? SUN : MOON}</span><b>${name(x)}</b><small>${when(x)}</small>
        <span class="zk-mp">${d >= n ? CHECK : `${d}/${n}`}</span></a>`;
    };
    return `<div class="stack zk zk-hub">
      <div class="zk-head"><a class="zk-back" href="#utama" aria-label="${L('Kembali', 'Back')}">${BACK}</a>
        <div><h1 class="h-page">${L('Zikir Pagi &amp; Petang', 'Morning &amp; Evening Adhkar')}</h1><p class="muted">${L('Hisnul Muslim · bab azkar pagi dan petang', 'Hisn al-Muslim · morning and evening remembrance')}</p></div></div>
      <div class="zk-modes">${MODES.map(modeCard).join('')}</div>
      ${tasbih(m)}
      ${streakBox()}
      <section class="zk-index"><h2 class="h-sec">${L('Kandungan', 'Contents')}</h2>
        <ol>${all.map((x, i) => {
          const k = c[x.id] || 0, done = k >= x.n;
          return `<li><a href="#zikir/${m}/fokus" data-zk="go" data-m="${m}" data-i="${i}" class="${done ? 'done' : ''}">
            <span class="zk-ixn">${done ? CHECK : i + 1}</span><span class="zk-ixt">${esc(title(x))}</span>
            <span class="zk-ixc">${k && !done ? `${k}/` : ''}${x.n}×</span></a></li>`;
        }).join('')}</ol></section>
      <button class="zk-reset" type="button" data-zk="reset" data-m="${m}">${L('Set semula kiraan hari ini', "Reset today's count")}</button>
      <p class="foot">${L('Teks zikir: Hisnul Muslim (Sa\'id bin Ali al-Qahtani). Teks al-Quran: Tanzil (tanzil.net). Terjemahan al-Quran: Abdullah Basmeih, Tafsir Pimpinan Ar-Rahman.', 'Adhkar text: Hisn al-Muslim (Sa\'id bin Ali al-Qahtani). Quran text: Tanzil (tanzil.net).')}</p>
    </div>`;
  }

  // ---------- bacaan: satu bacaan sehalaman ----------
  const F = { m: null, i: 0, opts: false };
  const RING = 2 * Math.PI * 44;
  function counter(k, n) {
    return `<button type="button" class="zk-ring${k >= n ? ' done' : ''}" data-zk="tap" aria-label="${L('Kira', 'Count')}"><svg class="zk-rsvg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="zk-rbg"/><circle cx="50" cy="50" r="44" class="zk-rfg" style="stroke-dasharray:${RING};stroke-dashoffset:${RING * (1 - Math.min(1, k / n))}"/></svg><span>${k >= n ? CHECK : `<b>${k}</b><small>/${n}</small>`}</span></button>`;
  }
  function reader() {
    const m = F.m, all = items(m), c = counts(m), p = pref();
    if (F.i >= all.length) return finished(m);
    F.i = Math.max(0, F.i);
    const x = all[F.i], k = c[x.id] || 0, note = L(x.nm, x.ne), fad = L(x.fm, x.fe);
    const strip = all.map((y, j) => `<button type="button" data-zk="jump" data-i="${j}" class="${(c[y.id] || 0) >= y.n ? 'done' : ''}${j === F.i ? ' cur' : ''}" aria-label="${L('Bacaan', 'Reading')} ${j + 1}"></button>`).join('');
    return `<div class="zk-focus zk-reader" style="--fs:${p.fs}">
      <div class="zk-fbar"><a class="zk-x" href="#zikir/${m}" aria-label="${L('Tutup', 'Close')}">${CLOSE}</a><b>${name(m)}</b>
        <button type="button" class="zk-x zk-opt-btn${F.opts ? ' on' : ''}" data-zk="opts" aria-label="${L('Pilihan paparan', 'Display options')}">${GEAR}</button></div>
      <div class="zk-strip">${strip}</div>
      ${F.opts ? `<div class="zk-opts">
        <button type="button" data-zk="pref" data-k="tr" aria-pressed="${p.tr}">${L('Rumi', 'Latin')}</button>
        <button type="button" data-zk="pref" data-k="ms" aria-pressed="${p.ms}">${L('Maksud', 'Meaning')}</button>
        <span class="zk-fs"><button type="button" data-zk="fs" data-d="-1" aria-label="${L('Kecilkan tulisan', 'Smaller text')}">A−</button><button type="button" data-zk="fs" data-d="1" aria-label="${L('Besarkan tulisan', 'Larger text')}">A+</button></span></div>` : ''}
      <article class="zk-fcard${k >= x.n ? ' done' : ''}" data-zk="tap">
        <header class="zk-rh"><span class="zk-rno">${F.i + 1}<small>/${all.length}</small></span><h2>${esc(title(x))}</h2></header>
        ${note && note !== title(x) ? `<p class="zk-rnote">${esc(note)}</p>` : ''}
        <p class="zk-ar" dir="rtl" lang="ar">${br(f(x, 'ar', m))}</p>
        ${p.tr ? `<p class="zk-tr">${br(f(x, 'tr', m))}</p>` : ''}
        ${p.ms ? `<p class="zk-ms">${br(f(x, EN() ? 'en' : 'ms', m))}</p>` : ''}
        <details class="zk-more"><summary>${L('Kelebihan &amp; sumber', 'Virtue &amp; source')}</summary>
          ${fad ? `<p>${esc(fad)}</p>` : ''}<p class="zk-src">${L('Riwayat', 'Narrated by')} ${esc(x.ref)}</p></details>
      </article>
      <div class="zk-fctl">
        <button type="button" class="zk-nav" data-zk="prev" aria-label="${L('Sebelum', 'Previous')}"${F.i === 0 ? ' disabled' : ''}>${BACK}</button>
        ${counter(k, x.n)}
        <button type="button" class="zk-nav" data-zk="next" aria-label="${L('Seterusnya', 'Next')}">${CHEV}</button>
      </div>
      <p class="zk-hint">${L('Ketik bacaan atau butang tengah untuk mengira · leret untuk tukar', 'Tap the reading or the centre button to count · swipe to move')}</p>
    </div>`;
  }
  function finished(m) {
    const other = m === 'pagi' ? 'petang' : 'pagi';
    return `<div class="zk-focus zk-fin">
      <div class="zk-fbar"><a class="zk-x" href="#zikir/${m}" aria-label="${L('Tutup', 'Close')}">${CLOSE}</a><b>${name(m)}</b><span></span></div>
      <div class="zk-finb"><span class="zk-tick">${CHECK}</span>
        <p class="zk-ar" dir="rtl" lang="ar">الْحَمْدُ لِلَّهِ</p>
        <h2>${L('Selesai', 'Completed')}</h2>
        <p class="muted">${L(`${items(m).length} bacaan ${name(m).toLowerCase()} telah dibaca hari ini.`, `${items(m).length} ${name(m)} readings completed today.`)}</p>
        ${streakBox()}
        <a class="zk-go-btn" href="#utama">${L('Kembali ke Utama', 'Back to Home')}</a>
        <a class="zk-sec" href="#zikir/${other}">${name(other)}</a>
      </div></div>`;
  }
  function redraw() {
    const el = document.querySelector('.zk-focus'); if (!el) return;
    const sc = el.querySelector('.zk-strip')?.scrollLeft || 0;
    el.outerHTML = reader();
    const n = document.querySelector('.zk-focus');
    window.I18N?.apply(n);
    const s = n.querySelector('.zk-strip'); if (s) { s.scrollLeft = sc; s.querySelector('.cur')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  }
  function nextOpen(from, m = F.m) {
    const all = items(m), c = counts(m);
    for (let j = from; j < all.length; j++) if ((c[all[j].id] || 0) < all[j].n) return j;
    for (let j = 0; j < from; j++) if ((c[all[j].id] || 0) < all[j].n) return j;
    return all.length; // semua selesai
  }

  // ---------- laluan: zikir, zikir/pagi, zikir/petang, zikir/pagi/fokus ----------
  function page(r) {
    const p = r.split('/');
    const m = MODES.includes(p[1]) ? p[1] : auto();
    if (p[2] === 'fokus') {
      if (F.m !== m) { F.m = m; F.i = nextOpen(0, m); }
      return reader();
    }
    F.m = null;
    return hub(m);
  }
  function after(r) {
    document.body.classList.toggle('zk-on', /^zikir\/(pagi|petang)\/fokus$/.test(r));
    document.querySelector('.zk-strip .cur')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function inc(m, x) {
    const c = counts(m), k = Math.min(x.n, (c[x.id] || 0) + 1);
    c[x.id] = k; save(m, c);
    buzz(k >= x.n ? [20, 60, 30] : 12);
    if (k >= x.n && doneCount(m) >= items(m).length) mark(m);
    return k;
  }
  // Pengesahan set semula dalam gaya app (ganti confirm() sistem). Undur, Esc atau ketik di luar = batal.
  function askReset(m) {
    if (document.querySelector('.zk-sure')) return;
    const d = document.createElement('dialog');
    d.className = 'zk-sure';
    d.tabIndex = -1;
    d.setAttribute('aria-labelledby', 'zk-sure-t');
    d.setAttribute('aria-describedby', 'zk-sure-p');
    d.innerHTML = `<div class="zk-sbox"><span class="zk-sic">${RESET}</span>
      <h2 id="zk-sure-t">${L(`Set semula ${name(m)}?`, `Reset ${name(m)}?`)}</h2>
      <p id="zk-sure-p">${L(`Semua kiraan ${name(m)} hari ini akan dikosongkan. Rekod hari berturut-turut kekal.`, `Today's ${name(m)} counts will go back to zero. Your daily streak is kept.`)}</p>
      <button type="button" class="zk-syes" value="ya">${L('Set semula', 'Reset')}</button>
      <button type="button" class="zk-sno" value="">${L('Batal', 'Cancel')}</button></div>`;
    document.body.append(d);
    history.pushState(history.state, ''); // supaya butang Undur telefon menutup kotak ini, bukan halaman zikir
    let done = false;
    const end = (yes, viaBack) => {
      if (done) return;
      done = true;
      removeEventListener('popstate', back);
      d.close(); d.remove();
      if (!viaBack) history.back();
      if (yes) { save(m, {}); window.dispatchEvent(new HashChangeEvent('hashchange')); }
    };
    const back = () => end(false, true);
    addEventListener('popstate', back);
    d.addEventListener('cancel', (e) => { e.preventDefault(); end(false); });
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) end(b.value === 'ya'); else if (e.target === d) end(false);
    });
    d.showModal();
    d.focus(); // pada kotak, bukan pada butang "Set semula"
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-zk]');
    if (!b) return;
    const act = b.dataset.zk;
    if (act === 'go') { F.m = b.dataset.m; F.i = Number(b.dataset.i) || 0; return; } // pautan terus ke #zikir/m/fokus
    if (act === 'again') { save(b.dataset.m, {}); F.m = b.dataset.m; F.i = 0; return; } // baca semula dari awal
    if (act === 'reset') { askReset(b.dataset.m); return; }
    if (!F.m) return;
    const all = items(F.m);
    if (act === 'prev') { F.i = Math.max(0, F.i - 1); redraw(); return; }
    if (act === 'next') { F.i = F.i + 1 >= all.length ? nextOpen(0) : F.i + 1; redraw(); return; }
    if (act === 'jump') { F.i = Number(b.dataset.i); redraw(); return; }
    if (act === 'opts') { F.opts = !F.opts; redraw(); return; }
    if (act === 'pref') { const p = pref(); p[b.dataset.k] = !p[b.dataset.k]; setPref(p); redraw(); return; }
    if (act === 'fs') { const p = pref(); p.fs = Math.round(Math.max(0.8, Math.min(1.6, p.fs + 0.1 * Number(b.dataset.d))) * 10) / 10; setPref(p); redraw(); return; }
    if (act === 'tap') {
      if (e.target.closest('details, summary, a')) return; // buka "Kelebihan & sumber" tidak dikira
      const x = all[F.i];
      if (!x || (counts(F.m)[x.id] || 0) >= x.n) return;
      const k = inc(F.m, x);
      const old = document.querySelector('.zk-ring');
      if (old) old.outerHTML = counter(k, x.n);
      if (k >= x.n) {
        document.querySelector('.zk-fcard')?.classList.add('done');
        document.querySelector('.zk-strip .cur')?.classList.add('done');
        const at = F.i;
        setTimeout(() => { if (F.m && F.i === at) { F.i = nextOpen(at + 1); redraw(); } }, 900); // beri masa untuk nampak tanda selesai
      }
    }
  });
  // bacaan: leret ke kiri/kanan untuk bacaan seterusnya/sebelum
  let sw = null;
  document.addEventListener('touchstart', (e) => { sw = e.target.closest('.zk-fcard') && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!sw || !F.m) return;
    const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
    const ok = Date.now() - sw.t < 700 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6;
    sw = null;
    if (!ok) return;
    const all = items(F.m);
    F.i = dx < 0 ? Math.min(all.length - 1, F.i + 1) : Math.max(0, F.i - 1);
    redraw();
  }, { passive: true });

  return { homeCard, page, after, auto };
})();
