# Kor Diyar — Güncel proje başlangıç noktası

Bu dosyanın tarihsel kurallarını koru. Yeni çalışmada önce [`AGENTS.md`](AGENTS.md) ve [`gelistirme/README.md`](gelistirme/README.md) oku. `.claude/skills/` altında Kor Diyar'a özel iş akışları hazırdır. Son kullanıcı kararı ve güncel kod, eski tarihli çakışan kuralların üstündedir.

---

# Kut: Yedi Kat Gök — Kalıcı geliştirme kuralları

1. **Grafik standardı:** `GRAPHICS.md` bağlayıcıdır. Yeni her görsel iş oradaki render hattına, ayar seviyelerine ve asset kontrol listesine uyar.
2. **Oynanış yönü:** Klasik Metin2 tarzı üçüncü şahıs MMORPG deneyimi hedeflenir: izometrik/uzak kamera, tıkla-yürü, seri kombo, sürü halinde yaratıklar, seviye bölgeleri, mühürler, binekli savaş, eşya geliştirme ve ganimet. Oyunun kendine ait adı, modelleri, haritaları, arayüz tasarımı ve içerikleri korunur; başka oyunların dosyaları kopyalanmaz.
3. **Ücretsiz varlıklar:** Ücretli asset, abonelik veya ücretli API kullanılmaz. Ücretsiz ve oyun içinde kullanıma izin veren varlıklar tercih edilir; ayrıca ücretli lisans belgesi aranmaz. İzin belirsizse orijinal içerik veya kullanıma açık alternatif seçilir. Kaynak ve varsa atıf koşulları kısa şekilde `ASSET_LICENSES.json`'a not edilir.
4. **Mevcut sistemler korunur:** Savaş, hasar, efsun, eşya geliştirme, envanter, seviye, kayıt (localStorage `kut_save_v1`, `kut_cfg_v2`) ve yönetim paneli bozulmaz. Grafik değişiklikleri görüntü katmanında kalır.
5. **Performans:** Hedef GTX 1660 Ti, 1080p, Yüksek ayarda 60 FPS. Her büyük değişiklikten sonra test sahnesinde "Ölçüm turu" çalıştırılır ve sonuç not edilir.
6. **Yer tutucu yasağı:** Eksik modeller basit geometrik şekillerle geçiştirilmez. Uygun ücretsiz model yoksa bu açıkça söylenir ve gerçek bir modelleme çözümü önerilir.
7. **Binek sistemi:** Mimari `MOUNT_SYSTEM.md`'de tutulacak (sıradaki iş).

## 8. Altyapı (13 Aralık 2026 kararı)
- Motor: three.js 0.170, tek sayfa. Kod esbuild ile tek pakete toplanır ve index.html içine gömülür; internetten kütüphane yüklenmez.
- Mevcut altyapı korunur, sıfırdan proje kurulmaz. Babylon.js'e geçiş ancak three.js bir hedefi karşılayamazsa değerlendirilir.
- Modeller .json içinde glTF olarak saklanır ve çalışma anında GLB'ye çevrilerek yüklenir; "data:" adresiyle dosya okunmaz (Claude görüntüleyicisi engeller).
- Her yayından önce oyun yerelde başlatılır, ekran görüntüsüyle kontrol edilir.

## 9. Hedef içerik (kullanıcı listesi, aşamalı)
4 sınıf, karakter oluşturma, 100 seviye, 8 uzmanlık × (4 aktif + 3 pasif) yetenek, kombo, kritik, alan saldırısı, boss savaşları, ganimet, 8x8 envanter, ekipman, +0..+10 silah geliştirme (elde görünen model değişir, seviyeye göre efekt), altın, NPC/tüccar, görevler, pet, otomatik kayıt (IndexedDB), 15 harita (orman, çöl, volkan, buz, bataklık, antik tapınak, karanlık kale, fantastik), portal/NPC geçişi, 20 binek (binekte savaş), dark fantasy arayüz (antrasit + bronz, mini/dünya haritası, 8 yetenek yuvası, boss can çubuğu, 3D karakter önizleme, binek koleksiyonu, görev paneli), ayrı Game Director paneli (kod değiştirmeden içerik ekleme, JSON içe aktarma), yerelde tek tıkla başlatma.
- Hasar yazıları: normal beyaz, kritik altın, alınan kırmızı, iyileşme yeşil; yukarı süzülüp kaybolur.
- Tamamlanmamış veya test edilmemiş özellik çalışıyor diye gösterilmez.
- Metin2 tarzı genel MMORPG mekanikleri ve klasik kamera/ilerleme hissi hedeflenir; oyuna özgü kod, isimler, haritalar, müzik ve arayüz tasarımı kopyalanmaz.

## 10. Ganimet, mühür ve ekonomi kuralları
- Bütün ödüller CFG.loot içindeki merkezi tablolardan gelir (mob, seal, boss, chests). Yeni ödül için motor kodu değiştirilmez; panelin Ganimet sekmesinden yüzde olarak düzenlenir.
- Seviye farkı: oyuncu yaratıktan freeGap seviyeden fazla yüksekse deneyim ve ekipman şansı kademeli düşer; güçlü yaratık sınırlı bonus verir.
- Nadirlik: Normal (beyaz), Nadir (yeşil), Epik (mor), Efsanevi (altın), Mitik (kızıl), İlahi (açık mavi), Kadim (metalik). Sv.12 altı kaynaklardan Efsanevi üstü düşmez.
- Yerdeki eşyalar nesne havuzundan gelir, süre dolunca temizlenir; envanter doluysa eşya yerde kalır.
- Kadim Mühürler her bölgede ayrı model ailesiyle gelir; %75, %50 ve %25 canda koruyucu çağırır.
- Simülasyonlar gerçek envantere dokunmaz.
- Paladin modelindeki parça isimleri karışık: kılıç, kalkan, kask ve gövde isimle değil biçimle bulunur (partsByShape).
- Görevler, iksirler, tarifler ve kristaller merkezi tablolardadır (QUEST_DEF, POT_DEF, RECIPES, CRY); yeni içerik bu tablolara eklenir.
- Geliştirme +10'a kadar; +4 ve üstü Demirci Taşı ve eşya kademesine uygun bölge malzemesi ister, Demirci'nin yanında yapılır.

## 11. Kontrol, VFX ve ses kuralları
- Fare olayları tek Girdi Yöneticisinden geçer (game_ctl.js). Sağ tık sürükleme yalnızca kamera döndürür, emir vermez. Arayüz üzerindeki tıklamalar dünyaya geçmez.
- Karakterin tek bir aktif emri olur (CMD: move, attack, npc, pick). Yeni emir eskisini iptal eder; WASD ve Esc tüm emirleri iptal eder.
- Yol bulma tıklamada bir kez yapılır (önbellekli 2 m ızgara + A*), her karede yapılmaz; takılınca yeniden hesaplanır.
- Fare üzerindeki nesne tespiti 70 ms aralıkla ve ekran izdüşümüyle yapılır; her harekette ışın taraması yapılmaz.
- Yetenek efektleri kademeye göre katman ve yoğunluk değiştirir; grafik ayarı Düşük/Orta'da yoğunluk azalır. Tek bir havuzlu dinamik ışık kullanılır.
- Sesler assets/sfx/index.json'daki kategorilerden çalınır; eşzamanlı ses sınırı 14; ses yoksa sentez sese düşülür.
- Her yeni geliştirmede önce DEVELOPMENT_STATUS.md okunur ve güncellenir.

## 12. Revizyon kuralları (14.12.2026, 124–153) — önceki çakışan kararların yerine geçer
- Derleme: eski kaynak index.html yok. `build/build2.py` = base_pre.js + modüller (game_cls, game_world2, game_combat, game_menus, game_spec, game_hud, game_world3, game_city, game_audio, game_weapons) + base_post.js + yamalar. Yedek: kut/src_backup/. build2 çıktısı hata verirse yayınlama; `>/dev/null` ile derleme hatası gizleme.
- Normal saldırı tek durum makinesidir (game_combat.js, ATK): hasar isabet anında ve bir kez. Yakın/uzak/binekli aynı yol. Mermiler tickProj ile ilerler.
- Hasar alırken yetenek kesilmesi: normal %3, elit %8, patron %15. Normal hasar hareketi/saldırıyı kilitlemez.
- Sınıf yetenekleri Sv. 10'a kadar kilitli; Sv. 10'da 2 uzmanlıktan biri seçilir (SPECS, 8 uzmanlık, her biri 4 aktif + 3 pasif, farklı mekanik). Pasifler istatistiği gerçekten değiştirir. Uzmanlık Yetenek Ustası'ndan değişir, puan iade edilir.
- Arayüz ortak tasarım sistemi: kut/ui.css (KCinzel başlık, KSans metin, OFL; bronz çerçeve/taş zemin dokuları assets/ui, kodla üretilmiş: build/tools/gen_ui.py, ikonlar gen_icons.py). Emoji, düz kutu, büyük yuvarlak düğme kullanma. Yeni pencereler .win/.k-panel/.k-btn/.k-mi sınıflarını kullanır.
- ESC önceliği: AIM iptal > açık pencere > ESC menüsü. ESC menüsü oyunu duraklatır (PAUSED).
- Ekipman geliştirme yalnızca demircide (HUD'da geliştirme düğmesi yok, U tuşu kapalı).
- Binekler benzersiz kimlikle yönetilir (MOUNTS); kaldırılan binek kayıtlardan temizlenir ve bedeli iade edilir. Ejderha bineği kaldırıldı.
- Zindanlarda her zaman giriş portalı (ayrılma) + bitişte çıkış portalı + ESC'de "Zindandan Ayrıl". Oyuncu asla mahsur kalmaz. Anahtar tüketilmez; tamamlanmadan ayrılınca ilerleme sıfırlanır, bekleme yok; tamamlanınca 60 sn bekleme.
- Sesler ücretsiz, oyun kullanımına açık gerçek kayıtlardan seçilir; kaynak ve varsa atıf bilgisi ASSET_LICENSES.json'a not edilir.
- Başka oyunlardan çıkarılmış modeller (Tarisland, Mir4 vb.) kullanılmaz.

## 13. Performans ve yetki kuralları (Aralık 2026, kalıcı)
- Önce performans: kamera/donma sorunu varken yeni harita, yaratık veya yetenek eklenmez. Her değişiklikten sonra `__perf()`, F9 paneli ve `__benchCam()` ile ölçülür.
- `H()` yükseklik ızgarasından okunur (arazi örgüsünün kendi tepe noktaları, bilineer). Ham gürültü hesabı (`H_RAW`) karede çağrılmaz.
- Statik örnekli nesneler hücre (chunk) bazlıdır: hücre başına sabit InstancedMesh, GPU frustum culling, mesafeye göre LOD görünürlüğü. Kamera dönerken instance tamponu yeniden yazılmaz.
- Çimen: 24 m hücreler, kare başına en fazla bir hücre üretilir, kısa ve öbekli; şehirlerde çimen yok. Uzun ve yoğun çimen yasak.
- Nokta ışıklar: sahnede sabit sayıda ışık havuzu (Patates 0, Düşük 1, Orta 3, Yüksek 4). Yeni meşale ışığı eklemek shader'ları yeniden derletmez; ışık sayısını çalışma anında değiştirme.
- Karakterler: meshoptimizer ile aynı köşe verisi üzerinde sadeleştirilmiş indeks (LOD1 %30, LOD2 %10); iskeletli modeller frustum culling kullanır; uzak karakter gölge düşürmez.
- Grafik modları: Patates, Düşük, Orta, Yüksek; her biri çözünürlük ölçeği, gölge, görüş mesafesi, çimen, ağaç yoğunluğu, ışık sayısı ve son işleme açısından gerçek yük farkı yaratır. FPS sınırı 30/60/120 (varsayılan 60); oyun hızı kareden bağımsızdır.
- Fare hareketi birikir ve karede bir kez uygulanır. Sağ tık basılıyken seçme (picking) sorgusu yapılmaz.
- Çarpışma: binalar yönlü kutu (hw, hd, ry), küçük nesneler daire. Eski köy binalarının artık daireleri silindi. GM+ "Çarpışma görünümü" ile denetlenir.
- Roller: Oyuncu / GM / TL / ADMIN. Tarayıcıdaki ilk hesap ADMIN olur. Panel açma, sekme ve her işlem `staffCan(yetki)` ile denetlenir ve `kut_admlog` kaydına yazılır. Bu yerel bir yönetim sistemidir; dosyalara erişimi olan birine karşı sunucu güvenliği sağladığı iddia edilmez.
- İsim satırı: "N. Seviye İsim"; yönetici arması bu satırın üstünde, ayarlardan kapatılabilir.

## 14. Kalıcı grafik standardı (14 Aralık 2026)
- Minecraft, Roblox, oyuncak, plastik veya düz renkli kutu görünümü kabul edilmez. Hızlı geliştirme için düşük kaliteli geometri nihai içerik olamaz.
- Binalar `game_city3.js` modüler mimari sistemiyle üretilir: taş kaide + merdiven, taş kaideli sütunlar, konsol kümeleri, kiriş halkası, kafesli pencere, çerçeveli kapı, balkon/korkuluk, kapalı kavisli çatı (üst yüz + alt saçak + alın kuşağı), kalça sırtları, mahya ve kıvrık uç süsleri, tabela.
- Çift taraflı yüzeyle model hatası gizlenmez; çatı yüzeylerinin normal yönü üretimde kontrol edilir. Beşik çatılarda alın üçgeni çatı eğrisine göre kapatılır.
- Malzemeler gerçek PBR dokulardır (taş, sıva, ahşap, kaldırım); kiremit prosedürel albedo + normal map ile üretilir. Düz renkli MeshStandardMaterial yalnızca küçük metal/ışık parçalarında kullanılabilir.
- Geometri yüklemede bir kez üretilir ve `mergeStatic` ile malzeme başına birleştirilir; karede geometri üretilmez.
- Yeni içerik önce örnek bölgede yakın ve uzak ekran görüntüsüyle referans görsellerle karşılaştırılır, sonra çoğaltılır.
- Dağlar sırtlı (ridged) gürültüyle, köy çevresi tepeler kubbe profiliyle üretilir; piramit/koni dağ yasak. Renkler aşırı doygun olmaz.

## 15. Canavar standardı (kalıcı)
- Yeni yaratıklar ya kodla üretilen rijit iskelet sistemiyle (game_desert2.js: Rig → rigTemplate → bakeAll) ya da lisanslı insansı modellere özgün takı/kaplama eklenerek yapılır. Aynı modelin yalnızca rengi değiştirilerek yeni tür üretilmez; her tür farklı anatomi, oran veya takı taşır.
- Zorunlu klipler: idle, walk, run, atk1, atk2, atk3, roar, hit, death. Saldırı vuruş anı süre×%42–45'te olmalı (oyunun hasar zamanlamasıyla eş).
- Yaratık başına malzeme sayısı en fazla 4; tek SkinnedMesh/malzeme. Uzak yaratıklarda animasyon seyrek güncellenir; çevre hayvanları 150 m dışında gizlenir.
- Her aile kendi ses profiline sahip olmalı (KVF). Oyuncak/plastik görünüm, havada duran ya da gömülü yaratık kabul edilmez; ekran görüntüsüyle kontrol edilmeden yayılmaz.


## 16. 15 Aralık 2026 — Güncel öncelikler (önceki çakışan kararların yerine geçer)
- Mevcut Three.js tabanı, Yelkor ve Karataş, hesap/kayıt ve oynanış korunur. Kumhisar yedeği sadece yeni harita çalışması planlandığında ele alınır.
- Kullanıcının hedefi klasik Metin2 benzeri oynanış hissine daha yakın, ancak özgün bir 3D RPG'dir. Görünüş gerçekçi ve karanlık fantastik, renkler ölçülü olmalıdır.
- Sadece ücretsiz, kullanımına izin veren 3D modeller, dokular ve sesler. Ücretli lisans belgesi şart değildir; atıf gerektiğinde korunur. Başka oyunlardan alınmış dosyalar kullanılmaz.
- 100 seviye sınırı; 10. seviyede iki uzmanlık seçeneği, her biri 4 aktif + 3 pasif. Önce sağ tık kamera ve ölçüm, sonra grafik kalitesi, sonra karakter/harita/içerik.
- Geliştirme dalında kaynak derlemesi ve test yapılır; kullanıcı bilgisayarında ölçülmemiş FPS garanti edilmez. Çalışan yayın HTML'i test edilmeden değiştirilmez.
