# Büyülü Silah Ustası (250)

Kara Büyücü'nün ikinci yolu (`mag_silah`). Birinci yol Kara Büyü Ustası (`mag_element`) olduğu gibi durur.
Uykudaki `mag_karanlik` tanımı ve arşivlenmiş eski kademeler (`kdLegacySkillBranches`) silinmedi, seçime de açılmadı.

## Dosyalar
- `kaynak/src/game_bs_hareket.js` — duruş, dört vuruş ve altı becerinin kareleri, süreleri, temas anları; kılıç tutuşu
- `kaynak/src/game_bs.js` — tanımlar, bütün sayılar (`KD_BS_AYAR`), yol seçimi, kayıt, hasar, güçlendirmeler, ağ
- `kaynak/src/game_bs_fx.js` — görünüş (`kdBsFx` tek giriş), süren yüzey efektleri, ısınma
- Sesler `tools/ses_bs.py`, simgeler `tools/ikon/yetenek.py` (sondaki altı satır); ikisi de oyundaki kaynaklardan üretilir
- Testler `tests/buyulu-silah-250.test.mjs`, `tests/buyulu-silah-hareket-250.test.mjs`

## Kayıt
`P.magDal` seçilen yol, `P.ss.<yol>.a` kademeler, `P.magQuick` / `P.magCd` yol başına kısayol ve bekleme.
Var olan büyücü `mag_element`te kalır. Geçiş Doruk'ta, ücretsiz. İlk geçişte bir kez Sv. 1 kılıç verilir (`P.kdBsHediye`).
Kılıç eşyası `gearClass:'mag', yay:1`; modeller Savaşçı'nın tek el kılıçlarıdır.

## Vuruşlar
.48 / .46 / .51 / .68 sn: sağdan sola inen çapraz, alçak ters yatay, kalçadan yükselen çapraz, tepeden bitiriş (geri itme + düşürme).

## Beceriler: referans → oyundaki değer
Dörtlüler kademe 1 / M1 / G1 / P; ara kademeler doğrusal.

| Beceri | Klip / temas | Bekleme | Referans SP | Oyunda SP (×0,6) | Etki |
|---|---|---|---|---|---|
| Parmak Darbesi | 1,10 / 0,50 | 10 | 37/100/144/205 | 22/60/86/123 | delme %1/5/8/12 · 2,8 m · 70° · en çok 4 |
| Ejderha Dönüşü | 1,30 / 0,55–0,78 | 15 | 57/125/173/237 | 34/75/104/142 | kaçınmayı aşma %1/5/8/12 · 3,6 m · en çok 12 |
| Büyü Çözme | 1,18 / 0,70 | 12 | 36/90/128/180 | 22/54/77/108 | çözme %2/25/41/62 · 8/17/25/35 sn · 22 m/sn |
| Büyülü Keskinlik | 1,25 / 0,82 | – | 32/140/216/320 | 19/84/130/192 | emme %0/5/8/12 · (INT·3+Sv·2)·K·0,45 saldırı |
| Dehşet | 1,55 / 0,85 | 35/58/74/95 | 66/120/158/210 | 40/72/95/126 | düz vuruş -%2/15/24/37 · 65/100/100/100 sn |
| Büyülü Zırh | 1,30 / 0,72 | 35/58/74/95 | 78/155/209/282 | 47/93/125/169 | (30+INT)·K savunma · (INT/4+10)·K yansıtma şansı |

K = 0,05 / 0,50 / 0,82 / 1,25.

Dengeleme farkları:
- Keskinlik'in saldırı katkısı ×0,45: tarif Sv. 120 ölçeğindedir; tam değer oyunda düz vuruşu yaklaşık ikiye katlardı.
- Keskinlik'in saniyelik SP bedeli ×1,5 (4,5/19,5/30/45): oyunda SP saniyede %2 dolar, düz değer hiç tüketmezdi.
- Can emme saniyede azami canın %6'sı ile sınırlıdır.
- Yansıtma %60'ı geçmez; yansıyan pay ve patron/PvP çarpanları Ay Işığı'nın `KD_AY_AYAR.yansitma` tablosundan gelir.
- Kaçınmayı aşma yalnız oyuncuya karşı anlamlıdır (yaratıkların kaçınması yoktur): zar tutmazsa hedefin kendi kaçınması denenir.

## Büyü Çözme
Silinebilen etkilerin tek listesi `KD_COZULUR`. Listede olmayan hiçbir şey silinmez (yemek, iksir, tılsım, eşya, binek, görev, yetki).
İletiyi alan istemci vuruşun kabul edilmiş olmasını, sıra numarasını ve en az 8 saniye arayı denetler. Bu, sunucu güvenliği değildir.

## Görünüş ve yük
Süren etkiler oyuncu başına en çok yedi çizimdir; kalıcı ışık ve son işleme eklenmedi. Uzakta parçacıklar, kabuk ve dış hâle kapanır.
