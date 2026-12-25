# Kor Diyar — GitHub araç araştırması (25 Aralık 2026)

Kriter: kaynak repo doğruluğu, bakım durumu, lisans, Three.js 0.170 ile uyum, gerçek fayda, paket boyutu, mevcut kodu bozmama. GitHub API ile depo meta verileri ve ilgili ana belgeler kontrol edildi. Kaynak sürüm `main@60341a57db2822f044ad06802ee7dc1ccf1f3a8c` (163 sonrası yayımlama kaydı). Yıldız sayısı yerine teknik ihtiyaç esas alınmıştır.

## 1. Oluşturulan geliştirici paketi

| Kaynak repo | Araç / lisans | Karar |
|---|---|---|
| [Three.js](https://github.com/mrdoob/three.js) | 0.170.0, MIT | Oyun motoru zaten var; lab aynı sürüm. |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) | SDK 4.5.1, MIT | Mevcut çekirdeği kullanarak bağımsız ve temkinli inspect/dedup komutları. CLI ilk denemede orta düzey transitive audit bildirimleri verdiği için çıkarıldı. |
| [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | 2.0.0-dev.3.10, Apache-2.0 | Model standardı doğrulama ve rapor. |
| [Playwright](https://github.com/microsoft/playwright) | 1.66.1, Apache-2.0 | Yerel oyunda ekran/konsol kontrolü. Tarayıcı ayrı kurulabilir. |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | 0.10.1, MIT | Statik mesh raycast ve çarpışma deneyleri; three >=0.159. |
| [postprocessing](https://github.com/pmndrs/postprocessing) | 6.39.6, Zlib | İzole render deneyi; peer three >=0.168 <0.188. |
| [N8AO](https://github.com/N8python/n8ao) | 2.1.2, CC0-1.0 | Temas gölgesi/AO deneyi; mevcut composer'a otomatik ekleme yok. |

Paketler lockfile ile sabitlenmiştir. Son SDK tabanlı paket denetiminde npm audit 0 açık bildirmiştir; bu yalnızca 25.12.2026 tarihli kayıtlı kontrol sonucudur. npm kurulumu `--ignore-scripts` ile yapılır. Kullanım ve bağımlılık güncellemeleri test ve denetim gerektirir; üç bağımsız grafik paketi runtime'a alınmadan kompozit görüntü/VRAM/FPS karşılaştırması yapılır.

## 2. Model üretimi ve doğallık

| Kaynak repo | Neden önemli? | Karar |
|---|---|---|
| [Blender](https://github.com/blender/blender) (resmî ayna) | Rig, IK, skin, model, UV, PBR, retopoloji, animasyon, aydınlatma, çok açılı render | Yerel Blender başsız otomasyonu; dört açılı önizleme/rapor aracı. |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) (GPL-3.0, topluluk) | AI'nın Blender sahnesi, materyal, ışık, animasyon ve görsel doğrulama ile çalışması | En yüksek öncelikli isteğe bağlı masaüstü AI entegrasyonu; Python çalıştırır, localhost'ta güvenli proje kopyasında, kullanıcı onayı ve sürüm incelemesiyle. Ücretli ağ/üretim servisleri kapalı; otomatik etkin değil. |
| [Meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT) | Yüksek kaliteli LOD, vertex/index optimizasyonu, geometri sıkıştırma | Oyun ve araçlar zaten kullanıyor; mevcut skin/morph güvenlik kurallarını koru. |
| [glTF Sample Viewer](https://github.com/KhronosGroup/glTF-Sample-Viewer) (Apache-2.0) | Bağımsız PBR görünüm kontrolü, glTF uzantı ve materyal karşılaştırması | Referans araç; mevcut GM Model Lab öncelikli. |
| [KTX-Software](https://github.com/KhronosGroup/KTX-Software) | KTX2/Basis doku sıkıştırma araçları; GPU belleği azaltma potansiyeli | Deneme aşaması; mevcut yükleyici/transcoder ve oyun JSON/KDM formatı uyumunu doğrulamadan dönüştürme. |
| [Poly Haven Assets](https://github.com/Poly-Haven/polyhavenassets) (GPL-3.0 eklenti) | Blender varlık tarayıcısı; PBR, HDRI ve modeller | Kaynak değerlendirmesi. Eklenti dağıtım/abonelik koşulu ayrıca; oyun varlığının lisansını ayrı kontrol et. |

Karakter geliştirme için ilk öneri yeni motor değil: mevcut `game_weapon_rig.js`, `game_secondary_motion.js`, `game_ninja_poz.js`, gerçek rig ve GLB kontrolü. Blender ve mevcut GM Model Lab ile el socket'i, kemik isimleri, bind pose, retarget, foot contact, frame strip ve kıyafet clipping onaylanır.

## 3. Dünya, fizik, çok oyunculu ve ölçüm
| Kaynak repo | Neden önemli? | Karar |
|---|---|---|
| [EZ-Tree](https://github.com/dgreenheck/ez-tree) (MIT) | Prosedürel ağaç ve varyasyon | Zaten mevcut; ağaç stilini/profilleri koru. |
| [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) (MIT) | Navmesh: köprü, kapı, engel ve NPC rota planı | Araştırma adayı; mevcut A*/navigation.js ile ölçümden sonra. |
| [Rapier](https://github.com/dimforge/rapier/tree/master/typescript) | Fizik/karakter denetleyicisi; JS bağları yeni adrese taşınmış | Şimdilik araştırma; tam fizik motoruna geçiş mevcut yürüyüş ve savaş kurallarını bozabilir. |
| [Colyseus](https://github.com/colyseus/colyseus) (MIT) | Node.js multiplayer oda ve durum senkronizasyonu | Sunucu mimarisi adayı; mevcut multiplayer protokolünü incele, server-authoritative güvenlik/kayıt ve yük testi yapmadan geçme. |
| [Spector.js](https://github.com/BabylonJS/Spector.js) (MIT) | WebGL çağrıları, render kaynakları ve shader incelemesi | İsteğe bağlı geliştirici inceleme aracı; oyuna otomatik eklenmez. |

## 4. Entegrasyon sırası
1. Model/rig kalite kapısı ve dört açı kontrolü (en sık sorunların kaynağı).
2. Mevcut render profillerini koruyarak görüntü ve materyal karşılaştırması.
3. Sabit sahnelerde BVH, AO ve postprocessing ayrı ayrı ölçülür. Kazanç doğrulanmayan efekt production'a alınmaz.
4. Recast ve çok oyunculu araçları sadece ayrı dalda prototiple; gerçek iki istemci ve yetki, kayıt, ağ, ping, 50 oyuncu hedefi için yük testi. Bir framework tek başına MMORPG ölçeklenebilirliği sağlamaz.
5. Her yeni varlık/güncelleme: önce test → görsel kanıt → regresyon → doğrulanmış yayın.

## 5. Yapay zekâ iş akışı
Proje bazında AGENTS.md ile mevcut CLAUDE.md bağlanır; beş ayrıntılı özel görev becerisi (.claude/skills ve .agents/skills) kurulur. Başka repoların prompt/hook dosyaları incelenmeden çalıştırılmaz. Böylece AI motora ve oyunun tasarım kararlarına uygun işlem yapar, mevcut sistemi baştan yazmaz.
