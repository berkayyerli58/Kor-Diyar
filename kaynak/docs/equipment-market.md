# Equipman / Market — 2026.12.19.67
- Üretilmiş zırh/silahların sınıfa özel kaydı `src/game_items.js` içindeki `KD_GEAR_MODELS` listesidir. Bir ekipmanın adı, sınıfı, tier, modeli, 128px ikon yolu ve akçe fiyatı bu kayıtta tutulur. Yeni model kaydından sonra Silahçı Kerem marketinde ilgili sınıfa otomatik görünür. Mevcut genel ekipman ve kanat stokları korunur.
- Yeni tier eklenirse mevcut TYPES seviye/istatistik tabloları ve newItem tier hesabı da genişletilmelidir. Silah görselinin uygun sınıfın silah bağlayıcısına tanıtılması gerekir.
- Zırh dosyaları `oyun/assets/armor/` altında GLB olarak yer alır. İskelet sırası, ters bind matrisleri ve koordinatları hedef Meshy karakter GLB'siyle aynı olmalıdır. Zırhın ağırlıkları hedef gövdenin yüzey ağırlıklarından aktarılır. Animasyon kliplerini zırha kopyalamak gerekmez.
- Zırh takıldığında mevcut skinned mesh'in yalnız baş bölgesinin indeksleri çizilir, alternatif zırh aynı skeleton ile takılır. Çıkarıldığında özgün geometri geri yüklenir. Hata durumunda eski görünüm korunur.
- Başlangıç zırh fiyatı 240 akçe; başlangıç silahı 300 akçe. Mevcut kayıtlarda 1. seviye takılı zırh ve silah yeni sınıf görünümünü alır. Uyumlu class etiketleri kayıtlar korunarak eklenir.
- Model doğrulaması: `node --test tests/armor.test.mjs tests/items.test.cjs`.
