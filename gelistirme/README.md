# Kor Diyar — Geliştirici araç kutusu

Mevcut MMORPG ve Windows başlatıcısına dokunmadan 3D model, grafik, animasyon ve kalite denetimi için ayrı ortam. Araçlar bağımsızdır; yayımlanan oyuna paketlenmez.

## Kurulum (geliştirici)
Node.js 20+ (oyun CI'sı Node 22), Blender 4.3+ isteğe bağlı. Depo kökünde:
```sh
cd gelistirme
npm ci --ignore-scripts
npm run check
```
Çalışan tarayıcı henüz yoksa `npx playwright install chromium` (geliştirici makinesinde); alternatif olarak `KOR_CHROMIUM` ortam değişkenine gerçek desteklenen Chromium yürütücüsünün tam yolunu ver. Başka programı güncellemez, oyunu yayımlamaz.

## Ne yapabilirim?
| İş | Komut (gelistirme klasörü içinde) |
|---|---|
| Model bileşenlerini ölç | `npm run model:inspect -- path/model.glb` |
| GLB/glTF standardını doğrula | `npm run model:validate -- path/model.glb out/model-report.json` |
| Yeni dosyaya deneme optimizasyonu | `npm run model:optimize -- path/model.glb out/model-opt.glb` |
| Blender'da dört açı | `npm run model:preview -- path/model.glb out/model-preview --frame 1` |
| Sadece rig/mesh raporu | `npm run model:preview -- path/model.glb out/model-report --report-only` |
| Yerel oyun görüntüsü | `npm run capture -- http://127.0.0.1:8000 out/capture` |
| Statik geometri BVH karşılaştırması | `npm run bench:bvh` |
| Araç testleri | `npm run check` |

`out/` oluştur; orijinal modelleri asla üstüne yazma. Model optimizasyonu temkinli GLB dedup (aynı veriyi birleştirme) yapar; agresif sadeleştirme, sıkıştırma ve WebP/KTX2 dönüşümü otomatik yapılmaz. **Deneme çıktısıdır**; glTF extension/skin/morph/animasyon, dokular, model dönüşümü ve Kor Diyar'ın mevcut JSON/KDM/GLB yükleyicileriyle uyumluluk ayrıca gerekli. Rapordaki sıfır ağırlık bir ipucudur, tek başına yanlış rig kanıtı değildir. Blender önizlemesi oyun motorundaki ışığı birebir temsil etmez. Farklı animasyon karelerinde ekranları ve gerçek oyunda el/ayak/giysi clipping'ini kontrol et. Önizlemede front etiketi Blender -Y ekseni konvansiyonudur; her kaynak model kendi ekseninde farklı olabilir.

Tarayıcı görüntüsü için repo kökünde ayrı terminalde `python -m http.server 8000 --bind 127.0.0.1 --directory oyun` çalıştır; yalnız yerel deneme sunucusunu kullan. Capture tüm dış HTTP isteklerini engeller, bir temiz tarayıcı oturumunda 1920×1080 PNG ve konsol raporu üretir; ağ bağlantılı çok oyunculu oturum testi değildir. Sunucu scripti çalışmadan önce güvenli test kopyasını kullan. Tarayıcının kendi WebGL sürücüsü kullanıcı GPU'su değildir.

## AI komutları
`.claude/skills` ve `.agents/skills` proje içi becerilerdir. Örnek:
- “Kor Diyar model becerisini kullan; yeni zırhı mevcut iskelete göre kontrol et. Dört açı önizleme, lisans, üçgen, skin ve doku raporu çıkar; orijinal dosyayı değiştirme.”
- “Kor Diyar animasyon becerisini kullan; Ninja'nın silahsız, hançerli ve yaylı yürüyüşlerini ayır. Dirsek ve bilek sorununu gerçek model testleriyle çöz.”
- “Kor Diyar world-lighting becerisini kullan; Ayaz Dağları’nda doğal HDRI, gölgeler ve kar materyalini düzenle; grafik profilleri ve önce/sonra sahne görüntüsü istiyorum.”
- “Kor Diyar performance becerisini kullan, FPS/draw-call darboğazını teşhis et; önce sentetik karşılaştırma, sonra gerçek sahne ölçümü.”
- “Kor Diyar multiplayer becerisini kullan; iki ayrı Windows oyuncusu, sunucu durumu, eşya takası ve tekrar bağlantıyı doğrula.”

## Entegrasyon sınırı
Three.js 0.170, Meshoptimizer, EZ-Tree, glTF Transform çekirdeği ve mevcut rig/lod/test altyapısı zaten projededir. Bu paket glTF Transform SDK tabanlı model komutu/Validator ve Playwright'u yardımcı araç olarak; BVH, postprocessing ve N8AO'yu izole deney bağımlılığı olarak ekler. Hiçbiri oyun motorunda otomatik etkinleşmez. Ağ motoru, fizik, navmesh ve KTX2 geçişi ayrı tasarım/test ister. Blender MCP, üçüncü taraf Python çalıştırabildiği için otomatik etkinleştirilmez; yalnızca kullanıcı bilgisayarında izole, incelenmiş ve onaylı kurulum. Resmî upstream bağlantıları `ARASTIRMA.md`.

## Doğrulanan kurulum
- npm ci ile sürümleri sabitlenmiş araçlar; npm audit (25.12.2026): 0 bildirilen güvenlik açığı. Bu geleceğe yönelik güvenlik garantisi değildir.
- 3/3 araç testi geçti. Blender 4.3.2 sentetik GLB üzerinde 4 PNG ve rig/mesh raporu üretti. Model 0 glTF hatası/uyarısı ile doğrulandı; SDK inspect ve dedup sonrası da 0 hata/uyarı.
- BVH sentetik 64.800 üçgen / 400 ışın: hit eşitliği; normal 3408,13 ms, BVH 12,90 ms, indeks yapımı 122,64 ms (tek örnek, yalnız lab, gerçek oyun FPS değildir).
- Playwright Node paketi ve import çalıştı; bu ortamda Chromium indirmesi 403 ve sistem Chromium yürütücüsü eksik. Dolayısıyla gerçek ekran görüntüsü testi henüz yapılmadı. Yerel geliştirici makinesinde tarayıcı kurulumuyla doğrulanmalı.
- AO/postprocessing modül importları geçti; gerçek WebGL/görsel kalite ve FPS henüz ölçülmedi.
