# 2026.12.22.91 · Birlikte oynama ve KorDiyar.exe

- `src/game_net.js`: şifreli buluşma kanalı (herkese açık MQTT aktarıcıları) + WebRTC doğrudan bağlantı; doğrudan yol açılmazsa aktarma. En eski katılan oyuncu `sohbet.js` odasını barındırır, ayrılınca devredilir.
- `src/game_coop.js`: karşı oyuncu kendi silahı, zırhı, kanadı, bineği ve duruşuyla çizilir. Yeni görsel efekt eklenirse çağrısı `kdWrap` listesine eklenmeli, yoksa karşı ekranda görünmez.
- Yaratığı tek oyuncu yönetir, diğerleri aynı kareyi oynatır. Can ve ödül odada ortaktır. Yerdeki eşya, altın ve kayıt kişiseldir.
- Test edildi: iki ayrı tarayıcı, doğrudan ve aktarma yolu, savaşçı/büyücü/Ay Işığı, eşek bineği, ortak av, yanına ışınlanma, ayrılıp dönme. Test edilmedi: iki ayrı ev interneti, zindan (kişisel).
- `baslatici/`: Windows başlatıcısı. Oda anahtarı depoya yazılmaz.

# 2026.12.22.90 · Sakura İmparatorluğu (Gülçan) sıfırdan

- 1600×1600 m ikinci harita, dünya ofseti x=2000. İlk girişte yüklenir; Yelkor'a dokunulmadı. Eski harita: `kaynak/src_cool/game_sakura_v89.js`.
- Kaynak: `src/sakura_layout.js` (plan) → `tools/sakura/terrain.mjs` (arazi) ve `tools/sakura/foliage.py` (yaprak dokuları) → `sakura_kit/build/gfx/world/town.js` → `game_sakura.js`. Plan değişirse arazi yeniden üretilmeli.
- Doğrulandı (tarayıcı testi): 1,56 km² yürünebilir alan, 10 bölge ve 45 av alanı yaya ulaşılır, 267 canavar yeri, gidiş-dönüş, konum kaydı, Gülçan'da yeniden doğma, 9 hizmet NPC'si, harita ve işaret.
- Açık canavarlar: Kızıl Tilki 26, Bambu Domuzu 28; Kor Taşı 25 ve 30. Diğer 19 canavar, 3 Kor Taşı ve 6 patron model bekliyor: `MESHY_SAKURA.md`.
- Ölçülmedi: gerçek ekran kartında FPS. Dinlenerek denenmedi: bölge sesleri.
- Bilinen: Yüksek kalitede `glDrawArrays ... same sampler location` uyarısı Yelkor'da da var, bu sürümden önce de geliyordu.

# Geliştirme Durumu

## 2027.01.01.306 — Kulede binek ve pet serbest
- Kulede binek yasağı kalktı: kdAtYasak yalnız Karanlık Ağ Zindanı'nda sürer, rideMount denetimi ve kuVar'daki inme kaldırıldı. kuYoldas: kat değişince yerdeki at ve pet oyuncunun yanına gelir.
- Kullanıcı isteğiyle oyunda denenmeden yayınlandı; yalnız derleme ve otomatik testler geçti. Kamera, sütun ve patron dövüşü binekle görülmedi.

## 2027.01.01.304 — Kor Kulesi yeniden düzenlendi
- Kat düzeni KU_GOREV (kule_veri.js): 1 tek taş · 2 katı temizle · 3 muhafız + Baş Cellat · 4 yedi taştan gerçeği · 5 beş mühür · 6 Örs Kıran + demirci · 7 üç taş + sandık · 8 altı mangal · 9 muhafız + Kor Yürek (kordev modeli; Azhar sahneden çekildi, vuruşları bozuktu). Av aşamasında ölen geri gelmez (KUG.b bitleri).
- kule_kosu.js: her tırmanışın altı harflik kimliği var (P.kule.run.ins); yaratık anahtarı `ku3_4@ab12cd`, duruşta `ins`. Oda ve istemci başka kimliği göstermez. Grup durumu `ki` bildirimiyle (1,2 sn) birleşir, çağrı `kg`. Kayıt: run.s, 3 sn'de bir.
- Kapı yok: KU_BEKLE (5 sn, 3. kat 12, 6. kat 60) sonunda kuCikUst; yerdeki ganimet çantaya alınır. Kulede otomatik sürüm yenilemesi beklenir (game_coop.js).
- Oyunda görüldü: dokuz kat baştan sona, bekçiyle iniş, kayıttan devam, sayfa yenilenince aynı kata dönüş, yeni patronun yetenekleri. İki istemcili grup akışı gerçek kodla testte sınandı (kule-kosu-304). Denenmedi: iki gerçek bilgisayar, GTX 1660 Ti FPS, elle oynanan gerçek süre.

## 2027.01.01.303 — Gezgin metinler ve kalabalık slotlar
- Gezgin metinler: src/game_tas.js. Her taşın ilk yeri + en çok dört yedeği var (KD_KOR_EK, SK_METIN[].ek, AY_METIN[].ek), bitkiden önce seçilir. Sıra = kesilme sayısı (KD_TAS_N, localStorage kut_tas_v1); oda `tas`/`tasV` ile birleştirir, sayılar yalnız büyür. Kesilen metin uzaktaki oyuncuya da bildirilir.
- Slot: Yelkor'da kdSlotKalk (id>>2 dörtlü küme), Sakura/Ayaz'da kdHydGrup (bütün kamp, 30 m). İlk vuruşta ölse de slot gelir. Yardımcıların hasarı kdYanGuc ile Sv. 15'e kadar azaltılır.
- Sıklık: KD_YOL_KAMP [11,9,9,9,4,6,4] (oyun + sohbet.js aynı), HUNT_CANLI 76, SK_CANLI 80, skAcikSlot aralığı 36/30/26 m ve 4-6 üye. Ayaz'ın sayısı değişmedi.
- Sakura boyları: 2,35 m altındaki türler 1,22+0,5×boy.
- Oyunda görüldü: üç haritada taş yer değiştirme, Yelkor'da beş seviyede 4/4 slot, Sakura ve Ayaz'da slot. Ölçülmedi: GTX 1660 Ti FPS, iki gerçek bilgisayarla metin eşitliği (oda testle sınandı).

## 2027.01.01.302 — Vururken yönlendirme
- Vuruş serisi (kdVurusSeri, game_combat.js): SPACE basılıyken yön tuşu iptal etmez ve yürütmez; kdVurusYonle yüzü saniyede 11 radyan döndürür, ATK.dir izler. Kombo klipleri, süreleri ve hasarı aynıdır.
- Basılı yön seçili hedeften önce gelir (KD_YON_ACI); menzilli sınıf boşa atmaz, hedefinde kalır. Binekte moving iken vuruş yoktur, başlamış seride yön tuşu yalnız döndürür.
- Oyunda ölçüldü: savaşçı (yaya ve at), ninja, şaman; dört yönde koşu karesi 0. Büyücü ve yay yalnız birim testle sınandı. Test: tests/vurus-yon-302.test.cjs.

## 2027.01.01.301 — Kor Kulesi yenilendi
- Kule: KU_R=46, katlar aşamalı (KU_GOREV.asama), tek vuruş sınırı (KU_TAVAN), yönlendirme şeridi yalnız kattaki oyuncuda (kuYaz).
- 26 yaratık türü + 9 patron; slotlar kuSlotlar/kuSlotTur, oda aynı sayıları bilir (KD_KULE). Modeller Meshy Topluluğu CC0, kullanıcı indirdi.
- Model hattı kaynak/tools/kule: sekil.mjs → pisir.py (yeni doku haritası, yüksek ağdan pişirme) → model.py (ağırlık, gerilen perde kesimi, ölüm zemini, üç uzak seviye). Ham modeller depoda değildir.
- Kat değişince bırakılan dokuların ImageBitmap'leri kapatılır; 9 kat ardışık yüklemede bellek birikmiyor (yazılımsal çizimle ölçüldü).
- Doğrulandı: 9 katın görev akışı komutla baştan sona hatasız; 1-7. katlar ekran görüntüsüyle görüldü. Doğrulanmadı: tırmanışın gerçek süresi, iki gerçek bilgisayarla birlikte oynama, GTX 1660 Ti FPS, seslerin kulakla dinlenmesi.

## 2027.01.01.300 — Kule taşı onarıldı, silah ışıkları kısıldı
- Kök neden: Mühür Taşı'nın çevresi yürünmez olduğu için `moveOk`/`losOk` taşın merkezine hiç ulaşmıyordu; yakın dövüş ve beceriler vuruşu siliyordu. `kuTasUc` yolu taşın yüzünde bitirir (game_kule.js).
- `KD_KOS_SILAH=.74`: silah kostümünün hale, yıldız, kıvılcım, şimşek, iç ışık ve +7 üstü parlaması bu oranla çarpılır; zırh değişmez.

## 2027.01.01.299 — Kor Kulesi: dokuz katlı yeni zindan
- Modüller: `kule_veri.js` (kat, tür, görev, ödül tabloları), `kule_yapi.js` (mimari, lav, fırtına göğü, kat başına ışık pişirme), `game_kule.js` (bölge, geçiş, görev akışı, ortak durum, pencere), `kule_savas.js` (davranış, yetenek, efekt havuzu). Bölge `kule`: x=6000+260·(kat−1), yalnız bulunulan kat bellekte.
- Modeller `tools/kule/`: her yaratık kodla yontulur (hacim → ağ → doku pişirme) ve aynı betikte canlandırılır. Yeniden üretim: `python3 tools/kule/<ad>.py cikti.glb`.
- Oda: `oyun/sohbet.js` `KD_KULE` tablosu `KU_KATLAR` ile aynı olmalı (tests/kule-299). Konum sınırı 4200 → 8200.
- Görev durumu `KUG`: ölen yaratık sayısı ve nokta bitleri; `kuHal`/`kuNokta` bildirimleriyle eşitlenir. Mühür, anahtar, gerçek taş ve doğru sandık bu durumdan hesaplanır.
- Eski Kadim Mağara kodu silindi; `DGS.on` hep kapalıdır.
- Oyunda denendi: dokuz kat baştan sona, dokuz patronun yetenekleri, dört ölüm ve kovulma, çıkış, karakter seçiminden kata dönüş, demirci, Örümcek Zindanı’na geçiş. Orta ve yüksek ayar. Denenmedi: iki gerçek bilgisayar, GTX 1660 Ti'de FPS; sesler kulakla dinlenmedi.

## 2027.01.01.298 — Heybetli ninja silahları ve doğal bıçak tutuşu
- `game_ninja.js` `kdHeybet`: kostüm hançeri ve yayı yüklenirken modelin kendi eninden ölçülerek büyür (kabza sabit). Yay boyu çarpanı kostümde 1.28 (`kdYayK`), ince üç yay `KD_YAY_INCE`.
- Tutuş: `KD_NIN_SAP_T` .80→.30 (sap parmak köklerine paralel), sapın avuçtaki yeri `KD_NIN_KAV`, bilek payı .48, bekleme ve koşuda uçlar arkaya ve biraz aşağı bakar.
- Oyunda bakıldı: 13 bıçak ve 13 yay kostümü, bekleme, koşu, saldırı, at üstü, ok çekişi. Hasar ve menzil değişmedi.

## 2027.01.01.297 — 26 pet, iki sekmeli beceri çubuğu ve hızlı giriş
- Pet: `game_pet.js` PETS = 26 takım kimliği; model `assets/binek/<t>.glb` (kdBkYukle, LOD1/2). `kdPetScale` .25→.64, baş oranı `kdPetBas`. Eski kayıt `kdPetTasi` (kaplumbağa→deniz, tilki→tutulma, örümcek→yılan, golem→bronz, ejder→diken; `P.yavru` bir kez pete döner). Bırakma/silme `kdPetBirak`. Panel: `KD_GIVE.pet`.
- Çubuk: `game_cubuk.js`. `KD_KEYS` 10 yuva; ikinci sekme `P.quick2[yol]`; `kind:'atb'` at becerisi. Alt+tuş öteki sekme.
- Beceri arası: `game_beceri_sure.js`, klip süresinin %88'i, .55–1.25 sn.
- Binek gücü: `game_binek_guc.js` (KD_GUC 18 sahne), kanat `KD_KANAT` + `kdKanatTik`.
- Ağız kapatma `tools/binek/agiz.py`; saat dokusu `doku.py` pirinc/cila.
- Giriş: ışık havuzu ilk derlemeden önce kurulur (15 ışıklı 46 program hiç derlenmez; 174→125 program), yerel sunucuda Cache Storage kopyası yok, yaratık sesleri ilk çalınışta çözülür. Yazılımsal çizimde giriş 123→101 sn; kullanıcı bilgisayarında ölçülmedi.
- Karşı ekran: kendi yayınını iki oyuncu gibi geri okutan `__ayna` ile denendi; oyuncu başına ~15 çizim çağrısı, ~165 bin üçgen. İkinci gerçek bilgisayarda denenmedi.

## 2027.01.01.296 — At seviyesi ve H tuşu düzeltmesi
- H tuşu iki ekranı birden açıyordu: `base_pre.js` içindeki eski `#intro` yardım kısayolu kaldırıldı, H yalnız Atım penceresinindir.
- Yönetim paneli > Oyuncular > At seviyesi: `KD_GIVE.at` (sayı: o seviye, `{art:n}`: üstüne ekle). İmzalı yönetici yolundan gider; atı olmayana at ve madalyon verir, adı korur. Görünen seviye `look.atLv` ile gelir.
- Kendi karakterinde oyun içinde denendi. İkinci gerçek oyuncuya gönderim denenmedi; iki tarafın da 296 olması gerekir.

## 2027.01.01.295 — At becerileri ve yavru binekler
- `src/game_at_beceri.js` (yeni, derlemede en sonda): at becerileri, X gösterisi, tam takım gücü, yavru binekler. Kendi atının (`mount===AT.m`) dışında hiçbir şey açılmaz.
- Çubuk: `kdQuickSlots` binince görünüm döndürür (ilk dört göz `kind:'atb'`), `P.quickSlots` değişmez. Hareket dalı `base_pre.js` içinde `dash.at` ile ayrıldı; eski atılış aynı.
- Hasar düz vuruş katıdır (`kat`), panelin `binek.guc` değeri geçerlidir. Tek kullanım Sv. 25 atta en çok 4,4 düz vuruş.
- Ağ: beceri `['atb',ad,x,z,yön]`, yavru `look.yv`; eski sürümdeki oyuncu bunları görmezden gelir.
- Kanat iki katmandır: gökyüzü son işlemde çizildiği için çekirdek katman derinliğe yazar, yoksa göğün önünde görünmez.
- Oyun içinde denendi: savaşçı, büyücü ve ninja; dört beceri canavar üstünde, binme/inme, ölüm, yürüyerek kesme; tam takım (anka, fırtına, kor, melek), 7 yavru. Denenmedi: ikinci gerçek oyuncunun ekranı, düello/PvP içinde at becerisi, GTX 1660 Ti FPS ölçümü.

## 2027.01.01.294 — 26 binek kostümü
- Kullanıcının 29 Meshy modelinden 26'sı kullanıldı. Elenenler: Moorwen (film canavarı adı), Duokore (bloklu, oyuncak görünüm), Kristal Örümcek (oturma yeri yok).
- Boru hattı `kaynak/tools/binek`: `hafif.mjs` → `yon.py` → `nokta.py` (ızgaradan okunan noktalar) → `iskelet.py` (voksel jeodeziği ile bacak ve ağırlık) → `hareket.py` (ters kinematikli yürüyüş, koşu, bekleme, dönme) → `doku.py` (takım rengi ve ışık dokusu) → `uret.py` → `paketle.mjs`, `simge.py`.
- Oyun: `src/game_binek_kostum.js`. `P.kos.binek` atın yalnız görünüşünü değiştirir; model atın nesnesine çocuk girer, oturma yeri `kd_otur` kemiğidir. En çok 3 binek bellekte durur, gerçek ışık yoktur.
- Seçim ekranı: `kdPortreSilah` ve `kdPortreEfekt` (kayıt her çağrıda yeniden okunduğu için silah kostümü araya giremiyordu).
- Oyunda denendi: 26 bineğin koşusu, Savaşçı ve Ay Işığı ile binme, inme, geri gönderme, satın alma, giyme, çıkarma, ölüm, seçim ekranı; döngü hatası yok. Denenmedi: ikinci gerçek oyuncunun ekranı, GTX 1660 Ti FPS.

## 2026.12.31.293 — At çağırma ve Kostümler penceresi
- Neden: madalyon takılınca at çağrılmıyordu; yuvaya çift tıklama atı çağırıp hemen geri gönderiyordu; Ctrl+G yalnız uyarı veriyordu.
- Kostümler başlığı `.win>h3` ile aynı kalıbı kullanır (`#wKos>header`).
- Oyunda denendi: takma, erken çift tık, Ctrl+G ile çağırma, binme, inme, geri gönderme, pencereyi kapatma; döngü hatası yok. Çıkarınca ahıra dönüş birim testiyle denendi.

## 2026.12.31.292 — Ejderha Gücü efektleri
- Kaynak: `src/game_ay_iz.js` (iz, patlama, perde), bağlantı noktaları `game_ay_fx.js` (`darbe`, `kukreme`, `kdAyAura`). Renkler yalnız `C.r` kademe tablosundan okunur.
- Kutsama sürerken oyuncu başına bir ek çizim (`ay_perde`); ayak halkası .05-1.45 m'ye genişledi.
- GTX 1660 Ti üzerinde kare hızı ölçülmedi.

## 2026.12.31.291 — 26 takım: her silaha ayrı kostüm
- Zırh tasarımları `tools/kostum/tasarimlar.py` (20 yeni kesim), ortak parçalar `bilesen.py`; omuz, göğüs ve sırt süsleri `parca.py` ile takımın kendi silah modelinden kesilir. Eşleme `dik.py`, paketleme `paketle.mjs` (EXT_meshopt_compression), denetim `denetle.py`.
- Renk eşi silah: `kay` alanı biçimin okunduğu silahı, `<id>.webp` ve `<id>_i.webp` rengi ve ışığı verir (`tools/kostum/silah_renk.py`, `kdKosEs`). Modelin kendisi ikinci kez saklanmaz.
- Yeni numaralar: zırh 200-233, renk eşi silah 300-397. Eski kimlik ve numaralar değişmedi; bazı silahların takımı değişti.
- `gok` takımı `gunes` tasarımının mavi seçeneğidir; öteki 25 takımın zırhı ayrı kesimdir.
- GTX 1660 Ti üzerinde kare hızı ölçülmedi.
- Kostüm için gerçek eşya şartı: `kdKosTak`, `kdKosEngel`, `kdZirhG`. Gerçek zırh yokken zırh kostümü pasiftir.
- Savaşçı iç yakası: `KD_IC_YAKA` (köşe listesi, `tools/kostum/ic_yaka.py`), `kdIcYaka`. Karakter modeli değişirse liste yeniden yazılmalıdır.
- Yatık çift el: `KD_KOS_YATIK`, `kdKosYatir`. Beklerken en düşük nokta 0,16 m (altı çift el modeli ölçüldü).
- Yay ölçüsü: `KD_YAY_BOY`, `kdYayBuyut`; kiriş ve bükülme aynı çarpanı okur, menzil ve hasar değişmez.

## 2026.12.31.290 — Çan kostümü donma düzeltmesi
- Neden: `kdKosCan` uç taşı vekili yalnız `material` taşıyordu; `kdForgeGlowMake` +7 ve üstünde `kdGearGlintTone` ile onu gezince her karede TypeError oluşuyor, `update` yarıda kalıyordu.
- Vekile kostüm çanını gezen `traverse` eklendi. `tickWeaponAura` içinde parlama hatası tutacak başına bir kez yakalanır.

## 2026.12.31.289 — Kostüm sistemi
- Kaynak: `src/kostum_veri.js` (tanımlar, `KD_KOS_FX` takım efektleri), `src/game_kostum.js` (kuşanma, pencere, dükkân, deneme, ağ, efekt, bellek temizliği). Modeller `oyun/assets/kostum`, araçlar `tools/kostum`.
- Kostümler `P.kos={zirh,silah}` içinde gerçek eşya olarak durur; savaş hesabı yalnız `P.eq` okur. `no` alanı değişmez.
- Efektler gerçek ışık kullanmaz: oyuncu başına bir parçacık çizimi, elektriklenmeli takımda bir ek çizim. Patates ayarında kapalı, Düşük'te yarım yoğunluk.
- Duman ejderhası (`assets/efekt/ejder_ruh.glb`): tek model, gölgelendiricide yörüngeye bükülür; aynı anda en çok 4 oyuncuda çizilir.
- Zırh tasarımları (`war50`, `mag50`, `nin50`, `spi50`, `bicici`) iki cinsiyete ayrı kesim içerir; takım rengi ve süsü `palet.py`, eşleme `dik.py`.
- Bellek: giyilmeyen eski kostümler silinir (son 5 zırh, 10 silah tutulur).
- Ejderha başı ve silahlar kullanıcının sağladığı Meshy modellerindendir (ASSET_LICENSES).
- GTX 1660 Ti üzerinde kare hızı ölçülmedi.

## 2026.12.30.286 — Eksi derecenin bedeli
## 286 · Eksi derece: ceza ve eşya düşürme (30.12.2026)
- `kdPvpCeza`: Serbest modda suçsuz kesilince puan önce 0'a, sonra -2000'e iner. Lonca modunda eskisi gibi -2000 düşer.
- `kdPvpDusecek` / `kdPvpDusur`: eksi derecede ölünce çantadan 1-2 parça. Oyuncu öldürdüyse `pd` paketiyle onun ekranında yere düşer (eski sürümdeki rakipte yerelde düşer), canavar öldürdüyse ölünen yere düşer.
- `kdPvpEtiket`: eksi derece ismi boyamaz. Saldırgan (koyu turuncu) ve sana saldıran (kırmızı) işaretleri kaldı.
- Doğrulanmadı: `pd` paketi iki gerçek oyuncuyla.

## 2026.12.30.285 — Yumuşak iniş, takılmadan kuşanma ve düzelen statüler
## 285 · İniş, kuşanma takılması, statüler, kayalar, köy temizliği, seçim sahnesi (30.12.2026)
- `game_inis.js` (yeni): binekten inişte oyun konumu anında değişir, görünen gövde .42 sn, kamera .62 sn kayar. Yerelde kare başı en büyük kamera hareketi .05 m.
- Kuşanma: `kdPbrMaterial` zaten hazır dokuyu yeniden yüklemez (eski sürümde her zırhta 2048 dokular tekrar yükleniyordu, 200-290 ms kare). `kdGiysiIsit` dokuları kareye yayar, yeni zırh hazır olana dek eskisi kalır. Yazılım çizicide yeni en uzun kare 31-67 ms.
- `kdStatEtki` (`game_chat.js`): statü etkilerinin tek kaynağı. STR saldırı + ort .05; LUK kritik .15, delici .03, düşürme .10; VIT savunma + azaltma .05; HP 14 can; INT SP + beceri; DEX saldırı hızı + kaçınma (Ninja'da saldırı da). Karakter penceresi açılırken `calc()` çalışır, bu yüzden ilk puanda eski değerden sıçrama olmaz. Sıfır satırlar gizli, satırın üstünde kaynağı yazar.
- Başlangıç paketi 500/15/10, `KD_DENGE_SURUM=6`.
- `kdKayaOturt(g)`: kaya takımı modeli tek tek kayalara ayrılır, her biri kendi zeminine oturur; çarpışması da kendi yerindedir.
- Yelkor hayvanları, demirci çırağı, örs aletleri ve çekiç sesi kaldırıldı.
- `game_sahne.js`: `kdMsYerlestir` meşaleyi çizimdeki zemin noktasına (`KD_MS.ayak`) bağlar, geniş açı yatıklığını matriste geri alır.
- Doğrulanmadı: gerçek ekran kartında FPS ve kuşanma süresi.

## 2026.12.30.284 — Derece sistemi, yeni depo ve sınıf dengesi
## 284 · Derece, depo, sürükleme simgesi, sınıf dengesi (30.12.2026)
- `game_pvp.js`: `kdPvpAv(e)` canavar, Kor Taşı ve patron için 1 puan. Aralıklar tr-wiki Derece Puanı sayfasıyla aynı (Kahraman, Soylu adları güncellendi). `KD_PVP.guc` iyi dereceye vsmon/vsstone/vsboss ekler (10/10/5, 6/6/3, 4/4/2, 2/2/1). `kdDereceIpucu` C penceresinde ismin üstünde açılır. Eksi derecede ölünce eşya düşürme eklenmedi.
- `game_depo.js` (yeni): depo tek ızgara, ayrı çanta ve sekme yok; sağ tık, Shift + sağ tık (adet), sürükleme. Aktarım kuralı hâlâ `kdDepotTransfer`. Sürüklenen simge: tarayıcının resmi yerine `#kdTasiG`.
- Ana Menü: Devam Et, Ana Menüye Dön, Oturumu Kapat, İptal kaldırıldı. Hesap çıkışı karakter seçiminde.
- Denge ölçümü `__sinif(dal,lv,artı,beceri)`: +3 takım, 30 sn sabit kukla. Düz vuruş sınıflar arasında zaten eşitti; fark dayanıklılık ve becerideydi. Can/savunma çarpanı: Büyücü .95/1.0, Ninja 1.1/1.12, Ay Işığı 1.15/1.2. `KD_BECERI_DUZELT` beceri düzeltmeleri (Yıkım Ustası %88). Son katsayılar ölçümden hesaplandı, hepsi yeniden ölçülmedi.
- Oyuncuya karşı `kdDengeOyuncu`: savunma vuruşun büyüklüğüne oranlı; paket `q` alanı taşır, eski istemci 1 sayılır. Düello ve PvP aynı işlev. Gerçek iki oyuncuyla denenmedi.

## 2026.12.30.283 — Ninja hançer savuruşları
## 283 · Ninja hançer savuruşları (30.12.2026)
- Kullanıcı kararı: Ninja düz vuruşu savaşçınınki gibi savursun. `game_vurus.js` `kdNinTablo` baştan yazıldı: 1 sağ omuz üstünden çapraz, 2 sol kalçadan yukarı, 3 sağ geniş yatay, 4 sıçrayıp iki hançerle indirme (`kdEl` 1,2,1,3). Klip adları, süreler, temas anları, hasar, yay ve beceriler aynı.
- 208 ve 242'de kaldırılan tam tur ve makas geri gelmedi; hançer ağızları hiçbir karede 50 cm'den yakın değil (gerçek iskelet testi). 210 ve 227'deki 'tepeden kaldırma yok' kararının yerine bu karar geçer.
- `game_temas.js` hançer erimleri yeni pozdan ölçüldü. İz genişliği ve savurma sesi güçlendi.
- Görüntü: tavşan ve ayı hedefinde önden, arkadan ve oyuncu kamerasından bakıldı. Gerçek GPU FPS ve ikinci oyuncunun ekranı ölçülmedi.

## 2026.12.30.282 — Saldırgan ismi ve ölüm ekranı
## 282 · Saldırgan ismi, ölüm ekranı, beceri bilgileri (30.12.2026)
- `game_pvp.js`: `kdPvp.sal` (son vuruştan 30 sn) `kdLook` içinde `sg:1` ile yayılır; `kdPvpIzin` saldırgana her moddan izin verir, onu yenen derece kaybetmez. Karşılık, kırmızı isim, başka saldırgan ve lonca savaşı saldırgan yapmaz (`kdPvpSuc`). Sv. 15, grup ve güvenli bölge kuralları aynı.
- `game_menus.js`: iki ücretsiz seçenek, `KD_DOG_SN` 10 sn; erken basınca kalan süre canlı yazılır. Eski 5 sn beklemesi (`game_maps.js`) kaldırıldı.
- `game_spec.js` `KD_BEC_D`, `game_hud.js` `kdBecBilgi`: anlatım + sayılar + sonraki kademe; yetenek penceresi ve kısayol ipucu aynı işlevi kullanır.
- Denetim: gerçek oyun + yerel ağdaki hafif ikinci oyuncuyla renk, izin ve sürenin bitişi. Denenmedi: iki gerçek oyuncu.

## 2026.12.30.281 — Sesli sohbet
## 281 · Sesli sohbet (30.12.2026)
- `game_sesli.js` (yeni): `kdSvMotor` (WebRTC Opus 48 kHz/48 kbit, FEC + RED, AudioWorklet mikrofon kapısı, kopunca yeniden bağlanma) ve oyun bağlantısı (grup kanalı, özel arama, panel, ayarlar). Kurulum iletileri `kdNet` üzerinden `sv` türüyle gider; ses oyuncular arasında doğrudan akar, sunucu yoktur. Kişi başı ayrı bağlantı (grup en çok 8).
- Oyunun bütün sesleri `AC.destination` yerine tek kazançtan geçer (konuşurken kısma).
- Doğrudan yol açılamayan ağlarda ses kurulamaz ve panelde yazar; oda ayarındaki `ice` alanına TURN sunucusu eklenirse o kullanılır.
- Denetim: yerel gerçek WebRTC ve sahte mikrofonla 2 ve 4 kişi, kayıpsız; benzetilmiş %5 kayıp + 40-70 ms gecikmede onarılan ses %0,4, %12 kayıpta %1,2-1,5. Gerçek oyun + hafif ikinci oyuncuyla arama, ret, grup, susturma, kopma ve geri bağlanma. Denenmedi: iki ayrı evden gerçek mikrofon, WebView2 izin penceresi.

## 2026.12.30.280 — Görev defteri
## 280 · Görev defteri (30.12.2026)
- `game_gorev.js` (yeni): `kdGorevler()` bütün görev türlerini (av, at, köy, keşif, balık, lonca) tek listede verir; `kdGorevCiz` pencereyi, `renderQT` takip listesini çizer. Eski `kdQuestSheets` ve sayfalama silindi. Yelkor'da yaratığı olmayan beklemedeki görevler listelenmez.
- `game_yelkor_starter.js`: `KD_AV_ZINCIR` 22 görev, ödüller dönüşümlü, eşyalar +0 ve görev seviyesinde; `starterAl` görevi kendiliğinden verir, teslim için Muhtar'a dönülmez. Eski 13'lük zincirden geçiş `kdGorevGoc` (`P.q.rev=280`).
- `TUT` öğretici adımları boş. Başlangıç paketi: yalnız silah (`denge.baslangic` 0/0/0, sürüm 5; elle değiştirilmiş paket korunur).
- Ölçüm (Savaşçı, iksirsiz, can yenilenmeden, sürüyle): Sv.1 yalnız silahla 5 koyun canın %103'ü, 5 tavşan %79; Sv.2 zırhla 5 tilki %127; Sv.3 8 domuz %348. İksir ve dinlenme gerekir.
- Denenmedi: gerçek oyuncuyla 25. seviyeye kadar zincirin tamamı, diğer sınıfların ölçümü.

## 2026.12.30.279 — Hesap düğmeleri kaldırıldı
## 279 · Hesap düğmeleri kaldırıldı (30.12.2026)
- `game_hesap.js`: Hesabı getir / Hesabımı taşı, Dosyaya kaydet ve Hesabı dosyadan yükle düğmeleri ile dosya kodu silindi. Aynı ad ve şifreyle başka bilgisayarda giriş yapılınca açık olan bilgisayardan alma (161) duruyor.

## 2026.12.30.278 — Meşaleli giriş
## 278 · Meşaleli giriş (30.12.2026)
- `game_sahne.js` (yeni): giriş/karakter ekranlarının tek arka planı. Çizimler gölgelendiricide akşam ışığına çevrilir (bayrak, sis, fener, meşale ışığı), iki bronz meşale 3B'dir; alev, kıvılcım, kor ve yaprak ekran kartında hesaplanır. Doku yüklenmezse `#menuBack` durağan resmi kalır; hareket azaltma tercihinde sahne donar.
- `kdViews/kdSetView`, `data-kdview` ve `.kdAir` kaldırıldı.
- `arayuz.css`: `#acct` içinde tek yazı ailesi (`--kf`).
- Denetim: Orta 1600x900 ve Düşük 1366x768, dört sınıf, giriş ve karakter listesi ekran görüntüsüyle. Gerçek ekran kartında FPS ölçülmedi.

## 2026.12.30.277 — İsim yazısı
## 277 · İsim yazısı (30.12.2026)
- `arayuz.css`: baş üstü isimdeki köşeli parantez kaldırıldı; sıra ve renkler aynı.

## 2026.12.30.276 — Sakin at, sert canavar
## 276 · Sakin at, sert canavar (30.12.2026)
- `game_canlilik.js`: at üstü salınım genlikleri yaklaşık üçte birine indi.
- `game_at.js`: bekleme nefesi .45 hız, küçük davranış aralığı 24-48 sn, aynı davranış art arda gelmez; sahibi durunca 5,5 m içindeyse yer değiştirmez, savaşta her adıma dönmez.
- `KD_VURUS_REF`: Sv. 1 %5, Sv. 5 %6, Sv. 10 %5, Sv. 15 %4,2.
- Tarayıcıda ölçüldü: 1. seviye, +0 kılıç ve zırhlı savaşçıya tek vuruş ortalama can kaybı Sv. 2 %9, Sv. 3 %11, Sv. 4 %13, Sv. 5 %13-16. At 59 sn beklemede tek hareketsiz klipte kaldı; durduktan sonra 3,3 m gidip bekledi.
- Ölçülmedi: diğer sınıflar, gerçek ekran kartında FPS.

## 2026.12.30.274 — Beceri simgesi düzeltmeleri
## 274 · Beceri simgesi düzeltmeleri (30.12.2026)
- `tools/ikon/kademe_renk.py`: 48. sıradan sonraki figürler dört kademede de sade çizimi kullanır, ışın zemine ayrıca çizilir; Üç Yönlü Kesme'nin ilk iki kademesi güçlendirildi.
- Zehirli Bulut `nnefes` simgesine geçti (önce Zehirli Ok ile aynıydı).

## 2026.12.30.273 — At, isimler ve beceri renkleri
## 273 · At, isimler ve beceri renkleri (30.12.2026)
- `src/game_canlilik.js`: yaya baş/boyun/göğüs hareketi (koşu klibinin evresinden), at üstünde `kdBvDur` ve eyer hareketi, binili ölüm sahnesi (`KD_OLUM`, `kdAtOlumPay`). Binici eyerde kalır, atla yıkılır; yeniden doğunca at ahıra döner.
- Binek: `binek.sure` .60 → .42 sn, güç %100; büyücüde .60 korunur. Denge sürümü 4: yalnız `binek` ayarı sıfırlanır.
- At Çağırma Madalyonu artık çantada durur (`P.mats.mnt_at`), kuşanma yuvasına girmez. Eski kayıt bir kez taşınır.
- Kademe renkleri: `KD_SKILL_RANK_ART` tek tablo; `KD_RANK_GLOW`, hamle, öfke, küre ve arayüz rozetleri uyumlu. Büyücünün düz asa vuruşu `KD_ASA_RENK` ile eski renginde. Simgeler: `tools/ikon/kademe_renk.py` (kaynak 272 sürümündeki webp).
- İsim plakaları: `arayuz.css` 273 bölümü (Tahoma, siyah kenar). Lonca kurma seviyesi 45 (oyun ve oda).
- Devriye muhafızları Yelkor, Sakura ve Ayaz'dan kaldırıldı; kapı ve saray nöbetçileri duruyor.
- Ölçülmedi: gerçek ekran kartında FPS, iki gerçek oyuncuyla binili ölüm.

## 2026.12.30.272 — Zorluk, görev ve görüş mesafesi
## 272 · Zorluk, görev ve görüş mesafesi (30.12.2026)
- Vuruş: `denge_veri.js` KD_VURUS_REF, sıradan yaratığın bir vuruşunu aynı seviyedeki +3 takımlı oyuncunun canının %2,6–4,5'ine ayarlar (patronlar eski gücünde). Bekleme 1,0–1,3 sn; başlamış saldırı normal darbeyle kesilmez.
- Tarayıcıda ölçüldü (savaşçı, iksirsiz ve becerisiz, 5 yaratık): Sv. 2 %10, Sv. 5 %31, Sv. 10 %84, Sv. 15 %40, Sv. 20 %68, Sv. 25 %107 can kaybı. Diğer sınıflar ve Sv. 25 üstü ölçülmedi.
- Görev zinciri: tek görev, KD_GOREV_ESYA ödülleri. Ganimet ve malzeme oranları düştü (KD_MALZ_KAT .4). Denge sürümü 3, eski yönetici ayarlarından yalnız değişen bölümler sıfırlanır.
- Demirci: burnFrom 0, başarı 98/95/90/75/65/55/35/25/15.
- Beceri: `game_baslangic.js`; yeni karakterde kapalı, 5 puan, boş çubuk, iksir 1. yuva. Eski karakterler değişmez.
- Ufuk: `game_ufuk.js` + `game_hd.js` pus; menzil 230/235/270/330 m. Pusun arkasında kalan sabit nesne çizilmez.
- Yol sürüleri KD_YOL_KAMP; oda `oyun/sohbet.js` aynı listeyi kullanır. Kor Taşı üç dalga (3/4/5), kırılma süresi ölçüldü: Sv. 5 39 sn, Sv. 10 62 sn, Sv. 20 70 sn.
- Ölçülmedi: gerçek ekran kartında FPS, iki gerçek oyuncuyla ortak taş ve yol sürüleri.

## 2026.12.30.271 — Grup ve lonca
## 271 · Grup ve lonca (30.12.2026)
- Oda (`oyun/sohbet.js`): grup TP havuzu 1 + bonus (2:+10, 3:+15, 4:+20, 5–8:+25), 35 m, son 30 sn katkı ve 90 sn hareket denetimi; `plead`; `!grup` ve `!lonca` kanalları; lonca kaydı (`kdLonTemiz`, `kdLonBirles`, `lonEsle`, `lonIs`).
- Sunucu olmadığı için lonca kaydı üyelerin karakter kaydındadır (`P.lon`), odada birleşir. Kasa ve sayaçlar yalnız artan sayılardır; depo eşyası kimliğiyle bir kez alınır. Birden çok üyeli loncada çekme yalnız ortak odada yapılır. Sunucuya geçince kayıt sunucuya taşınacak.
- `src/game_lonca.js`: pencere, arma, depo, görev, savaş, isim üstü arma, büyük haritada grup. `kdAtLider` bağlandı.
- PvP Lonca modu lonca adını boş okuyordu, düzeltildi.
- Tarayıcıda tek oyuncuyla denendi: kurma, kasa, depo, pencereler, lider atı. İki gerçek oyuncu arasında denenmedi; iki ve daha çok üyeli kurallar testlerle doğrulandı.

## 2026.12.30.270 — At sistemi
## 270 · At sistemi (30.12.2026)
- `src/game_at.js`: yoldaş at (çağır, takip, dinlenme, geri gönder), anında biniş ve iniş (kullanıcı ara animasyon istemedi), At Madalyonu, görev, tecrübe, eğitim, Atım penceresi, ağ görünümü, Oyun Dengesi · At Sistemi sekmesi.
- Model kullanıcının Meshy atı; koşumlar `tools/at` ile üretildi (k1–k6, kl). `kl` ve koyu renk lonca lideri içindir, `kdAtLider` lonca sistemiyle bağlanacak.
- Yerelde tarayıcıda denendi: çağırma, takip, anında biniş/iniş, koşu, altı kademe, pencere, ahır. Denenmedi: iki gerçek oyuncu arasında görünüm, gerçek ekran kartında FPS.

## 2026.12.30.269 — Canavarlar daha kolay, etkinlikler daha bol
- Can tablosu `denge_veri.js` ve `oyun/sohbet.js` `KD_CAN` (aynı sayılar). `KD_DENGE_SURUM=2`: kayıtlı ayarlarda yalnız `can` tablosu yenilenir.
- Hesap (yarı donanım, tek hedef): Sv. 10 +3 silah 9-10 vuruş, Sv. 30 +5 11, Sv. 50 +5 17. Oynanışta ölçülmedi.
- `kdEvSandik`: etkinlik eşya oranı Kor Taşı ve patronda fazladan sandık olur; sandık içi yüzdeler değişmez.

## 2026.12.30.268 — Kaldığın yerden devam ve her açılışta giriş
- Yelkor konumu `P.yer` (`game_cls.js`: `kdYerYaz`, `kdYerOku`). 268 öncesi kayıtlarda `P.x/P.z` kullanılır. Ölüyken ve eski zindandayken konum tutulmaz.
- `kdGiris` giriş sürerken `skLast/ayLast/znLast` silinmesini engeller; en dış sarmalayıcı `game_arayuz.js` sonunda kalmalı.
- Açılışta otomatik giriş yok. Oyunun kendi yenilemesi (güncelleme, grafik ayarı) `kd_devam` ile 2 dakika içinde şifresiz sürer.
- Denenen: tarayıcıda kayıt, giriş, sayfayı kapatıp açma ve yeniden giriş; Yelkor, Sakura, Ayaz, Örümcek Zindanı. Bütün testler. KorDiyar.exe penceresinde denenmedi.

## 2026.12.30.267 — Malzeme ikonları gerçekçi ve HD
- 266'da kapsam dışı değişen ekipman, ruh taşı, pasif beceri, balıkçılık, pazar ve kader ikonları ile +0…+9 simge parlaklığı 265'teki haline alındı.
- `mz_*` malzeme ikonları 256 px; kaynak `tools/ikon3d/malzeme.py` ve `ozel.py`. Sandıklar (`sn_*`) 266'daki gibi.
- Denenen: tarayıcıda çanta görünümü, bütün testler.

## 2026.12.30.266 — Yeni denge, bölge malzemeleri ve HD ikonlar
- Merkezî denge verisi `src/denge_veri.js` (`KD_DENGE_VARS`, erişim `kdDn()`), sandık/malzeme/ganimet `src/game_ganimet.js`, yönetim sekmesi OYUN DENGESİ `src/game_denge_panel.js`. Eski ayarlar `kut_cfg_yedek_265` içine yedeklenir.
- Efsun Ekleme (`add`) ve Efsun Değiştirme (`change`) `KD_YASAK` ile bütün ganimetlerde kapalı; yalnız yönetici verebilir.
- İkonlar `tools/ikon3d` (Blender Cycles, `python3 uret.py <modul> <klasör>` sonra `paketle.py`); 192 px webp. SVG malzeme, sandık ve ruh taşı çizimleri kaldırıldı.
- Seviye 55 ve üstü canavar canı, şartnamedeki tablodan bilerek düşük tutuldu (dövüş çok uzuyordu).
- Denenen: tarayıcıda (yazılım çizimi) başlangıç paketi, geliştirme, ganimet çekilişi, sandık, Kor Taşı bilgi paneli, elit adı ve canı, binek aralığı, çanta ikonları. Bütün testler.
- Denenmeyen: gerçek ekran kartında FPS, iki gerçek oyuncu, uzun oynanış, elitin 3D görünüşü, PvP dengesi. Tecrübe süreleri hesaptır, ölçüm değildir. Yerel kayıt sistemi sunucu güvenliği sağlamaz.

## 2026.12.29.265 — Yelkor yeniden doğdu: gökyüzü, ırmak, orman ve Şafak Sırtı
- Modüller: `game_gok.js` (gök haritası; yarım küre dokusu 48 dilimde yenilenir, gök ve ırmak aynı haritayı okur), `game_su.js` (`uKanal`: derinlik, engel köpüğü, akış sapması), `game_orman.js` (arazi parçaları, uzak ağaç kartı, yeni türler, karşı yamaç şelalesi), `game_safak.js` (meydan, güvenli alan, sinematik, gece ve su dumanı noktaları).
- `yelkor_terrain.js`: `YELKOR_SAFAK`, `YELKOR_KAYNAK`, dış sırt 190 m'den yaklaşık 95-175 m'ye indi (yürüme sınırı 620 aynı).
- Ekran uzayı yansıması yalnız HD detay ve ışık efektleri açıkken; Düşük ayarda gök kubbeye çizilir.
- Canavar: `KD_PATIKA` 48 küme, kamp 8-19; seviyeler `KD_HERDS[0]` ile hem oyunda hem `oyun/sohbet.js` içinde.
- `P.safak`: yeni karakterde 1, ilk girişten sonra 0. Eski kayıtlarda yoktur, etkilenmez.
- Denenen: tarayıcıda (yazılım çizimi) sabah, öğle, akşam, gece, yağmur; Düşük, Orta, Yüksek; sinematik; envanter. Bütün testler geçti.
- Denenmedi: gerçek ekran kartında FPS, Ultra ayar, iki gerçek oyuncu. Karakter suya giremediği için ayak çevresi su halkası yok.

## 2026.12.29.264 — Binekte belden eğilerek vuruş
- `game_binek_savas.js`: yeni el, gövde ve bilek eğrileri; kalça-boyun ölçüsünde yana eğim 26-29° (ninja 32°), omuz inişi 16-17 cm. Eğilme derinliği (`KD_BV_BOY`) kalçanın gerçek yüksekliğinden, silahın ölçülen iniş payından ve hedef boyundan hesaplanır; ağ paketinde aynı alanla gider.\n- Saç hatasının nedeni: yerdeki ikincil hareket altı kemiğe aynı açıyı ekliyordu, yüksek hızda 120° üstünde birikiyordu. Binekte `kdSacBinek` yay-sönüm zinciri çalışır, yerdeki hareket değişmedi.\n- Kara Büyücü'nün binek vuruşu, ninja yayı ve yerdeki kombolar değişmedi.\n- Öne eğim kalça-boyun ölçüsünde 5-8° kaldı (göğüste daha fazla). Denenmedi: gerçek ekran kartında FPS, iki gerçek oyuncu arasında görünüm.

## 2026.12.29.263 — Envanter, binek yuvası ve ticaret
- Yeni modül `game_envanter.js` (`P.canta` hücre yerleri, `P.binek` kuşanılı binek), `game_isilti_veri.js`; tek boyut kaynağı `kdCellSpan`. `wBinek` penceresi ve B tuşu kaldırıldı.
- Parlama neden sönmüştü: 197. sürüm (052009c) yıldız sayısını, boyunu ve gücünü düşürmüştü. 177 değerleri geri alındı; renk eşyanın tonunda kalır. İlgili test sayıları buna göre güncellendi.
- Simge araçları: `tools/ekipman/simge_yuva.py`, `tools/ikon/netlestir.py` (özgün dosyada bir kez çalıştırılır), `tools/ikon/isilti_nokta.py`.
- Ticaret teklifi 6 × 4 kutu; karşı taraf eski sürümdeyse 12 eşyada durur.
- Olta listede yoktu, üç kutu olarak kaldı.
- Tarayıcıda gerçek fareyle denendi: taşıma, sayfa değiştirme, kuşanma, binme, bırakma, silme, ticarete sürükleme.
- Denenmedi: gerçek ekran kartında FPS, iki gerçek oyuncu arasında ticaret ve binek görünümü.

## 2026.12.29.262 — Binek üzerinde kesintisiz kılıç
- Yeni modül `game_binek_savas.js`; eski `KD_MOUNT_CUTS/kdMountedCut/kdRideBeat` kaldırıldı. Kapalı iki evreli eğriler, eklem açılı bilek, menteşe dirsek (`kdBvDirsek`), eylemsizlik geçişi.
- Ölçüm (tarayıcı, 60 kare/sn): sağ ön kol kare başına en çok 22°, bilek en çok 49°, çift elde sol avuç saptan en çok 5 cm sapar. Hasar kesiş başına bir kez; tempo 0,51 sn (kılıç).
- 7 binekte duruş ve temas pozu görüntüyle denetlendi. Referans videolar mesajda yoktu; yazılı kare tarifleri esas alındı.
- Denenmedi: gerçek ekran kartında FPS, iki gerçek istemci arasında görünüm.

## 2026.12.29.261 — Dehşet düzeltmesi
- Kök neden: `actor.once` 1,25 sn'den uzun klipleri hızlandırıyordu; Dehşet (1,55 sn) klibi 1,24 kat hızlı oynarken etki zamanlayıcısı gerçek sürede (0,85 sn) kalıyordu. `kdFlowFree` 0,79 sn'de serbest bırakınca Space/sıradaki beceri klibi değiştiriyor, `ok()` düşüyor ve etki hiç açılmıyordu.
- Düzeltme: `kdBsCast` klipleri hızlandırmadan muaf. Asa modeli yenilenirse beceri iptal olmaz.
- Tarayıcıda denendi: dururken, Space basılı, yürürken, Dehşet→Zırh zinciri; hepsinde `bsDehset` açıldı.

## 2026.12.29.260 — Dehşet yeniden doğdu, Ay Işığı'nın kolu açıldı
- `src/game_bs_dehset.js`: havuz (araziye serilen örgü), yükselen hale (ışın-silindir taraması, 4-10 adım), kor, ruhsal alev, yumuşak yüz. Yüz ayrı model: `ruh_yuz*` (`tools/ruh/kafa.py`); Büyülü Zırh'ın koruyucu ruhu `ruh_kafa*` ile aynı kaldı.
- Etki anı 0,853 sn ve hareket 1,55 sn değişmedi. Ömür `P.fx.bsDehset`.
- Ay Işığı sol kol: `kdNaturalGait` içinde (`acik`), kabarık etekli kademe 10 için `KD_AY_ETEK` ek düzeltmesi (`game_ay_el.js`).
- Doğrulandı (düşük ayar): dört kademe, hazırlık, bitiş, üç güçlendirme birlikte, gece; 14 zırhın hepsinde kol.
- Denenmedi: gerçek kartta FPS, yüksek ayar, iki istemci, dik yamaç ve merdiven. Kademe 12'nin geniş kol ağzı eli yer yer örter.

## 2026.12.29.259 — Saldırı+ büyüsü artık sol elde
- `src/game_ay_el.js`: sol avuçta hacim taraması (kart içinde 5-13 adım), ortak gürültü ve kademe renkleri `game_bs_ruh.js`'ten. Ömür yalnız `P.fx.aySaldiri`'dan okunur; ek ağ iletisi, ışık ve sayaç yok.
- Hareket süresi 1,18 sn ve etki anı 0,56 sn korunur; yalnız pozlar değişti. `game_ay_fx.js`'teki eski bilek halkası, çan ışığı ve bilek kurdelesi Saldırı+ için kaldırıldı.
- Doğrulandı (düşük ayar): dört kademe, yan/arka, gündüz/gece, hazırlık, çan saldırısı, bitiş, yenilemede çoğalmama. Birim testi: koşu hızında elden ayrılmama, ölümde temizlenme.
- Denenmedi: gerçek kartta FPS, binek üstü, iki gerçek istemci, yüksek ayar. Referans görseli iletide yoktu.

## 2026.12.29.258 — Büyülü Silah Ustası efektleri ve tecrübe küreleri
- Tek kaynak: `kaynak/docs/buyulu-silah-ruh-258.md`. Yeni modüller `src/game_bs_ruh.js`, `src/game_kure.js`.
- 256'nın kuralları korunur: iki yolda da yalnız asa, tek koruyucu ruh, dört saniyede bir tur.
- Doğrulandı: dört kademe, hazırlık, koşu, atış, darbe, bitiş, akşam/gece/yağmur (düşük ve orta ayar); iki istemcide görünme, geç katılma, ölüm, ayrılma; küreler 1366×768, 1600×900, 1920×1080, 2560×1440, 3440×1440.
- Ölçülmedi: gerçek ekran kartında FPS, yüksek ayarda görüntü, 10-20 büyücü yan yana. Metin2 GIF'leri açılamadı; yalnız metin açıklamaları okundu.

## 2026.12.29.257 — Yeni klasik arayüz
- Ayrıntı: `kaynak/docs/arayuz-257.md`. Görünüş `kaynak/arayuz.css`, davranış `kaynak/src/game_arayuz.js`, parçalar `kaynak/tools/arayuz`.
- Gerçek fare ve klavyeyle denendi (1920×1080, düşük kalite, yazılımsal çizici): giyme, sürükleme, iksir, kısayol, dükkân, depo, sohbet, ESC sırası, ayarların saklanması ve geri alınması, binek, harita. Görüntü 1366×768 ve 3840×2160'ta da kontrol edildi.
- Denenmedi: ekran kartında FPS, iki gerçek oyuncu arasında ticaret, grup paneli, patron levhası.

## 2026.12.29.255 — Yelkor kapıları ve yer döşemesi
- Döşeme araziyle birebir aynı yükseklikteydi (yaklaşık 4.400 m²); `KD_DOSEME_PAY` ile 1,2 cm kaldırıldı, meydan plakalarının altında kalır.
- Kapı geçidindeki kemer taşları duvarla aynı düzlemdeydi, 4 cm öne alındı. Orta geçidin kanatları kaldırıldı, çarpışma kutusu buna göre daraltıldı.
- Üst üste binen yüzeyler oyun içinde üçgen taramasıyla ölçüldü: döşeme-arazi ve kapı taşı-duvar çakışması sıfır. Fiziksel ekran kartında bakılmadı.

## 2026.12.29.250 — Kara Büyücü'nün ikinci yolu: Büyülü Silah Ustası
- Yeni yol `mag_silah`; `mag_element` değişmedi, `mag_karanlik` uykuda kaldı. Ayrıntı ve denge farkları: `kaynak/docs/buyulu-silah-250.md`.
- Dosyalar: `game_bs_hareket.js`, `game_bs.js`, `game_bs_fx.js`; diğer dosyalarda yalnız küçük bağlantılar.
- Sınama: birim ve gerçek iskelet testleri, oyun içi 30/60/120 kare, iki istemci (görünüm, PvP, can emme, yansıtma, çözme). Ekran kartında FPS, düello ve üç kişilik grup ölçülmedi.

## 2026.12.28.245 — Ay Işığı: Ejderha Gücü ve İyileştirme
- İki yol, on iki beceri: `src/game_ay.js`, `src/game_ay_hareket.js`, `src/game_ay_fx.js`. Sayılar ve yetki kuralları `kaynak/docs/ay-isigi-245.md` içinde.
- Eski `spi_ilahi` tanımı yalnız kayıt taşımak için duruyor; `kdAyGoc` bir kez çalışır, eski hâli `kdAyArsiv`e yazar.
- Kutsama artık bütün hasarı değil, yalnız yakın dövüşteki normal vuruşu azaltır. Yansıtma tek kez döner. hurtMe, PvP ve düello `kdAyAlinan` kapısından geçer.
- Oyun içinde denendi (swiftshader, düşük ayar): on iki beceri, isabet sayısı, zincir, alan sınırı, yanık, şifa, yarıda kesme, yol değiştirme, ölüm, 30/60/120 kare hızı. İki istemcide destek, uzaktan görünüm, PvP ve yansıtma denendi.
- Doğrulanmadı: fiziksel ekran kartında FPS, yüksek ayarda görüntü, gerçek grup (parti) ile üç ve daha çok oyuncu, düelloda Yansıtma, bağlantı kopup geri gelme.

## 2026.12.27.237 — Yakın dövüşte canavar hamlesi

- Genel yakın dövüş saldırıları, yakın dövüşçü haydutlar ve normal zindan örümcekleri artık saldırı başında yön seçip gerçek konumlarından öne adım atıyor. Hareketin mesafesi modele göre sınırlı. Hasar işaretinde yön, mesafe, engel ve saldırının hâlâ geçerli olması denetleniyor. İsabette küçük kıvılcım, orta ve yüksek ayarlarda yakında kalkış tozu var. Hasar katsayıları ve saldırı saatleri korunuyor.
- Özel kılıç dişli saldırısı, oklar, örümcek tükürüğü ve bossların özel hareketleri eski yollarında kalıyor. İkinci vuruşu olan haydutlar son darbeden sonra geri adım atıyor. Başka oyuncudan konum alan canavara ikinci yerel hamle uygulanmıyor.
- Yelkor’da Kızıl Tilki atk1, aynı deneme noktası ve kamera, 900×540 düşük, Chromium yazılım çizimi. Başlangıç uzaklığı 2,252 m. 0,22 s isabetinde eski uzaklık 2,252 m, yeni uzaklık 0,910 m. Hava ve çevredeki diğer yaratıklar sabitlenmedi. Temas, engel, yana kaçış, kesilme ve farklı zaman adımları için impact-feedback.test.cjs kullanılır. Çok oyunculu gecikme ve fiziksel GPU doğrulanmadı.

## 2026.12.27.236 — Zihinsel Savaşçı efektleri

- Demir İrade, Yer Sarsıntısı, Dağ Yaran, Ruh Parçalayan ve Kıyamet Mührü artık Üç Yönlü Kesme ile aynı kademe renklerini ve ışık gücünü kullanıyor. Sedef, buz mavisi, güneş altını ve kızıl turuncu sırası korunuyor.
- Eski Yer Sarsıntısı görüntüsünde düz sarı ışınlar ve turkuaz merkez baskındı. Yer dalgaları yumuşatıldı, silah izi ve enerji kenarları kademeye bağlandı. 234'teki animasyonlar, temas anları, hasar ve ses değişmedi.
- Karşılaştırma için Yelkor'da çift el silahıyla Yer Sarsıntısı'nı Perfect Master, Ruh Parçalayan'ı Grand Master olarak kullan. Ayrıntılar GRAPHICS.md içinde. Önceki görünüm için 235'teki game_zihin.js ile eşleşen testi birlikte geri al.

## 2026.12.27.235 — Yelkor dükkânları ve süreli tezgâhlar

- Silahçı, zırhçı ve tüccarda kategori seçimi, sol raf ve sağ çanta (800 pikselden itibaren), toplam fiyat ve kalan akçe onayı. Çantadan rafa ekipman bırakınca satış onayı açılır. Ctrl + tık ile ayrı model üzerinde silah ve zırh denemesi yapılır. Yönetimde Dükkânlar sekmesi yerel fiyatları ve görünürlüğü değiştirir. Binek fiyatı kendi sisteminde kalır.
- Geliştirme odasında isimli süreli ilanlar, fiyat filtresi, sıralama ve Han akçesiyle unvan mührü alımı. Sunucu fiyatı ve süreyi doğrular. Çantadaki yerel ekipman ile Han kayıtları ayrı kalır. Kurulum kaynak/docs/han-233.md içinde.
- Silahçı Kerem 1366×768 düşük ayarda yazılımsal Chromium ile karşılaştırıldı. Eski orta pencere yerine iki yanda paneller, ortada Demir Kılıç önizlemesi görüldü. Donanım FPS ve tüm sınıf kombinasyonları doğrulanmadı.

## 2026.12.27.234 — Zihinsel Savaşçı: yeni beceri hareketleri ve efektleri
- **234 (27.12.2026) Zihinsel Savaşçı becerileri yeniden yapıldı:** Beş beceri var; Gök Darbesi kaldırıldı. `kdZihinBes` (`src/game_spec.js`) eski kaydı bir kez taşır: puanı, taşı ve kullanılan kitabın karşılığını geri verir, arkadaki becerileri bir yuva öne kaydırır.
- Hareketler `KD_CE_M` tablosunda; yeni `B`, `T`, `S` kanalları `docs/weapon-rig.md` içinde anlatılır. 231'de Demir İrade kollarını oyunda sonradan kaldıran ek kaldırıldı, hareket artık klibin içinde.
- Efekt renkleri `KD_ZH_RENK` (beceri × kademe), yoğunluk ortak `KD_SAVAS_KADEME`. Yer katmanları tek ızgarada, tek gölgelendiricide. Programlar yükleme ekranında derlenir (`kdSavasIsit`). 24 m'den uzakta ikinci katman ve parçacık, 70 m'den sonra hiçbir şey çizilmez.
- Dağ Yaran'ın üç patlaması 0/130/260 ms; her düşman en yakın patlamada bir kez hasar alır. Ruh Parçalayan sıradan düşmanı yere düşürür. Hasar çarpanları, menzil ve bekleme değişmedi.
- Beceri simgeleri 48–52. satır; kabartmalar `tools/ikon/figur`, çizim `tools/ikon/yetenek.py`. Sesler `tools/ses_cift.py`.
- `game_vurus.js` ayak kilidi: çift el becerisi başlarken önceki klibin basış noktası bırakılır.
- Ölçülen (yazılım ekran kartı, gerçek FPS değil): bir beceride en çok 12 efekt nesnesi; 12 tur sonunda efekt birikmedi; iki istemcide beş beceri ve PvP hasarı görüldü.

## 2026.12.27.232 — Karakter seçiminde sınıf gösterileri

- Savaşçı savuruş ve kor serpintisi, Ninja ardışık turkuaz kesişler, Kara Büyücü avuca akan mor sarmal, Ay Işığı sedef hilal ve dalgalar kullanır. Çift elde iki avuç aynı sapı izler. Seçimi yinelemek gösteriyi yeniden başlatır.
- Yalnızca menüde çalışan efektler tek geometriyi paylaşır. Azaltılmış harekette yakınlaşma kapanır. Dünya savaş olayları, hasar ve ekipman istatistikleri değişmez.
- Çift el için 85 örnekte avuç aralığı 34 cm, en düşük uç yüksekliği 16 cm ölçüldü. Fiziksel GPU performansı doğrulanmadı.

## 2026.12.27.230 — Savaşçı: çift el silah ve Zihinsel Savaşçı
- **230 (27.12.2026) Çift el silah ve Zihinsel Savaşçı:** Savaşçının ikinci yolu `war_zihin` (`src/game_zihin.js`), silah ailesi `gearClass:'war'+yay:1` (`src/game_cift_el.js`). Tutuş klipleri açılışta iki avuç sapın üstünde kalacak şekilde çözülür; `tests/cift-lab.mjs` ölçer. Yeni klip ya da silah eklenince `node --test tests/cift-el-zihinsel.test.mjs` çalıştır.
- Yol `P.warDal` ile seçilir (yoksa kılıç yolu). Kademeler `P.ss[yol]`, kısayollar `P.warQuick`, beceri beklemeleri `P.warCd` içinde ayrı durur. Geçiş ücretsizdir; savaşta, düelloda, beceri sırasında ve ölüyken kapalıdır.
- Bütün beceri görünüşleri tek `kdCeFx(ad, kademe, …)` çağrısından geçer ve `kdWrap` ile diğer oyunculara gider. Kademe rengi `kdSkillRank`, yoğunluk `KD_SAVAS_KADEME`.
- 14 silah `tools/ekipman/silah_cift.py`, simgeleri `simge_cift.py`; beceri simgeleri 48–53. satır; sesler `tools/ses_cift.py`. `KD_CE_META`, üreticinin yazdığı `cift.json` ile aynı olmalı.
- Ölçülen (yazılım ekran kartı, gerçek FPS değil): çift el tek hedefte kılıcın %95–100'ü hasar verir; vuruş aralığı 30/60/120 karede .653/.638/.638 sn; 12 tur beceri sonunda sahne ve geometri sayısı artmadı; iki istemcide duruş, kombo, altı beceri, silah değişimi ve PvP hasarı görüldü.
- Sv. 5 ve Sv. 10 eşya kademesi yok; Yaban Baltası bu yüzden yapılmadı, Kır Demiri Sv. 8 kademesinde. Beş ve altı vuruşlu kombo yapılmadı.

## 2026.12.27.229 — Hedefte ganimet listesi

- Canavar, elit, Kor taşı ve patronun can çubuğundaki ? simgesiyle liste açılır. Adlar ve görseller envanterden gelir. Oranlar deneme başına temel grup şansıdır. Kişisel bonuslar ve telafi sayacı sonucu değiştirebilir.
- Açık liste etkin CFG.loot ayarını ve özel kaynakları izler. Yönetim → Ganimet bölümüne elit tablosu eklendi. Önizleme gerçek ganimet üretmez. Yerel ayarların başka istemcilere dağıtımı eklenmedi.
- 1366×768 Chromium arayüz testinde yaratık, mühür, patron ve yönetim alanı değişimi kontrol edildi. Donanım FPS ve çok oyunculu oturum doğrulanmadı.

## 2026.12.27.228 — Ninja ters tutuşla kesiş

- Çift hançer normal saldırılarında el kesişe önderlik eder. Sağ ve sol yatay kesişten sonra eller makas gibi kapanır, son darbede iki yana açılır. Tepeden kaldırma kaldırıldı. Beceri, yay, yürüyüş, hasar ve temas saatleri korunur.
- Önceki testler ileri bakan uç istiyordu. Yeni test her vuruşta 97 örnekte uç yönünü, el yüksekliğini ve 46 cm temsili bıçak eksenlerinin açıklığını ölçer. Gerçek Ninja ve nin_h6 ile sabit kamerada 28 poz incelendi. Canlı çok oyunculu oturum ve fiziksel GPU performansı doğrulanmadı.

## 2026.12.27.227 — Ninja çift hançer düz vuruşları

- İlk kesiş bel hizasından başlar. İkinci kesiş yüzün altından geçer. Üçüncüde iki kol daha az açılır. Tepeden bitiriş onaylı tutuşa döner.
- Sol ön kolun 2 → 3 bağlantısındaki 35° farkı gidermek için klip üretiminde önceki son kol pozu devralınır. Toparlanma aynı kareden başlar. Yumuşatma yalnız klip üretiminde yapılır. Yürüyüş, kabza, yay, beceriler, temas zamanı ve hasar korunur.
- 39 hedefli test geçti. Ninja ve nin_h6 ile sabit kamerada her sürüm için 28 poz karşılaştırıldı. Canlı çok oyunculu oturum ve donanım FPS ölçümü doğrulanmadı.

## 2026.12.27.226 — Portreli can ve mana göstergesi

- Yeni ve Klasik görünümde sol üstte sınıf portresi, kırmızı can ve mavi mana çubukları ile seviye madalyonu yer alır. Mevcut deneyim küresi korunur. PvP düğmesi portrenin altına taşındı.
- Portre, oyunun sınıf modelinden ayrı ışıkla bir kez çizilir ve sınıfa göre önbelleğe alınır. Kuşanılan eşyaları göstermez. Çerçeve ve kor ayrıntıları özgün CSS/SVG çizimidir. Yeni dış varlık yok.
- Dört model tarayıcıda ayrı arayüz sahnesinde incelendi. Karşılaştırma görselindeki değerler örnektir. Gerçek ekran kartı performansı ve canlı oturum doğrulanmadı.

## 2026.12.27.225 — Eyerde kılıç tutuşu

- Savaşçının dördüncü kesişinde ön kol ile kılıç doğrultusu çakışırken avuç ters dönebiliyordu. Dönüş artık ön koldan geliyor. Bekleme ve kesiş aynı kabza tutuşunu kullanıyor. Sağ ve sol vuruş sırası, hasar ve süre değişmedi.
- Gerçek Savaşçı iskeletinde her kesiş için 99 örnek kontrol ediliyor. Dördüncü kesişte ardışık örneklerin en büyük yerel bilek açı farkı 158°’den 1,3°’ye indi. Eyerli Eşek üzerinde dört kesiş tarayıcıda incelendi. Canlı çok oyunculu test yapılmadı.

## 2026.12.27.224 — Eyerde sağ ve sol kesişler

- Eyerli Eşek düz koşarken boyun ve leğen kemiği arasındaki eksen yaklaşık −10° ile +13° arasında salınıyordu. Gövdeyi eyer etrafında dengeledik. 60 adım/sn örneğinde başın yatay hareket aralığı 59 cm’den 9,5 cm’ye düştü. Oyuncu rotası ve binek hızı değişmedi.
- Kılıçlı Savaşçı sağ, sol, sağ, sol kesiyor. Binici belden eğiliyor, boş el eyerin önünde kalıyor. İkinci ve son kesişte kılıç boynun üzerinden geri alınıyor. Hançer ve çan yakın saldırılarında yalnız gövde desteği eklendi. Yay, büyü ve yaya saldırı pozları korunuyor.
- Kombo sırası ve temas işareti mevcut animasyon olayına eklendi. Menzil, hasar, bekleme ve hareket hâlinde saldırı kuralları aynı.
- Araştırma: https://bop.unibe.ch/apd/article/download/7130/10230/27265 (atlı kılıç yönleri). Pozlar oyun iskeletinde özgün üretildi.
- Test: mount-rig ve weapon-rig, 12 kontrol. Chromium yazılım WebGL ile Savaşçı + Eyerli Eşek dört temas karesi. Fiziksel GPU, canlı iki istemci ve bütün kostümlerde çakışma doğrulanmadı.

## 2026.12.26.223 — Kılıç Çevirme ışığı

- Hedef, hareket ve hasarı değiştirmeden Master ve üstünde Hamle ve Öfke ile aynı kademe ölçeğinde, kılıca bağlı dolgun bir iz elde etmek.
- Üç Yönlü Kesme ile aynı renk tablosundan gelen mavi, güneş altını ve kızıl-turuncu katmanlar kılıç hızındaki kısa düşüşlerde yumuşayarak söner. Yakında uçta bir ışık vurgusu oluşur. Grand Master ve Perfect Master üç kez parçacık saçar. Perfect Master ilk savuruşta ek korlar yayar. Düşük ayarda Grand Master zemin izi korunur. Uzakta süs parçacıkları üretilmez.
- 222'de 120 adım/sn denemesinde 132 satırlık iz alanı doldu. Kapasite 208'e çıktı. Mevcut shader ve beş katman sınırı korundu.
- Kontrol: tests/spin-fx-223.test.cjs, savasci-219 ve war-duel-218. Chromium yazılım çiziminde gerçek Savaşçı ve başlangıç kılıcıyla sabit açıda karşılaştırıldı. Kalabalık meydan, fiziksel GPU ve ağ doğrulanmadı.

## 2026.12.26.222 — Ninja: yeni hançer, yay ve zırh setleri
- **222 (26.12.2026) Ninja ekipman yenilemesi:** 14 hançer + 14 yay + 14 zırh (`tools/ekipman/nin_set.py`, `silah_nin2.py`, `zirh_nin2.py`), 42 simge (`simge_nin.py`), 14 set ailesi (`src/game_ninja_set.js`, yalnız görünüş). Hançer becerileri ters tutuşta (`kdReverse`). Eşya kimliği, kademe, fiyat, hasar, savunma, menzil ve süreler değişmedi; yalnız görünen adlar aile adını aldı.
- Sv. 10 için oyunda eşya kademesi yok; bu yüzden "Kızıl Pençe" yapılmadı. Sv. 5 teması Sv. 8 kademesinde.
- Ölçüm: zırhlar 34–59 bin üçgenden 27–52 bine indi, çizim çağrısı parça başına yine 1. Işık dokusu her parçada bir doku ekler. Gerçek ekran kartında FPS ölçülmedi.

## 2026.12.26.221 — Ninja çift bıçak yenilendi
- Ters tutuş her yerde aynı (kdReverse); yalnız beceri klipleri kendi düz tutuşuna geçer.
- KD_NIN_DURUS r/d, KD_NIN_AGIZ kullanıcının referans fotoğraflarına göre. Kayıtlı poz anahtarı kut_nin_poz4.
- kdNinTablo dört vuruş; kdEl kesen eli, kdIz iz aralığını taşır. İzi kdNinIz çizer, öteki oyuncularda da görünür.
- Vuruş süresi .36'dan .44'e, çarpan .587'den .717'ye: saniyelik hasar aynı.
- Yay ve silahsız klipler sayısal karşılaştırmada birebir aynı kaldı.
- İki istemcide duruş, koşu, kombo, PvP hasarı ve düşme görüldü. Gerçek FPS ölçülmedi.

## 2026.12.26.220 — Kara Büyücü baştan yenilendi

- `src/game_karabuyu.js`: beceri değerleri (`kdAtesStats`, `kdKorumaStats`, `kdYavasSans`), altı hareket (`KD_MAGIC_MOVES` + `ek` kanalı), yörünge (`kdAtesYol`), koruma kabuğu, mermiler, alev duvarı, otomatik saldırı (`kdAtesHedef`), hasar paylaşımı (`kdKorumaPay`).
- Kayıt: ilk beş yuvanın kimliği aynı (karakure=Karanlık Taş, buzmizrak=Hayalet Vuruşu, golgepence=Karanlık Vuruş, alevdarbe=Alev Vuruşu, runhalka=Karanlık Koruma). Altıncı yuva `ateshayalet`, 1. seviyeden başlar. Liste sırası `KD_ACT_SIRA.mag_element`.
- Çizim: bütün oyuncuların ateşi tek nokta kümesi, koruması iki örnekli çizim. 50 büyücülük yükte çizim çağrısı artmadı, işlemci süresi ölçüm oynaklığı içinde kaldı.
- Ağ: yalnız süre ve kademe gider (`kdLook`), yörünge her istemcide hesaplanır. Hasar, mana ve hedef seçimi önceki sistem gibi oyuncunun istemcisinde; tam sunucu doğrulaması YOK.
- Saniyelik SP değerleri .35 ile ölçeklendi. Isı dalgalanması (ekran kırılması) performans için yapılmadı.
- Doğrulandı: 24 görünüm, ikinci oyuncunun ekranı, 4 sn saldırı, 900 hasar = 600 HP + 75 SP, ölümde ve çıkışta temizlik, `tests/karabuyu-220.test.cjs`.
- Doğrulanmadı: gerçek ekran kartında FPS, seslerin kulakla uyumu, gerçek iki oyuncuyla düello.

## 2026.12.26.219 — Savaşçı becerileri yenilendi

- `src/game_savasci.js`: ortak kademe tablosu (`KD_SAVAS_KADEME`), Öfke hareketi/patlaması/aurası, `kdDonus` (kılıç yolunu bir kez kaydedip 2–5 katman okutur), Hamle koşusu ve teması.
- Kayıt düzeni aynı: beceri indeksleri, kimlikler (`kiyamet` = Hamle) ve kitaplar değişmedi; yalnız liste sırası `KD_ACT_SIRA`. Hazır kısayol çubukları değişmez.
- Hasar, bekleme ve MP değerleri değişmedi. Hamle menzili 12 m oldu, normal yaratıkları 0,7–1,35 m iter.
- Dönüş isabeti kılıcın o anki yönünden hesaplanır (`KD_WSK_MOVES.spin.iki`: iki elle tutuş).
- Doğrulandı: dört kademede ekran görüntüsü, ikinci oyuncunun ekranı (Öfke, dönüş, Hamle patlaması), yeni gölgelendirici derlenmediği, `tests/savasci-219.test.cjs`.
- Doğrulanmadı: gerçek ekran kartında FPS, seslerin kulakla uyumu, kullanıcının referans görselleri (ulaşmadı).

## 2026.12.26.218 — Savaşçı ve düello

- Kılıç Çevirme ilk yönü koruyarak 1,15 saniyede en çok 2,5 m ilerler. Yakın hedefleri 12 ile sınırlar. Öfke eski dördüncü beceri yuvasını kullanır.
- Yelkor merkez döşemesi (−70, 30 ve 15,15 m) dışında aynı haritada mesafe şartı kaldırıldı. Çember kaldırıldı. Normal ve potsuz teklif, geri sayım, hareket süpürmesi, ölüm, rövanş ve karakter geçmişi eklendi.
- Oda sunucusu tur kimliği, konum, menzil, sıra ve sonuç kontrolleri yapar. Oda sahibi bir oyuncu olabilir. Can, hasar hesabı, pot ve süreler hâlâ istemci verisine bağlı. Tam sunucu yetkisi ve hile koruması sağlanmadı.
- Hareket ve oda testleri tests/war-duel-218.test.cjs içinde. Fiziksel GPU, yoğun savaş, uzak ağ gecikmesi ve tüm sınıfların görsel uyumu doğrulanmadı.

## 2026.12.26.217 — Yelkor ışık, hava ve Kor Taşları

216 tabanı. Gün batımında yarımküre ve yönlü ışığı aynı turuncuya çeviren kod, ikinci ışık çarpanı ve Yelkor'un üst üste renk filtreleri kaldırıldı. Güneş yönü, gök, mavi saat, sis ve yağış ortak atmosferi izler. Yağmurda tek instanced geometri, yakın çatı maskesi, ıslaklık, dalga ve rüzgâr. Kor Taşlarında Hudut/Kan, Ayaz, Kehribar/Tunç görsel aileleri. Oyun dengesi, kayıt, ağ, harita yerleşimi ve çarpışma ölçüleri korunur.

Tam köyde oyunculu karşılaştırma, GPU, FPS ve 1% low ölçümü bekliyor. PMREM statik, sis yaklaşık, çatı maskesi CITY.b tanımlarıyla sınırlı.

## 2026.12.26.216 — Yelkor demirhanesi, dükkânlar ve hava

- Başlangıç 983727ec (215, PR 64 dahil). Demirci binası hall, silahçı jade, kardan adam depo kolunda. Meydandaki usta ile dükkândaki çırak farklı konumlarda. Etkileşim, çarpışma ve kayıtlar korunur.
- Ocak karşılaştırması. Chromium SwiftShader, yüksek, 640×360, piksel oranı 1, 42° görüş, sabit ışık, aynı hall modeli, oyuncusuz ve son işlem kapalı. Kamera (-36.289,41.94,40.207) ve (-40.093,43.64,36.588). 215’te ayrı parlak toplar ve düz turuncu yüzey görülüyordu. 216’da alt yüzleri korlu opak kömürler, ağız yönünde altı kısa alev ve dört kıvılcım var. Mevcut 40 nokta ve tek ışık kullanılıyor. Yakın karede 13 → 13 çizim ve 13.793 → 13.997 üçgen. Tam köy FPS, fiziksel GPU, kalabalık ve çevrim içi oyun doğrulanmadı.
- Görsel kaynak ve geri alma. Özgün prosedürel geometri game_city3.js, kömür maskesi kdCoalBed, parçacıklar base_pre.js içindeki kdHearthPoints ve buildFire/tickFire. Ocak değişikliklerini birlikte geri al. Sundurma ve sandıklar kdShopFront, sıkıştırılmış kar kdWinterShop. Var olan dokular kullanıldı, yeni harici varlık yok.
- Hava ayrı olarak game_hd.js ve game_yelkor_life.js içinde. Açık havada ıslaklık sıfıra iner. Mimari ahşap su birikintisi maskesinden muaftır. Bulut güneş parlamasını azaltır. Şimşek mevcut aydınlatmaya göre sönerek biter, azaltılmış hareket tercihinde devre dışıdır. Demircinin baş dönüşü kdVillageMotion içinde ayrı olarak geri alınabilir. Yeni tam ekran geçiş veya gölge haritası eklenmedi.

## 2026.12.26.215 — Muhtar Tolun ve Ninja hançerleri

- Yüksek ayarda aynı model ve kamerayla yapılan WebGL denemesinde Muhtar iskeleti çalışırken HD yüzey ve kaş efekti kdSkin adında çakışıyordu. Kaş maskesi artık ayrı bir ad kullanıyor. Aynı gölgelendiriciyi Depocu ve Tüccar da kullanıyor. SwiftShader denemesinde önce boş kare ve 1282 hatası, sonra iki ayrı bekleme pozunda görünür model ve sıfır hata kaydedildi. Tam köy rotası ve fiziksel GPU doğrulanmadı.
- Ninja çift hançer düz saldırısında iki alçalan, iki yükselen ve iki derin çapraz kesiş var. Bel dönüşü eli hazırlıyor, el alttan kendi yanına çekiliyor. Altı temas zamanı, yay, beceriler ve yürüyüş korundu. Gerçek iskelet testinde ayrım, hedef geçişi ve dönüş denetlendi.

## 2026.12.26.214 — Yelkor bakışları, ışık ve vuruş doğrulaması

Başlangıç e02e99c3 (213). Ayrı kontroller ve geri alma noktaları:

- Karakter seçimi ve Muhtar Tolun. Yeni karakterin boş bölge alanı seçim ekranında Kut Köyü yazıyordu. Kayıtlı konumu koruyarak varsayılanı Yelkor yaptık. Muhtarın 60° yanında 5,99 / 6,01 m arasında bakış hedefi yaklaşık 19° ile 0° arasında değişiyordu. Muhtara özel 6 / 6,6 m eşikleri, kısa gecikme ve 4° altı dönüş uygulandı. Ninja seçiminde tek yüz ağı ve iki göz bölgesinde hareket saptandı. Yüz deformasyonu değiştirilmedi.
- HD ışık. Huzme gücü 0 ile 0,01 arasındayken huzme çizilmiyor fakat bulanık parlama dokusu ışık olarak tekrar okunuyordu. Bu aralıkta katkı sıfırlandı. Ters smoothstep düzeltildi. Standart parlamada yalnız huzme için kullanılan dördüncü ara hedef ayrılmıyor. Grafik ayarını açıp kapat ve kamerayı güneşin kenarından geçir.
- Savaş. Denetimde reddedilen PvP darbesi duraklama ve kıvılcım üretti. PvP ve düelloda karşı istemcinin hasar cevabını sıra numarasıyla eşleştir. Eski istemcinin numarasız cevabında sıradaki kayıt kullanılır. Bu görsel teyit sunucu yetkisi sağlamaz. Canavar hasarı, saldırı zamanları ve yetenek klipleri korunur. Altı hançer kesişinde kıvılcım yönü etkin ele göre değişir.
- Doğrulama: tests/yelkor-214.test.mjs içindeki beş kontrol. Fiziksel GPU, kalabalık rota ve iki canlı istemci doğrulanmadı.

## 2026.12.26.213 — Ninja geniş kesiş ve geri çekiş

- Yalnızca çift hançerli yürüyüşte sağ dirsek biraz daha bükülür. El yaklaşık 3 cm yükselir. Sol el, bekleme, koşu ve yetenekler korunur.
- Altı düz vuruş kendi yanından açılır, mevcut temas saatinde hedefin önünden geçer, karşı yana uzanır ve geri çekilir. Boştaki el geride yer açar. Menzil ve hasar değişmez.
- Kontrol için çift hançerle yandan yürü, önden tek vuruşu ve basılı saldırıyı karşılaştır. Gerçek iskelette el konumu ve 46 cm örnek bıçak uçları izlenir. Fiziksel GPU performansı doğrulanmadı. Geri dönüş 212 (fc8b0616).

## 2026.12.26.212 — Ninja adımı ve dönüşlü kesişler

- Çift hançerle yürürken sol el önde, sağ el kalçanın gerisinde. Dirsekler aşağıda ve adımla ters evrede. Koşuda kol hareketi büyür.
- Altı düz kesişte kalça göğüsten önce döner. Omuzdan ölçülen el hedefleri göğüs dönüşüyle yay çizer. Yüksek ve alçak kesişler birbirini izler. Bitiş pozu sıradaki elin hazırlığıdır.
- Denetim için yan kamerada yürü, koş, sonra önden altı düz vuruşu izle. Ayak çevrimi, temas zamanları, hasar, yay ve yetenek klipleri değişmedi. Fiziksel GPU ve çok oyunculu test doğrulanmadı. Geri dönüş 211 (270522e6).

## 2026.12.26.211 — Ninja çift hançer hareketleri

- Yürüyüş ve koşuda sağ kol dışarı ve arkaya açılır, sol el alçaktan adımı izler. Sağ dirseğin yönü yalnızca bu iki klipte değişir. Ayak teması ve hareket hızı korunur.
- Altı normal vuruşta öne ağırlık aktarımı, kısa çapraz kesiş ve diğer elle hazırlık. Temas saatleri, yay, yetenekler ve silah bağlantıları korunur.
- 264 karelik kayıtta 0–62 ve 204–263 hareket, 146–195 arası kesiş referansı. Örtülü pozlar ve yavaş yürüyüş iskelete uyarlandı. Gerçek ekran kartında performans doğrulanmadı.
- Kontrol için çift hançerle arkadan yürü, çapraz koş, sonra sabit hedefte düz saldırıyı basılı tut. Geri dönüş noktası 210 (d8b36eab).

## 2026.12.26.210 — Ninja düz hançer vuruşu

- Yalnız çift hançerin altı normal darbesi. Bel kısa dönüşle önden gider. Köprücük kemiğine ek kaldırma uygulanmaz. İki el de gövdenin önünde kalır ve sabit yön hedefi kullanır.
- Temas saatleri, ayak adımları, menzil, hasar, bekleme pozu, yay ve yetenekler korunur. 209 geri dönüş noktasıdır.

## 2026.12.26.209 — Ninja yeteneklerinin hareketi ve sönüşü

- Hançerde keskin çift yay, çapraz kesik ve incelen çizgiler. Okta iki kanatlı iz, yağmurda belirgin uçlar, zehirde ve kamuflajda hareketli duman. Kamuflaj dumanı yine sahibine özeldir.
- Son temas sonrasında hareket kısa süre ağırlaşır. Çoklu dönüşün fiziksel evresi, okların varışı, hasar işaretleri, bekleme ve komut süreleri değişmez. Alan sınırı aynı sürede söner. Dikey ışık yayları %45, kesik parlaması %55 daha uzun sürer. Okun ışık izi varıştan sonra 235 ms içinde söner.
- Kontrol için Bıçak Çevirme, Suikast ve Ok Yağmuru kullan. Kalabalık savaşta GPU maliyeti doğrulanmadı. Önceki sürüm 208.

## 2026.12.26.208 — Ninja çift hançer duruşu
- Normal hançer kombosu altı temasta sağ ve sol eli sırayla kullanır. Ters tutuşu korur. Son iki vuruştaki çift indirme ve tam tur kaldırıldı. Zamanlar ile hasar hesabı korunur.

- Rahat bekleme ve aynı pozu kullanan seçim önizlemesinde sol dirsek bükülür, sol uç yere bakar. Sağ kol arkaya açılır, sağ uç yatayın biraz üzerinde kalır. Gard da aynı kol düzenini kullanır. Koşu ve yay korunur.
- KD_NIN_DURUS.r kol açıklığını, KD_NIN_AGIZ_R hedef yönü belirler. Bilek sınırı ve mevcut kabza bağlantısı korundu. Kaydedilmiş kişisel poz ayarları önceliklidir.
- Deneme için çift hançer kuşan, savaş gardı bittikten sonra kamerayı karakterin soluna çevir. Geri dönüş noktası 207.

## 2026.12.26.207 — Meydan fenerleri

- İki eski meydan feneri ve çarpışma noktaları kaldırıldı. Sekiz hizmet NPC’sinin arkasında her çift için bir üç katlı ejder feneri yerleştirildi. Dört sur kulesi, kapı aydınlatması ve asma diziler korundu.
- Yerleşim, game_yelkor.js içindeki dokuz yuvanın boş bırakılan altıncı indeksini hesaba katar. NPC konumları değişirse dört çiftin açılarını da kontrol et. Geri dönüş noktası 206.

## 2026.12.26.206 — Yelkor meydanı, fenerler ve köy yaşamı

- Meydanın 12,1 birimdeki bronz kuşağı kaldırıldı. Kesintisiz, değişken boyda taşların pah ve renkleri sabit tohumla üretilir. Yol zemini ortak UV ve aşınma maskesini kullanır. Yürüyüş yüksekliği değişmedi.
- Dört geçitte beşer ipek ejder feneri ve sur içinde dört üç katlı kule. Desen ve ışıklar oyun kodunda üretilir. İki ortak renk dokusu, ışık başına ayrı sahne lambası yok.
- NPC adları ve hizmet satırları KSans ile piksele hizalanır. Köylülerin baş hareketi ve yakındaki oyuncuya bakışı yenilendi. Muhtar, depocu ve tüccarda modele göre kaş ve yüz ayrıntısı eklendi.
- Seyis Aras'ta Sedef Geyiği ve Sancak Mandası, mevcut CC BY modellerinin omura takılan özgün koşumlu çeşitleridir. Orman Geyiği ve Kara Manda ile aynı seviye, hız, fiyat ve temel simge kullanılır. Kaynak ve sanatçı bilgisi binek ekranındadır.
- Kontrol noktaları meydandan kapıya giden yol, dört sur içi, depo ve ahır. 205'e dönüş için bu değişikliği geri al. Alınmış yeni mühürleri içeren kayıtları önce yedekle. Tam harita GPU süresi ve yoğun çok oyunculu sahne doğrulanmadı.

## 2026.12.26.205 — Anka avlusu taş kaidesi

Kaide kenarında siyah çift ejderha motifi ve bronz yansıma. Azaltılmış hareket tercihinde yansıma sabittir. Kamera, sürükleme ve dönüş korunur. Sakura ve Ayaz görsellerinde ton döndürme kaldırıldı. Yelkor arka planı korunur. Oyun içi FPS doğrulanmadı.

## 2026.12.26.204 — Ay Işığı büyüleri

İlahi Darbe mor hayalet, Ay Yeli turkuaz alev, Kutsama mavi koruma, Ejderin Yankısı kızıl nefes ve Ay Halesi mavi bulut kullanır. Beş büyüde temas sonrası toparlanma yaklaşık 0,17–0,24 sn uzar. Simler büyünün rengini izler. Hasar, menzil ve bekleme değerleri korunur. Kalabalık savaş performansı doğrulanmadı.

## 2026.12.26.203 — Anka avlusu ve hesap ekranı

Giriş ve kayıt formu, şifre görünürlüğü, çift gönderim koruması. Yelkor, Sakura, Ayaz görünümü yalnız önizlemeyi etkiler. Koyu yan gölgeler arka planda, karakter ve taş WebGL sahnesinde. Masaüstü ve dar ekran yerleşimi ayrı kontrol edilir. Canlı hesap aktarımı ve FPS doğrulanmadı.

## 2026.12.26.202 — Silahlarda ışıklı duman ve elektrik

+7–9 çan, asa, kılıç, hançer ve yayda iki katmanlı renkli duman, kısa çatallı elektrik ve kıvılcım. Yay çekişi ve silah rengi korunur. Mevcut parçacık bütçesi kullanılır. Oyun içi görünüm ve FPS ölçümü bekliyor.

## 2026.12.26.201 — Ay Işığı çan efektleri

Çan dudağındaki ışıklar genişletildi. +7/+8/+9 için 12/18/26 parçacık, yükselen ince buhar ve alev, +8 ve +9 için kısa elektrik arkları. Tek Points grubu, yeni dinamik ışık yok. Görsel kontrol ve FPS ölçümü bekliyor.

## 2026.12.26.200 — Ay Işığı uzun saplı çanlar

Tüm kademelerde aşağı açılan metal çan, tokmak, işlemeli kemer ve uzun karşı ağırlık. Bekleme, yürüyüş ve koşuda dik taşıma. Saldırı ve büyüde mevcut temas zamanlaması korunur. Parıltı çan gövdesini takip eder. Oyun içi görsel kontrol ve FPS ölçümü bekliyor.

## 2026.12.26.199 — Kara Büyücü · asa başlığında kıvılcım, ark ve kor
+7 hareketli kıvılcım, +8 kısa elektrik arkı, +9 küçük alev dilleri. Gerçek yüzeyin son 36 cm bölgesinden örnekleme, silah rengi, aynı 4/7/11 nokta ve tek çizim grubu. Başka silah, zırh, tutuş, hasar ve güçlendirme sistemi değişmez. 13 GLB için geometri regresyonu. Canlı görsel ve FPS doğrulaması bekliyor.

## 2026.12.26.198 — Zırh parıltısında giyilen eşyanın rengi
Silah ve zırh aynı renk örneklemesini kullanır. Altın, mor, mavi ve yeşil yüzeyler için test. 197 yıldız bütçesi ve düşük parlaklık korunur. Nötr yüzeyler gümüş. İkonlar ve beceriler değişmedi. Görsel ve FPS kontrolü bekleniyor.

## 2026.12.26.197 — Seyrek ekipman parıltıları
+7/8/9 zırh 12/20/30, silah 4/7/11 yıldız (yay çift kanat). Küçültülmüş yıldız, düşük parlaklık ve daha hafif silah kenarı. Silah dokusunun 24×24 örneği veya materyal renginden baskın ton seçilir, renksiz yüzeyde gümüş. Yetenek alevleri ve eşya istatistikleri korunur. Gerçek oyun görüntüsü ve FPS ölçümü bekleniyor.

## 2026.12.26.196 — Yelkor görev kartı
Altın çerçeve, yeşil görev adı, belirgin hedef ve tüm kartı kapsayan rota düğmesi. Mevcut otomatik NPC konuşması, mesafe, ödül ve av ilerlemesi korunur. Hedef bulunmazsa yönlendirme gösterilmez.

## 2026.12.26.195 — Ninja · hançer parıltıları ve üç beceri izi
Gerçek sınıf kodu asn ile hançer yüzeyine örnekleme etkin. Eski nin takma adı korunur. Ölüm Pençesi üç eğik iz, Gece Katliamı çift içe kıvrım, Ok Yağmuru beş yükselen kol kullanır. Yalnız ilk yükseliş parçacıklarının konumu/hızı ve boyutu değişir. Hasar, menzil, süre, ekipman kayıtları, beceri seviyesi, parçacık sayısı ve vurma efekti korunur. Three.js kaynak değişikliği, yeni model veya kaplama yok. Gerçek sahne/FPS kontrolü bekleniyor.

## 2026.12.26.194 — Yelkor · Çarşıda ilk kar
İksirciye kafes arkalıklı raf, çekmeceler, şişeler ve havan, demirciye örgü taş, perçinli davlumbaz ve baca. Depo, iksirci ve demirci ön kirişlerine sıcak mikro ışıklar, direk diplerine az kar. Depo sandıklarında saksı çamı ve kardan adam figürü. Ocak yanı, yollar, NPC ve çarpışma kaydı korunur. Özgün Three.js geometrisi, ek harici varlık yok. Üç cephede toplam altı mesh, yeni dinamik ışık yok. Gerçek sahne görünümü ve GPU ölçümü bekleniyor.

## 2026.12.26.193 — Yelkor · andezit meydan, surlar ve çarşı cepheleri
Çeşme çevresinde şaşırtmalı, değişken boylu döşeme, aşınmış pahlar ve andezit dokusu. Yol ek yerleri yumuşatıldı. Sur kaidesi ve kapakları ayrıldı. Depoya kapı demirleri, sandıklar ve kiriş düzeltmesi, iksirciye kaplar, demirciye kömürlü ocak. NPC konumları ve çarpışma kaydı değişmedi. Kaynak: kaynak/src/game_city3.js. Özgün, çalışma anında üretilen geometri ve doku, mevcut lisanslı yerel malzemeler. Döşeme dokusu Q.pr ≥ 1 için 512 px (Orta, Yüksek ve Ultra), daha düşük değerlerde 256 px. 28 hedefli test geçti. Yüksek ayarda sabit kamera stüdyosunda meydan 46 → 52, sur 13 → 13 çizim çağrısı. Gerçek GPU süresi, %1 düşük FPS ve kalabalık savaş doğrulanmadı.

## 2026.12.26.192 — Görev kartı · hafif şeffaf kenarlar
Görev kartının siyah zemininde merkez %96 opak, iki yanda 14 piksel içinde %86 opaklığa geçer. Metin, gösterge ve düğmeler tam opak kalır. Panel boyu, FPS satırı ve rota davranışı korunur. Altı hedefli test geçti.

## 2026.12.26.191 — Mini harita · beyaz FPS satırı
Mini haritanın son satırı yalnızca düz beyaz (#fff) FPS gösterir. Görev kartındaki mesafe korunur. Yalnızca arayüz düzenlendi. Bölge dosyaları, rota hesapları ve harita işaretleri değişmedi. 24 hedefli test geçti.

## 2026.12.26.190 — Görev takibi · sarı başlık ve yönlendirmeler
Yelkor Avı · 1 / 13 başlığı ile Muhtar’a git, Ava git ve Muhtar’a dön gibi rota eylemleri sarı (#ffda4d). Görev adı, açıklama, ödül ve mesafe düz beyaz (#fff). Siyah panel, mini harita ve rota mantığı değişmedi. Beş hedefli test geçti.

## 2026.12.26.189 — Görev takibi · tek renk ve küçük siyah panel
Görev kartı 208 yerine 184 piksel genişliğinde, mini harita ile aynı eksende. Siyah zemin, düz köşe, tek kırık beyaz yazı rengi. Başlık ve yol tarifi kalın, bağlantı üzerine gelince altı çizili. Tamamlanan ek görevler üstü çizili. Mini harita, ödül ve yönlendirme kodu korunur. Beş hedefli test geçti. Canlı çok oyunculu oturum doğrulanmadı.

## 2026.12.26.188 — Yelkor görev yazıları ve yol tarifi
Mini haritanın altında KSans, altın görev adı, açık mavi başlık, kırık beyaz açıklama, yeşil ödül ve turkuaz rota. Çerçevesiz gölgeli yüzey ve klavye odak işareti. Görev, mesafe, ödül ve tıklama mantığı aynen korunur. 1366×768, 1920×1080, 2560×1440 ve 3440×1440. İki tema × üç görev durumu × dört çözünürlükte 24 yerleşim ve tıklama alanı kontrolü, 5 hedefli test geçti. Canlı sunucuda yol yürütme doğrulanmadı.

## 2026.12.26.187 — Düz vuruşlarda gövde ve toparlanma
Savaşçı, Kara Büyücü, Ay Işığı · yeni komboda 12 saldırı. Temas çevresinde poz geçişi %14 hızlanır. Kalça ile omuzun zaman farkı %26, çömelme farkı %18 azaltıldı. Kombo bırakılınca dönüş 420 ms → 340 ms. Temas zamanı, saldırı aralığı, hasar, menzil, ayak basma zamanları ve Ninja korunur. 36 hedefli test geçti. Yeni silahlarda temas anını ve iki uç pozu değiştirmeden bu zaman eğrisini kullan. Canlı çok oyunculu savaş doğrulanmadı.

## 2026.12.26.186 — Mini harita ve Ay Çanı açıklaması
Yelkor, Sakura ve Ayaz rota eki ile FPS korundu. Bölge, yuvarlanmış X/Z, cihaz saati ve tarihi. 800 px ve altında tarih saat üzerine gelince görünür. KSans (paketli Alegreya Sans, SIL OFL 1.1), Türkçe glifler. Bakır çerçeve ve yön değiştiren açıklama yalnızca başlangıç Ay Çanı için. Düzenleme sadece arayüzdedir, game_rpg.js değişmedi. Chromium stüdyo ölçümleri 1366×768, 1920×1080, 2560×1440 ve 3440×1440. 10 hedefli test geçti. Canlı oyuncu ve kalabalık savaş doğrulanmadı.

Kontrol kaydı · Test ortamındaki eksik ASSET_LICENSES.json ve baslatici/main.go ana daldan tamamlandı. İlk geçişte 457 başarılı test, ardından etkilenen 3 dosyada 5/5 başarı. Yeniden ölçümde 1366 ve 1920 genişliğinde açıklama görseli arayüz katmanına taşınmadan önceki tasarımla piksel düzeyinde eşleşti. 3440×1440 dahil dört ekranda son satır erişilebilir. Ay Çanı sunumu için yalnızca HUD üzerinde çalış, hesaplanan oyun verilerini koru.

## 2026.12.26.185 — Ay Çanı · Kutsama sedef halkası
Ay Işığı başlangıç çanında Kutsama kabul edilince büyük küre yerine çan ağzından açılan yarım halka ve kısa bilek ışığı. Koruma süresi ve etkisi değişmedi. 0,72 sn sonra söner. Düşükte bilek çizilmez. Stüdyo 6,4 m ve 2,8 m, kapalı / orta / yüksek 34 / 37 / 37 çizim çağrısı. 16 hedefli test geçti. Kalabalık, gerçek GPU ve yüzde 1 düşük FPS doğrulanmadı.

## 2026.12.26.184 — Ay Çanı taşıma açısı
Ay Işığı Zırhı ve Ay Çanı (tier 0). Three.js 0.170, Chromium 133 SwiftShader stüdyo, 54° görüş, 6,4 m. Ön görünüş −53,7° → 25°. 15° ve 35° alternatifleri denendi. Model ölçeği, kavrama merkezi, vuruş ekseni, menzil ve hasar korundu. Beş hedefli test geçti. Gerçek GPU ve kalabalık savaş doğrulanmadı. Sanat ilkeleri kaynak/docs/sanat-yonetimi.md.

## 2026.12.25.183 — Ninja gizlilik ve zırh geçişi
- Kamuflaj veya Gölge sırasında geç yüklenen, değişen ya da çıkarılan zırhın saydamlığı yenilenir. Eski malzemeler ilk değerlerine döner. Sabit karelerde yeni model taraması yapılmaz.
- Three.js ile üç hedefli test geçti. Uzak oyuncu yolu simülasyonda denendi. İki gerçek istemci ve GPU kontrolü yapılmadı.

## 2026.12.25.182 — Sınıf değişiminde Kamuflaj
- Başka sınıfla ilk girişten sonra Ninja seçilince saydam malzeme ve duman hazırlığı bir kez çalışır. Ortak efektler yeniden hazırlanmaz. Aktif gizlilik korunur, başarısız hazırlık sonraki girişte yeniden denenebilir.
- Üç hedefli kontrol geçti. Gerçek ekran kartında ilk kullanım süresi ve ağlı savaş performansı ölçülmedi.

## 2026.12.25.181 — Ninja gölge sureti havuzu (yayın adayı)
- `game_ninja_sanat.js`: zırh/kök değişiminde üç eski gölge suretinin tamamı ayrılır; yalnız klona ait shader ve iskelet GPU dokusu temizlenir. Paylaşılan karakter geometrisi korunur. Önceki gecikmeli efekt işlevi yeni sureti gizleyemez. Bone sayısı eşleşmezse özyineleme yerine efekt güvenle atlanır.
- `game_armor.js`: zırh bağlama/ayırma ve mevcut karakter/uzak oyuncu temizliği yoluna suret havuzu temizliği eklendi. Efekt süresi, saldırı, hasar ve ekonomi değişmedi.
- Gerçek Three.js sentetik iskeletiyle üç hedefli Node testi geçti; kullanıcı donanımında takılma ve çok oyunculu uzun süreli performans henüz ölçülmedi. Bu düzeltme Kamuflaj donmasının tüm nedenlerinin giderildiği anlamına gelmez.

## 2026.12.25.180 — NPC isim etiketleri (yayın adayı)
- `base_pre.js`: aynı ekran alanını paylaşan NPC isim ve rol etiketleri için oyuncuya en yakın NPC öncelikli. Gerçek etiket boyutları ölçülür, 4 px boşluk korunur; ayrılınca gizlenen etiket geri gelir. NPC modeli, konuşma mesafesi ve etkileşim sistemi değişmez.
- Etiket olcusu pencere boyutu, font durumu ve metin değişiminde yenilenir; her karede DOM boyut okuması yapılmaz. Etiketlerin görünürlüğü ile NPC animasyonu birbirinden bağımsızdır.
- Beş hedefli davranış testi (çakışma, açıklık, eşit uzaklık, boyut, önbellek) yerel izole Node ortamında geçti. Canlı kamera ve kullanıcı cihazı FPS kontrolü bekliyor.

## 2026.12.25.179 — Ninja hançerli koşu gövde eğimi (yayın adayı)
- `game_ninja.js`: hançerli koşuda aşırı ileri katlanmaya sebep olan .80 radyan gövde eğimi .34'e indirildi; silahsız/yay koşusu, yürüme profilleri, mevcut hançer grip/socket ve saldırı zamanlaması değiştirilmedi.
- `ninja-run-179.test.mjs`: eğim ve tutuş/karşıt kol salınımı için hedefli regresyon eklendi.
- Gerçek oyun kamerasında ön/yan/arka video, eğimli zemin ve farklı ekipmanlarda animasyon/FPS kontrolü yapılmadı; gerçek donanım testi tamamlanmadan doğal yürüyüş kesin olarak düzelmiş sayılamaz.


## 2026.12.25.178 — Yelkor nadir yaratık sırt kristalleri
- Gerçek skin deformasyonu ve model dönüşümleri dikkate alınarak baskın gövde kemiği üzerindeki sırt yüzeyi örneklenir. Sabit Z/Y aralığı kaldırıldı; her tür için geometri bir kez ölçülür, güvenilir yüzey yoksa havada efekt oluşturulmaz.
- Bir kristal mesh ve bir parçacık grubu bütçesi korunur; daha küçük, kontrollü parıltı ve başlangıç emissive değerleri kullanılır. Hayvan animasyonları, hasar, spawn ve ekonomi değişmez.
- Sentetik dönüşümlü iskelet ve sıkıştırılmış gerçek geyik varlığı regresyonu eklendi. Canlı oyun görünümü ve FPS ölçümü kullanıcı tarafında bekliyor.

## 2026.12.25.177 — Silah yüzeyine bağlı +7–+9 parlamaları (yayın adayı)
- Savaşçı ve Ninja yakın dövüş silahlarının yükseltme yıldızları artık gerçek 3B ağız yüzeyinden seçilir; kabza dışarıda bırakılır, eski eksen çevresindeki boşta yüzen silindir yalnız model örneklenemezse güvenli yedektir.
- Tek efekt çizim grubu ve aynı 9/15/24 yıldız bütçesi korunur; yüzey noktaları ilk kuşanmada hesaplanır, kare başına model taraması yapılmaz. Yıldız boyutu %18 küçültüldü. Yay, asa, çan ve renkli güçlendirme alevleri değişmedi.
- Gerçek kılıç/balta/hançer GLB ve dönüşümlü sentetik mesh regresyonu eklendi; JS sözdizimi kontrolü geçti. Tam CI, gerçek oyun görüntüsü/FPS henüz bekleniyor. Kullanıcı 176 hançer tutuşunu onayladı; Ninja yürüme doğallığı sonraki animasyon turunda yeniden incelenecek.

## 2026.12.25.176 — Ninja hançer görsel boyutu (yayın adayı)
- Önceki 175 canlı kaynak değişiklikleri korundu. On dört mevcut hançerin kabza/siperlik bölgesi sabit kalır; yalnız ağız bölgesi en çok %28 uzar. Gerçek GLB sınırlarından hesaplanan boy 41,8–50,1 cm yerine 47,7–58,8 cm.
- Mevcut el socket ölçeği, saldırı menzili/hasarı/süresi, yay, eşya kimlikleri ve varlık dosyaları değişmez. Deformasyon ilk yüklenirken hesaplanır; yeni üçgen yoktur.
- 174 tabanındaki önceki adayın tam GitHub CI turu başarılı (51838758847). Blender gerçek h0 modelinde eş kamera karşılaştırması yapıldı; 176 birleşik CI ve canlı sahne/FPS henüz bekleniyor.

## 2026.12.25.175 — Seçim halkası, gövde çarpışması ve derece verme
- Yeni modül `kaynak/src/game_secim.js` (gövde çarpışması, seçim halkası); derece satırı `game_pvp.js` içinde. Diğer oyun modülleri değiştirilmedi.
- Yaratığa doğru koşu ve iki ayrı istemciyle oyuncuya doğru koşu denendi; en yakın uzaklık gövde sınırında kaldı. Halka yaratık, taş, dost ve düşman oyuncuda görüldü.
- Yetenek atılmaları (dash, Ninja koşusu) kendi yolunu izler, çarpışma onları durdurmaz.
- Başka oyuncuya imzalı derece gönderimi gerçek yönetici anahtarıyla denenmedi; kendine verme denendi.

## 2026.12.25.174 — PvP modu ve derece
- Yeni modül `kaynak/src/game_pvp.js`; başka oyun modülü değiştirilmedi (`build2.py` listesine eklendi, `ui.css` sonuna stil yazıldı). 164–173 değişikliklerine dokunulmadı.
- İki ayrı oyun istemcisiyle yerel aktarıcı üzerinden denendi: modlar, karşılık hakkı, öldürme, derece kaybı, kırmızı isimliyi kesme, şehir koruması. Gerçek iki bilgisayar arasında denenmedi.
- Sunucu yoktur; kurallar iki istemcide denetlenir, hileye karşı kesin güvenlik değildir.
- Bilerek eklenmedi: eksi derecede ölünce eşya düşürme.

## 2026.12.25.173 — Ninja duruşu: dik gövde, sarkık kollar, ters tutuş

- `game_ninja.js`: bekleme (`r`) ve savaş (`d`) duruşu yeniden ölçüldü: gövde dik ve hafif yan dönük, kollar gövdeden biraz açık, eller belin altında.
- Beklerken, yürürken ve koşarken iki hançer ters tutulur (`KD_NIN_SAP_T`), uçlar yere ve hafif arkaya bakar, bilek düz kalır.
- Vuruş ve beceriler düz tutuşla yapılır. `kdNinCevir` bıçağı saldırının ilk 0,07 saniyesinde avuçta öne, toparlanırken geri çevirir; el yönü ikisinde aynıdır, dönerken iz çizilmez.
- Yönetici poz kaydının anahtarı `kut_nin_poz3` oldu; eski kayıt yeni duruşu bozmasın diye okunmaz.
- Testler gerçek iskelette ağız yönünü ve bilek açısını ölçer. İki gerçek bilgisayarla denenmedi.

## 2026.12.25.172 — Ninja kolları geride, düello düzeltmesi
- Düello: `sohbet.js` sınıf listesinde Ninja yoktu; konumu siliniyor, her denemede "Düello için yaklaşın" deniyordu. Mesafe 6 yerine 14 m, red nedenleri ayrı yazılır; istekle gelen konum önce işlenir. Odayı barındıran oyuncunun da 172 olması gerekir.
- Kullanıcının videosuna göre: kollar beklemede ve koşuda gövdenin gerisinde, bıçak kolun devamı olarak aşağı ve arkaya bakar; koşuda gövde öne yatar. Altı vuruşta vuran kol uzanır, öteki arkada gerili kalır.

## 2026.12.25.171 — Ninja düz tutuş
- Kullanıcı kararı: hançerler ters değil düz tutulur; eller kalça hizasında, uçlar öne ve aşağı bakar. `KD_NIN_SAP` ağzın avuçtaki eğimi, `kdNinTutDuz` bilek çözücüsüdür.
- Bekleme, savaş duruşu, yürüyüş, koşu, altı vuruş ve beş hançer yeteneğinin ağız yönleri buna göre yeniden yazıldı. Hasar, süre ve menzil aynı.

## 2026.12.25.170 — Yeni görünüm ve Ninja duruşu
- Kullanıcı kararı: oyun klasik MMORPG gibi görünmesin. `game_gorunum.js` + `ui.css` (`body.kd-yeni`): omuz kamerası (6,4 m, alçak açı, 54° görüş), çerçevesiz arayüz, sohbet kutusu yalnız kullanılınca görünür. Ayarlar > Grafik'ten "Klasik" seçilebilir.
- `game_hd.js`: sarı-kahve örtüyü çeken renk düzeni; kameranın önündeki dal ve gövde noktalı erir.
- `game_flora.js`: çiçekler daha seyrek, sarı tür azınlıkta.
- Ninja: hançerli rahat bekleme (`r`) ile savaş duruşu (`d`) ayrıldı. Yönetici poz kaydı `kut_nin_poz2` anahtarına geçti; eski kayıt okunmaz.
- Yeni kamera daha uzağı gösterir: çizim çağrısı %25-98, üçgen %3-42 artar (Yüksek ayar, üç sahne).

## 2026.12.25.169 — Doğal yürüyüş, hedefe değen vuruş, takılmasız oyun
- 168 (eğimde ayak IK, konumlu darbe sesi, gerçek FPS sayacı) bu sürümle birlikte yayınlandı.
- `game_mage_pose.js`, `game_ninja.js`: adım boyu, kalça yayı, gövde eğimi ve dirsekler yeniden ayarlandı.
- `game_temas.js`: vuruş hedefin boyuna eğilir ve hasar anında yetişir; hasar ve süre aynı.
- `game_hazirla.js`, `kdModelOlcu`: shader derleme ve yaratık doğurma takılmaları yükleme ekranına alındı.
- Düşük ayarda silahın gövdeden kopuk çizilmesi giderildi. Ayrıntı ve ölçüler: `kaynak/docs/quality-roadmap.md`.

## 2026.12.25.163 — Temiz zemin, taş köprü ve balık iskelesi
- `game_hd.js`: yarım çözünürlüklü köşe karartması derinliği piksel ortasından okur; düz zemindeki yatay çizgiler 1080p ekran görüntüsünde kayboldu.
- `game_city3.js` köprü kabartmaları, `balik_npc.js` iskele ayrıntıları; geçiş ve çarpışma değişmedi.
- Görsel yenileme kullanıcının isteğiyle burada durduruldu; sonraki işler tek tek istenecek. Yapılmayanlar: arayüz (harita penceresi 1080p'de ekrandan taşıyor, karakter/görev/yetenek pencerelerinde farklı yazı tipi, pet adları kesik, dar ekranda sohbet yetenek çubuğuna biniyor, arayüz boyutu ayarı yok), bina ayrıntıları, ışık, kalite seviyeleri, gerçek ekran kartında ölçüm.

## 2026.12.25.162 — Doğa, su ve canlı duruşlar
- Görsel yenileme 1. bölüm: `game_flora.js` (hücre başına tek örnekli bitki çizimi, kodla çizilen atlas), `game_bekle.js` (bekleme seçimi, yamaca eğilme), arazi ve su gölgelendiricisi, NPC baş kemiği.
- Aynı 8 sahnede yazılımsal çizici ile bakıldı; Yüksek ve Düşük ayarda ekran görüntüsü alındı. Gerçek ekran kartında FPS ölçülmedi.
- Bekleyen: köprü, bina, balık alanı, ışık, kalite seviyeleri, arayüz. Geri dönüş etiketi: `onarim-oncesi-161`.

## 2026.12.25.161 — Hesabını başka bilgisayarda aç
- 161: Telefon sürümü tümüyle kaldırıldı (`game_mobil.js`, karekod kütüphanesi, telefon meta etiketleri, `KD_TEL`).
- 161: `src/game_hesap.js`: hesap taşıma. Kanal anahtarı oda anahtarı + ad + şifreden PBKDF2 (600 bin) ile türetilir; veren taraf yalnız açık hesabı yollar. Kapalı bilgisayar için dosyaya kaydet / dosyadan yükle.
- 161: İki tarayıcı penceresi ve taklit aktarıcıyla denendi; iki gerçek bilgisayarda denenmedi. İki yerde aynı anda oynanan karakter birleşmez.

## 2026.12.25.160 — Telefondan oyna
- 160: Telefon sürümü `src/game_mobil.js` (aynı index.html, `KD_TEL` ile açılır). Yayın yeri GitHub Pages; depoda Pages'in "GitHub Actions" kaynağıyla açılması gerekir.
- 160: Eşleşme karekodu oda anahtarı + bilgisayara özel aktarım kodu taşır (adresin # kısmı). Yönetici anahtarı karekoda girmez; telefonda `kdAuth.managed=true`, yerel yönetici olmaz.
- 160: Karakter aktarımı ayrı AES-GCM kanalından gider (`kdTelKanal`); alan taraf eskiyi `kut_tel_yedek` olarak saklar. İki cihazda aynı anda oynanan karakter birleşmez, sonuncu yazılan kalır.
- 160: Telefonda dokular en çok 512 piksel; ilk ayar Düşük, gölge ve çimen kapalı. Emülasyonda ölçülen: ekran kartı ~413 MB, JS ~404 MB.
- 160: `qrcode-generator` 2.0.4 (MIT) eklendi.
- 160: Doğrulanmadı: gerçek iPhone'da açılış, FPS, ısınma, ses ve Safari'nin bellek sınırı. Sürükleyerek yapılan işler (taş basma, efsun) dokunmatikte denenmedi.

## 2026.12.24.148 — Kara Büyücü ve Ay Işığı komboları
- 148: Kara Büyücü ve Ay Işığı dörtlü komboları `KD_VR.mag` / `KD_VR.spi` tablolarında (`game_vurus.js`). Asa ve çan bileği klibe pişirilir (`kdAsaBilek`, `kdCanBilek`).
- 148: `P.ctl.eskiKombo` ayarı: eski klipler `clip.kdEski` olarak saklanır, `kdKomboKip` klipleri çalışma anında değiştirir. Ninja'nın eski hareketleri yok, ayar onu etkilemez.
- 148: Silah izi `kdBladeTrailCiz` ile Ninja hançerine ve büyücü asasına genişletildi. Saniyelik hasar payları aynı.
- 148: Bilinen: Savaşçı ve Ay Işığı bitiricisi yaratığı 2 m kadar iter (eskiden beri); duran hedefte sonraki 1–3 vuruş boşa gidebilir.
- Sırada: yaratık vuruş tepkileri, GM animasyon paneli; sonra karakter seçim ekranı animasyonları.

## 2026.12.24.147 — Ninja yürüyüşü ve altılı kombo
- 147: Ninja yürüyüş/koşu (silahsız, hançer, yay) ayak evresinden üretilen karşıt kol salınımıyla yeniden yazıldı (`game_ninja.js`).
- 147: Bilek sınırı ortak `kdNinTut` ile en çok 29°, örnek başına değişim sınırlı. Yay koşusunda geçişte 36° ölçüldü.
- 147: Hançer 6 vuruş (`kdNinTablo`), yay 4 vuruş. Saldırı isteği sürerken hareket tuşu kilidi açmaz; araya koşu/toparlanma karesi girmez (1250 karelik SPACE testinde 0 yeniden başlama).
- 147: Ninja bitirişinin geri itmesi 9 → 2.4; eskiden yeni turun ilk dört vuruşu menzil dışında kalıyordu.
- 147: Doğrulanmadı: iki gerçek bilgisayarda diğer oyuncunun görünümü, gerçek FPS, ses. Bilinen: 2. ve 6. vuruşta kol karede 56–64° dönebiliyor.
- Sırada: Kara Büyücü ve Ay Işığı komboları, silah izleri, yaratık tepkileri, GM animasyon paneli; sonra karakter seçim ekranı animasyonları.

## 2026.12.24.146 — Savaşçı kombosu ve okçu nişanı
- Düz vuruş altyapısı `src/game_vurus.js`: KD_VR hareket tabloları, tek çözücü, oyunda ayak kilidi (`kdVurusAyak`), toparlanma klipleri (`kd_vr_sonN`).
- KD_KOMBO: darbe başına süre payı (ortalama 1) ve sınıfa göre temas duraklaması.
- Yeni kombo yalnızca Savaşçı'da. Sırada: Ninja 6'lı kombo, okçu 4'lü, Kara Büyücü, Ay Işığı, GM animasyon paneli, darbe tepkileri; ardından karakter seçim ekranı.

## 2026.12.24.145 — Ninja: seçim ekranı düzeltmesi
- Seçim ekranında Ninja silahı geç yüklenirse önizleme yeniden bağlanır (`kdNinSilah`).

## 2026.12.24.144 — Yeni sınıf: Ninja
- Ninja (`nin`): `src/game_ninja.js` (duruş tablosu KD_NIN_DURUS, klip üretimi, silah bağlama), `src/game_ninja_sanat.js` (iki sanat, 5+5 yetenek, efektler), `src/game_ninja_poz.js` (yönetici poz paneli, kayıt `kut_nin_poz`).
- Modeller: `tools/ninja` (karakter), `tools/ekipman/silah_nin.py`, `tools/ekipman/zirh_nin.py`.
- Sınanmadı: iki gerçek bilgisayar arası görünüm, gerçek FPS, ses.
- Sırada: bütün sınıfların düz vuruş/kombo animasyonları, ardından karakter seçim ekranı animasyonları.

## 2026.12.24.143 — Dev Kıran yenilendi
- `game_devkiran.js`: atılma yalnız araziyle durur; engelde `findPath` ile dolanır (`kdDevYol`, en çok 48 m), yol yoksa `kdDevIade` mana ve beklemeyi geri verir.
- Ölçüm (Ayaz, yazılım çizimi): önce 78 denemede 53 isabet, 0 sersemletme; sonra 104 denemede 104 isabet, 79 sersemletme.
- Efektler `kdDevPatla` ve `kdSersemFx` ortak oyuna `kdWrap` ile gider; iki gerçek bilgisayarda denenmedi.

## 2026.12.24.142 — Binekte dökümlü kumaş
- `kdPelerinSer`: arka kumaş sırt yüzeyini izler (`S.at`), sırtın yarı genişliği (`en`) aşılınca kalan kumaş böğürden sarkar; kabarıklık `dar` ile iner; yanlar uyluk kemiğine bağlanır.
- `kdPelAski.gizli`: dış katın tamamen örttüğü alt kat üçgenleri binekte çizilmez (72×40 hücre, kaplama testi).

## 2026.12.24.141 — Binekte kısa kumaş
- `KD_PEL_BOY` (arka .36 m, yan .34 m) binekteki kumaş boyunu belirler; kısa parça olduğu gibi kalır. `kdPelAski.kat` parçaları dıştan içe sıralar, `kdPelSirt.at` ızgarayı yumuşak okur.
- Darbe tepkisi ölçüldü (`__sarsVur`): kutup kurdu 3,7° / ağır 7,1°, gergedan 1,9° / 3,5°.

## 2026.12.24.140 — 12 yepyeni zırh
- `tools/ekipman/zirh4.py` (zirh3.py yalnız yardımcı olarak kalır): `python3 zirh4.py ÇIKTI KAYNAK [war13]` → `node sikistir.mjs ham son .40` (war13 .36) → `simge.py` → 160 px webp. Kaynak dosyalar (`b_*.json`, `*_armor_lv01.glb`) depoda değil, git geçmişinden.
- Tasarım kuralı: her zırhın omuz, gövde kesimi, alt beden ve sırt parçası sınıf içinde tekrar etmez. Üçgen 19–29 bin, dosya 1,3–1,9 MB.
- `game_pelerin.js`: kat yüksekliği yarıçapa bağlı; üst üste iki etek binekte birbirine girmez.
- Oyun içinde koşu ve üç binekte görüntüyle bakıldı. Sırt parçaları kanat takılıyken denenmedi.

## 2026.12.24.139 — Binek, pelerin ve darbe
- `src/game_pelerin.js`: `kdPelAski` zırh geometrisinde kemere/omuza asılı kumaşı ayırır (parça + bacağa uzaklık), `kdPelSirt` bineğin üst yüzeyini 5 cm ızgarada ölçer, `kdPelerinSer` kumaşı o yüzeye yatırıp kalçaya bağlar. Binince bir kez hesaplanır, inince asıl geometri döner. Karşı oyuncuda da aynı yol (`kdMountApplyRider`).
- `src/game_sarsinti.js`: `kdSarsVur`, `hurtEnt` sonrasında gövdeyi darbe yönünde yaylandırır. Saldırı kesilmez; patron ×.28, iri/elit ×.5. Yalnız vuranın ekranında görünür.
- `kdMountedCut`: `sira` ile Spine → Spine1 → Spine2 gecikmesi, `yat` yana yaslanma.
- Ticaret: `kdAkceSor`, `#kdBagMoney` sürüklenir. `tests/ticaret.test.cjs` iki ayrı oyuncu kutusunda gerçek kodu çalıştırır. Gerçek iki bilgisayarda denenmedi.

## 2026.12.24.138 — Üç Yönlü Kesme yenilendi
- `KD_WSK_MOVES.triple` (`hits:[.19,.56,.95]`, `kdWarStart` tek klip çalar). `kdWskMotion` çok darbeli klipte her isabeti sert keser.
- Oyunda savaşçıya açık yetenekler: kiyamet, celik, ofke, devkiran, weapon_aura (`KD_FIXED_SPEC`). Yeryüzü Kırılması, Hilal Kesimi, Ruh Kesen ve Ölüm Dansı kapalı; hareketleri (`ground`, `crescent`, `dash`, `dance`) ve eşlemesi (`KD_WSK_KLIP`) hazır, klipleri ancak yetenek açılırsa üretilir. Bu dördünün oynanışı denenmedi, yalnız duruşlarına kare kare bakıldı.

## 2026.12.24.137 — Gövdeyle yürüyüş ve vuruş
- Yürüyüş: `kdNaturalGait` içinde `GOVDE` tablosu (sınıf × yürüme/koşma: don, yat, pul, omz). Köprücük kemiklerinin ikisi birden öne-arkaya gidiyordu; artık kolla karşılıklı döner. Baş ileri bakar.
- Vuruş: `kdSira` (kalça .075, bel .050, sırt .025 sn önde), `kdAgirlik` (geri ayak → ön ayak), `kdOmuzKat` (köprücük eli izler). Savaşçı, Ay Işığı, büyücü; yetenek klipleri de aynı üreticiden geçer. El yolu, darbe anı, hasar değişmedi.
- Ölçüm aracı `__beden(klip)`, `__klip()`. Savaşçı yürüyüş: göğüs 10→31°, omuz eğimi 3→6°, gövde öne-arkaya 0,5→~4°. k1: kalça doruğu göğüsten önce, yana kayma 0→9,7 cm.
- Binek üstü vuruşlar değişmedi; hareketin akışı canlı oynanarak değil kare kare görüntüyle denetlendi.

## 2026.12.24.136 — Ayaz: sık slotlar, slot olarak saldırı, akıcı yürüyüş
- Sıklık: 1363 grup / 4666 yaratık (grup aralığı 28→24→20,5 m, 3–4 üye), 50 kişilik kasılma hedefi. Oyuncu çevresinde en çok 96 canlı (panel: 8–130), yeniden doğma 12 sn.
- `kdHydGrup`: vurulanın aynı kamptaki en yakın 3 arkadaşı saldırır; komşu kamplar karışmaz. Gülçan haydutlarında da aynı. Vurmadan saldıran yok (patronlar hariç).
- Boylar küçültüldü; `kdHydGez` (yumuşak hızlanma, kavisli dönüş), kovalamada çeyrek saniyelik kalkış.
- Takılma: `computeBoundingSphere` her yeni yaratıkta bütün köşeleri kemikle ölçüyordu (50–100 ms). Küre artık tür başına bir kez (`KD_KURE`).
- Ölçüm (yazılımsal çizim, düşük ayar, `__aym.kosu`): 99. yüzdelik kare 34/17/45 ms → 15/13/18 ms. Gerçek ekran kartında FPS ölçülmedi; 50 gerçek oyuncu denenmedi.

## 2026.12.24.135 — Ayaz: gerçekçi hayvanlar, dokuz yeni tür, bölge hâkimleri
- Kullanıcı kodla yontulmuş hayvanları amatör buldu. Hayvanlar artık onun kendi Meshy gövdelerinden `tools/ayaz/donustur.py` ile üretilir (gövde biçimi, 3B konuma göre yeniden boyama, normal harita, kıl/buz/diş ekleri). `hayvan.py` yalnız yardımcı kitaplıktır. Yeni hayvan için gerçek model tabanı şart; sıfırdan yontma yapılmaz.
- Sıra: `donustur.py ../../../oyun/assets/ayaz/mob` → AY_HAYVAN ölçülerini güncelle → build → `pisir.py`.
- Yeni türler `ay_46b…60b`; hâkimler `ay_<no>h` (can ×6, boy ×1,32, 600 sn, 26 m dolaşma). Oda: sohbet.js `ay(3)?6:1`. Yaratıklar patron dışında vurulmadan saldırmaz.
- Yürünebilir noktaların yüzde 97’si en yakın sürüye 40 m’den yakın.

## 2026.12.24.134 — Ayaz Dağları yaratıkları, patronlar, Kor Taşları ve yönetim sekmesi
- 16 tür (`ay_45`…`ay_60`) ve 4 patron: `src/ayaz_mob.js`. Tür ayarları KD_HYD tablosuna `ayaz:1` ile eklenir; savaş ve ses ortaktır.
- Dört ayaklılar `tools/ayaz/hayvan.py` → `.glb`, iskelet/klip/LOD `tools/ayaz/pisir.py` → `.rig` (model değişince ikisi de çalıştırılır). Yükleme yazılımsal çizimde tür başına ~1 sn’den ~0,2 sn’ye indi.
- İki ayaklılar `tools/haydut/ayaz.py`. Ayı, mamut, yeti, golem, baltacı yere serilmez.
- 34 Kor Taşı (`aym<sv>_<sıra>`), can formülü Gülçan ile aynı. Patron alanları düzleştirildi (AY_PADS). `oyun/sohbet.js` AY_ROL/ayazP tabloları aynı kalmalı (test denetler).
- Düzeltme: `tickKnock` yuvasından 8 m uzağa itilen yaratığın savrulmasını azaltır; önce seri vuruş hedefi alanından çıkarıp canını yeniliyordu.
- Malzeme kaynakları Ayaz’a taşındı (`kdOzDusen`). Panel: `src/ayaz_panel.js`, ayarlar CFG.ayaz.
- Ölçüm (yazılımsal çizim, Orta): kamplarda 158–285 çizim çağrısı, 0,7–1,7 M üçgen. Yalnız normal vuruşla uygun ekipmanda türler 9–25 sn, Fenrag ~150 sn. Gerçek ekran kartında FPS ölçülmedi; iki gerçek oyuncuyla denenmedi (oda mantığı testte); sesler kulakla dinlenmedi.

## 2026.12.24.133 — Ayaz Dağları haritası ve Akhisar (2. aşama)
- Dosyalar: `ayaz_layout` (yerleşim), `ayaz_world` (arazi, buz, gökyüzü, hava, parçacık, ayak izi), `ayaz_kit` (yapı tipleri `ay_*`), `ayaz_town` (yerleşim, ladin ormanı, kaya), `game_ayaz` (geçiş, harita, NPC, atmosfer). Dünya kayması −2200; `x < −1300` Ayaz sayılır.
- Hava `AY_SIRA` tablosundan ortak saatle seçilir (5 dk). Yönetici panelindeki hava seçimi burada da geçer.
- Ölçüm (yazılımsal çizim, Orta ayar): şehir 292 çizim çağrısı, 0,9 milyon üçgen; Sakura aynı ölçümde 279 ve 1,6 milyon. Gerçek ekran kartında FPS ölçülmedi.
- Denendi: giriş, dönüş, kayıtlı konum, yeniden doğma, rota, köprüler, NPC hizmetleri, gece, tipi, kuzey ışığı. İki gerçek oyuncuyla ve sesle denenmedi.
- Sırada: 16 yaratık, 4 patron, Kor Taşları, yönetim paneli harita ayarları.

## 2026.12.24.132 — 55–70 ekipman, özel silah, Kader Parşömeni, demirci üretimi (Ayaz Dağları 1. aşama)
- `KD_TIER_LV` 14 kademe; 55 ve 60 dükkân ile rastgele ganimette, 65 ve 70 yalnız üretimde (`KD_DUSME_LV=60`). Takılar 50. seviyede kalır.
- `src/ozel_denge.js`: bütün oranlar, sınırlar, tarifler. `src/game_ozel.js`: ipucu, parşömen, üretim, düşme, duyuru, yönetim sekmesi (`CFG.ozel`).
- 3 milyon çekilişte dağılım tabloya uydu (`tests/ozel.test.mjs`). Üç sınıfta 12 silah ve 12 zırh oyun içi ekran görüntüsüyle bakıldı; koşu ve saldırıda yalnız 70. seviye takımlar denendi, binekte bakılmadı.
- 55+ silahta +4'ten itibaren taş ve rün damarları kendi rengiyle canlanır; dışarı ışık eklenmez.
- Buz Kralı Kristali ve Kadim Mamut Dişi, Ayaz Dağları açılana kadar geçici olarak 45+ Kor Taşı ve 40+ köy patronundan düşer.
- Merkezî sunucu yoktur: değer ve kimlik oyuncunun kaydında durur. Yeniden girmek değeri değiştirmez; kayıt dosyasını kurcalayana karşı koruma sağlamaz.
- Sıradaki: Ayaz Dağları arazisi, kar, hava, Akhisar; sonra yaratıklar, patronlar, Kor Taşları.

## 2026.12.24.131 · Sakura açık slotlar, yazıt metinleri, ağaçlar, Hava Kılıcı

- `sakura_town.js` `skAcikSlot`: kampların arasına çadırsız slotlar (`c.acik`). Komşu slotlar `skHucre` ile aynı düzeni paylaşır. Aynı anda en çok `SK_CANLI`=64 yaratık canlıdır, en yakın slotlar öncelikli.
- `sakura_metin.js`: 46 metin (`skm<seviye>_<sıra>`), can formülü `skMetinHp`; `sohbet.js` aynı formülü taşır. Eski SK_STONES kristalleri konmuyor.
- Patron dışındaki `sk_` yaratıkları `passive`. Gezinme `kdHydGez`, vuruş sınırında titreme `e.kdYer` ile giderildi. Sınama: `__metin.akis()`, `__metin.vur()`, `__metin.bosluk()`.
- Yaprak dokularının küçük kademeleri `skMip` ile doluluk korunarak üretilir; `pine.webp` yeniden çizildi (`tools/sakura/foliage.py pine`).
- `KD_WSK_MOVES.aura` ve `.spin` yenilendi; `kdHavaPatla`, `kdImpactKick('hava')`.
- Denenmedi: gerçek ekran kartında kare hızı, iki gerçek oyuncu.

## 2026.12.24.130 · Balıkçılık

- Modüller: `balik_veri.js` (bütün oranlar, türler, kurallar), `balik_olta.js` (olta modeli, duruşlar, misina, su), `game_balik.js` (oynanış, çanta, yemek, görev), `balik_npc.js` (Salih, Hiro, iskeleler, pencereler), `balik_panel.js` (ortak oyun, duyuru, yarışma, panel).
- Olta `silah` yuvasında `it.rod=1` taşır; `it.o` tecrübe ve kayıtlarıdır. Demirci, efsun ve taş oltayı kabul etmez.
- Merkezî sunucu yok: atış sonucu oyuncunun kendi bilgisayarında işlenir, karşıdan gelen duyuru ve yarışma satırı aralık denetiminden geçer.
- Deniz olmadığı için tuzlu su türleri Ay Gölü'ndedir. Ayaz Dağları türleri yalnız veri olarak hazırdır.
- Denendi: üç sınıf, satın alma, kuşanma, atış, yakalama, yürüyünce iptal, geliştirme, pencereler. Denenmedi: iki gerçek oyuncu, gerçek ekran kartı, seslerin kulakla dinlenmesi.

## 2026.12.24.129 · Düz vuruş sabit

- `kdZar(kind)`: normal/finisher/secondary için rastgelelik yok; yetenek ve zamanla hasar ±%10 kalır. Düello da aynı kuralı kullanır.
- 4. darbenin 1,6 katı kaldırıldı, `KD_DUZ_GUC=1.15` dört darbeye eşit dağıtır (ortalama güç aynı). İtme ve görsel vurgu durur.
- Yandaki ikinci/üçüncü yaratık da tam vuruş alır (eskiden %55; toplu av hızlanır). Silah kartı tek saldırı değeri gösterir.
- Statü: `kdStatAtk` savaşçı/suikastçıda Güç +1, büyücü/Ay Işığı'nda Zekâ +1 (Güç +0,3) saldırı. Eski Ruh = Zekâ (indeks 4). Büyü sınıflarına Güç+Ruh puanı bir kez iade (`korJournal.zk`). Yeni efsun: `guc`, `zeka` 2–12. C ekranında `kdDuzVurus`.

## 2026.12.24.128 · Ortalama/beceri silahı, efsun penceresi

- Kural (kullanıcı, 24 Aralık): iki satır aynı anda artı olamaz; biri artıysa öbürü eksi. `kdOs` eski iki artılı kaydı da düzeltir.

- `src/game_efsun.js`: `it.os=[ortalama, beceri]`, `KD_ORT_W` olasılık tablosu, `KD_OS_SANS` %6 (yalnız Daigo). Ortalama son hasara, normal vuruşta uygulanır (`base_pre.js hurtEnt`); beceri `S.skillp`'ye eklenir. `castT` sırasında beceri yüzdesinin iki kez sayılması düzeltildi.
- Efsun Değiştirme ve Ekleme malzemelerinin kullanım yeri yoktu; pencere ve sürükle-bırak eklendi. Değiştirme `os` satırını silmez.

## 2026.12.24.126 · Canavar rolleri

- `SK_ROL` (sakura_town.js ve sohbet.js, ikisi aynı): can ve tecrübe çarpanı. Hesap: Sv. 1–50 kesintisiz av var, 50 sonrası Gülçan avları seviye farkı cezasına girer; 50+ için yeni bölge gerekir.

## 2026.12.24.125 · Gülçan patronları, on yeni tür, Öfkeli hâller

- `tools/haydut/hyd3.py`: kaplumbağa kabuğu, gaga, tüy ve kanat, tilki maskesi, çengel el, kadın gövde (`kadin=True`). On tür + dört patron.
- Bir seviyede ikinci tür `b` ekiyle numaralanır: `'31b'` → `sk_31b`, anahtar `sk31b_12`. Öfkeli hâl `f` ekidir (`sk_26f`): yalnız `KD_HYD_OFKE` ve `skOfkeVar` listesindeki türler; kullanıcı renk çeşidine sınırlı sayıda izin verdi (24 Aralık).
- Patronlar: `SK_PATRON`, `SK_ARENAS`, `kdPatronKoy`, `kdPatronOzel`; sunucu anahtarı `skr_0–3`, can 15 kat. Yeniden doğma 15/20/25/30 dk.
- Sınama: gerçek iki oyuncuyla patron dövüşü yapılmadı.

## 2026.12.23.124 · Gülçan'ın bütün bölgeleri dolu

- 14 yeni model: `tools/haydut/hyd2.py` (tarifler) + `zirh.py` (levha zırh, miğfer, maske, pelerin, boynuz, yele, yeni silahlar). `python3 hyd2.py <ad>` → `python3 ihrac.py <ad>`. Atlas 1536.
- `KD_HYD[..].stil`: aynı dövüş tarzındaki türler hareket tablosunu paylaşır (`cift`, `katana` yeni). `iki`: ikinci elin sap üzerindeki yeri (eksi: kabzanın altı).
- Modeller artık bölgeye yaklaşınca yüklenir (`kdHydAkis`, 290 m); 430 m uzaktaki türün dokusu ekran kartından bırakılır.
- `SK_GRUP`: her bölgenin kendi kamp düzenleri. `skGrup` on dakikada bir düzeni kaydırır; ortak saatten hesaplandığı için birlikte oynayanlar aynı grubu görür.
- Kor Taşları `kor12–14` (nehir, tapınak, kale) istemcide ve `sohbet.js`'te tanımlı.
- Bekleyen: Gülçan bölge patronları.

## 2026.12.23.123 · Gülçan haydutları (birinci aşama)

- Yedi insan düşman: `kaynak/tools/haydut` (`python3 hyd.py <ad>` → `python3 ihrac.py <ad>`; MakeHuman CC0 gövde + kendi kıyafet/silah/doku). Aynı anda tek üretim çalıştır, bellek 8 GB.
- `src/game_haydut.js`: duruş, yürüyüş, koşu, vuruş, nara, sarsılma ve ölüm IK ile üretilir (`KD_HYD_DURUS`, `KD_HYD_VUR`, `KD_HYD_NARA`). Yeni tür: `KD_HYD` satırı + `SK_MOBS` model adı + `SK_GRUP` dizilişi + `ses_haydut.py`.
- `src/sakura_kamp.js`: çadır, ateş, silah askısı, barikat, hedef, yük. Kasılma alanının dışına dizilir.
- Gülçan canavar seviyeleri kimlikle aynı: 25–45 (`sohbet.js` dahil). Köylü NPC modelleri canavar olarak kullanılmaz.
- Bekleyen: 25, 29, 34 numaralar; Kara Sis Birliği (35–39); Sürgün Samuraylar (40–45); bölge patronları. Bu bölgelerde kamp kurulmaz.
- Ölçülmedi: gerçek ekran kartında FPS.

## 2026.12.23.122 — +9 silah, nal sesi
- +7/8/9 silahta hâle, sarmal ve kendiliğinden yetenek alevi kaldırıldı. Silaha metal rengi verilmez; artı yükseldikçe kendi rengi doygunlaşır ve içten parlar, +7 üstünde beyaz yıldız çakar (`game_forge_glow.js`, `game_gear.js`). Alev yalnız `P.fx.weaponAura` ile çizilir.
- Nal: `tools/ses_yetenek.py KAYNAK nal` yalnız tok katmanı üretir (2 kHz üstü yok).
- Gülçan haydutları: kodla üretilen insan taslağı yeterince gerçekçi bulunmadı, oyuna alınmadı. İlk 6 karakter Meshy ile üretilecek (okçu 27, satırcı 26, pençe 28, yağmacı 30, okçu 31, gürzcü 33); seviyeler kullanıcı isteğiyle 25–45 olacak.

## 2026.12.23.121 — Kapı, Rün Halkası, Gelişim
- Hata: Rün Halkası saniyede bir 3,4 m içindeki her canavara hasar veriyordu. Hasar kaldırıldı, yalnız koruma kaldı. `__kendiHasar()` ile ölçüldü: büyücü, savaşçı ve şaman koruma yetenekleri açık, 12 vuruş alırken 0 hasar verdi.
- Yelkor kapıları kodla üretilen `kdSehirKapisi` oldu; `yelkor_gate.glb` silindi. Kapı nöbetçileri kaldırıldı, devriyeler durur.
- Gelişim sekmesi ve Kor Ruhu kaldırıldı; harcanan Demirci Taşı geri verilir (`kdRetireOld`).
- Sırada: Gülçan haydutları.

## 2026.12.23.120 · Büyücü vuruşları, Ay Işığı gövde dili, sesler

- `SPECS.mag_element.act`: 2. yuva `golgepence` (`t:'golge'`), 3. yuva `alevdarbe` (`t:'alev'`), işleyen kod `src/game_kara.js`. Yuva kademeleri aynen sürer. Alan nişanı (`aoeAim`) ayardan ve akıştan kalktı.
- Ay Işığı: `KD_FAN_BODY` (`src/game_fan.js`) her yeteneğe yükselme, ileri kayma, dönüş ve diz çökme verir.
- Ses: `tools/ses_yetenek.py` katmanlı CC0 kayıtlardan `sk_*`, `nal_*`, `pati_*` üretir; eşleme `KD_YETENEK_SES` ve `KD_NAL`. Nida her vuruşta (`kdNida`, `kdSirali`).
- Seçim ekranı silahı `kdTierWeaponReady` ile modelin inmesini bekler.

## 2026.12.23.119 · Zorluk, 1. seviye zırhlar, binek kuralları

- Zorluk: `kdMobHp` = 120+44l+5,2l² (önce 70+26l+4,2l²), `kdMobAtk` = 16+7l+0,2l². Aynı can formülü `oyun/sohbet.js` içinde de var, ikisi birlikte değişir. Kor Taşı canları yaklaşık x1,35. `baseAtk` 9, 1. kademe silah 9. Aynı seviyede +0 eşyayla vuruş sayısı: Sv.1 7,8 · Sv.8 11 · Sv.20 17 · Sv.50 28 (`tests/denge.test.cjs`). Tecrübe değişmedi.
- 1. seviye zırhlar: `kisa.py` içinde `war0`, `mag0`, `spi0`; dosyalar `*_armor_t0.glb`. Üretim betiği iskelet şablonu olarak eski `*_armor_lv01.glb` dosyasını ister (git geçmişinde, 118 ve öncesi).
- `src/game_binek.js`: Ctrl+G (`kdBinekTusu`), binekte vuruş ve yetenek kuralları, silahsız savaşçı kuralı.

## 2026.12.23.118 · Büyücü beş yetenek, sürükle bırak

- Vuruş aralığı `WPN_ARCH`: war .53, asn .56, mag .59, spi .54; binek ×.95. Vuruş hasarı aralıkla birlikte ayarlandı.
- `SPECS.mag_element.act`: karakure, buzmizrak, ruhpatl, meteor, runhalka. Eski sekizli kayıt `kdMageFive` ile bir kez çevrilir (`p.kdMageRev=5`), düşük kademenin puanı, kitabı ve taşı iade edilir. Büyücüde silah parlatma yok. Ateş Fırtınası, Yıldırım Zinciri, Gece Ateşi ve Ruh Kılıçları listede değil.
- Karanlık Küre: seçili hedef ister, `kdKaraKure(s,t)`; renk ve boy `KD_KURE_RENK` (kademeye göre), efekt tonu `KD_CASTER_TONE.mag.karakure` dörtlüsü.
- `src/game_tasi.js`: çantadan sürükleme. Boş yer: `kdTasiSor` (yere bırak / sil). Oyuncu: `kdTradeAsk` + `kdTasiBekle`. Ticaret penceresi: `kdTasiTeklif`. Yere bırakılan eşyayı yalnız bırakan görür; toplanınca görev saymaz (`d.eski`).
- İki gerçek oyuncu arasında üstüne bırakıp ticaret açma denenmedi; pencere ve sürükleme tek oyuncuda sınandı.

## 2026.12.23.117 · Savaş sesleri, taş basma, demirci penceresi

- `src/game_ses.js`: `kdNida` (karakter nidası, `KD_NIDA` sıklık), `kdSesTuru` (canavar ses ailesi), `kdMobSes` (olasılık ve ara). Sentez canavar sesi kaldırıldı. Ayar: `P.opt.nida`. Yeni sesler `tools/ses_isle.py` ile hazırlandı, hepsi CC0. Seçim dalga biçimi ve perde ölçümüyle yapıldı, kulakla dinlenmedi.
- `src/game_pencere.js`: `kdSor` / `kdBilgi` tek soru penceresi (tarayıcı `confirm` kullanılmaz; düğmeye odak verilmez, çünkü Boşluk saldırı tuşudur). Ruh taşı `kdTasPencere` ile sürükle bırak; `renderUp` burada yeniden tanımlı. Yanma eşiği `CFG.upgrade.burnFrom` (+4) değişmedi.
- `itemName` artık kanat dışındaki her ekipmanda +0 yazar.
- Altın Kraliçe: boy 2,55 (önce 3,1), menzil 7. Can yenileme `KR_CAN`: 10 sn'de bir, savaşta %1, savaş dışında %2. Kaldırılıp yeniden gelince canı `slot.krHp` ile sürer.

## 2026.12.23.116 · HD görüntü, beden ölçüsü, vuruş hızı

- `src/game_hd.js`: dünya, ekranla aynı renk uzayında bir hedefe çizilir (`kdHdTarget`, `isXRRenderTarget` + `RGBA8`), derinlikten temas gölgesi (yarım çözünürlük, `ao` 1: 9 örnek, 2: 16 örnek), gökyüzü, hava derinliği, parlama ve keskinlik tek birleştirme geçişinde (`kdHdOut`). İlk karede GL hatası olursa eski doğrudan çizime döner (`kdHd.bad`). `low` hazır ayarı bu hattı hiç kullanmaz.
- Yakın detay (`det`): `kdPatch` ile malzemeye eklenir; `reg()` çağrısı `userData.kdKind` (`char`, `world`, `leaf`) değerine bakar. Göz yerleri `KD_EYES`.
- HD doku (`tex` 2): zeminin renk ve normal katmanları 2048; tahmini 270 MB fazladan ekran belleği. Grafik belleğine giden diziler CPU'dan silinir.
- Beden: `KD_PHYSIQUE` ve `KD_ARMOR_SLIM` (`game_armor.js`). Göğüs ve bel değeri bedenle zırhta aynı olmalı, eklemler ortaktır.
- Vuruş aralığı (Sv. 50 silah, ölçüldü): yaya 0,47 sn, binek 0,43 sn (önce 0,69). Vuruş başına hasar x0,86; saniyelik hasar yaklaşık %25 arttı.
- Ölçülmedi: gerçek ekran kartında FPS ve bellek.

## 2026.12.23.115 · Vuruşlar ve kara büyüler

- Savaşçı düz serisi: `src/game_flow.js` `KD_WSK_MOVES.k1..k4` (`chain:1`; her darbe öncekinin `z` duruşundan başlar). `basicAttack` yaya savaşçıda `kd_wsk_k1..4`, binekte eski klipleri çalar. Darbe anı `userData.kdContact`. Saldırı süresi ve hasar değişmedi.
- `src/game_kilic.js`: kılıç izi (hız 5 m/sn altında görünmez) ve Hava Kılıcı (`kdHavaBlade`, `kdHavaSpin`). Klibin 17. alanı gövdenin dönüş açısıdır.
- `src/game_kara.js`: Karanlık Küre, Rün Halkası (`P.fx.runHalka`), Ruh Kılıçları. Büyücünün 8 yeteneği var (`SKN=8`); diğer sınıflarda 5. Kitap düşüşü `kdBookSlot()` ile sınıfın yetenek sayısına uyar.
- Simgeler `tools/ikon/yetenek.py` ile üretilir. Testler: `tests/kilic.test.cjs`.
- Doğrulanmadı: iki oyuncuyla yeni efektlerin karşı ekranda görünmesi, gerçek ekran kartında FPS.

## 2026.12.23.114 · Sv. 25–50 eşyaları

- 10 kademe açık (`KD_GEAR_TIERS`). Zırh üretimi: `tools/ekipman/kisa.py` (savaşçı t1–t9, büyücü t1–t2, t4–t6, t8–t9, Ay Işığı t1–t9). Büyücü t3 `tasarim.py`, t7 `tasarim2.py`: bilerek uzun bırakılan iki cübbe. Silahlar `silah2.py`, takı simgeleri `taki.py`; ardından `sikistir.mjs ... .42` (ağır modellerde .36).
- Zırh kuralı (kullanıcı): görünen kask yok, uzun etek sınıf başına en çok 1–2, her zırhın kesimi ayrı. Ay Işığı'nın beden ölçüsü `kisa.py` içinde tanımlıdır; ölçülen gövde sırttaki saçı da sayıyordu.
- Sınır: zırh en çok 30 bin üçgen, 2 MB; `tests/armor.test.mjs` 30 zırhın hepsini denetler.
- Denge tablosu `tests/denge.test.cjs` çıktısında. Oynanarak ölçülmedi.

## 2026.12.23.113 · Kareli dükkân ve 1–20 eşya dengesi

- Dükkân: `src/game_items.js` (`kdCatalog`, `kdRenderShop`, `kdBuy`, `kdSellClick`), görünüm `oyun/ui.css` `.kd-dk*`. Yeni eşya `KD_GEAR_MODELS` veya `TYPES` tablosuna eklenince tezgâha kendiliğinden girer.
- Kademe seviyeleri `KD_TIER_LV` (base_pre.js) ile belirlenir, `KD_GEAR_TIERS` açık kademe sayısıdır. `tier*7+1` kullanılmaz.
- Denge hedefi `tests/denge.test.cjs` ile korunur. Hesap (sınıf çarpanı, efsun, taş ve yetenek hariç): Sv. 20'de aynı seviye av +0 ile 12, +9 ile 8 vuruş. Oynanarak ölçülmedi.

## 2026.12.23.112 · Zindan savaşı ve Altın Kraliçe

- `src/zindan_savas.js`: havuzlu efektler, zehir (`KD_ZEHIR`: 10 sn, saniyede canın %0,55'i, öldürmez), tükürük, yumuşak yürüyüş, kraliçe yapay zekâsı. Kraliçe `zrq`, çağırdığı yavrular `zrk_0..5`; canları `oyun/sohbet.js` ile aynı.
- Ölçüm (yazılımsal çizim, 1. oda, 420 kare): kovalayan örümceklerde dur-kalk %42 → %0, geri sekme %5,8 → %0, oyuna girince en uzun kare 135 → 55 ms. Gerçek ekran kartında ölçülmedi.
- Doğrulandı: oyun içi görüntü (zehir, sayaç, tükürük, patron çubuğu, sarsıntı, sıçrayış, zehir yağmuru), birim testleri. İki oyuncuyla kraliçe savaşı denenmedi.

## 2026.12.23.111 · Zindan I. Kat: 10 oda, 10 tür

- Kullanıcı örnek bölümün kalitesini onayladı. Plan `ZN_PLAN` + `ZN_KOR` (`zindan_yapi.js`): 56×56 m oda, 18 m geçit, 74 m adım. Taş kalıpları (`znKalip`) bir kez kurulur, odalara `znKoy` ile yerleşir; renk `znRenk`. Engeller `ZN_ENGEL` tablosunda (kalıptaki parça yerleriyle birlikte değişmeli).
- Türler ve adetler `ZN_MOBS`; yuva yerleri `znYuvalar()` (her istemcide aynı). `oyun/sohbet.js` `KD_ZN` aynı seviye/adet olmalı; testler denetler. Yalnız bulunulan ve kapısına yaklaşılan odanın örümcekleri canlıdır.
- Titreme: hacim ışığı dalgalanması %27 → %2 ve yavaş; ışık havuzu geçişleri yumuşak (`znHavuzIsik`).
- Yazılım çizicide: yükleme 5,6 sn, 1. odada 34 örümcekle 265 çizim çağrısı, 1,5 M üçgen. Gerçek kartta FPS ölçülmedi. İki tarayıcılı deneme 109'da yapıldı; yeni oda tablosu yalnız otomatik testle doğrulandı.

## 2026.12.23.110 · Zindana T ile geçiş

- T penceresinde `data-zn="gir"`; güvenli alan şartı var. Zindanda T çıkış penceresini açar (giriş salonu şartı).

## 2026.12.23.109 · Karanlık Ağ Zindanı, 1. aşama (örnek bölüm)

- Bölge `zindan`: dünya x=4000. Dosyalar: `src/zindan_kit.js` (taş takımı, malzeme, ışık hacmi, zehir/alev/sis), `src/zindan_yapi.js` (oda planı, parçalar, kurulum, yürüme), `src/game_zindan.js` (geçiş, kamera, örümcek, harita, NPC), `src/game_spider_rig.js` (8 bacak çözümü ve hareketler).
- Üretim araçları: `tools/zindan/doku.py` (dokular), `tools/zindan/orumcek.py` (6 örümcek GLB). Işık yüklemede 3B dokuya pişer; duvar ışığı keser, meşale sayısı karede maliyet eklemez. Zindan malzemeleri nokta ışık hesaplamaz, karakterler ışık havuzunu kullanır.
- Yeni oda: `ZN_ODA` + `znDuvar/znZemin/znMuhur`; yeni yuva: `ZN_YUVA` ve `oyun/sohbet.js` `KD_ZN` birlikte değişmeli (test denetler). Kullanıcı görsel kaliteyi onaylamadan kat çoğaltılmayacak.
- `npc_guard` modeli kullanıcı isteğiyle tamamen kaldırıldı (dosya, yükleme, lisans kaydı); geri eklenmeyecek. Bütün muhafızlar `KD_NPC_MODELS` içindeki Meshy şövalyelerini kullanır, tanımsız muhafız `npc_dark_knight` olur.
- `ZN_MIN_LEVEL=0` (test). Yayında 30 yapılacak.
- Gülçan 25–45 → 20–30: `skSv(no)`; kimlikler (`sk_25`…`sk_45`) değişmedi.
- Doğrulandı: yazılım çizicide ekran görüntüleri; giriş/çıkış; yürüme ve yol; grup saldırısı; geri dönme; yeniden doğma; iki tarayıcıda ortak konum, can, ölüm, doğma (küçültülmüş dokuyla).
- Ölçülmedi: gerçek ekran kartında FPS. Zindan yaklaşık 0,8 GB ek bellek kullanıyor (Düşük ayar, yazılım çizici). Yapılmadı: katlar, patronlar, zindana özel ganimet, görevler, dağdaki giriş kapısı, uzaktan saldıranların mesafe koruması, yönetim panelinden doğma süresi.

## 2026.12.23.108 · Ay Işığı düz vuruş temposu

- `KD_FAN_MOVES` atk1/2/4/3: hazırlık kısaldı. Oyunda ölçülen isabet 0,19/0,19/0,19/0,33 sn (önce hesapla 0,26/0,26/0,26/0,53), vuruş arası 0,59-0,67 sn (savaşçı 0,62). Menzil 1,45+0,75b → 1,8+0,9b. Vuruş hasar katsayısı 1,16 → 1,12. Ölçüm: `window.__ritim()`.

## 2026.12.23.107 · Hayvan saldırı temposu

- `KD_MOB_TEMPO` (`base_pre.js`): iki vuruş arası 1,45-1,8 sn (önce yaklaşık 3 sn), vuruş başına hasar x0,66. Kurt ve ayıda oyun içinde ölçüldü (`window.__vurus`).

## 2026.12.23.106 · Türe özel saldırılar

- `game_beast_moves.js`: `KD_MOVES` (anahtar duruşlu hareketler) ve `KD_STYLES` (tür → 3-5 hareket; sonuncusu güçlü vuruş `atk3`). Yeni stil eklemek için yalnızca bu iki tablo değişir. `kdHit` hasar anıdır, `mobAttack` onu kullanır; `kdPickAttack` aynı hareketi üst üste seçmez.
- Ayı, tilki ve domuz da `kdRigBeast` iskeletine geçti. Pati ucu ayağa bağlı; modelde yapışık ayak arasındaki üçgenler atılır (iki parsın yürürken gerilen patileri düzeldi). Yüz sertliği bütün türlerde testli.
- Eski hareketlerde kalanlar: tavşan, eski geyik (`mnt_deer`).

## 2026.12.23.105 · Kol duruşu

- `kdNaturalGait` (`game_mage_pose.js`): savaşçıda silahlı kol geriden öne alındı, dirsek bükümü arttı (duruş, yürüyüş, koşu, savunma). Boş kol bütün sınıflarda hafif önde.
- Binekte kılıç: `kdMountedCut` (`game_weapon_rig.js`). Yer vuruşu klibi yalnız zamanlama verir; üst gövde biniş duruşunda kalır, kol ve kılıç `KD_MOUNT_CUTS` anahtar duruşlarıyla çözülür. Normal vuruşlar ekranda denendi; binek üstünde yetenekler ayrıca denenmedi.

## 2026.12.23.104 · 21 yeni hayvan modeli

- `KD_BEAST_SLOTS` (`game_yelkor_starter.js`): eski tür kimliğine yeni ad, model ve boy verir. Kimlik, seviye ve sürü yeri değişmez; kayıt ve `sohbet.js` etkilenmez.
- `game_beast_rig.js` `kdRigBeast`: 19 kemik, ölçüler modelden alınır, kafatası tek kemiğe bağlı, dururken bacak modelin düz duruşunda, yere basan ön diz kırılmaz (testli). `head`/`neck` değerleri modelin yan görünüşünden okunur.
- Yeni model ekleme: `tools/hayvan/sadelestir.mjs` → `doku.py` → `assets/meshy/<ad>.glb` → `KD_MESHY_ANIMALS` + `KD_BEAST_SLOTS`.
- Kullanıcı kararı: dokusu kötü modeller eklenmez. Elenenler: ak dev kurt, kahverengi köpek, bozkır kurdu, yeleli kara kurt, altın boynuzlu koç (gözü bozuk), kahverengi megaloceros (boynuzu eksik), oyuncak görünümlü yavrular.
- Ölçülmedi: gerçek ekran kartında FPS ve yükleme süresi.

## 2026.12.23.103 · Denge, etkinlik, +7/+8/+9 zırh, Ultra düzeltmesi

- Ultra'nın düşme sebebi: `auto` (kasınca kaliteyi düşür) her ön ayarda açıktı; 52 FPS altında çözünürlüğü %64'e kadar indiriyordu. Artık yalnız Düşük'te açık, ayarlardan elle açılabilir.
- Zırh +7/+8/+9: renkli kenar ışığı yok. `game_gear.js` `kdMetal` levhayı metalleştirir; `game_gear_stars.js` yüzeyde yerinde çakan yıldızları çizer. Çanta simgesinde CSS yıldızları.
- Denge: `kdNeedKills` Sv.1 23, Sv.10 235, Sv.20 685 av. `KD_XP_CAP` tek kaynaktan en çok %5 (canavar), %12 (taş), %15 (patron), %30 (görev); etkinlik yüzdesi tavanı da büyütür. Oyuncu taban saldırısı 14+3,2/sv., silah tabanı 16/46/88/140. Yetenek çarpanı `KD_SKILL_DMG` .66, yetenek seviyesi başına %4,2. Canavar canı `kdMobHp` = `sohbet.js` içindeki formül, birlikte değişir.
- Etkinlik: `game_event.js`, imzalı `op:'event'`; odaya sonradan girene tekrar gönderilir, süre dolunca kapanır.
- Yönetim paneli F9, ölçüm paneli F10.
- Ölçülmedi: gerçek ekran kartında FPS. Denge hesapla ve testle kuruldu, uzun oyunla doğrulanmadı.

## 102 — Pet, ruh taşı, eşya bilgisi, statüler (23.12.2026)
- `src/game_pet.js` + `tools/petler.py`: 5 özgün pet (`oyun/assets/pets/*.pet`, SDF yontusu, pişirilmiş gölge, kemik ağırlığı). Seviye `P.petb[id]`, sahiplik `P.mats.pet_<id>`; petin tecrübesi oyuncunun yarısı, ihtiyacı 1,5 katı, seviyesi oyuncuyu geçemez. Efsunlar yalnız pet yanındayken `kdPetBonus` ile eklenir. Karşı oyuncu adı ve seviyesiyle görür. P = pet, yönetim paneli yalnız F10.
- `src/game_rpg.js`: ruh taşları (`KD_GEM`, 10 tür x 5 kademe, `it.s` en çok 3), bilgi penceresi (`tipHTML`), çantada sağ tık, binek mühürleri (`mnt_<id>`, `P.mounts` girişte dönüştürülür), can/SP çubuğu düzeltmesi (`calc` sonunda tek kırpma).
- Zırhın gizli HP değeri kaldırıldı, aynı can seviyeye verildi; HP ve SP yalnız efsun, taş, statü ve petten gelir.
- Statüler `korJournal.stats` 6 sayı: Güç, Dayanıklılık, Şans, Can, Ruh, Çeviklik. Seviye başına 3 puan, statü başına en çok 90.
- Kask, kalkan, kolye, bilezik, ayak türleri geri geldi (üstte görünmez). Simgeler `tools/taki_simge.py` ile oyunun kendi atlasından; bilezikler çizim.
- Envanter: sınıf silueti üstünde vücut yuvaları, çanta 48'lik sayfalar, 180 ekipman; depo 80.
- Büyücü/Ay Işığı: `KD_CASTER_TONE` ve `kdSigil` (rün yıldızı / nilüfer), `kdMoonCrown` hilal.
- Kor Taşı gövdesi katı (`kdKorPush`), fare seçim alanı geniş, boşluk tuşu yakındaki taşa vurur.
- Doğrulandı: iki oyuncuda pet adı ve seviyesi eşit, hata yok. Ölçülmedi: gerçek ekran kartında FPS.

## 101 — Kor Taşları yeniden (22.12.2026)
- `src/game_kor.js`: gövde kodla yontulur (`kdKorRock`), yazıt/çatlak tek üretilmiş dokudan okunur (`kdKorTile`), çatlak `kDmg` ile açılır. Zemin krateri, ışık sütunu, kırılma ve yerden yükselme aynı dosyada. Dış varlık yok; kaya dokusu mevcut `cliff_side`.
- 27 taş (3, 5, 8, 10, 13, 15, 18, 20, 25. seviyelerde üçer). Yeni anahtarlar kor8–kor11 ve a/b; can ve süre tablosu `oyun/sohbet.js` ile birlikte değişir.
- Av noktası, taş ve patron yerleri artık ağaçlardan ÖNCE hesaplanır (`kdHuntLayout`); ağaçlar bu yerlerden uzak durur. Önceden ağaç sayısı grafik ayarına bağlı olduğu için iki oyuncuda yerler farklı çıkabiliyordu. Düşük ve Yüksek ayarda 1176 av noktası + 27 taş aynı çıktı.
- Doğrulandı: iki oyuncu aynı taşı kırdı, ikisinde de kırılma ve aynı süre. Ölçülmedi: gerçek ekran kartında FPS.

## 22.12.2026 · Sürüm 100
- Sol tık `pointerdown` anında işler; `kdClickFree` süren normal vuruşu bırakır. Yol bulma sayısal anahtar ve kenar önbelleği (`WEDGE`) kullanır.

## 22.12.2026 · Sürüm 99
- Kök sebep: karşı oyuncunun mermisi tekrar oynatılırken hedefte tür bilgisi yoktu, `sizeOf` her karede hata verip `update` zincirini kesiyordu (donma, kaybolan oyuncu, işlemeyen vuruş). `kdWrap` ayrıca merminin isabet işlevini gönderirken çalıştırıyordu (çift hasar).
- `game_steady.js`: `kdRecover` hatada geçici nesneleri temizler; `kdKeepPeer` ile oyuncu oda yanıtına değil kendi akışına bağlı; `kdAnchors` + `kdPinPrograms` gölgelendiricileri bellekte tutar, `kdWarmEffects` girişte derler. Yeni ShaderMaterial eklenirse ısınma listesine de eklenmeli.
- Test: iki tarayıcı, doğrudan ve aktarma yolu, savaşçı+büyücü ortak av, düello, 9 sn sunucu sessizliği. Gerçek kartta ölçülmedi.

## 22.12.2026 · Sürüm 98
- `game_flow.js`: darbe çıktıktan .13 sn sonra karakter serbest (`kdFlowFree`), erken tuş sıraya girer (`kdFlowReady`). Savaşçı yetenek klipleri `kd_wsk_*`. `game_hit_fx.js`: yetenek başına darbe izi (`KD_HIT_FX`), `skHit.call(s,…)` ile çağrılır.
- `game_gear.js`: ekipman yalnız silah, zırh, kanat. `kdPruneGear` eski türleri kayıttan siler, bedelini öder. Görünüm `kdGearTone(plus)`.
- Yelkor: `KD_TOWN_SCALE` 1.18, köy çevresi `yelkorOut` ile kayar. Kamp = 4 küme × 4 hayvan; `kdHerdLevel` ve anahtar deseni `oyun/sohbet.js` ile aynı kalmalı. Deneyim: `kdNeedKills`.
- Sakura: iç sırtlar alçaltıldı, arazi yeniden üretildi, kümeler en çok 4.
- Kutsama kademeleri `kdBlessLook`; ahır binekleri `kdStableBegin`; hoş geldin `kdWelcome`.
- Yürüyüş ve duruş baştan yapılmadı; yalnızca ilk adım yumuşatıldı. Gerçek kartta FPS ölçülmedi. Bilinen: Tanyeli yayla patikası (-93,-120) çevresinde ~10 m kapalı.

## 22.12.2026 · Sürüm 97
- Şehir adı Tanyeli (`gulcan` kimliği kodda kaldı). `terrain.mjs`: köprü başından saraya tek rampa (eğim .29), şehir yolları .21 sınır; `skSteps` artık yalnız bordür çizer.
- Ağaç: yeni gövde/dal oranları, küçük yaprak kümeleri, 11,5 m aralık, 2690 → 1584 (Orta). Sis yoğunluğu artırıldı, ağaç çizim mesafesi kısaldı.
- `__gul.roads()` yolların yürünebilirliğini listeler. Kalan: yayla patikasında (-93,-120) 12 m kapalı kesim.
- FPS gerçek ekran kartında ölçülmedi.

## 22.12.2026 · Sürüm 96
- `src/game_social.js`: oyuncu menüsü (sağ ya da sol tık), grup paneli, toplu kutsama (20 m), ticaret (`tq/ta/to/tr/tc/td/tx`, tek numara ile bir kez uygulanır).
- `sohbet.js`: grup lideri, `pshare` (lvl/eq), `pkick`, 8 kişi, 60 m içindeki üyelere TP payı (toplam .35+.75×kişi). Ganimet yalnız vuranlara.
- İki oyuncuyla denendi: davet kartı, grup, paylaşım, kutsama, ticaret. TP payı oda testinde doğrulandı, oyun içinde avla ayrıca denenmedi.

## 22.12.2026 · Sürüm 95
- `src/game_duel.js`: yere düşürme (ölüm klibi ileri + geri), itilme, sersemletme; gerçek düello (15 m çember, `dh/dr/ds/da` iletileri, hasarı vurulan hesaplar). `sohbet.js`: `lose` işlemi, 3 dk süre.
- `game_combat.js`: 4 vuruşluk zincir, sınıf başına `dmg` dengesi. `game_fan.js`: `atk4` klibi.
- `src/game_forge_glow.js` (+7/+8/+9), `src/game_rank_glow.js` (yetenek aşaması ışığı), `tools/ikon/yetenek.py` artık özgün oymalı semboller üretir.
- İki oyunculu düello baştan sona denendi. Yaratığın yere düşmesi ve yetenek ışığı ekranda ayrıca görüntülenmedi.

## 22.12.2026 · Sürüm 94
- Zırh/silah dokuları yeniden: `tools/ekipman/ao.c` ile modelden hesaplanan gölge, perçin, kabartmalı kenar, sabaton, webp doku (EXT_texture_webp). Üç çan ayrı gövde.
- `src/game_say.js`: GM/TL/ADMIN duyurusu (sohbette "Duyuru" ya da `!yazı`; GM için yöneticinin imzaladığı yetki belgesi doğrulanır), baş üstü sohbet yazısı, kutsamayı seçili oyuncuya verme (16 m).
- Kutsama halesi yeniden çizildi (`game_magic.js`).
- Yetenek ikonları: `tools/ikon/yetenek.py`, kaynak Painterly Spell Icons (CC-BY 3.0). Dört aşama.
- İki oyuncuyla denendi: duyuru, GM yetkisi, sıradan oyuncunun duyuramaması, kutsamanın geçmesi, baş üstü yazı. Gerçek ekran kartında FPS ölçülmedi.

## 22 Aralık 2026 — Sürüm 93: 9 zırh, 9 silah, kendi oyun penceresi
- `tools/ekipman`: karakter gövdesi ölçülür, iç giysi ve plakalar o yüzeye giydirilir, dokular parça parça boyanır. Üretim: `python3 tasarim.py ÇIKTI KAYNAK`, `python3 silah.py ÇIKTI`, `node sikistir.mjs`. Zırhlar 19–29 bin üçgen, tek malzeme.
- Kademe 1/2/3 = Sv. 8/15/22; `KD_GEAR_MODELS` üzerinden dükkân, simge ve görünüm. Silahlar `kdTierWeapon` ile yüklenir; yüklenene kadar eski model görünür.
- 9 zırh gerçek hareket klipleriyle test edildi (`armor.test.mjs`), oyunda arkadan görüntüyle kontrol edildi.
- Başlatıcı 6.0: WebView2 ile çerçevesiz pencere, tam ekran veya pencere boyu; açılamazsa tarayıcı penceresine düşer. İlk açılışta `aktar.html` eski tarayıcıdaki kayıtları `kayit.json` dosyasına taşır. Windows'ta denenmedi, yalnız derlendi.

## 22 Aralık 2026 — Sürüm 92: başlatıcı 5.0, yetki, hava, arayüz, grafik
- **Köprüler:** Gülçan'daki 9 köprünün iki ucundaki yürünmez şerit kaldırıldı (`sakuraWalk`); `__gul.bridges()` hepsinde kapalı nokta bulmuyor.
- **Takılı yürüme:** `game_guard.js` kaybolan tuş bırakma olayını (sürükleme, iletişim kutusu, kesilen tuş tekrarı) yakalar; ilerlemeyen otomatik yürüyüş bir kez yol yeniler, sonra durur.
- **Arayüz:** Karakter penceresi tek sayfada bütün özellikler; Nitelikler sekmesi ve akçe kasası kaldırıldı (bakiye keseye döner). Pencereler ekrana sığar (`kdFitWindow`), uzun listeler sayfalanır, sürükleme yalnız GPU katmanı kaydırır. Sohbet yeniden yazıldı (Tümü/Genel/Özel/Sistem).
- **Yetki:** `game_rights.js`. ADMIN yalnız yönetici exe'sindeki ECDSA anahtarıyla açılır, işlemler imzalıdır, alıcı imzayı doğrular. Oyunculara seviye, akçe, puan, kitap, taş, ekipman, malzeme, unvan, yazı ve GM/TL yetkisi verilir. Unvanı yalnız yetkili verir. Özel anahtar depoya konmaz.
- **Hava:** Güneşli, bulutlu, yağmurlu, fırtınalı, sisli ve dört saat; odadaki herkese imzalı gider. Yağmur ve gök gürültüsü sesi üretilmiştir. Görünüm ekran görüntüsüyle onaylanmadı.
- **Grafik:** `gfx_options.js` (kopyası `oyun/grafik.js`) 8 ayrı seçenek. Uzak gölge kademeleri seyrek yenilenir; Ultra'ya huzme, parlama, keskinlik, sık çimen eklendi. Gülçan meydanı kare başına üçgen: Ultra 3,49 mn → 2,00 mn, Yüksek 2,45 mn → 1,93 mn (`renderer.info`, FPS ölçümü değildir). Otomatik akıcılık kare hızı düşünce çözünürlük ve ayrıntıyı azaltır.
- **Hata:** `reg()` ile sarılan malzemeler aynı program anahtarını paylaşıyordu; Yelkor'da bazı yüzeyler Yüksek/Ultra'da çizilmiyordu, düzeltildi.
- **Ağaçlar:** Gülçan ağaç yoğunluğu yaklaşık yarıya indirildi, yol kenarları açıldı.
- **Başlatıcı 5.0:** `oyun/baslatici.html` oyunla birlikte güncellenir; dosya/toplam oranı, hız, ayarlar, Oyna. İlk kurulum sayfası exe içine gömülüdür (`baslatici/hazirla.sh`).
- Doğrulanmadı: gerçek Windows'ta exe, gerçek FPS, sesler.

## 16 Aralık 2026 — Yelkor özgün arazi revizyonu (geliştirme dalı)
- İlk köyün 1.400 × 1.400 m arazi tabanı baştan tasarlandı: 42 m hisar platosu, 7 m vadiye inen kademeli güney yolu, kuzey/batı dar geçitleri, üç köprü ve beş geniş doğal bölge. Gerçek arazi verisinden harita rehberi ve mini harita yolları.
- Mevcut Yelkor bina ve şehir mimarisi korunuyor. 9 hizmet NPC’si meydana bakacak şekilde yerleşti; seyis geniş, çitli 30 × 34 m ahır/eğitim bölgesine taşındı.
- Açık dünya canavarları, bossları ve mühürleri geçici olarak kapatıldı. Eski tanımlar, kayıt, envanter, görev ilerlemeleri ve zindan dalgaları silinmedi. Savaş görevleri beklemede.
- 500/600 segmentli arazi ağına göre ana yol eğimi, üç köprü yaklaşımı ve su geçişleri test edildi; NPC ve canavar doğuşu mantığı testleri başarılı. Derleme başarılı. Tam 3D açılış, model görsel testi ve FPS ölçümü bekliyor. Canlı ana dal değiştirilmedi.

## 16 Aralık 2026 — Görsel market ve envanter (geliştirme dalı)
- Özgün 52 eşya ikonlu iki WebP atlas; market sekmeleri, adetli alışveriş, ekipman/iksir/ganimet envanter filtreleri, adet göstergesi, açıklama ve kullanım düğmeleri. Mevcut kayıt biçimi korundu.
- SP iksiri ganimeti, başarılı eşya toplamada kayıt, beceri kitabı/parşömeni görev düzeltmesi ve Sv.1–20 görev zincirine dört görev. Karakter ve yaratık modelleri değiştirilmedi.
- Derleme ve bağımsız market/çanta mantığı testleri başarılı. Tam 3D tarayıcı testi ve gerçek donanım FPS ölçümü bekliyor; bu aşama canlıya aktarılmadı.

## 15 Aralık 2026 — Çöl kaldırıldı
- Kumhisar çöl haritası, çöl canavarları (örümcekler, akrepler, yılanlar, golem, iskelet vb.), çöl bossları ve Kadim Firavun Mezarı derlemeden çıkarıldı; kodları `src_cool/` içinde yedekli. Işınlayıcı Ece yeniden Karataş'a ışınlıyor. Kumhisar'da kayıtlı karakterler başlangıç noktasına alınır.
- Kalanlar: kamera ön ayarları ve serbest eğme, Sv.100 sınırı, karakter/canavar ölçeği %20, meshopt+WebP sıkıştırma.
- Devir için DEVIR_NOTU.md'ye bak.
Son güncelleme: 13 Aralık 2026. Her geliştirme oturumu bu dosyadan devam eder.

## Altyapı
- Motor: three.js 0.170, tek sayfa (index.html içine gömülü paket). Kaynak: build/src (main.js = world + A + mid + loot + sys + ctl + snd + B + end), asm.py + patch.py ile birleştirilir, esbuild ile paketlenir.
- Modeller: assets/models (Poly Haven, LOD0/LOD1), assets/chars (Mixamo: warrior, mutant), dokular assets/tex, gökyüzü assets/hdri, sesler assets/sfx, imleçler assets/ui.

## Uygulandı ve test edildi (yerel tarayıcıda, ekran görüntüsüyle)
- Dünya: arazi (7 PBR katman), köy, nehir, köprü, şelale, savaş alanı, ağaçlar, çimen, HDRI, CSM gölge, SMAA, bloom, keskinlik, 4 grafik ayarı.
- Savaşçı (Mixamo, 13 animasyon), 3'lü kombo, 4 yetenek; Mutant canavarlar (9 animasyon), elitler, 2 patron (öfke, çağırma, yer darbesi, hücum).
- Kadim Mühürler (4 model ailesi), %75/%50/%25 koruyucu çağırma, parçalanma.
- Merkezi ganimet tabloları, 7 nadirlik, seviye farkı, yerde eşyalar (havuzlu), etiketler, nadir bildirimleri, otomatik altın toplama.
- Eldeki silahın gerçekten değişmesi (5 model), +4/+7/+9 ışıması.
- NPC'ler (4), tüccar, demirci malzemeleri ve +10, görev zinciri (8), avlanma rehberi, simya (6 kristal, 5 kalite, 6 yuva), üretim (8 tarif), iksirler ve aktif etkiler, 8x8 envanter, 11 ekipman yuvası, IndexedDB kayıt.
- Tıkla-yürü (A*), tıkla-saldır (otomatik yaklaşma ve saldırı), NPC'ye tıklayınca yürüyüp menü açma, menüden uzaklaşınca kapanma, eşyaya tıklayınca toplama, Tab ile hedef değiştirme, dinamik imleçler, hedef halkası, yaratık isim ve can göstergeleri (havuzlu, en fazla 22), Gök Yarığı için fareyle alan hedefleme.
- Yetenek VFX: Kılıç Fırtınası (dönen hilaller, çatlak), Hücum (iz, darbe), Kut Kalkanı (glif, kubbe), Gök Yarığı (yıldırımlar, glif, çatlak), silah izi, isabet hilali. Kademeye göre değişen katmanlar.
- Ayarlar penceresi (O): hassasiyet, yakınlaştırma, tıklayarak hareket, otomatik saldırı, otomatik iksir, otomatik toplama filtreleri, hasar rakamları, isimler.

## Uygulandı, test edilmedi
- Gerçek sesler (Kenney CC0: kılıç, darbe, metal, adım, para, kitap, sandık, kırılma, büyü). Başsız tarayıcıda ses çalınamadığı için duyarak denenmedi.
- Kitap okuma, sandık açma, simülasyon, kristal takma, üretim düğmeleri tek tek tıklanmadı.
- Gerçek donanımda FPS (kullanıcıdan rapor bekleniyor). Sağ tıkla kamera döndürmedeki takılmanın gittiği kullanıcı bilgisayarında doğrulanmadı.

## Kısmen
- Animasyon durum makinesi: Anim sınıfı geçişli oynatma yapıyor; Turn, Sprint, Dodge, Stun, Knockback, Draw/Sheathe ve binek animasyonları yok.
- Modüler karakter: yalnızca silah değişiyor; zırh, kask ve pelerin parçaları değişmiyor (Paladin tek parça zırh).
- Yaratık çeşitliliği: 5 tür aynı Mutant modelini kullanıyor (boy ve renk farkı). 

## Eksik
- Binekler ve petler (gerçekçi hayvan modeli gerekiyor).
- Harita yöneticisi, ikinci köy, zindanlar, portallar, 15 harita.
- 3 ek sınıf ve 32 aktif/16 pasif yetenek hedefi, 8 yetenek yuvası.
- Hava durumu, gece-gündüz, başarımlar, unvanlar, madencilik, balıkçılık, toplama, kostümler, setler, depo.
- Ayrı geliştirici test modu (test karakteri), animasyon/efekt/ses önizleme.
- Tek tıkla yerel başlatıcı.

## Engellenen (kullanıcı işlemi gerekiyor)
- Mixamo: yeni yaratık modelleri (Warrok, Maw, Parasite, Skeletonzombie vb.) için Chrome'da Adobe hesabıyla giriş gerekli.
- Sketchfab: gerçekçi at, kurt, panter, örümcek ve ejderha modelleri için Sketchfab hesabıyla giriş gerekli.

## Güncelleme: 4 sınıf + hesap sistemi (13.12.2026)
Uygulandı ve test edildi (Chrome swiftshader, otomatik test):
- Giriş, kayıt, beni hatırla, ayarlar, çıkış. Yerel hesaplar, PBKDF2-SHA256 (150.000 tur) + tuz; şifre düz metin saklanmaz.
- 5 yuvalı karakter seçimi; karakter oluşturma (ad + 4 sınıf); canlı 3D önizleme (sürükle: döndür, tekerlek: yakınlaştır); silme (ad yazarak onay).
- Eski kayıt (kut_save_v1) ilk kayıt olan hesabın 1. yuvasına taşınır.
- 4 sınıf, ayrı Mixamo modelleri: Savaşçı (iki elli kılıç), Suikastçı (yay), Kara Büyücü, Ruh Muhafızı. Sınıfa göre can/mana/saldırı/savunma çarpanları.
- Sınıf başına 8 aktif yetenek (Sv. 1/10/20/30/40 açılır) + 4 pasif (Sv. 5/15/25/35). Kısayol 1-8.
- Suikastçı, büyücü ve ruh muhafızı için menzilli normal saldırı (ok, ateş topu, ruh küresi mermileri).
- Oyundan "Karakter seçimi" düğmesiyle çıkış; çıkışta otomatik kayıt.
Uygulandı, test edilmedi:
- Tüm 32 yeteneğin tek tek görsel denetimi. Rastgele örnekler çalıştı, hata yok.
- Warrok modeli: yaban domuzu ve Tepegöz yerine bağlandı.
Eksik: yüz/saç seçimi (modeller desteklemiyor), binekler, evcil hayvanlar, ikinci köy, zindanlar, menü müziği, gerçek donanımda FPS ölçümü.

## Güncelleme: ikinci köy, zindan, evcil hayvan, menü müziği (13.12.2026)
YAPI NOTU: Eski kaynak index.html artık yok; derleme `build/build2.py` ile yapılır (base_pre.js + src/game_cls.js + src/game_world2.js + base_post.js). Yedek: src_backup/.
Uygulandı ve test edildi:
- Kartal Yaylası (2. köy, -30,-250): 4 ev, pagoda, kapı, surlar, fenerler; güvenli bölge; ışınlanma listesinde.
- 3 yeni NPC: Zindan Bekçisi Kaya, Seyis Aras (ahır), Hayvan Terbiyecisi İlay.
- Kadim Mağara (zindan): kayalık halka (doğal sınır), Sv. 8+, 2 canavar dalgası (seviyeye göre tür) + Mağara Hükümdarı Gürzek (Warrok modeli). Zaferde Alkarısı Sandığı, köye dönüş.
- Evcil hayvan: Kızıl Tilki (5.000 akçe, Sv. 5). Seni izler, altın +%10, yakındaki altını otomatik toplar.
Uygulandı, kısmen test edildi:
- Zindan 1. dalga doğdu (test edildi); 2. dalga, patron ve ödül akışı kodda var ama otomatik testte sonuna kadar oynatılmadı.
- Menü müziği: Web Audio ile kodla üretilen özgün ezgi (dron + pentatonik telli). Başlığın ilk tıklamasıyla başlar; açma/kapama düğmesi var. Ses başsız tarayıcıda duyulamadı.
Engellendi: Binekler. Ahır ve binme sistemi (R tuşu, hız bonusu, binek animasyonları) kodda hazır; gerçekçi CC-BY modeller (eşek, geyik, ayı, manda, ejderha, anka; ayrıca kurt ve beç tavuğu evcil hayvanları) Sketchfab girişi gerektiriyor. Chrome eklentisine bağlanılamadı.

## Güncelleme: binekler, evcil hayvanlar, zombi ailesi (13-14.12.2026)
Uygulandı ve test edildi (görsel kontrol):
- 6 binek, her biri ayrı gerçekçi model (renk değişimi yok): Eyerli Eşek (Sv.5), Orman Geyiği (15), Boz Ayı (20), Kara Manda (25), Kor Anka (35, uçan), Kızıl Ejder (45, hızlı koşarken havalanır). Seyis Aras'tan alınır, R ile bin/in, hız bonusu. Yön baş-kuyruk kemiklerinden otomatik hizalanır.
- Binici oturma pozu: Mixamo bacak kemikleri binerken kodla bükülür.
- Evcil hayvan: Beç Tavuğu (tecrübe +%5), Kızıl Tilki.
- Kemik Kemiren canavarları: Mixamo zombi modeli ve animasyonları.
Test edilmedi: binekte yürüme/koşma ve ejderin havalanması (hareket otomatik testte oynatılmadı).
Eklenmedi: geyik (Elk) modeli görünmedi; kurt modelinde yürüme yok; başka oyunlardan çıkarılmış ejderhalar reddedildi.

## Büyük revizyon (14.12.2026, madde 124–153)
### Uygulandı ve test edildi (otomatik tarayıcı testi, swiftshader)
- 135 Normal saldırı baştan yazıldı (tek durum makinesi, hasar isabet anında bir kez). Test: Savaşçı 1.3 sn oyun zamanında 1 vuruş (aralık 1.0 sn), Suikastçı 2 ok (aralık 0.77 sn). Menzilli mermiler artık ilerliyor (eskiden tickProj bağlı değildi → okçu/büyücü hasar veremiyordu).
- 134 Binek üzerinde saldırı: aynı saldırı yolu, menzil +0.9 m; binekli testte hasar uygulandı. Binici oturma pozu bacaklar bükülerek korunuyor.
- 132 Hasar alırken: normal %3 / elit %8 / patron %15 yetenek kesilme; hareket ve saldırı kilitlenmiyor.
- 143 Sürekli yürüme: hareketsizken idle bekçisi, odak/görünürlük/pencere açılışında tuş sıfırlama, ulaşılamayan hedefte komut iptali.
- 124 ESC menüsü: duraklatma, Oyun/Grafik/Ses/Kontrol ayarları, karakter değiştir, ana menü, hesaptan çık, oyundan çık (onaylı, kayıtlı), zindanda "Zindandan Ayrıl". ESC önce açık pencereyi kapatır.
- 138 Ölüm ekranı: Şehirden Başla / Bulunduğun Yerde (akçe karşılığı, zindan ve patron yakınında kapalı) / Karakter Seçimi; 5 sn koruma; komutlar temizlenir.
- 128–129 Sv.10 uzmanlık: 8 uzmanlık × (4 aktif + 3 pasif). 32 yeteneğin hepsi testte çalıştı ve hasar verdi; hata yok. Pasifler istatistikleri değiştirir. Yetenek Ustası Doruk ile değişim (puan iadesi). Uzmanlığa özgü beceri kitapları.
- 130 55 özgün yetenek ikonu (aktif kare bronz, pasif yuvarlak gümüş), kilitli soluk, bekleme süresi ve kalan saniye.
- 125–126 Arayüz sıfırdan: ortak tasarım sistemi (ui.css), Cinzel + Alegreya Sans (Türkçe), bronz/taş dokular, portre (canlı yüz görüntüsü), seviye madalyonu, sayılı can/mana, ince TP çubuğu, güçlendirme simgeleri, hedef ve patron çerçeveleri, mini harita çerçevesi.
- 127 İsim plakaları: oyuncu "seviye arması + isim (+unvan)"; sakin/saldırgan/elit/patron/mühür renkleri ayrı; uzaktakiler gizli.
- 133 Ejderha bineği kaldırıldı; sahipsene bedeli iade, kayıtlar kimlikle temizlenir.
- 137 Sınıf silahları: Savaşçı kılıç/estok/katana/çekiç/gürz, Suikastçı hançer (Gölge Avcısı; Nişancıda yay), Büyücü asa, Ruh Muhafızı mızrak — elde fiziksel model, +4/+7/+9 parlama. Silah adları sınıfa göre.
- 139/141 Kut Kasabası baştan: taş meydan + çeşme, 4 cadde ve kapı kulesi, surlar, pazar tezgâhları, han, demirci ocağı, silahçı, zırhçı, iksirci, depo, ahır (çitli), eğitim alanı (mankenler), muhafız kulesi, küçük evler; toprak yollar, çamur. NPC'ler kendi binalarının önünde; nöbetçi ve devriye muhafızlar; demirci çekiç vurur.
- 142 Geliştirme yalnızca demircide; envanterden sürükle-bırak; kıvılcım ve metal sesi.
- 144–145 Zindan: giriş portalı (ayrılma onayı), bitişte çıkış portalı, 4 aşamalı takip paneli (Muhafızlar 8 → Kadim Mühür → Mağara Bekçisi → Hükümdar). Kurallar: anahtar yok; tamamlanmadan ayrılınca ilerleme silinir, bekleme yok; tamamlanınca 60 sn.
- 147 Canavarlar 3–5'lik sürüler, yardım çağrısı; düşük seviye türler sakin (saldırılınca karşılık); bölgeden uzaklaşınca geri döner.
- 148–149 Gerçek sesler: kılıç/ağır darbe, canavar acı/ölüm, patron kükremesi, ok/büyü, toplama, seviye, binek adımı; ortam: kasaba kuş-rüzgâr, orman, çeşme suyu, sakin kasaba müziği (CC0). Ses ayarları ESC'de.
- 150 7 öğretici görev (silah kuşan → ilk canavar → topla → demirci → mühür → Sv.10 → uzmanlık).
### Kısmen / test edilmedi
- Seslerin duyulması (başsız tarayıcıda ses yok), gerçek FPS (GTX 1660 Ti'de ölçülmedi; FPS sınırı konmadı).
- Sürükle-bırak ile geliştirme kodda var, otomatik testte sürükleme yapılmadı.
### Yapılmadı (dürüst kayıt)
- 136/146 Karakter modelleri değiştirilmedi (mevcut 4 Mixamo modeli zaten farklı); modüler zırh/kask parçaları yok (modeller tek parça), kask çıkarınca yüz değişmiyor.
- 140 Yeni tepe/vadi/gizli mağara eklenmedi; mevcut arazi ve tek nehir köprüsü korunuyor (eğim sınırı yalnız çok dik yerlerde).
- Gölge Avcısı için hançer saldırı animasyonları yok (Mixamo'dan ayrıca indirilmeli); yay animasyonları kullanılıyor.
- Düzeltilen çökme: 8 eski beceri kitabı kimliği (book4–7) MATDEF'te yoktu; kitap düşünce hata veriyordu. Artık uzmanlığa özgü kitap ya da (uzmanlık yoksa) Efsun Değiştirme düşer.
- Düzeltilen çökme: Kadim Mühüre çok yüksek hasar gelince çatlak efekti on binlerce parçacık üretiyordu (sınırlandı).


## Performans revizyonu (14 Aralık 2026)
### Yapıldı ve bu ortamda ölçüldü (yazılım GPU, Orta ayar, köy meydanı)
- Kare başına üçgen: 5,1 milyon → 1,77 milyon. Draw call: 637 → 548. Patates: 226 draw call, 0,55 milyon üçgen.
- Kamera donmasının kod tarafındaki kaynakları giderildi: 180 ms'de bir tüm ağaç/kaya örneklerinin frustum'a göre yeniden yazılıp GPU'ya yüklenmesi (dönerken nesnelerin geç belirmesi + takılma), her adımda binlerce gürültü hesabıyla çimen yeniden doldurma (yürürken/binekte donma), karede onlarca pahalı `H()` çağrısı.
- Uzak yaratık yapay zekâsı 40/100/200 m kademeli seyrek güncelleniyor.
- Isınma: yükleme ekranında tüm malzemeler derleniyor, dokular GPU'ya yükleniyor, sahne 8 yönden bir kez çiziliyor.
- Rol sistemi: Oyuncu için panel açılmıyor (test edildi), ADMIN/GM/TL armaları görünüyor (ekran görüntüsüyle doğrulandı).
- Görünmez duvar: eski köy binalarından kalan 8 çarpışma dairesi kaldırıldı; binalar kutu çarpışmasına geçti.
### Doğrulanmadı
- Gerçek FPS (GTX 1660 Ti) ve 30 sn sağ tık testi: bu ortamda donanım GPU yok (1–2 FPS yazılım çizimi). F9 panelindeki "Kamera testi 30 sn" düğmesiyle senin bilgisayarında ölçülmeli.
- Minimum/önerilen sistem gereksinimleri test edilmedi.
### Eksik (sıradaki)
- Muhafız yükseklik/görünmezlik denetimi, efsun nesneleri, level 100 dönüşümü, savaşçı modeli, modüler ekipman, eşya ikonları, yeni haritalar.

## Yelkor (1. köy) yenilemesi ve karakterler (14 Aralık 2026)
### Yapıldı ve ekran görüntüsüyle kontrol edildi
- Performans: kullanıcı Yüksek ayarda takılma olmadığını bildirdi.
- Yelkor köyü referans görsellere göre baştan kuruldu: geniş toprak meydan, ortada koyu taş daire, kavisli kalkık saçaklı çatılar (yeşil-gri kiremit), mavi-gri sıva duvar, kırmızı sütunlar, altın mahya süsleri, beyaz taş sur + çatılı direkler, iki direkli tabelalı kapılar, ahşap gözcü kulesi, çadırlar, heykeller, fenerler. Tamamı kodla üretilmiş özgün geometri; hazır şehir paketi yok.
- Zemin renk ayarı: parlak yeşil çim, açık toprak yollar, mavi-gri kaya; mavi gökyüzü ve bulutlar, hafif pus.
- Savaşçı modeli değişti: Mixamo Knight D Pelegrini (gerçekçi oranlar, kılıçla normal saldırı çalışıyor).
- Ruh Muhafızı modeli değişti: Mixamo Kachujin G Rosales (mızrak elinde).
- NPC'ler artık siyah görünmüyor: muhafızlar Castle Guard 01, köylüler Peasant Man / Peasant Girl.
### Doğrulanmadı / eksik
- Muhafızların elinde silah yok. Köyde ağaç yok (referansta var). Harita kenarındaki dağlar duvar gibi görünüyor; dağ, nehir ve köprü düzeni referansa henüz uymuyor.
- Modüler zırh/kask henüz yok (yeni modeller tek parça).

## Grafik standardı yenilemesi — örnek bölge: Yelkor (14 Aralık 2026)
### Yapıldı ve oyun içi ekran görüntüsüyle kontrol edildi
- Modüler mimari sistemi (game_city3.js) ve yeni binalar: büyük tapınak (iki kademeli platform, çift saçak), açık demirhane (ocak, baca, örs, silah askısı), 2 katlı silahçı/zırhçı/iksirci (balkonlu), 3 katlı han, taş depo, ahır, taş gözcü kulesi (mazgallı), kemerli taş şehir kapıları (üstte köşk), taş surlar ve çatılı burçlar, evler, taş fenerler.
- Gerçek PBR dokular + prosedürel kiremit normal map; çatılar kapalı hacim, ters normal yok, çift taraflı hile yok.
- Arazi: harita kenarı duvar yerine sırtlı doğal dağlar; köy çevresinde 4 kubbe biçimli kayalık tepe. Çim/toprak doygunluğu düşürüldü. Pembe çiçekli ağaçlar eklendi.
- Performans (yazılım GPU ölçümü, köy meydanı): Yüksek 654 draw call / 2,56 M üçgen; Düşük 206 draw call / 0,76 M üçgen.
### Eksik
- Yel değirmeni, su değirmeni, kale, büyük konak, söğüt ağacı, nehir ve köprüler köy çevresinde henüz yok.
- Kamera binaların içine girebiliyor (kamera–bina çarpışması yok).
- Gerçek donanımda FPS ölçümü kullanıcıda yapılmalı (F9).

## Düzeltmeler (14 Aralık 2026, öğleden sonra) — ekran görüntüsüyle kontrol edildi
- Şehir kapıları: kemerli geçit gerçekten açık (önceki şekil deliği üçgenlenemiyordu, kapı duvar gibi görünüyordu). Kanatlar geçidin iç duvarına yaslı. Sur uçları kapı yan yüzüne tam oturuyor.
- Bina tabelaları: kapı yanında iki direkli, çatılı, iki yüzlü tabelalar; saçak altına gömülmüyor.
- Pazar tezgâhları yeni mimari standardında yeniden yapıldı (taş kaide, kırmızı direkler, kiremit çatı, kumaş saçak, mallar).
- Devriye muhafızı görünmeme / havada yürüme: devriye kodu karakterin iç kökünü taşıyordu (çift konum ofseti). Artık dış grup taşınıyor; muhafız zeminde yürüyor.
- Kapı nöbetçileri kapı gövdesinin içinden çıkarılıp geçidin iç tarafına alındı.
- İsim/seviye yazısı: altın çerçeveli seviye rozeti (Cinzel) + ince siyah dış çizgili isim.

## Büyük Yelkor, yeni Karataş, köprüler, su (14 Aralık 2026) — ekran görüntüsüyle kontrol edildi
- Harita 640 m → 1000 m (arazi 400×400 ızgara). Kenar dağları 290 m'den sonra başlıyor.
- Yelkor büyütüldü: surlar 92–94 m yarıçap, dış halkada 18+ ev/dükkân, yel değirmeni (dönen kanatlar), 5 ek pazar tezgâhı, kapı içlerinde 8 gözcü kulesi, köy içinde ~45 ağaç (bir kısmı pembe çiçekli), ikinci halka yol.
- Eski 2. köy (Kartal Yaylası) silindi. Yerine nehrin doğusunda, daha uzakta (235, −230) Karataş: granit zemin katlı, beyaz sıvalı, koyu ahşap direkli, mavi kiremitli evler; dört kuleli taş kale; kemerli kapılar; sur; yel değirmeni. Seyis, Hayvan Terbiyecisi ve Zindan Bekçisi burada.
- Köprüler: Yelkor doğusundaki köprü yeni taş kemer tasarımıyla (önceki sürümde görünmüyordu ama üstünde yürünüyordu) ve Karataş yolunda ikinci köprü (z = −100). İkisi de yürünebilir (deckY köprü listesi).
- Su: kıyıda açık turkuaz, ortada derin renk; kıyı boyunca akan köpük şeridi; ayna parlaklığı azaltıldı.
### Eksik / doğrulanmadı
- İkinci köprünün doğu ucu dik bir yamaca çıkıyor; yol rampası düzeltilmeli.
- Statik birleştirme artık malzeme + 110 m hücre başına (görünmeyen şehir parçaları çizilmiyor). Köy meydanı ölçümü (yazılım GPU): Yüksek 1058 draw call / 3,7 M üçgen; Düşük 375 / 1,2 M. Gerçek FPS kullanıcıda ölçülmeli (F9).

## Işınlayıcı, ayrı Karataş vadisi, geri sayımlar (14 Aralık 2026, akşam) — oyun içinde test edildi
- Harita 1400 m. Karataş artık ana haritadan dağ halkasıyla ayrılmış ayrı bir vadide (560, −540); yürüyerek değil ışınlayıcıyla gidiliyor: Yelkor'da Işınlayıcı Ece + taş geçit kapısı, Karataş'ta Işınlayıcı Tarkan. Işınlanırken yükleme ekranı (ipucu + ilerleme çubuğu). Test: Yelkor → Karataş ışınlanma çalıştı.
- Karataş surları düzeltildi: tek halka, iki kemerli kapı, sur uçları kapılara oturuyor.
- Köprü uçları: arazi köprü güvertesine rampalanıyor, yol köprüye bağlanıyor (Yelkor köprüsü ekran görüntüsüyle kontrol edildi).
- Geri sayımlar: karakter değiştir / ana menü / hesaptan çıkış / oyundan çık için 5 sn (hareket edersen iptal); ölümden sonra yeniden doğma seçenekleri 5 sn sonra açılıyor; oyuna girişte yükleme ekranı.
- Büyük kayalar ve uçurum modelleri artık çarpışmalı (içinden geçilmiyor). Çarpışma sorgusu 16 m uzamsal ızgarayla hızlandırıldı.
- Tepegöz ve arenasındaki kaya yığınları kaldırıldı (ileride başka bölgeye eklenecek).
### Eksik
- Karataş köprüsünün doğu tarafı dar bir yarıktan geçiyor; daha geniş bir yol yapılabilir.
- Geri sayım ve ölüm ekranı kullanıcı tarafından denenmeli.

## Düzeltmeler (14 Aralık 2026, 15:00 sonrası) — ekran görüntüsüyle kontrol edildi
- Tepegöz bölgesindeki dağ kütlesi ve kaya yığınları kaldırıldı, alan ovaya bağlandı; iki köprü de iki yakada ovaya/yola iniyor.
- Yarım kaya (rock_face) modelleri tamamen kaldırıldı; kalan kayalar taban izinin en alçak noktasına gömülüyor (havada kaya yok) ve çarpışmalı.
- Saldırı mesafesi: canavar ve patron vuruşu yalnızca menzil içinde uygulanıyor; patron yer darbesi/hücumu uzaktan yapılamıyor (darbe en fazla menzil+4/7 m, hücum 7–26 m); 40 m'den uzak hedef bırakılıyor.
- Sesler: tok "hit" katmanı tamamen kaldırıldı; her canavar türünün kendine özgü saldırı sesi (kurt, domuz/ayı, böcek, ölümsüz, taş, patron aileleri + türe göre perde/süre farkı). Binek toynak sesi çok kısık ve boğuk.
- Oyuncu çerçevesi: düz siyah kutu kaldırıldı, solda yumuşak geçişli plaka + altın ayraç çizgisi; boş efekt satırı gizleniyor. Pencere çerçevesi 30 → 16 px (menülerdeki boşluk azaldı).
### Doğrulanmadı
- Ses değişiklikleri (test ortamında ses yok), uzaktan vuruş düzeltmesi gerçek oynanışta denenmeli.

## KUMHİSAR — çöl krallığı, 1. aşama (14 Aralık 2026) — oyun içi ekran görüntüleriyle kontrol edildi
- Karataş kaldırıldı; yerine ayrı bölge Kumhisar (1600 × 1600 m, kendi yükseklik ızgarası, 4×4 parçalı arazi). Hedef 3500 m'nin altında — sonraki aşamada büyütülecek.
- Yelkor'daki Işınlayıcı Ece → Kumhisar (15. seviye şartı; GM+ muaf), Kumhisar'daki Işınlayıcı Tarkan → Yelkor; yükleme ekranı.
- Şehir: kuzeyde altın soğan kubbeli saray (kasnaklı merkez kubbe, 4 yardımcı kubbe, 4 köşe kulesi, 2 minare, kemerli revaklar, büyük iwan kapı, kırmızı-altın bayraklar, geniş merdivenli yükseltilmiş avlu); ortada çeşmeli taş meydan ve ateş kazanları; batıda turkuaz vaha, kıyı kayaları, 3 ahşap iskele, şelale; doğuda demirci, silahçı, zırhçı, depo, pazar tenteleri; batıda iksirci, simyacı, tapınak (yetenek ustası); ahır; burçlu kum taşı surlar, kubbeli kuleler; güneyde kemerli büyük kapı + kanal üzerinde taş köprü.
- Kum taşı blok dokusu (albedo + normal) ve kum/kaya üç düzlemli arazi malzemesi kodla üretildi; palmiyeler tek geometri + örnekleme (instancing).
- Çöl: kum tepeleri, sırtlı kayalık dağlar, 4 kaya kemeri, 3 antik harabe, dış vahalar (palmiye kümeleri), dağa oyulmuş Kadim Firavun Mezarı girişi (merdiven, sütunlar, alınlık, güneş sembolü, ateş kazanları, Zindan Bekçisi).
- Kumhisar NPC'leri Yelkor'daki işlevlerin aynısını kullanıyor (demirci geliştirmesi dahil).
### Yapılmadı (sonraki aşama)
- Yeni çöl yaratıkları (12 tür), 3 çöl bossu, 3 yeni Kadim Mühür, Kadim Firavun Mezarı'nın içi (25–40 oda) — mezar girişi şimdilik mevcut zindanı açıyor.
- Sarayın içine girilmiyor; dev muhafız heykelleri yalnızca model yüklenince ekleniyor (doğrulanmadı).
- Harita 3500 m değil 1600 m.

## KUMHİSAR 2. aşama — çöl yaratıkları, bosslar, mühürler, mezar zindanı, atmosfer (14 Aralık 2026)
Oyun içinde test edildi (swiftshader; görüntüler + öldürme/düşüş testi). Gerçek FPS kullanıcı bilgisayarında ölçülmedi.
### Tamamlandı ve test edildi
- **Yaratık üretim sistemi (kodla, harici model yok):** rijit iskelet + malzeme başına tek SkinnedMesh; animasyonlar AnimationClip olarak üretiliyor: boşta, yürüme, koşma, saldırı 1-2-3, kükreme, hasar, ölüm. Saldırı vuruş anı oyunun hasar zamanlamasıyla eşleşiyor.
- **18 çöl yaratığı:** Çöl Çakalı, Kum Tilkisi, Zehirli Akrep (15), Çöl Haydudu (17), Dev Kertenkele, Kum Yılanı (18), Zırhlı Akrep, Çöl Örümceği (20), Boynuzlu Engerek, Kum Yağmacısı (22), Dev Böcek (23), Antik İskelet (24), Lanetli Mumya, Kraliyet Kobrası (25), Kum Golemi (27), Anubis Muhafızı (28), Antik Tapınak Muhafızı (29), Çöl İblisi (30). Akrep/yılan/dört ayaklı/böcek/golem/iskelet anatomileri kodla üretilmiş; haydut, yağmacı, mumya, Anubis, tapınak muhafızı ve iblis Mixamo karakterleri + özgün takılar ve kaplamalarla. Sürü halinde doğma ve sürü uyarısı.
- **5 boss:** Skarath (20), Nefara (25), Ghorak (27), Anubhar (30), Amonkar (30, mezar salonu). Özel saldırılar: zehirli kuyruk + zehir etkisi, zehir bulutu, kaya fırlatma + şok dalgası, ruh mızrağı çizgisi, Amonkar'da can eşiğine göre 3 aşama (kum fırtınası, ruhların laneti). Çağırma, sandık düşüşü, özel ölüm sesi ve toz patlaması.
- **3 çöl mührü:** Kum (aşınmış kum taşı anıt, altın yazıtlar), Güneş (turuncu çatlaklı dev kaya + güneş diski), Firavun (koyu taş dikili taş, altın tepe, turkuaz çatlaklar). Hasar aldıkça çatlak parlaklığı artar.
- **Düşüşler:** 11 çöl malzemesi, Mezar Anahtarı, 6 sandık türü (efsun taşları, beceri kitabı, ekipman).
- **Kadim Firavun Mezarı:** 30 oda + Amonkar salonu (31), tohumlu rastgele bağlantı, her girişte yeni muhafızlar, hazine odası (anahtar gerekir), çıkış geçidi. Zindan Bekçisi Sefer ile giriş (Sv. 25).
- **Sesler:** aile başına kodla üretilen saldırı/hasar/ölüm sesleri (kurt, kertenkele, böcek, yılan tıslaması, iskelet takırtısı, mumya inlemesi, taş, iri yaratık, boss).
- **Atmosfer:** çöl ışık profili, 4 hava durumu (açık, rüzgârlı, kum fırtınası, sıcak), oyuncu çevresinde kum zerrecikleri, bayrak/tente/palmiye rüzgâr gölgelendiricileri, meşale alevleri ve duman, zemine göre ayak sesi (kum/taş/ahşap/su), ayak tozu ve izleri, binek tozu.
- **Arazi bölgeleri:** Çakal Ovaları, Akrep Vadisi, Yılan Kanyonu, Lanetli Harabeler, Kum Devleri Ovası, Antik Tapınak; hilal kum tepeleri, kuru nehir yatağı; çamur/çakıl/toprak yol kaplama geçişleri.
- **Dekor:** kaktüs, dikenli çalı, kuru ağaç, kemikler, kayalar, sütunlar, dikili taşlar, lahitler, mastaba mezarlar, firavun heykelleri, taş akrep ve kobra heykelleri, çakal başlı muhafız heykelleri, dev yaratık iskeletleri, kervan kampı, haydut kampı, savaş arabası, kuyular. Şehirde baharat tezgâhları, halılar, testiler, sandıklar, taş banklar, demirci ocağı ve örsü, iksir rafları.
- **Çevre hayvanları:** deve, tilki, kertenkele, küçük akrep, küçük yılan, tavşan, akbaba (dönerek uçar), vaha kuşları.
- **8 keşif noktası** (ilk ziyarette TP, 3'ünde ödül).
- **Ortam sesi ve müzik:** rüzgâr, esinti, pazar uğultusu, ateş, kuş, deve, akbaba, kanyonda yılan tıslaması, demirci çekici; kodla üretilen Hicaz esintili müzik (şehir/çöl/boss modları).
### Eksik
- Isı dalgalanması (ekran bozulma efekti) yok; ağ saldırısının yavaşlatması, sersemletme, savrulma animasyonları yok; Kum Solucanı ve saldırgan Çöl Akbabası yok.
- Canavar Fabrikası yönetim paneli (canlı 3D önizleme, düzenleme) yok.
- Blender ile üretilmiş dokulu GLB modeller yok: tüm yaratıklar kodla üretiliyor.
- Harita hâlâ 1600 m.

## YELKOR — keşif ve kalite geliştirme (16 Aralık 2026)
- Yongan gibi klasik başlangıç bölgelerinin güvenli yerleşim → kademeli avlanma → yeni bölge akışından esinlenen, özgün 1.400 × 1.400 m Yelkor. Kızıl sancaklar yeni özgün güneş/dağ motifli; mevcut köy binaları korunuyor.
- Terk Edilmiş Hisar (açık taş avlu), Ay Işığı Tapınağı, kapalı Karanlık Geçit girişi ve fiziksel ahşap Gümüş Irmak İskelesi; yeni kavşak patikaları ve güncellenmiş arazi rehberi. Planlanan bölge seviyeleri 1–30. Açık dünya yaratıkları kapalı.
- Üç keşif sandığı: bölge rehberinden 4,2 m yakınlıkta alınır; karakter başına bir kez, envanterden açınca 150 akçe ve iki MP iksiri. Karanlık Geçit'in içi henüz yok.
- Engel kontrolü gerçek dünya koordinatlarında; hatalı düz çizgiye geri dönüş yok, sınırlı tekrar, NPC temas noktaları, kaya/ağaç ve iskele korkuluğu çarpışmaları; devriyeler konumlarını günceller ve görünmez eski gövde bırakmaz. Karataş ayrı arazi yüzeyi.
- Doğrulama: üretim arazi eğim/ıslak yol/köprü testleri, navigasyon (engelli hedef, NPC yaklaşma, duvar, köprü, iskele, bölge sınırı), mevcut NPC/ahır/boş dünya ve envanter testleri, esbuild başarılı. Canlı 3D tarayıcı/GPU görüntüsü, kamera, karakter animasyonu ve FPS henüz doğrulanmadı. `window.__yelkorAudit()` gerçek yüklenen sahnede kapı/köprü/servis/keşif ağı için kontrol sağlar.

## YELKOR — görsel çevre, atlas ve keşif görevleri (16 Aralık 2026)
- Ücretsiz mevcut gerçek HDRI gökyüzü yeniden kullanılıyor; yapay çizilmiş bulutlar kaldırıldı. Ölçülü PBR tonları, daha doğal yaprak renkleri, gündüz/alacakaranlık ışığı ve sis birbirine bağlandı.
- 8 elle yönlendirilmiş orman kümesi, ağaç aralık kontrolü, kaya ve bitki yerleştirme rezervleri, kıyıda mevcut fern modelleri, yol kenarı tabelaları. Yeni harici model veya ücretli içerik yok. Geçiş yolları ve mevcut köy mimarisi korunuyor.
- Irmak yüzeyini gerçek arazi kıyısı belirler; 5 kesitli renk geçişli su ağı, daha düşük plastik parlaklığı. Köprü yükseklikleri ve su çarpışma sistemi korunuyor.
- Mini harita ve M tuşuyla açılan dünya atlası aynı 1.400 × 1.400 m koordinat rasterını kullanır. Gerçek köy ayak izleri, oyuncu yönü, bölge seçimleri, yakınlaştırma, konum işareti ve keşif durumu. İşaretleme yol gösterir, ışınlamaz veya otomatik yürütmez.
- Muhtar Tolun'dan sırayla alınan 8 barışçıl keşif görevi, gerçek konum yakınlığı ve karakter bazında kalıcı kayıt ile işler. Muhtara dönüş ve tek ödül, sonraki görevi açma. Savaş görevleri açık dünya modelleri gelene kadar beklemede; 1–30 avlanma seviyeleri henüz plan niteliğinde.
- Test: 5 otomatik grup (arazi/köprü, navigasyon/iskele, yerleşim, envanter, atlas/görev). 372 kıyı örneği, atlas dünya koordinat gidiş-dönüşü, gerçek görev ödül kodunda yakınlık/sıra/tek ödeme; esbuild ve JS sözdizimi kontrolü başarılı. 3B sahne ve gerçek FPS için oyun içi kullanıcı testi gerekli: yürütülebilir Chromium bu ortamda mevcut değil.

## 2026-12-16 — Giriş / karakter sahnesi ve ana sürüm güncellemesi
- Giriş: özgün dört sınıf sinematik WebP, düşük maliyetli animasyon ve kıvılcım katmanları.
- Karakter seçimi: bağımsız 3B karakter sahnesi, taş salon görseli, sürükleyerek döndürme; dünya render edilmez.
- Teknik dosya yükleme mesajları yerine ince gösterge; girişte yapay 1.8 saniyelik ikinci yükleme kaldırıldı.
- Windows başlatıcısı localhost:8000 adresini koruyarak yalnızca main dalındaki doğrulanmış oyun dosyalarını günceller. Eski dalın Actions paketi artık hedef değildir. İlk geçişte baslat.py ve guncelle.py değiştirilmeli. Oyun verileri tarayıcıdaki aynı origin'de kalır.
- Yeni sürümde kaynakta ve paket version.json'da aynı sürüm değeri kullanılmalı.

## 2026-12-16 — Windows başlatıcı 3.0
- Her açılışta tüm oyun dosyaları Git blob hash'leriyle karşılaştırılır; eski sürüm işareti bozuk/eksik dosyaların onarılmasını engellemez.
- API/ham indirme başarısızsa resmi GitHub ZIP yedek kanalı kullanılır; bilinen sabit commit ve dosya listesi varsa ZIP bu hash'lerle doğrulanır. API tamamen yoksa resmi ana dal ZIP'i HTTPS/CRC ve sürüm tutarlılığıyla kontrol edilir.
- İki kanal da başarısızsa önceki kurulum korunur; kullanıcı onayı olmadan eski oyun açılmaz. HTTP önbelleği, 8000 portu, kurulum klasörü, gerçek sürüm ve commit raporu iyileştirildi. `http://localhost:8000/__kor_status__` tanı sayfası eklendi.
- 9 yerel otomatik test başarılı: güncelleme, bozuk/eksik dosya onarımı, eski dosya temizliği, iki farklı ZIP yedeği, çift hata, güvenli ZIP yolları, HTTP önbellek ve tanı. Kullanıcının Windows bilgisayarında gerçek ağ/3B görüntü henüz doğrulanmadı. Oyun içeriği ve sürümü 2026.12.16.5 değiştirilmedi.

## 2026-12-16 — 2026.12.16.6: Yelkor su yüzeyi ve eşya sistemleri
- Nehri zaten beş köşeli satırlardan oluşurken iki köşeli zanneden eski `game_city3.js` dönüştürücüsü kaldırıldı. Nehir/şelale tek üreticiden gelir; opak, derinlik yazan, HDR/CSM yansıma zincirinden bağımsız, hareketli dokulu malzeme kullanır. Sığ kıyı ve koyu merkez renkleri korunur. Köy çeşmesi de basit opak malzeme kullanır.
- Yelkor'un dört kenarında organik dağ sırtı; 635 m yürüyüş sınırı, nehir çıkışlarının dağ altında kapanması. Karataş ve iç yollar, üç köprü, iskele korunur.
- Mevcut iki özgün eşya atlası gerçek img kırpmasıyla tüm ekipman, market ve depoda kullanılır. Envanter sekmeleri, seçili ekipman bilgisi, market satış sekmesi, uzman dükkan kategorileri ve NPC yakınlık kontrolü.
- Kişisel depo: eski 40 ekipman yuvası korunur; ayrıca 40 yığın türü (iksir, malzeme, kristal). Seçerek 1/10/tümü aktarılır. Kapasite ve miktar denetimi, güvenli kayıt, eski karakter alanlarının korunması.
- Kaynak ve çalıştırılabilir HTML aynı sürümde. Önceki beş otomatik test grubu ve yeni dağ/aktarımı testleri başarılı. Kullanıcı GPU'sunda siyah ekran ve FPS sonucu ayrıca doğrulanmalıdır.
- Yelkor dünya atlası ve bölge rehberinin WebP arazi görselleri güncel yükseklik ızgarasından yeniden üretildi. Yeni su testi gerçek Three.js BufferGeometry ile iki nehir şeridinin satır sırasını, üçgen indekslerini, yukarı bakan sonlu normalleri ve opak malzemeyi doğruladı.

## 2026-12-16 — 2026.12.16.7: Yelkor köy temizliği ve arayüz sağlamlaştırma
- İşlevsiz eğitim kuklaları, iç halka dekor evleri, çatılı tezgâhlar, meydan ve tapınak önündeki taş fener sütunları kaldırıldı; dış halka seyreltilerek eğitim bölgesi açıldı. İşlevli yapılar, NPC'ler ve surlar korunur; silinen objeler çarpışma listesine eklenmez.
- Eski Kadim Mağara yapay kaya halkası ve iç dekoru kaldırıldı; zindan giriş/çıkış, karşılaşmalar ve oyun alanı sınırı korunur.
- Dükkân tabelaları tek ahşap levha, iki bağımsız okunaklı yüzey ve dış kenarda direkler kullanır; çatı ve üst üste gelen levhalar yoktur. Yazı boyutu metne göre ayarlanır.
- İki özgün WebP giriş ve karakter arka planı gerçek IMG öğeleridir; mod seçimi ve katman sırası belirgindir. UI CSS, sürümle aynı HTML dosyasına gömülerek eski harici CSS ihtimali ortadan kaldırıldı.
- Eşya atlasları taşabilecek IMG yerine CSS arka plan kırpması kullanır; markette 48px, depoda en fazla 42px yuvalar, yatay taşma engeli. Envanter/depo kayıt biçimi değişmedi.
- Altı otomatik test grubu ve esbuild başarılı. Yerel Chromium'da menü ve eşya paneli yerleşimi kontrol edilir; Windows GPU'sunda tam 3B sahne ayrıca oyuncu tarafından doğrulanmalıdır.

## 2026-12-16 — 2026.12.16.8: doğal su ve bağımsız giriş ekranı
- Eski tekrarlı 128px desen kaldırıldı. Mevcut 512px su normal haritası iki farklı yön/hızla örneklenir; bakış açısına duyarlı Fresnel, doğal koyu yeşil-gri su, yumuşak kıyı rengi ve hafif güneş yansıması. Su opak ve derinlik yazan tek yüzey olarak kalır; ekran kopyalama veya ışın kırma render hedefi yoktur.
- Şelale üst ve alt seviyeleri eğimli, çok satırlı su perdesiyle bağlar; alt akıntıya köpük eklendi. Şelalenin iki büyük yarım kaya modeli tamamen kaldırıldı ve yakınında rastgele kaya üretimi engellendi.
- Giriş ve karakter salonu fotoğrafları kırpmasız, sabit, animasyonsuz ve koyu boşlukla görünür. NPC adları, ganimet, HUD ve diğer oyun panelleri menüde gizlidir. Karakter modeli ayrı sahnede en fazla 24 FPS ile önizlenir; şehir, arazi, HDRI, NPC ve model yüklemesi Oyuna gir ile başlar. Menü butonları taşmaz.
- Otomatik su geometri testi, mevcut oyun testleri, gerçek Chromium WebGL su/şelale izolasyon testi ve gerçek giriş/kayıt/karakter akışı başarılı. Oyuna gir tıklamasına kadar şehir/HDri istekleri görülmedi; tam dünya yüklemesi ve kullanıcı GPU'su bu turda baştan sona test edilmedi.

## 2026-12-16 — 2026.12.16.9: sayfalı envanter ve kişisel kısayol çubuğu
- Kuşanılmış 11 ekipman türü, bağımsız üst ekipman dolabında; altta beş sütunlu, 20 kare/sayfa ve dört temel sayfalı çanta. Ekipman kapasitesi 64 kalır, yığılan eşyalar aynı görünümde ve kategori filtrelerinde erişilebilir. Alt bölümde akçe ve seçili eşya bilgisi. Boş ekipman türlerinde etiket, eşya atlasında karşılığı olmayan dört türde geçici harfli işaret kullanılır.
- Sol çift tık kuşan/çıkar. İlk tek tık DOM yuvasını yeniden oluşturmadan seçimi günceller; kuşanılan eşya değişiminde eski eşya çantadaki aynı yuvaya aktarılır. Kapasite doluyken çıkarma engellenir.
- Tuşlar 1–8 ve Q artık karakter bazında kaydedilen kişisel 9 kısayoldur. Beceri penceresindeki öğrenilmiş aktif yetenek veya çantadaki iksir sürüklenir; kısayol sürüklenerek taşınır/değiştirilir, sağ tık kaldırır. Normal saldırı Boşluk ile sabittir. CD ve adet göstergeleri atanan içeriği izler.
- Küçük/orta/büyük HP ile SP iksirleri dolu kaynakta tüketilmez; kullanıcıya açıklama yazılır. İyileştirme iksirleri ortak bekleme süresine uyar.
- Gerçek tarayıcı DOM denemesinde çift tıklama, iksir ve yetenek sürüklemesi, kısayol değişimi, sağ tık temizleme, dolu can/SP ve normal tüketim başarılı. Üretim pot ve ekipman işlevlerinin birim testleri ile diğer otomatik gruplar başarılı; gerçek Windows oyunu içindeki test oyuncuya bırakılmıştır.

## 2026-12-16 — 2026.12.16.10: doğal şelale, hafif karakter önizlemesi, han kaldırıldı
- Gümüş Irmak şelalesi araziyle sürekli birleşen üç kademeli, yaklaşık 60 metre uzunluğunda dar ve düzensiz kanal; düz beyaz perde kaldırıldı. Eğim ve akışa göre köpük, kaya çıkıntıları araziye gömülü. Gerçek Chromium WebGL izolasyon testinde üç açıdan çizildi; kasa GPU'sunda tam dünya testi yapılmadı.
- Karakter önizlemesinde sabit 24 FPS sınırlayıcısı kaldırıldı, ekran boyutuna göre daha düşük çözünürlük ve gerektiğinde uyarlamalı ölçek kullanılıyor. Gölge ve ağır PBR haritaları yalnız menü modelinde kapalı; dünya kalitesi oyuna girişte geri yüklenir. Aynı sınıfın tekrar tekrar yüklenmesi engellendi.
- Yelkor han binası, tabelası, çarpışması ve Hancı Nermin kaldırıldı; eski NPC ve ahır yerleşimleri değişmedi. Ahır, Seyis Gül ve binek etkileşimi korunur.
- Tüm otomatik test grupları geçti. Gerçek menü denemesinde 1917×920 boyutta önizleme oranı 0.626, dünya kapalı ve gölge kapalı; oyuna girişte profil çözünürlüğü 0.67 olarak geri yüklendi, JS hatası yok. Oyuncunun bilgisayarındaki akıcılık ayrıca kontrol edilmelidir.

### Panel açıkken hareket düzeltmesi (aynı sürüm, yayın bekliyor)
- Tüm gövdenin hidden mutasyonlarına tepki verip açık herhangi bir pencere varken hareket tuşlarını sıfırlayan gözlemci kaldırıldı. Envanter, yetenek, market, depo ve diğer modal olmayan pencereler artık basılı hareket tuşunu kesmez. Sağ tık da basılı hareketi iptal etmez.
- Gerçek duraklatma, yükleme, ölüm, metin alanı odağı ve tarayıcı odağı kaybında hareket engelleme/sıfırlama korunuyor. Yön tuşlarının paneli kaydırması engellendi.
- Eşya açıklamasının içeriği değişmedikçe DOM yeniden kurulmaz; boyut ölçümü önbelleğe alınır. HUD 20 Hz güncellenir; hedef görünürlük alanları yalnız değişince yazılır.
- İzole gerçek Chromium DOM/girdi senaryosunda eski kodla 400 ms içinde 0 hareket karesi, yeni kodla 24 hareket karesi; envanter, sağ tık ve metin odağı testi başarılı. Tüm yedi otomatik test grubu geçti. Windows'ta 3B oyun içi performans ölçümü yapılmadı.

## 2026-12-17 — 2026.12.17.1: doğal su akışı, korumalı köprüler ve dış dağ sınırı
- Önceki yayın bekleyen .10 düzeltmelerini (han, karakter ekranı, panel hareketi) kapsar. Şelale üç doğal kademe, düzensiz akış/köpük deseni ve temiz kanal; düzenli beyaz çizgiler ve sivri izole kaya çıkıntıları kaldırıldı. Gerçek Chromium WebGL izolasyon testinde yeni akış çizildi; tam dünya kullanıcı donanımında ölçülmedi.
- 3 köprüde fiziksel kesintisiz yan korkuluklar ve uçlarda altı metre uzatılmış taş korkuluk/apron. Güverte ile giriş yolu aynı yükseklikte; yürüme, tıkla-yürü ve atılma kısa adımlarla çarpışmayı örnekler.
- Yelkor dış dağ yükseliş başlangıcı (505 m) yürüyüş sınırı; iç tepeler ve Karataş korunur. Eski sınır ötesindeki kayıt güvenli doğma noktasına taşınabilir.
- 60 korkuluk/kenar testi, üç köprü geçişi ve altı yaklaşım başarılı. Dış sınır, yol bulma, eşya ve panel hareketi testleri çalıştırıldı.

## 2026-12-17 — 2026.12.17.2: Kızıl Vadi 1–5 av başlangıcı
- İki mevcut, lisans kayıtlı gerçekçi ve iskelet animasyonlu hayvan modeli kullanıldı: 11 Yaban Mandası (Sv.2, saldırı gelmedikçe sakin) ve 8 Orman Ayısı (Sv.4, yakın mesafeden saldırgan). Uygun kurt ve domuz modeli mevcut olmadığından yanlış görsel kullanılmadı; bu türler ertelendi.
- Kendi üç saldırı, tehdit ve ölüm hareket eğrileri, özgün modelin idle/walk/run animasyonlarıyla çalışır. Çarpışma örneklemeli hareket, güvenli köyden uzak av alanı, yol açıklığı, ayrı doğma noktaları ve 25m takip sınırı. Eski düşük-seviye pasif etiketleyicisi yeni türlerin özel davranışını ezmez.
- Muhtar Tolun'da ardışık üç yeni av görevi: manda, ayı ve deri teslimi. Harita / miniharita av işareti, görev takipçisi, XP, akçe, mevcut ganimet/deri, iksir ve geliştirme ödülleri. Diğer eski yaratıklar, mühürler ve açık dünya bossları kapalı; zindan ayrı tutulur. 
- Gerçek Chromium oyun dünyası denemesinde her iki hayvan dosyası, 19 model ve hareket klipleri yüklendi, av bölgesinde görüntü alındı, JS hatası yok. Denemede bulunan eski pasif etiketleme hatası düzeltildi; son davranış kodu birim testi ile doğrulandı. Kullanıcının cihazında canlı savaş, ses ve grafik performansı ölçülmedi; saldırı/ölüm eğrileri ilk geçiştir.

## 2026-12-17 — 2026.12.17.3: kamera ve savaş hissi
- Dünya kamerası dikey 55° yerine 45° görüş alanı, 37,8° normal eğim, 12 m normal mesafe. Yakın/normal/uzak/çok uzak profilleri, varsayılan açık fare tekerleği yakınlaştırması (6–24 m) ve yalnız sağ tuşla yumuşak dönüş. Eski kayıtların kamera kilidi yeni varsayılana taşınır; kullanıcı isterse mesafe sabitlenebilir. Karakter fiziksel ölçeği değişmez.
- Ayı ve manda için ayrı ön pençe, baş ve boyun iskelet hareketleri, üç saldırı ve kısa hasar tepkisi. Hasar animasyonun temas noktasına zamanlanır; güvenli alan, menzil veya engel arkasında vurmaz. Vuruş efektleri yerel, geri tepme kısa ve çarpışma kontrollüdür.
- Derleme, kamera/geri tepme testi, diğer sekiz JS test grubu ve dokuz başlatıcı testi başarılı. Gerçek Chromium dünya yüklemesinde 19 hayvan, yeni klipler, 45° görüş, tekerlek yakınlaştırması ve sağ tuşla dönüş doğrulandı. Windows bilgisayarda akıcılık ve gerçek savaş görselleri ayrıca ölçülmelidir.

## 2026-12-17 — 2026.12.17.4: Yelkor 1–25 av ilerlemesi ve geniş av kapasitesi
- Kızıl Hisar merkezinden uzaklaştıkça 1–3, 4–5, 6–8, 9–12, 13–16, 17–20, 21–25 seviye kuşakları. Her kuşakta dört yönde dağılmış sekiz ayrı kamp ve kamp başına sekiz doğma noktası: 56 kamp, 448 yaratık yuvası; tüm 25 seviyeler temsil edilir. Su, köprü, şehir, yol, zindan ve harita sınırı korunur. Seviyeler ve kamp konumu doğma noktasına bağlıdır.
- Mevcut lisans kayıtlı 7 iskeletli model (geyik, tilki, manda, ayı, zombi, mutant, Warrok) ile 25 seviye varyantı; yeni modeller uydurulmadı. İlk 1–3 pasif; sonraki düşmanlar giderek artan can, saldırı, XP ve bölge malzemelerine sahiptir. Ganimet ve demirci mevcut merkezi sisteminden çalışır.
- Uzak yaratık modelleri yerel olarak akışla yüklenir; eşzamanlı en fazla 56 aktif yaratık, 110 m yükleme ve 145 m boşaltma mesafesi, sınırlı tekrar kullanım havuzu. Doğma konumu ve 12–16 sn bekleme korunur. Bu harita kapasitesi tasarımıdır; oyun henüz tek oyunculu, 50 eşzamanlı ağ oyuncusu ölçülmedi.
- 3 mevcut av görevi korunarak 13 görev, 25. seviyeye kadar zincir; 56 seçilebilir renk kodlu av işareti dünya haritasında ve yakındaki yaratıklar mini haritada. Yeni dünya bossu, zindan ve binek içeriği bu sürümde genişletilmedi.
- Yerel arazi ve çarpışma testinde 448/448 yuva, 56 kamp ve tüm seviyeler geçerli. Gerçek Chromium dünyasında da 448 yuva, 7 model, üç farklı kuşakta yaratıkların yüklenmesi ve ekran görüntüsü ile doğrulandı; JS hatası yok. Tüm önceki otomatik testler geçti; son atlas renk/işaret değişikliği atlas testinde doğrulandı. Gerçek Windows FPS ve 50 bağlantılı kullanıcı testi yapılmadı.

## 2026-12-17 — 2026.12.17.5: oynanabilir dağ etekleri ve orman avları
- Önceki 505 m dış sınırı ile dağ eğiminin başlangıcı aynı noktadaydı. Yürüyüş sınırı 620 m'ye taşındı; 505–620 m arası yumuşak yamaç, yüksek dış sırt 600 m'den itibaren yükselir. Harita uçlarında 80 m genişliğinde kalan doğal kapalı dağ silueti ve 620 m fiziksel sınır korunur. İç tepeler, su, köprüler ve Karataş değişmedi.
- Yeni açılan dört yönün orman eteklerinde 18 ek av kampı: 2 adet 17–20 ve 16 adet 21–25. Toplam 74 kamp / 592 doğma yuvası. 8 orman kümesi ve yüksek rakımda eğim kontrollü ağaç üretimi. Yaratık modeli değişimi ayrı içerik işi olarak bekliyor.
- 8 yamaç yaklaşımı, sınırdan geçme, 6 köprü yaklaşımı, tüm 592 yuva ve diğer otomatik testler başarılı. Kullanıcı bilgisayarında FPS ve görsel kalite ayrıca kontrol edilmelidir.
- Gerçek Chromium dünya testi: 74 kampın tamamında sekizer yuva (592), oyuncu eski sınırı yürüyerek 511 m'ye geçti, 557 m dağ eteğinde orman ve av grubu görüntülendi, yeni sınırda 618 m civarında kaldı; JS hatası yok.

## 2026-12-17 — 2026.12.17.6: Yelkor NPC kimlikleri ve meslek kıyafetleri
- Yelkor hizmet NPC'leri artık üç ortak gövdeye bağlı değil: mevcut lisanslı altı iskeletli karakter modelinden role uygun seçim. Muhtar yaşlı beyaz sakallı köylünün özgün renkli pelerini, demirci geniş omuzlu koyu saç/sakallı deri önlük ve çekiç, tüccar sıcak renkli pelerin ve kese, depocu lacivert iş kıyafeti ve kese, simyacı yeşil kıyafet ve iksir şişesi, silahçı zırh ve kılıç, zırhçı farklı kadın modeli, yetenek ustası ayrı savaşçı modeli, seyis kahverengi iş önlüğü, ışınlayıcı mor pelerin. Muhafızlar aynı üniformayı korur.
- Köylü diffuse atlaslarının yalnız giysi bölgeleri ve uygun saç pikselleri yeniden renklendirildi; normal haritaları, dikişler ve gövde dokusu korunur. Yumuşak kıvrımlı, kemiğe bağlanan özgün giysi parçaları, mevcut lisanslı silah modelleri ve küçük aksesuarlardan yararlanıldı. Gizlenen aksesuarlar görünür gövde yüksekliğini etkilemez. Mevcut sınıf model önbelleği tekrar kullanılır.
- Tüm NPC kimlikleri, hizmet fonksiyonları, NPC konumları, devriye yolları ve av bölgeleri korunur. Dışarıdan yeni model indirilmedi; çeşitli ücretsiz model kaynakları incelendi ancak düşük poligonlu/animasyonsuz seçenekler bu sürüme alınmadı. Bazı NPC'ler hâlâ ortak iskelet ve yüz tabanını paylaşır; özgün yeni yüz/model seti sonraki görsel içerik adımıdır.
- Otomatik NPC kimlik ve eski oyun testleri başarılı; gerçek Chromium dünyasında yeni modeller ve aksesuarlar yüklendi, 4 NPC görseli alındı ve JS hatası görülmedi. Kullanıcı GPU'sunda performans ölçümü yapılmadı.

## 2026-12-17 — 2026.12.17.8: 2026.12.17.7 geri alındı
- Kullanıcı geri bildirimi üzerine 17.7 NPC meslek hareketleri, tezgâh eklemeleri, ahır hayvanı ve yeni devriye düzeni kaldırıldı; 17.6'nın oyun içeriği geri getirildi. Yalnız güncelleyicinin otomatik olarak algılaması için sürüm 17.8 olarak yükseltildi. Kayıt verileri korunur. Yeni animasyonlar ancak modele uygun kliplerle ileride hazırlanacaktır.

## 2026-12-17 — 2026.12.17.9: yeni Kor Diyar karakterleri
- Kullanıcının Meshy Pro hesabından sağladığı dört özgün GLB oyun sınıflarına bağlandı. Sınıflar değişmeden korunur; sadece model ve hareket verisi değiştirilir. Yeni dosya yüklenemezse önceki model kullanılır.
- 30.000 üçgenli modellerin renk dokuları 2K, normal ve metal/pürüzlülük dokuları 1K olarak optimize edildi; kaynak GLB'ler değiştirilmedi. Yeni dosyalar toplam yaklaşık 22 MiB. İhtiyaç olduğunda yüklenir.
- Reddedilen eski Idle klipleri kullanılmadı; nötr A-pozdan gevşetilmiş sabit duruş oluşturuldu. Yürüyüş/koşu ve mevcut saldırı klipleri eşlendi, eksik Ruh Muhafızı klipleri Kara Büyücü'nün hareketlerinden rest-frame retarget ile türetildi. Savaşçı ölüm hareketi de retarget edildi. Suikastçı aynı yay çekiş klibini birden çok saldırıya kullanır; sınıfa özgü ayrı hançer klibi yoktur.
- Binek için mutlak oturuş pozu eklendi; mevcut binek sistemi korunur, yeni modellerde art arda bacak döndürme kapatıldı. Ata binme/inme geçiş klipleri yok.
- Suikastçı'nın baştan çıkan altı doğrulanmış saç kemiği hareket sistemine tanıtıldı. Diğer üç modelde bağımsız saç veya kumaş kemiği bulunmadığından bu efekt uygulanamaz. Ruh Muhafızı'nda etek hâlâ bacaklara bağlıdır; bağımsız kumaş fiziği ve gerçek modüler zırh katmanları tamamlanmadı. Yüzdeki yardımcı kemiklere animasyon yazılmaz.
- Büyü/ok çıkışları yeni modelin el kemiğini izler; mevcut özgün skill efektleri korunur. Yeni archer'da önceki lisanslı yay geometrisi ayrı aksesuar olarak kullanılır. Hareket ve saldırı sırasında görsel doğrulama, el-silah tutuşu ve kumaş teması gerçek GPU'da ayrıca kontrol edilmelidir.
- Dört GLB, her klipte beş örnek zaman üzerinden iskelet, skin-weight toplamı, sonlu mesh sınırları ve zorunlu klipler için test edildi. 15 Node testi ve 9 güncelleyici testi başarılı; derleme başarılı. Bu ortamda gerçek GPU tarayıcı çalışmadığından canlı görüntü/FPS doğrulaması yapılamadı.

### 2026.12.17.10 — Karakter önizleme ve aydınlatma
- Seçim/oluşturma sahnesi tam PBR kaplamalarını, ayrı stüdyo ışığını ve ortam yansımasını kullanır; sabit güvenli idle pozu yalnızca gerektiğinde yeniden çizilir. Ekrana göre kamera ve çözünürlük ayarlanır.
- Dört Meshy karakterin oyun içi malzeme yansımaları, metalik parlaklığı ve albedo katsayıları dengelendi; arazi ışıkları değişmedi.
- Model ve mevcut mekanik testleri çalıştırıldı. Gerçek GPU ile görsel karşılaştırma henüz yapılmadı.


### 2026.12.17.19 — Silah kavrama ve iz efektleri
- 17.18'in yeni Demir Kılıç modeli, karakterler, beceriler ve harita korunur. Mevcut dört üst kademe silahı, parmak kemiği olmayan Meshy savaşçının ölçülmüş avuç koordinatına ve kapalı el pozuna bağlanır. Başka iskeletlerde önceki güvenli yol sürer.
- Vuruş izi, eski sabit el ekseni yerine takılan silahın kendi eksenini ve gerçek sap/baş mesafesini izler; silah değişince eski iz temizlenir, silahsız savaşçıda kılıç izi çizilmez.
- Derleme HTML sürümünü tek kaynak olan GAME_BUILD'den üretir. PR testi yayın yapmaz; testten geçmiş ana dal derlemesi aynı sürümü paket manifestine yazar. Gerçek Windows GPU ve görsel kılıç teması ayrıca kontrol edilmelidir.
- Gerçek savaşçı iskeleti ve dört mevcut silah modeliyle doğrulama dahil 17 Node testi, 9 güncelleyici testi ve paket derlemesi başarılı.

### 2026.12.17.20 — Hedefsiz normal saldırı
- SPACE canavar olmadan da normal saldırı animasyonunu, kombo ve savurma sesini çalıştırır. Menzilli sınıflar bakılan yöne isabetsiz mermi atabilir; hedef yokken hasar ve hedefe bağlı pasif kazanımı yok.
- SPACE tek başına yürüme emri vermez; tıklayarak hedefe yaklaşma korunur. Yakındaki geçerli hedefler menzil içinde vurulabilir.
- 20 Node testi başarılı. Gerçek oyun ekranında kullanıcı doğrulaması bekleniyor.

### 2026.12.17.21 — Hızlı normal vuruşlar
- Savaşçı normal saldırı aralığı 1,00 → 0,66 sn; Suikastçı 0,85 → 0,60 sn; Kara Büyücü 1,10 → 0,75 sn; Ruh Muhafızı 1,05 → 0,72 sn. Animasyon zamanlaması ve kombo geçişleri bu aralığa uyarlanır; saldırı hızı bonusu korundu, aşırı hız için alt sınır var. Vuruş hasarı değiştirilmedi.
- Hedefsiz saldırı korunur. Online bağlantı kullanıcının isteğiyle ertelendi.
- 21 Node testi başarılı; gerçek GPU üzerinde kullanıcı kontrolü beklenir.

### 2026.12.17.22 — Savaş motoru V2, ilk aşama
- Meshy savaşçısının 3–4,3 sn süren çok hareketli kaynak kliplerinden üç adet 0,76–0,78 sn tek darbe klibi oluşturulur. Gerçek Demir Kılıç ucunun hareketi ölçülerek temas zamanları seçildi, bütün kemik izleri 60 Hz örneklendi. Orijinal klipler yeteneklerde korunur. Çekiç/gürz mevcut alternatif sırayı ve daha ağır tempoyu kullanır.
- Yakın saldırı doğrulanmış ön konide en fazla üç canlı hedefe isabet edebilir; ilk hedef tam hasar, yan hedefler %55 hasar alır. Arka/duvar arkasındaki hedefler ve otomatik boss/mühür seçimi engellenir. Üçüncü darbe sıradan yaratıklarda daha güçlü, elitlerde azaltılmış geri tepme oluşturur; boss/mühür yerinden itilmez.
- Ses, öfke ve pasifler gerçek isabetle tetiklenir; yan hedeflerden ek öfke kazanılmaz. Menzilli darbe mermi ulaşmadan uygulanmaz, ölüm/sınıf değişimi/animasyon iptali hayalet hasarı engeller. Hedefsiz Space ve normal saldırı düğmesi korunur.
- 25 Node testi, 9 güncelleyici testi, gerçek model kemik/temas örneklemesi ve oyun derlemesi başarılı. Windows GPU'da görsel akıcılık/FPS, denge ve efekt görünümü ayrıca kontrol edilmelidir. Harita, yeni karakter modelleri ve çevrimiçi sistem değişmedi.

### 2026.12.17.23 — Sade saldırı, süreli silah güçlendirme
- Normal saldırının beyaz kayan yayı ve silah şeridi kapatıldı. Gerçek isabette kısa, sınırlı kamera sarsıntısı; son darbede daha belirgin tepki, azaltılmış hareket erişilebilirlik tercihi korunur.
- Sekiz uzmanlıkta pasif beceriler çıkarıldı, dört saldırı + bir sınıfa özgü aktif silah güçlendirmesi kaldı. Eski pasif puanları bir defa iade edilir. 10. seviyede uzmanlıkla gelen güçlendirme 1. kademede 30 sn, her kademe +4 sn (26. kademe 130 sn); saldırı +%12 → +%32. Bekleme süresi etkiden 12 sn uzun. Beşinci beceri için kısayol, beceri kitabı ve süre göstergesi mevcut.
- Mevcut kılıç, yay/hançer, asa ve mızrak üzerinde sınıfa özgü renkli emissive + ince siluet parlaması; süre bitince orijinal + seviyesinin malzemesi geri gelir. Yeni silah modeli eklenmedi.
- 27 Node, 9 güncelleyici testi ve paket derlemesi başarılı. Shader görünümü ve sarsıntı şiddeti gerçek GPU'da kullanıcı tarafından kontrol edilmelidir.

## 2026.12.27.233 · Yelkor Hanı geliştirme sürümü

- İsteğe bağlı kalıcı oda, kişisel anahtar, dört unvan mührü, çevrimdışı satış, işlem geçmişi, lonca üyeliği ve iki sıralama eklendi. Deneme kurulumu ve sınırlar kaynak altındaki docs/han-233.md belgesinde.
- Hedefin soru işaretinde temel savaş değerleri, malzeme açıklamaları ve ganimet bir arada. Beklerken sınıfa göre baş ve göğüs hareketi, kritik temasta iki yana saçılan kıvılcımlar eklendi. Hasar değerleri aynı kaldı.
- İki Chromium oturumunda bağımsız pazar bileşeni ve gerçek yerel oda ile 30 han akçelik çevrimdışı satış denendi. Tam sahne, fiziksel GPU, internet gecikmesi ve canlı sunucu doğrulanmadı.

## 2026.12.27.239 · Yelkor oyuncu pazarı

- Tüccar Ayaz'a Pazar Paketi, çantaya ve Oyuncular menüsüne Oyuncu Pazarı düğmesi eklendi. Meydanda ilk ilanda paket kullanılır. Alıcı için paket gerekmez.
- Akçe ile satış, isimli tezgâh, arama, birim fiyat, ilan iptali ve çevrimdışı kazanç tahsili. Han mühürleri ayrı kaldı.
- İki Chromium sekmesinde 350 akçelik Demir Kılıç +2 satışı ve tahsilat denendi. SQLite odasında çevrimdışı satış ile yeniden başlatma ayrı sınandı. Üretim sunucusu ve fiziksel GPU doğrulanmadı. Geliştirme sınırları kaynak içindeki docs/pazar-239.md dosyasında.

## 2026.12.28.240 · Çanta, tezgâh ve koruma halkası

Hedefler, pazar adının kesilmemesi, gerçek çantadan sürükleme, tüccar ve balıkçıda aynı on sütun, çok hücreli silah ve zırh, Demir İrade süresince kademe renginde koruma halkası. Eski çantaların eşya sınırını ve kayıt sırasını koru. Sayfa sonundaki uzun silahı bölme. Satıştan önce nesne ve adedi yeniden doğrula.

- Pazar Paketi önce ad ve süreyi sorar. Devam ile gerçek envanter açılır. Silah ve olta üç, zırh iki hücre kaplar. Ekipman sayısı sınırı değişmez.
- Chromium denemesinde Demir Kılıç +2 fareyle taşındı ve 350 akçeye ilana kondu. Balıkçıda on hamur için 250 akçe ödendi. Silahçıdaki 72 ve zırhçıdaki 98 ürünün son satırına ulaşıldı. Dört dükkân 1366×768, 1920×1080, 2560×1440 ve 2560×1080 ölçülerinde on sütun gösterdi.
- Koruma halkası mevcut kdSkillRank renklerini ve irade zamanlayıcısını izler. 1, 16, 25 ve 34 seviyelerinde renk ve süre sonunda sahneden ayrılma kontrol edildi. Donanım FPS ölçümü ve uzak oyuncu görünümü doğrulanmadı.

### 241 · Ninja çift hançer
Hedef: yürürken sol elin önde kalması, kesişlerde ters tutuş ve akıcı geri çekiş. Regresyon: gerçek Ninja iskeletinde iki ağız, dört temas, gard geçişleri, yay ve beceri klipleri.
- .240'ta adım sırasında sağ kabza solun önüne geçebiliyor, ilk iki kesişi yapan el diğer tarafta kalıyor ve makas sırasında ağızlar ileri yatıyordu. Yalnız hançerli hareketlerde kol salınımı, dirsek yönü, kesiş ve geri çekiş anahtarları değişti. Kullanıcının sağladığı düello kaydı hareket referansıdır. Yeni görsel dosya yok.
- .241 gerçek iskelet kontrolü her adım döngüsünde 64 örnekte sol kabzanın önde olmasını ve her kesişte 97 örnekte iki ağız ekseninin açıklığını denetler. 36 odaklı test geçti. Önceki 54 kliple iz karşılaştırmasında sadece hançer yürüyüşü, koşu, dört normal saldırı ve üç toparlanma değişti. Yay, beceri, bekleme ve gard izleri aynı. Hasar, kombo süresi ve temas olayları korunuyor.

### 242 · Ninja tek elle sırayla kesiş
Hedef: .241 içe makas ve çift açılışı kaldır, dört vuruşta da boş kolu kesiş hattından çıkar. Gerçek kabza aralığı, tek iz, zincir geçişleri, yay ve beceri ayrımı ölçülecek.
- .241'de 3 ve 4. kesişte iki kol birden hedefe gidiyor, iki iz de açılıyordu. Eski test makası zorunlu tutuyordu. Dört kesiş için yeni anahtarlar, dirsek yönü ve tek el izi eklendi. Sıra sağ, sol, alttan sağ ve çapraz sol. Serbest kol kalçanın arkasına çekiliyor. Oyuncunun sağladığı kayıttaki 2,57–4,13 sn aralığı görsel referans. Zamanlama Kor Diyar'a ait.
- Gerçek Ninja iskeletinde 53 cm eksenler, klip başına 101 örnek. 3. kesişte en küçük eksen açıklığı yaklaşık 13 cm'den 75 cm'ye, 4. kesişte 16 cm'den 80 cm'ye çıktı. Bu ölçüm silah geometrisi veya ekran pikseli değildir. 54 klip karşılaştırmasında yalnız dört saldırı ve üç toparlanma değişti. Yeni testlerde tek etkin el, geri çekilen kol, kabza açıklığı ve temas çizgisi denetleniyor.

### 243 · Hançerde kesici kenar teması
Hedef: vuruşta kabzadan öne çıkan çelik, yandan süpüren yay ve geride kalan boş kol. Gerçek iskelette dört temasın bilek açısı, kesici kenar ve hedef hizası denetlenecek.
- .242 temasında bıçak neredeyse aşağı sarkıyor, 46 cm örnek uç kabzayla aynı derinlikte kalıyordu. Kullanıcının sağladığı düello görüntüsünde yandan açılan bıçak yayı referans alındı. .243'te dirsek ve bilek birlikte dönüyor, el göğüs altına doğru yükseliyor. Ters tutuş bağlantısı sabit. Kesici bölüm, kabzadan 34 cm'de, temas anında yaklaşık 29–31 cm önde. Dört klipte tek el sırası ve temas saatleri korunuyor.
- Gerçek iskelette düz ve .66 radyan eğilmiş durumda ölçülen erişimle sadece hançerli normal saldırının hedefe eğilme ve ek adım tablosu ayarlandı. Hasar, saldırı seçme menzili, beceri, yay ve yürüyüş değişmedi. Regresyon artık çeliğin temas öncesi ve sonrasında hedef ekseninin iki yanından geçtiğini ve kabzayı geçtiğini denetliyor.

### 244 · Ninja bitirişi ve beceri ışığı
Hedef: dördüncü hançer kesişinde ağırlık, kısa sekme ve düşüş. Üç Yönlü kademe renklerini Ninja dallarına bağla. Regresyon: tek kesen el, temas zamanı, bağışıklık, yay normal atışı, dört kademe ve ağ tekrarı.
- Dördüncü kesişte daha derin hazırlık ve daha geniş çelik izi. Uygun hedefte mevcut düşüş başladığında kısa, 24 cm görsel sekme. Hareket ve çarpışma koordinatlarına yükseklik eklenmez. Düşen sıradan yaratığın geri itme hızı %38 arttı. Düello ve PvP'de rakibin son klibi hançer bitirişiyse normal düşüşe sekme eşlik eder. Koruma süresi ve direnç korunur.
- Gölge ve Gökyüzü efektleri Üç Yönlü ile ortak kademe verisinden besleniyor. Hançer izi, suret, sis, ok, ejderha, halka, darbe ışığı ve Rüzgâr Adımı güncellendi. Kalabalıkta ek temas vurgusu 180 ms ile sınırlandı. Hasar, kademe eşikleri, normal yay atışı ve süreler aynı. Yeni testler dört renk profili, darbe ışığı ve 30/60/120 zaman adımında düşme, kalkma ve bağışıklığı denetler. Gerçek çok oyunculu eşzamanlama ve fiziksel GPU ölçümü doğrulanmadı.

### 246 · Ay Işığı yankısı
Hedef: İki dalda ortak kademe renklerini hazırlık ve isabet anında okunur kıl. Çan temasında saldırı güçlendirmesini yansıt. Regresyon: 12 beceri, 4 kademe, ıskalama, çoklu hedef, güçlendirme bitişi, mevcut hasar ve süreler.
- Yelkor denemesinde Şifa zemininde sabit yeşil baskındı. Dalga ve sarmal kademe ana rengini, kısa ışık aynı kademenin parlak tonunu kullanır. Hazırlık ve isabet halkaları ortak gölgelendiriciyi paylaşır. Çan, Saldırı+ ve Ejderha Yardımı arasından en yüksek etkin kademeyi alır. Ek beceri yankısı yerelde canı azalan PvE hedeflerinde 180 ms arayla sınırlıdır. Canlı PvP doğrulanmadı.

### 247 · Kara Büyücü
Hedef: Kara Büyü Ustası ve Karanlık Ruh için ortak Üç Yönlü kademeleri. Hazırlık, mermi, isabet, koruma, hayalet ve asa bitirişini kontrol et. Dal seçimi, hasar, süreler ve kayıtlar değişmez. Karanlık Ruh mevcut sürümde seçime kapalı.
- Kara Büyü Ustası için mermi, alan, koruma ve hayalet aynı kademe tablosuna bağlandı. Karanlık Ruh dört saldırı ve ortak Gece Ateşi ile renk profilini kullanır. Yelkor kontrolünde üst kademelerde Karanlık Taş merkezindeki beyaz yığılmayı azaltmak için ikinci dalga geciktirildi. İsabet vurgusu yerel can değişimini veya PvP yanıtını izler. Ağ doğrulaması benzetimle sınırlıdır.

### 248 · Kompakt envanter
Hedef: Beş sütun, on sıra, dört sayfa. Tüm yığınlar ve balıklar birlikte. Üç hücrelik silahlar, sayfa sınırları, taşan eski kayıtlar, pazar sürükleme ve seçim kontrollerini koru.
- Çanta 218 piksel genişliğe indi. 1366×768 tarayıcı kontrolünde otomatik ölçekle yaklaşık 193 piksel ölçüldü. Normal görünümde kaydırma yok. Dördüncü sayfa, çok hücreli ekipmanlar sığmazsa eski kayıtlardaki eşyalara erişim için kaydırılabilir. Kayıt ve eşya sınırı değişmedi.

## 249 · Ay Işığı ve ustalık
Hedef ve regresyon: İki dal altışar yuva, Ejderha Yardımı aynı yerde. İyileştirme son yuvada Saldırı+ yerine Yıldırım Halkası, eski puan ve kitap anahtarları aynı. Kükreme hedefsiz ve tek hasar dalgası, dört ejderha. Beceri puanında sütun yok, yalnız gerçek kademe geçişinde arma. Kayıt, hedefli büyüler ve kademe sınırlarını sınayın.

## 251 · İyileştirme yuva düzeltmesi
Hedef ve regresyon: 5. yuvada Çabukluk yerine Yıldırım Halkası, 6. yuvada yeniden Saldırı+. Seviye, kitap, kısayol ve bekleme kayıtlarını yuvada koru. Eski Çabukluk süresi dolabilir, yeni ağ desteği yalnız geçerli becerilerden alınır. Ejderha Gücü ve kademe efektleri aynı kalır.

## 252 · Büyülü Silah ve Bıçakçı
Hedef ve regresyon: Keskinlik boyunca ağza bağlı elektrik, daha geniş Dehşet, zırh ve saldırı efektleri, hançer savuruşlarında belirgin izler. Ortak kademe renkleri, menziller, hasar, zamanlama, yay ve kamuflaj gizliliği korunmalı. Aynı sahnede WebGL karşılaştırması ve tam test.

## 252 · Başlatıcı haberleri
Hedef ve regresyon: 250'de kalan haberleri 252 ve 251 duyurularıyla eşleştir. Önceki haberleri koru. Başlatıcıdaki ilk üç haber ile oyun sürümünü doğrula. Oyun derlemesi değişmez.

## 253 · Büyülü Silah'ın üç sürekli etkisi
Hedef ve regresyon: Keskinlik ışığını avuç ve kabzaya taşı, metali görünür tut. Dehşet baş üstünde tek dumanlı kafatası, Zırh belde koyu bir halka ve yörüngesinde tek kafatası. Süre, kapanış, eşzamanlı kullanım, dört kademe, uzaklık ve malzeme temizliğini sınayın. Özgün işlemsel gölgelendiriciler, ek dosya veya dış görsel yok.

## 254 · Ninja hançer teması
Hedef ve regresyon: Çanın son temasındaki kısa es ve yankı, yalnız yaya Ninja'nın normal hançer zincirinde. Kesen elde görünür iz, isabette uç ışığı. Boş savuruş ve ikincil hedefte ek darbe yok. Mevcut tek kamera tepkisi, hasar, süre, düşürme, yay, binek ve beceriler korunacak.

## 256 · Karanlık kalkan
Hedef ve regresyon: Büyülü Zırh gövdeyi küresel olarak sarsın. Ön yüzde siluet açık, arkada dönen duman, yüzeyde gelen darbe yönüne bağlı dalga, tek yörünge kafatası. Dehşet ve Keskinlik bağımsız kalsın. Dört renk, süre, silah bağlantısı ve kapanışı doğrula.

Her iki büyücü yolu yalnız asa kullanır. Yol değişiminde ekipman korunur. Eski büyücü kılıçlarında yalnız silah türü işareti kaldırılır.

256 kontrolü — Önceki bel çevresi silindiri yerine karakteri saran çift yüzlü küre kullanıldı. Chromium / SwiftShader, düşük ayar, 800×500 Yelkor denemesinde Büyülü Silah'ın altı klibi ve SP tüketimi, üç güçlendirmenin birlikte görünümü ve kapatılması kontrol edildi. İlk tam testte eski kılıç değişkeni normal saldırıyı durdurdu. Asa atışı koşulundan kaldırılınca saldırı ve beceri odaklı 37 test geçti. Fiziksel GPU ve çok oyunculu görünüm doğrulanmadı.
