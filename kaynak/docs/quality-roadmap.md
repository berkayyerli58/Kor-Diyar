# Kor Diyar — kapsamlı kalite yenilemesi (canlı görev defteri)

## 179 adayı — Ninja hançerli koşu gövde postürü
- Kod: hançerli `run` üst gövde öne eğimini 0.80 rad yerine 0.34 rad yap; 176'da onaylanan grip ve silah bağlarını koru.
- Hedefli regresyon eklendi; CI ve gerçek oyun görüntüsü henüz doğrulanmadı. Yürüme, koşu, idle, altılı kombo, yay ve silahsız modlar görsel olarak ayrıca test edilecek.


Kaynak: proje içindeki 18 başlıklı MMORPG kalite isteği. Taban: 2026.12.25.165.
Bu belge yeni sürümlerde gerçek kaynak değişikliği, otomatik test, çalışan sahne kontrolü
ve kalan işler ayrı ayrı kaydedilerek güncellenir. Kısmi iş tam sayılmaz.
İçerik, ekonomi, kayıtlar, sınıflar, harita geçişleri ve ağ davranışı korunur.

## Kontrol listesi (kapsam)

- [ ] **1. Hareket doğallığı** — 164: mevcut 4 gerçek iskelet, doğal gait ve ayak IK düzeltmeleri. 166: gerçek donanım dışındaki gerçek rig testinde ayrı sınıf adımı, yerel gerçek hıza bağlı oynatma, dönüş yumuşatma, topuk/parmak zemin örnekleme. Silahlı/silahsız bütün hareketlerin canlı video kontrolü ve ayak kayması ölçümü bekliyor.
- [ ] **2. Silah tutuşları** — 164: Ninja hançer boşluğu ve Ay Işığı bilek düzeltmesi. 166: Ninja dirsek menteşesi/üst kol hiyerarşisi, parmak tutuşunun korunması. Tüm kombinasyonların (özellikle saldırı/yetenek, silah değişimi ve farklı kademeler) çalışan sahnede temassızlık kontrolü bekliyor.
- [ ] **3. Combat** — 166: Ninja yakın dövüşte yerel ve geri ödenen kısa hit-stop, hedef malzemesine göre darbe ses sınıflaması. Mevcut isabet işaretleri, kombo, hasar ve ağ zamanlaması korunur. Tam saldırı animasyonu yeniden tasarımı, görsel/sesli savaş turu, çok oyunculu test bekliyor.
- [ ] **4. Model/anatomi/yüz** — özgün oyuncu gövdesi, yüz ve saçın yeni üretimi/rigging; deformasyon, göz kırpma, doğal mimik. Henüz tamamlanmadı.
- [ ] **5. Zırh/silah/eşya** — mevcut özgün glTF varlıkları korunur; yeni geometriler, materyal ve kıyafet kesişmesi kontrolleri bekliyor.
- [ ] **6. Kara Büyücü** — mevcut Karanlık Küre korunur; tüm yeteneklerde özgün hareket, oluşum/temas/dağılma ve görsel kontrol bekliyor.
- [ ] **7. Canavar/hayvan/AI** — mevcut AI/rig tabanı korunur; yeni anatomiler, saldırı çeşitliliği, alan davranışı ve kalabalık testleri bekliyor.
- [ ] **8. Kor Taşı** — 164: bağlı efektleri temizleme, parça bütçesi. Otomatik regresyon var; 3B kırılma ve ganimetin yerinde kalması canlı kontrolü bekliyor.
- [ ] **9. Başlangıç haritası** — 164: sıcak taş rengi, daha az geometri, hafif yosun. Taş geometrisi/doku geçişi yeniden tasarım ve çalışan sahne kontrolü bekliyor.
- [ ] **10. Bitki örtüsü** — 164: sentetik sabit örnekte %32 çiçek azaltma, uzak kart LOD'u. Yeni ağaç/yaprak geometrisi, canlı görünüm ve FPS testi bekliyor.
- [ ] **11. Su/köprü** — önceki sistem korunur; yeni kıyı, dalga, köprü birleşimi ve görsel kontrol bekliyor.
- [ ] **12. Mimari** — mevcut özgün mimari korunur; tapınak/çatı/sütun/alan detaylarının yeni görsel işçiliği bekliyor.
- [ ] **13. Bölge tabelaları/kapılar** — mevcut harita/rota/ziyaret sistemi korunur; fiziksel geçiş yapıları ve zarif isim bildirimi bekliyor.
- [ ] **14. Karakter seçimi** — 166: dört sınıf için 2,8 sn'lik özgün karşılama hareketi, yeni taş kaide, kamera yumuşatma, sınıfa bağlı ışık ve küçük el efekti. İlk gerçek Chrome/WebGL turunda dört sınıfta karşılama klibi çalıştı (0 JS hatası); son kadraj ve kaide revizyonu Savaşçı/Kara Büyücü ile tekrar doğrulandı. Tüm silahsız kombinasyonların canlı görsel testi bekliyor.
- [ ] **15. Işık/atmosfer** — 166: seçim ekranına özel renk ayrımı; oyun dünyası genel sanat ve ışık düzeni bekliyor.
- [ ] **16. Performans** — 164: bitki ve taş geometri bütçesi ölçüldü (sentetik). Referans GTX 1660 Ti / R5 5600 üzerinde 1080p, FPS/1% low/frame time/GPU/CPU/RAM ve yoğun savaş kıyası bekliyor.
- [ ] **17. Test** — her sürümde otomatik regresyon; tam canlı test matrisi (dört sınıf, tüm ekipmanlar, yoğun savaş, Kor taşı, iki gerçek istemci) bekliyor.
- [ ] **18. Çalışma disiplini** — sürüm bazlı bu takip dosyası ve kaynak değişiklikleri başlatıldı; her sürümde kalanlar güncellenir.

## Sürüm 166 — hareket, tutuş, combat ve karakter sunumu
- [x] Gerçek iskeletlerde yürüyüş profillerini sınıfa göre ayırma.
- [x] Yerel adım temposunda ikinci gecikmeyi kaldırma; Ninja gerçek kuşanılmış klibinden adım hızı.
- [x] Topuk/parmak örneklerinden sınırlandırılmış, tersinir zemin düzeltmesi.
- [x] Ninja taşıma kliplerinde gerçek dirsek menteşesi; parmak/avuç kalibrasyonu korunur.
- [x] Temas duraklaması: sadece Ninja yakın dövüş, kısa süre, toparlanmada geri ödeme; hasar süresi değişmez.
- [x] Taş, zırh ve canlı hedef için mevcut kayıtlı seslerin farklı seçimi. Ahşap için mevcut taş darbesi düşük perdeden geçicidir; özgün ahşap ses kaydı bekliyor.
- [x] Seçim ekranına dört özgün karşılama klibi, taş kaide, kamera ve ışık; Kara Büyücü/Ay Işığı için küçük el efekti.
- [x] 37 hedefli mevcut test ve 3 yeni gerçek rig/IK/hız testi geçti.
- [x] Yerel derleme ve `node --check out/game.js` başarılı.
- [x] Tam yerel test turu: 395 çalıştırma, 393 geçti; iki yinelenen eski metin kontrolü yeni ortak no-stretch kuralını tanımadı. Kontrol yeni kuralı ve ayrı jesti doğrulayacak şekilde güncellendi; hedefli test tekrar geçti. Tam CI yeniden doğrulaması yayın koşuludur.
- [x] Chrome/WebGL seçim sahnesi: ilk dört sınıf turu, son Savaşçı/Kara Büyücü ekran görüntüleri; her iki turda 0 JS hatası.
- [ ] Referans Windows GPU performans ölçümü, tüm oyun içi silah ve combat senaryoları.

## Sürüm 167 — birleşik kalite paketi (çalışma kopyası)

GitHub'da doğrulanan önceki canlı sürüm: 2026.12.25.166, main commit
`e8b19cbe4180375e9cc4a09a7485bd0b7e9aaa5e`.
167 şu anda yerel çalışma kopyasıdır; bu kayıt yayın onayı değildir.
Amaç ara sürümler değil, gözle görülen ve test edilen tek birleşik paket.

| Öncelik | 167 kaynak değişikliği ve doğrulama | Kalan / doğrulanmayan |
| --- | --- | --- |
| 1. Hareket | 164–166 gerçek iskelet gait ve ayak yerleştirme üzerine Ninja yay taşıma yerden açıklık sınırı ve silah geçişi; gerçek rig testleri. | Tüm açı, hız, eğim ve silah varyantlarında donanımlı canlı video. |
| 2. Silah | Ninja yay/çift hançer geçişi eski ek ofseti kaldırır; Ay Işığı ve diğer gerçek silah meshleri için tutuş tabanı korunur. | Tüm saldırı kliplerinde penetrasyonun bire bir görsel kontrolü. |
| 3. Combat | Temas anı yakın efektler, kısa bitirici geri tepme, ahşap için özgün üç ses varyasyonu; 60 elemanlı hasar yazısı havuzu. Hasar/ağ zamanlaması korunur. | Tam sesli çok oyunculu savaş turu ve profesyonel yeniden animasyon gerektiren klipler. |
| 4. Model/yüz | Dört mevcut glTF üzerinde baş-boyun ağırlıklı ten materyali; göz kapatmaya özgü gerçek vertex deformasyonu ve doğal göz kırpma. Açık/kapalı göz offline görüntüsü doğrulandı. | Yeni yüz/saç modelleri, tam yüz rig/mimik, anatomik yeniden modelleme için özgün kaynak varlık. |
| 5. Ekipman | Dört üst seviye özgün silaha gerçek yüzeyden raycast ile dövme kabartma; dört üst seviye zırha skin ağırlıklarıyla uyumlu göğüs süsü; çan motifi. 8 gerçek varlık test edildi. | Her kademedeki yeni geometri, tam kesişme ve pelerin kontrolü. |
| 6. Kara Büyücü | Gölge Pençesi, Alev Darbesi, Run Halkası için ayrı gövde pozları; Karanlık Küre elden doğar ve hedefi hasar anına kadar takip eder; buz mızrağı ucu/isabeti, sınırlı parçacık, koruma hazırlığı. | Bütün beceriler ve hedef türleri için canlı görüntü ve ses turu. |
| 7. Canavarlar | Yakın komşu grid, ayrışma ve yön düzeltme; ölçülen gerçek hızdan yürüyüş temposu; dört ayaklı doğal ritim, materyal yumuşatma. Mevcut server/av rotaları korunur. | Tür başına yeni özgün model, saldırı çeşitliliği ve kalabalık savaşın gerçek GPU testi. |
| 8. Kor Taşı | Can azaldıkça belirginleşen çatlaklar, kontrollü son parıltı, 5/8/12 parça ve 1.18 sn temizlik; mevcut bağlı obje/gerçek ganimet ayrımı korunur. | Canlı istemcilerde kırılma/ganimet/ağ senkronu gösterimi. |
| 9. Başlangıç | Tek batched, ortak düzensiz kenarlı eğim uyumlu taş döşeme; özgün 256px slate albedo/normal/roughness; ilk görüntüden sonra yosun ve derz azaltıldı. | Son dokunun normal donanımda görüntüsü. |
| 10. Bitki örtüsü | Önceki %32 çiçek azaltma/LOD; gövde normal/roughness, yaprak renk varyasyonu ve mevcut rüzgâr. | Yeni özgün ağaç geometrileri ve gerçek FPS. |
| 11. Su/köprü | Sığ bölgede sıcak renk geçişi, düşük parlaklık, ölçülü köpük; köprü korkuluk üst geometrisi, mevcut yürünebilir güverte değişmez. | Tüm kıyı/çarpışma rotalarının fiziksel QA turu. |
| 12. Mimari | Tapınak yakınına güvenli yerde taş fener, özgün kapılar; mevcut yapıları koruma. | Bütün tapınak/çatılara yeni özgün modeller ve sahne yerleşim turu. |
| 13. Tabela | Altı bölgeye Türkçe fiziksel ahşap/taş giriş, çatı, tabela, bronz motif; mevcut arazi ile açıklık testi, bölge isim bildirimi/histerezis. | Her girişten yürüyerek geçme ve okunabilirlik QA. |
| 14. Seçim | Dört sınıf için 166 özgün karşılama klibi/kamera, 167 yüz ve materyal sistemi dahil. | Bütün ekipman/silah seçenekleri, uzun seçim ve gerçek donanım turu. |
| 15. Atmosfer | Dengeli sıcak doğrudan ışık/serin ortam ışığı, düşük HD parlama, daha yumuşak materyaller. | Tüm harita/saat ayarlarının kontrollü görsel kıyası. |
| 16. Performans | Statik meshleri bölgeye göre batch; ayrı culling sınırı, geçici geometri temizlik; hasar havuzu, AI yakınlık grid, parçacık sınırları, önceki bitki LOD. | GTX 1660 Ti/R5 5600 1080p karşılaştırmalı FPS, 1% low, GPU/CPU/bellek ve yoğun savaş ölçümü. Yazılım WebGL gerçek GPU ölçümü DEĞİLDİR. |
| 17. QA | 410/410 otomatik test (son kapsamlı tur); son taş revizyonunun 10 hedefli testi; temiz paket derleme ve JS sözdizimi. Gerçek Chrome/WebGL ilk 167 dünya ve kapı sahnesi görüldü; son görsel tur devam ediyor. | Son kapsamlı fiziksel canlı test matrisi ve iki gerçek Windows istemcisi; son sürüm CI/paket yayını. |
| 18. Disiplin | Değişiklikler tek sürümde birikiyor; sürüm/iş/takip kayıtlı; oyun mekaniği ve kullanıcıya ait varlıklar korunur. | Github yayını yalnız hedeflenen QA sonrasında; son bildirim. |

Notlar:
- 166 GitHub CI'da 395/395 başarılı ve güncelleyici manifesti 166 doğrulandı.
- 167, `python build2.py` ve `node --check out/game.js` doğrulamasından geçti.
- 167 kapsamlı 410/410 (25 Aralık; ~139 sn); son taş revizyonu için
  `quality-world-167.test.mjs` ve `yelkor-decor.test.mjs` 10/10.
- Kontrollü 60 FPS veya iki canlı istemci başarısı iddia edilmez.

### 167 — son doğrulama (yayından önce)
- Son değişikliğin ardından, ayrı tam test turu: **410/410**, 0 başarısız, 0 atlanan (143,4 sn; Node test concurrency=4).
- Düşük detay Chrome/WebGL sahnesinde (yazılım GPU, kontrollü manuel adımlar): dünya yüklendi (32 canlı), yeni 13.632 üçgen tek taş döşemesi, altı gerçek fiziksel kapı (hepsinin ölçülen yol açıklığı uygun), Söğüt Ovası tabelası görüldü.
- Dört mevcut glTF karakterin silahlı/silahsız walk klipleri çalıştı ve önden/yandan/arkadan 12 kare yakalandı; Ninja sol el yay/çift hançer değişimi işlendi.
- Kara Büyücü: Karanlık Küre, Buz Mızrağı, Gölge Pençesi, Alev Darbesi ve Run Halkası çalıştı. Dört saldırı yeteneği hasar oluşturdu; Run Halkası koruma olduğundan hasar sıfırdı. Kor Taşı kırılma denemesinde ganimet oluştu, bağlı dekor/efekt kayboldu; ağlı canlı istemci bu testin kapsamı değildir.
- Yüksek karakter/doku detayı (gölge/bitki/görüş sınırı düşük QA ayarıyla) Chrome/WebGL sahnesinde açıldı, gerçek Kara Büyücü mesh/doku/rig ve zemin görüldü. Her iki tarayıcı turunda **0 JS hatası**. Yüksek detayın düşük ayarlardan farklılaştırılması gerçek Ultra donanım benchmark'ı değildir.
- Görsel örnekler tek kare / manuel kontrollü anlardan oluşur, tüm zaman aralığı ve tüm silah varyantları kamera/ses testi değildir.
- Yerel sunucu odası veya gerçek internet istemcileri yerine yerel çevrimdışı test; çok oyunculu regresyonları Node testlerinde kontrol edildi.
- Renderer manuel QA sayaçları birikimli olduğu için FPS/1% low/draw-call kıyasına alınmadı.
- Bundan sonra GitHub Actions derleme, tam test ve güncelleyici manifesti başarı denetlenecek.

## Sürüm 168 — çalışma adayı (kullanım sınırı nedeniyle öncelikli devir)
- 167 kaynak commit: cee48dd54e778570b9f145fbf3237262a1b77a59; doğrulanmış canlı yayın main: 741c8912ebbf3d671d960b67ed4391924a8143e1; CI 51815900256 başarı, manifest 167.
- 168 adayında 1) gerçek ayakkabı topuk/parmak ölçüleri artık hareketsiz beklemede, muhafız duruşunda, Ninja hançer/yay/silahsız duruşlarında eğime göre sınırlı ve yumuşak IK düzeltmesi yapıyor. Yürüyüş topuk/parmak devri ve binek/saldırı ayrı kalır. 4 gerçek rig, 9 hedefli animasyon testi başarılı.
- 3) vuruş sesleri dinleyen oyuncunun konumu ve gerçek yerel kamera açısı ile hesaplanır. Dinleyici, asenkron decode sırasında değişen oyuncu bağlamından bağımsızdır. Master/SFX ayarı uygulanır, eşzamanlı ses sayısı tekrar kontrol edilir. Özgün ahşap sesi diğer istemcide ilk olayda yerel üretilir. 22 hedefli ses/dünya/kombo testi başarılı; iki fiziksel istemci ve gerçek dinleme bekler.
- 16) FPS sayacı artık simülasyonun 50 ms sınırını değil gerçek zaman farkını kullanır. F9 Performans açıkken veya __gpuAudit(true) ile WebGL2 destekliyorsa asenkron GPU zaman sorgusu, 15 renderda bir, tek bekleyen sorgu, maksimum 30 örnek; GPU disjoint olursa sonuç silinir. Destek yoksa ölçüm yok olarak gösterilir. 5 hedefli audio/perf testi başarılı.
- 168 kaynak kodu yerel adaydır; tam test/gerçek WebGL ve GitHub CI/manifest doğrulaması yayın öncesi gereklidir.
- Önceki kapsamın kalanları: yeni özgün karakter ve hayvan modelleri/rigleri, tüm ekipmanların tüm açı/kliplerde gerçek görsel QA'sı, geniş mimari model üretimi, harita ve kalabalık savaşın gerçek Windows GPU performansı, iki fiziksel istemci. Tam bitmiş olarak işaretlenmez.
- 168 tam yerel test: 415/415 (0 başarısız/atlanan; 183,5 sn). Derleme sonrası ses çarpanının iki kez uygulanmasını engellemek için build2 yaması kaldırıldı, son derleme/JS kontrolü ve 5/5 hedefli test başarılı.
- 168 kısa gerçek Chrome/WebGL testi: Ninja test hesabı dünyaya girdi, 32/32 canlı; bir sıfırlanmış render sayacıyla 210 draw call ve 1.550.168 üçgen (düşük QA ayarı, tek kare). GPU timer extension bulundu ancak henüz tamamlanmış örnek yok, süre ölçülmedi. QA aramasında başlangıç çevresinde seçilen dar eğim kriterine uyan nokta bulunamadı; eğimdeki pozun gerçek dünya görüntüsü henüz doğrulanmadı. Eğim davranışı 4 gerçek modelin kontrollü ik testinde doğrulandı; bu iki kanıt karıştırılmasın.

## Sürüm 169 — ilk gerçek ekran kartı turu (168 dahil)
Ölçüm bilgisayarı: RTX 3060 Ti, Ryzen 7 5700X3D, 1080p, Chrome/D3D11. Hedef donanım (GTX 1660 Ti / R5 5600) DEĞİLDİR; orada ölçülmedi.

**1. Hareket** (dört gerçek iskelet, `out/olc.mjs` ölçümü ve önce/sonra kareleri)
- Basan bacaktaki diz bükülmesi yürüyüşte 22-38° idi, 18-33° oldu; kalça artık ters sarkaç gibi yükselir (1,6-2,9 cm yerine 3,8-5,2 cm).
- Yürüyüş temposu saniyede 2,7-2,9 adımdan 2,1-2,3'e, koşu 3,9-4,2'den 3,2-3,5'e indi. Hareket hızı değişmedi, adım uzadı.
- Koşuda gövde öne eğilir (Ninja eskiden geriye yaslanıyordu), dirsekler 70-85° bükülür (silahlı kol hariç).
- `natural-gait` testindeki tempo sınırı doğal değerlere çekildi; çömelme ve geriye yatma için yeni test eklendi.

**2-3. Silah ve savaş**
- Düşük ayarda gövde, üç karede bir elindeki silahın gerisinde çiziliyordu (sürekli 5-6 cm, en çok 38 cm). Neden: gölge atlanan karede three.js iskelet dokusunu yenilemiyordu. Düzeltmeden sonra Düşük ve Orta ayarda ölçülen kayma 0.
- `game_temas.js`: vuruş hedefin boyuna eğilir, son adım silahı hasar anında hedefe ulaştırır. Alçak hedefte silah 1,2-1,9 m yerine 0,4-1,0 m yükseklikte. Hasar, süre ve ağ mesajları değişmedi. Diğer oyuncunun ekranında eğilme görünmez.
- Kalan: Ay Işığı 3. vuruşu hasar karesinde hedefe 17 cm uzakta, hemen ardından değiyor.
- Her isabette bir kare görünen dev beyaz küpler giderildi; kıvılcımlar çizgi biçiminde ve FPS'ten bağımsız.

**16. Performans** — asıl sorun ortalama FPS değil, takılmaydı
- Neden: ekran kartı programları ilk görünüşte derleniyordu (162'deki bitki örtüsü dahil) ve her yaratık doğuşunda model ölçüsü bütün köşelerden yeniden hesaplanıyordu.
- `game_hazirla.js` bunları yükleme ekranında bitirir; `kdModelOlcu` ölçüyü modele bir kez hesaplar.
- İlk giriş, Yüksek ayar, tek tur: toplam donma 2,39 sn yerine 0,54 sn; en uzun kare 734 ms yerine 129 ms; yükleme süresi aynı (17,9 / 17,5 sn).

**17. Test**: 423/423 otomatik test. Dört sınıfta hareket, üç yakın dövüş sınıfında kombo, üç sınıfta beşer yetenek, ölüm ve seçim ekranı, Sakura girişi gerçek ekran kartında 0 JS hatası.

Hâlâ açık: hedef donanımda ölçüm, iki gerçek istemci, eğimli zeminde görüntü, Ninja sanat yetenekleri, ses dinleme, yeni model/yüz/saç, hayvan anatomisi, mimari. Gözle görülen zayıflar: meydan taşlarının kopuk kenarı, dokusu seçilmeyen beyaz köpekler, düz mavi nehir, kalın turuncu alan halkaları.

## Sürüm 170–173 — görünüm, Ninja, düello
- [x] 170: yeni ekran görünümü (`body.kd-yeni`), omuz kamerası, renk düzeni; Grafik Ayarları'nda Klasik seçeneği durur.
- [x] 171–172: Ninja vuruşları düz tutuşla yeniden yazıldı; düelloda Ninja sınıfı odada tanınmıyordu, düzeltildi (oda testinde bütün sınıf çiftleri).
- [x] 173: Ninja bekleme, yürüyüş ve koşuda dik gövde, sarkık kollar, ters tutuş; saldırı başında bıçak avuçta döner.
- [ ] Yeni kameranın FPS etkisi ölçülmedi (çizim çağrısı %25–98 arttı).
- [ ] Envanter, karakter ve beceri pencereleri hâlâ eski bronz görünümde.
- [ ] Düello iki gerçek bilgisayarda denenmedi.
- [ ] Köyde yan yana duran NPC isimleri üst üste biniyor.

## 2026.12.25.176 — Ninja hançer görsel boyutu (yayın adayı)
- Önceki 175 canlı kaynak değişiklikleri korundu. On dört mevcut hançerin kabza/siperlik bölgesi sabit kalır; yalnız ağız bölgesi en çok %28 uzar. Gerçek GLB sınırlarından hesaplanan boy 41,8–50,1 cm yerine 47,7–58,8 cm.
- Mevcut el socket ölçeği, saldırı menzili/hasarı/süresi, yay, eşya kimlikleri ve varlık dosyaları değişmez. Deformasyon ilk yüklenirken hesaplanır; yeni üçgen yoktur.
- 174 tabanındaki önceki adayın tam GitHub CI turu başarılı (51838758847). Blender gerçek h0 modelinde eş kamera karşılaştırması yapıldı; 176 birleşik CI ve canlı sahne/FPS henüz bekleniyor.


## 2026.12.25.177 — Silah yüzeyine bağlı +7–+9 parlamaları (yayın adayı)
- Savaşçı ve Ninja yakın dövüş silahlarının yükseltme yıldızları artık gerçek 3B ağız yüzeyinden seçilir; kabza dışarıda bırakılır, eski eksen çevresindeki boşta yüzen silindir yalnız model örneklenemezse güvenli yedektir.
- Tek efekt çizim grubu ve aynı 9/15/24 yıldız bütçesi korunur; yüzey noktaları ilk kuşanmada hesaplanır, kare başına model taraması yapılmaz. Yıldız boyutu %18 küçültüldü. Yay, asa, çan ve renkli güçlendirme alevleri değişmedi.
- Gerçek kılıç/balta/hançer GLB ve dönüşümlü sentetik mesh regresyonu eklendi; JS sözdizimi kontrolü geçti. Tam CI, gerçek oyun görüntüsü/FPS henüz bekleniyor. Kullanıcı 176 hançer tutuşunu onayladı; Ninja yürüme doğallığı sonraki animasyon turunda yeniden incelenecek.



### 178 — Nadir yaratık kristal bağlantısı
Gövdeye ait skin vertex örnekleme ve kemik takipli sırt yerleşimi, sabit koordinatların yerine. İki çizim grubu korunur; gerçek geyik ve dönüşümlü rig regresyonu eklendi. Oyun içi ayı/domuz/geyik karşılaştırması ve FPS ölçümü bekliyor.

### 180 — NPC etiket çakışması
- Ekran uzayında gerçek etiket dikdörtgenleri; en yakın NPC görünür, uzaktaki çakışan etiket ayrılınca geri döner. 5/5 izole Node testi; gerçek kamera/FPS kontrolü bekliyor.

### 181 — Ninja gölge sureti
- Üç suret havuzu zırh/karakter değişimlerinde topluca temizlenir; klona ait shader/iskelet GPU dokuları ayrılır, sonsuz özyineleme ve eski callback etkisi önlenir. Üç gerçek Three.js sentetik rig testi geçti; canlı kamera, uzun savaş FPS ve uzak oyuncu kontrolü bekleniyor.


## 2026.12.26.194 — Yelkor · Çarşıda ilk kar
İksirciye kafes arkalıklı raf, çekmeceler, şişeler ve havan, demirciye örgü taş, perçinli davlumbaz ve baca. Depo, iksirci ve demirci ön kirişlerine sıcak mikro ışıklar, direk diplerine az kar. Depo sandıklarında saksı çamı ve kardan adam figürü. Ocak yanı, yollar, NPC ve çarpışma kaydı korunur. Özgün Three.js geometrisi, ek harici varlık yok. Üç cephede toplam altı mesh, yeni dinamik ışık yok. Gerçek sahne görünümü ve GPU ölçümü bekleniyor.


## 2026.12.26.195 — Ninja · hançer parıltıları ve üç beceri izi
Gerçek sınıf kodu asn ile hançer yüzeyine örnekleme etkin. Eski nin takma adı korunur. Ölüm Pençesi üç eğik iz, Gece Katliamı çift içe kıvrım, Ok Yağmuru beş yükselen kol kullanır. Yalnız ilk yükseliş parçacıklarının konumu/hızı ve boyutu değişir. Hasar, menzil, süre, ekipman kayıtları, beceri seviyesi, parçacık sayısı ve vurma efekti korunur. Three.js kaynak değişikliği, yeni model veya kaplama yok. Gerçek sahne/FPS kontrolü bekleniyor.


## 2026.12.26.196 — Yelkor görev kartı
Altın çerçeve, yeşil görev adı, belirgin hedef ve tüm kartı kapsayan rota düğmesi. Mevcut otomatik NPC konuşması, mesafe, ödül ve av ilerlemesi korunur. Hedef bulunmazsa yönlendirme gösterilmez.


## 2026.12.26.197 — Seyrek ekipman parıltıları
+7/8/9 zırh 12/20/30, silah 4/7/11 yıldız (yay çift kanat). Küçültülmüş yıldız, düşük parlaklık ve daha hafif silah kenarı. Silah dokusunun 24×24 örneği veya materyal renginden baskın ton seçilir, renksiz yüzeyde gümüş. Yetenek alevleri ve eşya istatistikleri korunur. Gerçek oyun görüntüsü ve FPS ölçümü bekleniyor.


## 2026.12.26.198 — Zırh parıltısında giyilen eşyanın rengi
Silah ve zırh aynı renk örneklemesini kullanır. Altın, mor, mavi ve yeşil yüzeyler için test. 197 yıldız bütçesi ve düşük parlaklık korunur. Nötr yüzeyler gümüş. İkonlar ve beceriler değişmedi. Görsel ve FPS kontrolü bekleniyor.


## 2026.12.26.199 — Kara Büyücü · asa başlığında kıvılcım, ark ve kor
+7 hareketli kıvılcım, +8 kısa elektrik arkı, +9 küçük alev dilleri. Gerçek yüzeyin son 36 cm bölgesinden örnekleme, silah rengi, aynı 4/7/11 nokta ve tek çizim grubu. Başka silah, zırh, tutuş, hasar ve güçlendirme sistemi değişmez. 13 GLB için geometri regresyonu. Canlı görsel ve FPS doğrulaması bekliyor.


## 2026.12.26.200 — Ay Işığı uzun saplı çanlar

Tüm kademelerde aşağı açılan metal çan, tokmak, işlemeli kemer ve uzun karşı ağırlık. Bekleme, yürüyüş ve koşuda dik taşıma. Saldırı ve büyüde mevcut temas zamanlaması korunur. Parıltı çan gövdesini takip eder. Oyun içi görsel kontrol ve FPS ölçümü bekliyor.


## 2026.12.26.201 — Ay Işığı çan efektleri

Çan dudağındaki ışıklar genişletildi. +7/+8/+9 için 12/18/26 parçacık, yükselen ince buhar ve alev, +8 ve +9 için kısa elektrik arkları. Tek Points grubu, yeni dinamik ışık yok. Görsel kontrol ve FPS ölçümü bekliyor.


## 2026.12.26.202 — Silahlarda ışıklı duman ve elektrik

+7–9 çan, asa, kılıç, hançer ve yayda iki katmanlı renkli duman, kısa çatallı elektrik ve kıvılcım. Yay çekişi ve silah rengi korunur. Mevcut parçacık bütçesi kullanılır. Oyun içi görünüm ve FPS ölçümü bekliyor.

