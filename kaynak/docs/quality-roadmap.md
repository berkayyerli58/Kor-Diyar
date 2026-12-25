# Kor Diyar — kapsamlı kalite yenilemesi (canlı görev defteri)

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
