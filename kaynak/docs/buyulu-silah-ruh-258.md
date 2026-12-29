# 258 · Büyülü Keskinlik, Dehşet, Büyülü Zırh ve tecrübe küreleri

## Neden baştan yapıldı
Eski kurukafa kameraya dönen düz bir resimdi, kalkan düzgün kenarlı bir küreydi, şimşek tek bir şeritti. Üçünün gölgelendiricisi silindi.

## Parçalar
- `src/game_bs_ruh.js`: ortak 32³ gürültü dokusu (dört alan), bütün gölgelendiriciler, kafatası yükleyici. Yeni bir duman ya da damar gerekiyorsa buradaki `N()` örneklemesi kullanılmalı.
- `src/game_bs_fx.js`: oyuncu başına durum (`kdBsIsikKur`), kare güncellemesi (`kdBsIsik`), yörünge (`kdBsOrbit`), asa yüzeyi (`kdBsDeri`).
- `tools/ruh/kafa.py`: kafatasını yontar; 6000 üçgen, nesne uzayı normal + gölge/çatlak/ton haritası. Alt çene ayrı oynar (`aC`).
- Hazırlık efektleri klibin zamanından okunur (`KD_BS_HAZ`), ağ iletisi yoktur; klip kesilirse kendiliğinden söner.
- Darbe tepkisi: `korudu` yalnız `kdBsVurT/D/G` yazar, kalkan `uHitTime/uHitDirection/uHitStrength` okur. Darbede geometri ya da malzeme üretilmez.

## Hareket
Üç klip asaya göre yazıldı (`asa:1`). `kdMageStaffPose` bu kliplerde (`userData.kdAsa`) sağ kolu yeniden çözmez; önceden çözüyor ve sol el asaya hiç değmiyordu. Süre ve etki anları aynıdır: 1,25/0,825 · 1,55/0,853 · 1,30/0,722 sn.

## Uzaklık
12 m altı tam; 25 m altı yarı duman; 45 m altı duman teli, iz ve asa yüzeyi yok; daha uzakta yalnız kafatası ve kalkan; 70 m sonrası hiçbiri.

## Tecrübe küreleri
- `src/game_kure.js`, parçalar `tools/arayuz/kure.py`. Doluluk `kdExperienceFrame` sonucundan gelir; tecrübe hesabına dokunulmadı.
- Tek tuval, yalnız değişince çizilir. Portredeki eski tecrübe rayı ve yuvası kaldırıldı.
- Ekran dar ise (`kd-dar`) sohbet çubuğun üstüne çıkar.

## Ölçüm (yazılım çizici, düşük ayar, aynı kamera, 256 → 258)
Üç büyü açıkken çizim çağrısı 311 → 317, üçgen 1,641 M → 1,661 M, program 176 → 176. Gerçek ekran kartında FPS ölçülmedi.
