# 164 kalite adayı — Aşama 1

**Taban:** 163, commit `5cd7b30e591a3d02ecf46f37059084a183101c95`. Bu dal canlı yayına hazır ilan edilmemiştir.

## Kaynak incelemesi ve uygulanan değişiklikler
- Dört sınıfın gerçek iskeletlerinden üretilen locomotion v2, mevcut IK, animasyon harmanlama, temas belirteçleri ve sınıf/silah klipleri korundu. Her sınıfta ayak IK yükseklik düzeltmesi yumuşatıldı; görsel kökün zeminden gecikmeli hareket etmesi hesaba katıldı.
- Ninja'nın hançerli taşıma kliplerine yalnız çarpışma olduğunda devreye giren en fazla 5,5 cm kol açıklığı düzeltmesi. Yay ve yetenek kliplerinde ikinci IK yok. Yay taşıma açısı daha çapraz. Ay Işığı çan taşıma düzeltmesinde avuç ve ön kol ilişkisi korunuyor; IK önceki dünya bilek açısını zorlamıyor.
- Uzak oyuncuların yakın mesafede uygulanmış tersinir poz katmanlarının temizlenmesi ve eski ayak kilitlerinin sıfırlanması. Çok oyunculu zaman/hasar akışı değiştirilmedi.
- Temas kıvılcımlarının taşlarda ve düşük efekt ayarında sayısı azaltıldı. Mevcut temas işaretleri, hasar ve kombo süreleri değişmedi.
- Kor Taşı kırılırken bağlı sis, uyarı, krater ve huzme gizleniyor. Parça sayısı 26'dan kaliteye göre 8/12/16'ya, ömür 2,4 s'den 1,65 s'ye düşürüldü; geçici parçalar gölge üretmiyor. Ganimet/XP/yeniden doğma mantığı değiştirilmedi.
- Yelkor başlangıç zemininin sıcak taş tonu, patina ve kenarlarda hafif yosun renkleri; kaplama ızgarası 0,25 m yerine 0,5 m. Yol maskeleri, taş doku ve PBR normal haritaları korundu.
- Bitki aday yoğunluğu 4,4 yerine 3,0; yaklaşık %31,8 daha az aday. Yakın bitkiler 3 kart; uzakta 2 kart (6 yerine 4 üçgen/bitki), 24/32 m histerezis. Geride bırakılmış bekleyen hücre üretimleri iptal edilip tekrar ihtiyaç duyulduğunda oluşturulur.

## Ölçüm ve kontrol
- 49 sabit yoğunluklu **sentetik** hücrede aynı gerçek üretici/seed ile 53.011 → 35.933 bitki (%32,2 azalma), 3.926 → 2.670 çiçek (%32,0 azalma). CPU süreleri ortam yükü ve JIT nedeniyle dalgalandı; sonuçlar oyun içi GPU/FPS ölçümü değildir.
- Dört kapılı sentetik sabit yükseklikte aynı başlangıç zemini üreticisinde 105.824 → 27.352 üçgen (%74,2 azalma). Bu geometri ölçümü, tüm sahnenin üçgen sayısı değildir.
- Derleme ve JS söz dizimi kontrolü başarılı. Son hedefli tur: 43/43 test. Eksik başlatıcı kaynağı alındıktan sonra son tam tur: **380/380 test, 0 hata** (117,47 s). İlk tam tur 371/372 geçti; tek hata seyrek çalışma kopyasında bulunmayan `baslatici/main.go` dosyasıydı. Dosya eklendikten sonra bu ağ testi hedefli turda geçti.
- Yeni test: gerçek Ninja GLB iskeleti ile 3 silah durumu × 2 gait modu × 32 zaman örneği; bilek quaternion uzunluğu, dirsek açısı, ayak ayrımı ve klip dikişi. Hançer taşıma düzeltmesi, çiçek bütçesi, hücre kuyruğu, Kor görsel temizliği ve uzak poz temizliği için regresyonlar eklendi.
- Chromium/SwiftShader ile yerel oyun açıldı, Ninja Yelkor'a girdi. Debug `__pose` eski `__step` yardımcı işlevini bulamadığından oyun içindeki açılı hareket turu tamamlanamadı. Aşağıdaki **ayrı model inceleme sahnesi**, projenin gerçek GLB modelleri, dokuları ve üretilen klipleri kullanılarak yürüyüşün %31 fazında önden, yandan ve arkadan alındı; canlı oyunun ekran görüntüsü değildir. Üstten alta: Ninja silahsız, hançer, yay; Ay Işığı çan.
- Referans GTX 1660 Ti'da FPS, %1 low, GPU süresi, kalabalık savaş, ağda iki oyuncu ve tam görsel koşu/dövüş testi **henüz ölçülmedi**.

![Gerçek model ve tutuş incelemesi](quality-164-rigs.png)

## Kalan aşamalar
- Dört sınıfta tam hareket döngülerinin gerçek oyunda canlı görsel incelemesi, ayak kayma ve ekipman cilt çakışması ölçümü.
- Büyücünün bütün yetenekleri, yüz/saç, özgün zırh ve silah varlıkları, canavar anatomisi/davranışları.
- Bölge kapıları, tabelalar, karakter seçim ekranı, su/köprü, tapınak ve mimari, genel renk/ışık bütünlüğü.
- Gerçek referans donanımda 163/164 aynı koşullarda performans karşılaştırması, yoğun savaş, ağ eşzamanlılığı, farklı grafik ayarları. Bunlar doğrulanmadan canlı yayın yapılmaz.
