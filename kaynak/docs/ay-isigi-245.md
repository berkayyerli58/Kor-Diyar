# Ay Işığı · iki yol (245)

Dosyalar: `src/game_ay_hareket.js` (12 klip, bırakma anları), `src/game_ay.js` (tanımlar, sayılar, kayıt, hedef, hasar, güçlendirme, ağ), `src/game_ay_fx.js` (görünüş). Ejderhanın kaynağı `tools/ay/ejderha.py` ve `ejderha.blend`, oyun dosyası `oyun/assets/vfx/ay_ejder.bin`. Simge figürleri `tools/ay/figur.py`, sesler `tools/ses_ay.py`.

## Denge
Bütün sayılar `SPECS.spi_ejderha`, `SPECS.spi_sifa` ve `KD_AY_AYAR` içindedir. Dörtlüler 1, M1, G1 ve P kademesinin değeridir; arası doğrusal artar.
- SP bedelleri tarif edilen değerlerin .6 katı: Sv. 30'da havuz yaklaşık 630, Sv. 100'de 1770 SP.
- Şifa: kademe değeri × (.12 + .88 × (saldırı/1064)^.75) × INT payı, tavan 1.35; PvP dövüşünde .6.
- Çabukluk: tarif edilen hareket değerinin yarısı yüzde olarak eklenir. Büyü hızı yalnız Ay Işığı kliplerini ve bırakma anlarını birlikte hızlandırır.
- Kendi payı (`kendi`) yalnız büyüyü yapanın kendi kaydına, kayıt oluşurken bir kez uygulanır.

## Kayıt
`kdAyGoc` kayıt başına bir kez çalışır (`kdAyRev=1`), eski hâli `kdAyArsiv` içinde saklanır. Kutsama → Kutsama, Ejderin Yankısı → Ejderha Kükremesi, Ay Halesi → Saldırı+. İlahi Darbe ve Ay Yeli'nin puanı, kitabı ve taşı geri verilir. İki yolun kademesi, kısayolu ve beklemesi ayrı saklanır; geçiş ücretsizdir.

## Çok oyunculu yetki
Sunucu hakemi yoktur. Destek `ky` iletisiyle gider: {k: beceri, lv, g: güç payı, n: döküm numarası}. Alıcı; gönderenin sınıfını, yolunu, uzaklığını (22 m), 6 saniyelik aralığı ve döküm numarasını denetler, değeri kendisi hesaplar, rakipten geleni reddeder ve sonucu `kyr` ile bildirir. Süren etkiler görünüm iletisiyle (`fx`) yayılır. Yansıyan hasar `yansima` türündedir, `basic:false` gider ve yeniden yansımaz. Bu denetimler istemcidedir; değiştirilmiş istemciye karşı güvence değildir.

## Eklenmeye açık yerler
`KD_AY_SILAH`: yeni silah türü (yelpaze) için tutuş ve çıkış noktası. Yeni beceri: `SPECS` satırı + `KD_AY_MOVES` klibi + `KD_AY_IS` işi + `KD_AY_CIZ` görünüşü.
