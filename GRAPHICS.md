# Kut: Yedi Kat Gök — Grafik Standartları

Bu dosya projenin bağlayıcı grafik standardıdır. Sonraki bütün geliştirmeler (karakter, yaratık, binek, harita, efekt) bu kurallara uyar. Kurala uymayan bir asset oyuna girmez.

## 1. Hedef görünüm

Özgün, **yarı gerçekçi, karanlık fantastik** MMORPG. Referans tür ve ruh hali: klasik Metin2 tarzı MMORPG kamera, savaş ve bölgeler; gerçekçi karanlık fantastik görünüm. Başka oyunların dosyaları, modelleri, dokuları, isimleri veya özel tasarımları kopyalanmaz.

**Yasak görünümler:** oyuncak gibi karakterler, Roblox veya Minecraft tarzı modeller, çizgi film görünümü, plastik zırhlar, basit geometrik karakterler, aşırı doygun renkler, bulanık dokular, amatör ışıklandırma, yapay görünen ağaçlar ve yaratıklar.

Eski sürümdeki KayKit ve Quaternius modelleri bu standarda uymaz. Gerçekçi karşılıkları geldikçe oyundan çıkarılacaklar.

## 2. Motor ve render hattı

| Konu | Standart |
|---|---|
| Motor | three.js **0.170** (ES modülü, importmap, cdn.jsdelivr.net) |
| Renk yönetimi | `outputColorSpace = SRGBColorSpace`; renk dokuları sRGB, diğer haritalar doğrusal |
| Ton eşleme | ACES Filmic, pozlama 0.82 |
| Materyal | `MeshStandardMaterial` / `MeshPhysicalMaterial` (PBR). Lambert/Phong yasak |
| PBR haritaları | Base Color + Normal (OpenGL) + ARM (R = AO, G = Roughness, B = Metallic) |
| Ortam ışığı | HDRI → PMREM, `scene.environment`. Varsayılan: Poly Haven *kloofendal_misty_morning_puresky* |
| Güneş | Tek yönlü ışık, HDRI güneş yönüyle uyumlu |
| Gölgeler | Yüksek/Ultra: 3 kademeli CSM (2048). Orta: tek 2048 harita. Düşük: kapalı |
| Kenar yumuşatma | SMAA (Orta ve üstü), Ultra'da ek olarak 4× MSAA render hedefi |
| Bloom | En düşük düzeyde: güç 0.12, eşik 0.92; yalnızca Yüksek ve Ultra |
| Keskinlik | Kenar kısıtlı hafif keskinleştirme geçişi (0.15–0.25); hale yapmaz |
| Anizotropik filtreleme | GPU'nun desteklediği en yüksek değer (en fazla 16×), bütün dokularda |
| Çözünürlük | Doğal çözünürlük (pixel ratio 1). Yalnızca Düşük ayarda 0.75 |
| Sis | `FogExp2`, renk HDRI ufkuna yakın (#7f8b8e) |

**116 ile gelen:** gölge, bloom, gökyüzü ve keskinlik `src/game_hd.js` içindedir; ayar anahtarları `ao`, `tex`, `det` (`src/gfx_options.js`). Yeni malzeme yakın detay alacaksa `reg()` öncesi `userData.kdKind` verilir.

**Shader kuralı:** Bir materyale `onBeforeCompile` eklenirse `reg()` ile kaydedilir. `reg()` CSM kodunu mevcut kodun **üzerine zincirler**, mevcut kodu silmez. Instancing kullanan her vertex kodu `instanceMatrix`'i hesaba katmak zorundadır.

## 3. Grafik ayar seviyeleri (1080p)

| Ayar | Çizim çözünürlüğü | Gölge | AA | Bloom | Çimen (adet / yarıçap) | Ağaç | Arazi dokusu | LOD mesafe çarpanı |
|---|---|---|---|---|---|---|---|---|
| Düşük | ×0.75 | yok | yok | yok | 12 000 / 28 m | %50 | 1K | 0.6 |
| Orta | ×1 | tek harita | SMAA | yok | 32 000 / 40 m | %75 | 1K | 0.8 |
| Yüksek | ×1 | CSM 3 kademe | SMAA | minimum | 60 000 / 52 m | %100 | 1K | 1.0 |
| Ultra | ×1 | CSM 3 kademe | SMAA + 4× MSAA | minimum | 95 000 / 64 m | %100 | 2K | 1.35 |

Hedef donanım: GTX 1660 Ti, Ryzen 5 5600, 32 GB RAM. Hedef: **1080p'de Yüksek ayarda kararlı 60 FPS**. Ölçüm test sahnesindeki 20 saniyelik "Ölçüm turu" ile yapılır (ortalama, en düşük %1 ve en düşük FPS).

## 4. Asset hattı

1. **Kaynak:** Ücretsiz ve oyun kullanımına izin veren kaynaklar. Ücretli lisans belgesi aranmaz; kaynak ve gerekli atıf `ASSET_LICENSES.json`'a not edilir.
2. **Modeller:** glTF 2.0. Her model için en az iki LOD üretilir:
   - LOD0: 4–14 bin üçgen, 1024 doku.
   - LOD1: LOD0'ın yaklaşık %25'i, 512 doku.
   - Araç: meshoptimizer (`/tmp/lod.mjs`). Seam'ler yüzünden indirgeme olmazsa sloppy moda geçilir.
3. **Dokular:** WebP. Normal haritalar kalite 90, diğerleri 82. 1K standart; arazi katmanları için ek olarak 2K.
4. **Sunum:** Artifact sunucusu `.glb`, `.hdr` ve `.bin` uzantılarını kabul etmez. Modeller gömülü tamponlu glTF-JSON (`.json`), HDRI'lar base64 JSON olarak saklanır. GLTFLoader ve RGBELoader bunları doğrudan okur.
5. **Önbellek:** Cache Storage (`kut-assets-v1`) ve `THREE.Cache`. İkinci açılışta dosyalar ağdan indirilmez.
6. **Doku sıkıştırma:** Şu an indirme boyutu için WebP kullanılıyor. KTX2/Basis GPU sıkıştırması için çalışma ortamında encoder yok. Geldiğinde bütün dokular KTX2'ye geçecek. Bu bilinen bir eksik.

### Klasör düzeni
```
assets/
  models/<id>_lod0.json, <id>_lod1.json   (Poly Haven, sadeleştirilmiş)
  tex/<id>_{diff|nor|arm}_{1k|2k}.webp    (PBR dokular)
  hdri/<id>.json                          (base64 RGBE)
models/                                   (eski stilize modeller — kaldırılacak)
```

## 5. Sahne sistemleri

- **Arazi:** Tek parça yükseklik ağı + 7 katmanlı PBR doku dizisi (`DataArrayTexture`): çim-kaya, orman zemini, patika, yosunlu kaya, yanık toprak, Arnavut kaldırımı, çamurlu kıyı.
  - Katman ağırlıkları köşe başına hesaplanır: eğim, yükseklik, yol mesafesi, nehir mesafesi ve bölge maskesi.
  - Geçişler doku yüksekliğine göre keskinleşir (height blend).
  - Kaya katmanı **triplanar** örneklenir, dik yamaçta uzama olmaz.
  - Büyük ölçekli renk değişimi tekrar desenini gizler.
- **Çimen:** GPU instancing, eğik ve incelen yapraklar, rüzgâr shader'ı, kameraya göre yeniden yerleşim ve yumuşak mesafe sönümü. Yol, nehir, köy ve savaş alanında çimen olmaz.
- **Ağaçlar:** EZ-Tree (MIT) ile çalışma anında üretilir: meşe, dişbudak, kavak, çam (orta ve büyük). İki detay seviyesi vardır. Materyaller PBR'a çevrilir, rüzgâr kodu instancing uyumludur.
- **Örnekli LOD (`InstLOD`):** Her model her LOD seviyesi için tek bir `InstancedMesh` kullanır. Her 180 ms'de mesafeye göre seviye seçilir ve frustum culling uygulanır (küre testi). Boş seviyeler çizilmez.
- **Statik birleştirme:** Elle modellenmiş yapılar (köy, duvarlar, köprü) materyale göre tek ağda birleştirilir. Köyde çizim çağrısı 2000'den 235'e indi.
- **Su:** Fiziksel materyal, HDRI yansıması, kayan normal haritası. Şelalede alfa akış dokusu, kenar sönümü ve sis parçacıkları var.
- **Ateş:** Additive parçacıklar ve titreyen nokta ışıkları.
- **Oklüzyon culling:** three.js'te yerleşik değil. Şu an mesafe ve frustum tabanlı gizleme var. Zindan ve kapalı alanlar gelince bölge (portal) tabanlı gizleme eklenecek.

## 6. Mimari dil (Asya esintili köy)

- Taş kaide (Japon taş duvar), yuvarlak ahşap sütunlar ve kuşaklar (ortaçağ ahşabı), kil sıvalı duvarlar, kafesli pencereler, hinoki kapılar.
- Çatılar: Uçları kalkık, kavisli kiremit çatılar (gri kiremit). Mahya silindiri ve uç süsleri vardır.
- Kapılar (paifang benzeri): Kırmızı cilalı ahşap.
- Pagoda: Katlar yukarı doğru daralır, her katta dört yöne saçak, tepede halkalı direk.
- Bütün UV'ler dünya ölçüsüne göre ayarlanır. Doku yoğunluğu her yapıda aynı kalır.

## 7. Karakter, yaratık ve binek standardı

- Gerçekçi insan anatomisi, PBR deri ve metal. Mixamo kaynaklı karakterler ve animasyonlar.
- Animasyon geçişleri: `AnimationMixer` crossFade 0.15–0.25 sn. Saldırı ve yetenekler için üst gövde katmanı.
- Uzaktaki karakterlerde animasyon güncelleme sıklığı düşürülür, çok uzaktakilerde durdurulur.
- Hedef üçgen sayısı: oyuncu 15–30 bin, yaratık 8–20 bin, patron 30–50 bin, binek 15–30 bin (LOD1 %30).

## 8. Kontrol listesi (her yeni asset için)

- [ ] Ücretsiz ve oyun kullanımına açık; kaynak ve gerekli atıf kaydedildi
- [ ] PBR haritaları tam (renk, normal, ARM)
- [ ] LOD0 ve LOD1 üretildi, üçgen bütçesine uyuyor
- [ ] WebP dokular, doğru renk uzayı
- [ ] Gölge veriyor ve alıyor, CSM ile `reg()` üzerinden kayıtlı
- [ ] Test sahnesinde Yüksek ayarda ölçüm turu yapıldı, FPS düşüşü kaydedildi

## Üç Yönlü renk standardı · 223

Oyuncu “Üç Yönlü renk standardını uygula” dediğinde seçtiği beceriye aşağıdaki sırayı uygula. Bu tercih başka becerileri topluca değiştirmez. Biçim, silah yolu, animasyon, hasar ve zamanlama beceriye özel kalır.

| Kademe | Seviye | Kesik tabanı → parlak kenar → çekirdek | Güç / boyut / ömür çarpanı | Karakter ışığı / zemin / yıldız | Işık gücü / yıldız adedi |
|---|---|---|---|---|---|
| Normal | 1–15 | #B0A7BF → #FFF0ED → #FFFFFF | 0,52 / 0,66 / 0,84 | #DFEAFF / #9FC0FF / #FFFFFF | 0,62 / 5 |
| Master | 16–24 | #586DDB → #A3CAFF → #E7FAFF | 1,00 / 1,04 / 1,04 | #B565FF / #6F6BFF / #FFD27A | 0,80 / 7 |
| Grand Master | 25–33 | #C48422 → #FFCE58 → #FFF4BF | 1,19 / 1,25 / 1,12 | #4FE07A / #3F8DFF / #F4FFD0 | 0,86 / 9 |
| Perfect Master | 34 | #DB4824 → #FF976B → #FFF4B5 | 1,58 / 1,70 / 1,30 | #FF5A3A / #FFB347 / #8FE6FF | 0,95 / 13 |

- Ana renk sırası sedef, buz mavisi, güneş altını, kızıl-turuncudur. Zümrüt yeşili Grand Master'ın bedene yakın ikincil ışığıdır. Perfect Master'ın en parlak noktası açık altındır.
- Renkleri doğrudan proje kökündeki `kaynak/src/game_skill_vfx.js` içindeki `kdSkillRank` ve `game_rank_glow.js` içindeki `KD_RANK_GLOW` üzerinden al. Yeni renk tablosu türetme.
- Üç Yönlü Kesme referansı `game_spec.js` içindeki `kdWarWave`. Dalga sayısı 2/2/2/3, boyut çarpanı en çok 1,45. Dalga başına 22 parçacık, 0,55 sn ve 1,25 boyut. Perfect Master açılışında ayrıca 72 parçacık, 1,25 sn ve 1,55 boyut. Ekrandaki yoğunluğu kaliteye göre ölçekle.
- Kılıç Çevirme uyarlaması `game_savasci.js` içindeki `kdDonus`. Normal gümüş iz korunur. Grand Master ve Perfect Master kılıç ucundan üç kez parçacık yayar. Uzakta ve düşük ayarlarda dekoru azalt. Aynı kamera ve ışıkta karşılaştır. Karakter, hedef ve tehlike işareti okunur kalsın.

### 236 · Zihinsel Savaşçı

Beş zihinsel beceri de Üç Yönlü Kesme'nin kademe tablosunu kullanır. `kdZhRenk`, `kdSkillRank` üzerinden taban, kenar, çekirdek ve gücü okur. Temas parıltısının boyutu en çok 1,45 katına çıkar. Silah izinin sönmesi kademe ömrünü izler. Parçacık bütçesi `KD_SAVAS_KADEME` içinde kalır. Hasar alanı ve darbe saati bu ölçeklerden bağımsızdır.

Yer Sarsıntısı ve Kıyamet Mührü'nde ışığın yönü uzaklıkla kırılır. Dağ Yaran'ın yükselen damarları ve Ruh Parçalayan'ın ince ön kenarı çekirdek rengini taşır. Yakında, orta ve yüksek ayarlarda saldırı açılışında `kdRankGlow` kullanılır. Demir İrade kendi halkasını korur ve yıldızları `KD_RANK_GLOW` tablosundan alır. Düşük ayarda ikinci bir açılış katmanı eklenmez.
