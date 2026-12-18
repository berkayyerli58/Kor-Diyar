# Kor Diyar — 2026.12.18.58 model/grafik altyapısı
## Kaynak ve yedek
.57 sürümü (main üzerindeki yayın commit'i 7bbc4112b24ee0d536e5e89d29e32ddedc831624) temel alındı.
Sürüm öncesi kaynaklar ayrıca arşivlendi. Orijinal Meshy GLB dosyaları, mevcut haritalar,
sınıflar, canavar listesi, yetenekler ve savaş hesapları değiştirilmedi.
.56 silah socket/IK, ölçülmüş el kavrama, binek pozisyonu ve animasyon
geçişleri yeniden yazılmadı; docs/weapon-rig.md bu özellikleri açıklıyor.

## Tespit edilen nedenler ve çözüm
* Kaynak dosyaların geometri/rig denetimi: dört insan GLB'si 30.000 üçgen,
  24–68 kemik; mevcut aktarılan dosyaların bind pose, indeks, ağırlık,
  animasyon anahtarları yapısal olarak geçerli. Yüz bozulmalarının tümünün
  GLB import hatası olduğu kanıtlanmadı. Animasyonsuz denetim, animasyon klip
  testleri ve LOD denetimleri ayrıdır.
* Önceki LOD hem yakın statik modelleri azalttı hem morph hedefi ve materyal
  gruplarını kaybedebildi. Artık yakın model aslıyla çizilir; yalnız güvenli
  tek grup, tam draw range, morph içermeyen indeksli meshlerde uzak indeks
  LOD kullanılır. Skin weights, UV ve normal öznitelikleri paylaşılır.
  Oyuncu modeli daima en yüksek LOD. Uzak iskelet culling konservatif.
* PBR materyallerindeki zorunlu %24 renk karartma, metal azaltma, normal
  ölçekleme kaldırıldı; glTF materyal faktörleri korunur. Renk/emissive
  sRGB; veri haritaları linear/no-color-space; profile bağlı anisotropi.
* Altı aktif Meshy canavar (cat_real, rabbit, pig, fox, ram_curly, saber) ve
  beş Meshy NPC için kullanıcının gönderdiği orijinal GLB'lerden renk
  1024, normal 768, metallic/roughness 512 çözünürlükte WebP doku
  paketleri çıkarıldı. Bunlar önceki 512/768 renk, 256 normal, 192
  metallic/roughness haritalarının yanında yeni .kdm dosyalarıdır.
  Yüksek/Ultra'da otomatik yüklenir; hata halinde mevcut dokularla devam.
  Bu bir yüksek çözünürlükte yeniden paketlemedir, orijinal GLB'nin
  2K/4K/8K haritasını kayıpsız yayınlamak değildir. Low/Medium eski hafif
  paketleri kullanır. Araç: tools/pack_model_maps.py.
* Model admission: GLB başlık/JSON, dönüşümler, pozisyon ve indeksler,
  rig/bind/inverse bind, skin ağırlıkları, morph boyutları ve animasyon
  anahtarları denetlenir. Geçersiz yeni GLB'ye rapor, mevcut JSON'lara
  uyumluluk raporu. İskeletli, çok parçalı ya da morph içeren meshleri
  tek statik Meshy mesh'e dönüştürme engellendi. Tanımlanmamış hayvanlar
  otomatik dört ayak rigine gönderilmez. Dört ayaklılarda yüzün yanlış
  bacak ağırlığını azaltır; mevcut özel saber rigine dokunmaz.
* Render: kullanılmayan composer ve ara render target'lar kaldırıldı.
  Framebuffer oyun/menü geçişinde geri kurulur. Gölge güncellemeleri
  gerçek render çağrısına bağlandı, FPS sayacı gerçek frame render
  gönderimini ölçer. Düşük/Orta/Yüksek/Ultra ayrı; 720p/1080p/1080p/1440p
  piksel bütçeleri, orta/yüksek/ultra native MSAA, ayrı gölge, LOD ve
  view distance. Mevcut instancing/chunk altyapısı korunur.
* Yeni ekipman için kdEquipmentCompatibility ve kdAttachCompatibleEquipment:
  aynı isimli kemikler ve eşleşen inverse bind şartı; uyumsuz zırh reddedilir.
  Rijit parça açık kemik adı ile takılabilir. Mevcut insan kıyafetleri
  tek mesh içine gömülü; modüler zırh/kask ayakkabı dosyaları olmadan
  tüm setlerin clipping'i garanti edilemez.
* GM paneli > 3D Model Lab: iki taraflı GLB/oyun modeli, yerel orijinal GLB,
  orbit/zoom, iskelet, wireframe, PBR kanal seçimi, animasyon, LOD,
  test socket/parmak/scale/yaw profili, kaydet/geri al, 12/30/60 kalabalık,
  FPS/draw/üçgen/CPU. O sırada kullanılan karakter için gerçek silah
  socket kopyası, diğerlerinde işaretleyici. Kaydedilen profil yalnızca
  laboratuvardadır; doğrulanmadan canlı karaktere uygulanmaz.
  Orijinal GLB seçimi için dosya yüklenebilir; depodaki model önceden
  optimize edilmişse sol panel o dosyayı gösterir, Meshy orijinali değildir.
  Yetki mevcut yerel GM/TL/admin sistemiyle kontrol edilir; çevrimiçi
  sunucu imzalı rol/uzak güvenlik değildir. Eski açık debug rol değiştirme
  fonksiyonu kaldırıldı.
* Envanter: ad/seviye kaldırıldı; siluet, baş/kask, geniş gövde zırhı,
  el/silah, ayakkabı; ayrı aksesuar bölümü. Eşya işlemleri aynen korunur.

## Testler / sınırlar
* Test komutu: python build2.py; node --check out/game.js;
  node --test tests/*.test.*
* 143 otomatik test (önceki oyun, animasyon, skill, su ve UI testleri ile
  model kabulü, LOD, PBR, ekipman, 60 bağımsız iskelet, KDM paketleri).
* 60 adet Ay Işığı iskeletinin 120 kare boyunca CPU pose/matrix güncellemesi
  test edildi; geometri tek kopya, kemikler bağımsız. Bu test gerçek GPU
  veya 60 FPS kanıtı değildir. Sahnede gerçek kalabalık testi GM laboratuvarından
  yapılabilir; tarayıcı GPU'su ve gerçek kullanıcı donanımı burada ölçülemedi.
* İnsan, dört ayaklı ve native rig yolları ayrıldı; örümcek/akrep/ejderha
  dosyalarının anatomisine özel rig ve hareketler ancak gerçek modeller
  sağlandığında hazırlanabilir. Tüm yeni anatomilere otomatik retarget,
  ray-traced occlusion, KTX2 transcoder, bakım gerektirmeyen tüm zırh
  clipping'i bu sürümde tamamlanmadı. Mevcut orijinallerin eksik parmak
  kemikleri kaynak rig tasarımından gelir; önceki ölçülmüş morph korundu.
