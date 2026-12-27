# Kor Diyar — Silah / animasyon altyapısı (.56)

## Önceki durum ve kök nedenler

| Model | Gerçek kemik sayısı | El yapısı | Uygulanan tutuş |
| --- | ---: | --- | --- |
| Savaşçı | 24 | Bağımsız parmak yok | Mevcut tersinir el morfu ve ölçülmüş kılıç pivotu |
| Kara Büyücü | 34 | Orta parmak ve başparmak zincirleri | Asa ekseni ölçülür, mevcut parmak zincirleri kapatılır |
| Ay Işığı | 24 | Bağımsız parmak yok | Tersinir tutuş morfu, avuç içe, yelpaze yan profili |
| Suikastçı (emekli) | 68 | Beş ayrı parmak zinciri | Sol el yay / sağ el kiriş; çift hançerde iki ayrı el ve parmak tutuşu |

Kılıç ve asa/yelpaze farklı ölçüm sistemleri kullanıyordu. Genel silah kodu
eski Paladin'in sağ el ölçüsünü başka iskeletlere aktarıyordu. Yay, her karede
silahın yerel dönüşünü tekrar hesaplıyordu. Hançer, tek eldeydi. İki kemikli
IK'nın üç ayrı uygulaması vardı; doğrusal hedef veya kutup vektörü sorun
çıkarabiliyordu. Binek güncellemesi, el/efekt hesaplamalarından sonra
oyuncunun yüksekliğini değiştiriyordu. Normal biped saldırıları, binek
animasyonunun alt bedenini de üzerine yazabiliyordu.

## Yeni sistem

- `game_weapon_rig.js`: semantik kemik önbelleği, güvenli analitik iki kemikli
  IK, el-yerel socket kaydı, tersinir animasyon katmanları ve binek alt beden
  katmanı. Silah socket'i doğrudan el kemiğinin çocuğudur. Ekipman değiştirmek
  kemik veya mesh üzerinde kalıcı değişiklik bırakmaz.
- Mevcut modellere özel ölçülmüş kalibrasyonlar silah modüllerinde tutulur.
  Mesh, doku, yüz, saç, zırh ve kıyafet dosyaları değiştirilmemiştir.
- Doğal adım klipleri, kılıç ve yelpaze vuruşları, asa büyü klipleri ve
  yay çekişi korunmuştur. Hançerler ayrı el profilleri ve üç ayrı saldırı
  klibi kullanır. Suikastçı oynanabilir sınıflara geri eklenmemiştir.
- Ay Işığı yelpaze pivotu aynı yerde kalır. Yaprak düzlemi yaklaşık 40°
  döndürülerek ön kamera yerine kalçanın yan profiline yönlendirilmiştir.
  Mevcut anatomik içe bakan avuç ve parmak morfu korunur.
- Aktif oyuncu için kesintiye dayanıklı ağırlık geçişleri: önceki aktif
  kliplerin ağırlıkları korunup normalize edilir; locomotion fazı ve beceri
  süreleri değiştirilmez. Eski ağırlıklar geçiş sonunda temizlenir.
- Binek yüksekliği, montaj ve IK'dan önce uygulanır; mevcut ride klibinden
  yalnız kalça/bacak pozları saldırı üzerine karıştırılır. Duruş ve binek
  üstündeki saldırılar aynı silah socket'lerini kullanır.
- Kesişme koruması: gövde, baş/boyun, uyluk için ölçekli kapsüller; silah
  başına az sayıda kritik örnek nokta; sınırlı, yumuşak el IK düzeltmesi.
  Tam mesh çarpışması değildir. Yay tam çekişinde iki el/kiriş ilişkisini
  bozmamak için bu düzeltme devre dışıdır.

## Kare sırası

Tersinir socket düzeltmeleri → parmak/bilek düzeltmelerini geri al →
binek katmanını geri al → ikincil hareketi geri al → mixer →
binek yüksekliği/oturuş → ikincil hareket → silah özel pozları →
kesişme koruması → efekt ve izler.

## Yeni model/silah ekleme

1. Kemik adları farklıysa `obj.userData.kdBoneMap` içinde semantik
   `RightHand`, `LeftHand`, `RightArm`, `RightForeArm` vb. eşleştirilir.
2. Gerçek avuç ölçüsü, silahın sap pivotu, ekseni ve uzunluğu ölçülür.
   `kdBindWeaponSocket(actor, holder, side, profile)` kullanılır.
   `holder.userData.bladeAxis/bladeStart/bladeEnd` efektler için tutulur.
3. Bağımsız parmak kemikleri varsa ilgili zincirlere tutuş uygulanır;
   yoksa modele özel, tersinir bir el morfu veya yeni rig gerekir.
4. Uygun taşıma ve saldırı klipleri kullanılır. Temas anı `kdContact`
   metadata ile korunur. Ekipman çıkarken kayıt temizlenir.
5. İskelet/animasyon ve gerçek mesh örnekleme testleri yeni modelle
   güncellenir. Cilt/kıyafet klibinin bütün pozlardaki kesin temassızlığı
   ve nihai görsellik için oyun içinde test gerekir.

## Kontrol

`python build2.py`, `node --check out/game.js` ve
`node --test tests/weapon-rig.test.mjs tests/natural-gait.test.mjs`
ile yeni altyapının regresyonları çalıştırılabilir. Mevcut fan, asa, kılıç,
yay, efekt ve envanter testleri de CI'da çalışır. Yeni testler gerçek dört
GLB iskeletinde, gerçek asa/hançer modellerinde, kesilen geçişlerde ve
binek saldırılarında sabit socket'i, IK'nın sonlu değerlerini ve
ekipman temizliğini doğrular. Kapsüller yalnız aktif oyuncuda, az örnekle
çalışır; oyuncu dışındaki yaratıklara yük getirmez. FPS ölçümü gerçek oyun
ve donanım ile ayrıca yapılmalıdır.


## Çift el becerileri: ek kanallar (234)

`KD_CE_M` tablosunda bir beceri şu kanalları taşıyabilir; hepsi klibe pişirilir, oyunda kare başına ek çözüm yoktur.

- `B`: baş, kalça eğimi, kalçayı öne alma, omuz kaldırma. Gövdenin tek parça dönmesini önler.
- `T`: tek ayağın kendi yolu (yan, ileri, dönme, yükseklik, burun, hızlanma). Yer Sarsıntısı'nın diz çekişi.
- `S`: destek elinin saptan ayrılması ve serbest avucun yolu. Klip `userData.kdSol` içinde bırakma ağırlığını ve
  sağ elin yerel çerçevesinde sap yönünü taşır; `kdCiftPoz` serbestken silahı yalnız sağ avuca bağlar.

Ölçüm: `node --test tests/cift-el-zihinsel.test.mjs`.
