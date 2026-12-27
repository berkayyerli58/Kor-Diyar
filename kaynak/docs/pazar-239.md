# Yelkor oyuncu pazarı

Hedef, Han daveti olmadan da çantadan pazarı açmak, tüccarın Pazar Paketi ile meydanda tezgâh kurmak ve çanta akçesiyle alışveriş yapmak. Han mühürleri ve bakiyesi ayrı kalır. Denetimler aynı mala iki talip, tekrar gönderim, yetersiz bakiye, dolu çanta, iptal, süre sonu ve çevrimdışı tahsilatı kapsar.

## Deneme

Tüccar Ayaz'ın ürün gruplarında Pazar Paketi varsayılan 100 akçedir. Fiyatı mağaza kuralıyla düzenlenir. Çanta başlığından veya Oyuncular menüsünden Oyuncu Pazarı açılır. Paket çift tıklanınca satış sekmesine geçilir. İlk ilanda bir paket tüketilir. Aynı tezgâhta 12 ilan sınırı vardır. Süreler 6, 12, 24, 48 ve 72 saattir. Bir tezgâhtaki ilanlar birlikte sona erer. Son ilan kalktığında tezgâh kapanır. Tezgâhım sekmesinden kalan eşyalar, Kazanç sekmesinden akçe alınır. İlan fiyatı seçilen adedin toplamıdır.

Bağlantı yokken aynı tarayıcı profilindeki karakterler aynı kökende yerel kayıt paylaşır. Yerel ve oda pazarları ayrıdır. İki farklı cihaz için güvenli bağlantı ve ortak sunucu gerekir. Geliştirme odasını kaynak kökünden Node 22.13+ ile `node kaynak/server/gelistir.cjs Berkay Ece` komutuyla çalıştır. Her karakter kendi davetiyle bağlanır. İsimleri deneme hesaplarına göre değiştir. İki ayrı tarayıcı profili kullan. Oda kapanırken SQLite verilerini ve anahtarları koru. Yalnızca yerel deneme için KD_TEST_BAZAAR=1 kullanılır. Normal kalıcı oda bu bayrağı açmaz.

## Güven sınırı

İstemci işlem öncesi eşya veya akçeyi ayırır ve işlem kimliğini karakter kaydına yazar. Bağlantı kesilirse aynı odaya ve karaktere dönüp pazarı yenile. Son yanıt aynı anahtarla geri alınır. SQLite yazma kilidi, ilan sahibini ve fiyatı denetleyip satış ve tahsilatı tek işlemde uygular. Oda pazarında süreyi sunucu belirler. Yerel pazar Web Locks ve tarayıcı depolaması kullanır. Aynı karakteri iki sekmede çalıştırma.

Geliştirme odasını internete açma. İstemci henüz envanterin, paketin, konumun ve bakiyenin kaynağıdır. Üretim öncesi sunucuda doğrulanmış envanter ve cüzdan kayıtlarını ilan işlemiyle aynı veritabanı işlemine al. İstemci yalnız eşya kimliği, miktar ve fiyat göndersin. Oturum, harita, konum ve eşya haklarını sunucuda doğrula. Yerel ekonomi kayıtlarını doğrudan canlıya aktarma. Deneme kayıtlarını ayır. SQLite tek yazıcılıdır. Canlıya geçmeden önce yedekleme, geri yükleme ve yük testlerini tamamla.
