# Kor Diyar — Devir Notu (başka bir yapay zekâ / geliştirici için)

Tarih: 15 Aralık 2026. Çöl bölgesi (Kumhisar) bu sürümde tamamen kaldırıldı. Oyun şu an Yelkor (başlangıç köyü) ve Karataş haritalarından oluşuyor.

## Proje yapısı
- `oyun/` : yayınlanan oyunun kendisi (index.html + assets). Herhangi bir statik sunucuyla açılır:
  `cd oyun && python -m http.server 8000` → tarayıcıda http://localhost:8000
  (Dosyayı çift tıklayıp açmak çalışmaz; modeller fetch ile yüklenir.)
- `kaynak/` : kaynak kod ve derleme.
  - `base_pre.js`, `base_post.js` : çekirdek oyun (dünya, savaş, envanter, kayıt, arayüz).
  - `src/game_*.js` : sonradan eklenen modüller (sınıflar, binekler, haritalar, admin paneli, kamera ayarı vb.).
  - `build2.py` : modülleri sırayla birleştirir, küçük metin yamaları (`rp(a,b)`) uygular, esbuild ile paketler ve `out/index.html` üretir. Modül listesi dosyanın 4. satırındaki `mods=[...]`.
  - Derleme: `cd kaynak && npm install && python3 build2.py`
    (build2.py çıktıyı `/tmp/site/index.html` yoluna da kopyalar; kendi sisteminde bu yolu değiştir.)
  - `src_cool/game_desert*.js`, `game_tomb.js` : kaldırılan çöl ve mezar zindanı kodu, yedek olarak duruyor (derlemeye dahil değil).
  - `tools/` : model dönüştürme betikleri (Node + @gltf-transform).
- Belgeler: `CLAUDE.md` (kalıcı kurallar), `DEVELOPMENT_STATUS.md` (ne yapıldı / ne eksik), `GRAPHICS.md`, `ASSET_LICENSES.json` (her dış varlığın lisansı ve yazarı — CC BY olanlarda isim vermek zorunlu).

## Teknik özet
- three.js 0.170, tek sayfalık IIFE paketi; motor yok (Unity/Unreal kullanılmıyor).
- Modeller `assets/models/*.json` ve `assets/chars/*.json`: glTF JSON, veriler base64 gömülü, meshopt sıkıştırmalı, dokular WebP. Yükleyici `loadModel(id)` / `loadChar(id)` → `toGLB()` → GLTFLoader (MeshoptDecoder ayarlı).
- Dokular `assets/tex/*_diff|nor|arm_1k|2k.webp` (Poly Haven, CC0).
- Kayıt: IndexedDB; ayarlar localStorage (`kut_cfg_v5`, kamera `kut_cam`).
- Kamera: Yakın/Normal/Uzak/Çok Uzak ön ayarları (`src/game_fix.js`), sağ tık sürükleyerek döndürme ve eğme; tekerlek yakınlaştırması varsayılan kapalı.
- En yüksek seviye 100 (`MAXLV`, game_fix.js). Karakter ve canavar ölçeği `KCH_S=1.2` (game_fix.js).

## Kurallar (kullanıcının istekleri)
- Klasik Metin2 benzeri oynanış hissi hedeflenir; başka oyunların dosyaları ve modelleri kopyalanmaz.
- Ücretsiz ve oyun kullanımına açık varlıklar tercih edilir; ücretli lisans belgesi aranmaz. Kaynak ve gereken atıf ASSET_LICENSES.json'a not edilir.
- Ücretli API, abonelik, ücretli varlık yok.
- Oyuncak / Minecraft / Roblox görünümü istenmiyor; gerçekçi hedefleniyor.
- Hedef donanım: Ryzen 5 5600, GTX 1660 Ti, 1080p 60 FPS.

## Yayın sınırı (Claude artifact)
Bir sürüm en fazla 256 MB. Şu anki toplam yaklaşık 90 MB.

### Windows güncelleme kanalı

`OYUNU_BASLAT.bat`, `baslat.py` ve `guncelle.py` aynı klasörde bulunmalıdır; `oyun/` yerel oyun klasörüdür. Başlatıcı yalnızca bu deponun **main** dalındaki paketlenmiş `oyun/` dosyalarını, sabit commit ve Git blob doğrulamasıyla günceller. Tüm yeni sürümlerde `kaynak/build2.py` derlemesinden sonra `oyun/index.html` güncellenmelidir. Sürüm bilgisi `oyun/version.json` ve kaynakta eşleşmelidir. Karakter kayıtları için `http://localhost:8000/` adresi korunur.

### Başlatıcı 3.0 — güncelleme onarımı

Eski başlatıcıyı bir kez yeni `OYUNU_BASLAT.bat`, `baslat.py`, `guncelle.py` dosyalarıyla değiştirin. Başlatıcı normalde ana dalın sabit commit'indeki tüm oyun dosyalarını Git blob hash'leriyle karşılaştırır; eksik/bozuk dosyaları onarır. GitHub API veya ham dosya kanalı başarısızsa resmi depo ZIP'i kullanılır. ZIP kanalı da başarısız olursa eski sürüm açıkça onaylanmadan başlatılmaz. Hata ve sürüm bilgisi `GUNCELLEME_RAPORU.txt` içindedir. Oyun açıkken `http://localhost:8000/__kor_status__` gerçek sürümü, commit'i ve HTML hash'ini gösterir. Karakter kayıtlarının adresi değişmez. ZIP kanalı yalnızca API olmadığında kullanılabilir olduğundan, bu durumda doğrulama HTTPS, ZIP CRC, güvenli dosya yolları ve oyun sürümü tutarlılığı ile sınırlıdır.
