---
name: kor-diyar-model
description: Kor Diyar için GLB/glTF, Meshy, PBR, zırh, silah, canavar, NPC modeli ve LOD üretimi/denetimi.
---

# kor-diyar-model

1. Önce AGENTS.md, GRAPHICS.md ve kaynak/docs/model-pipeline.md oku. Mevcut asset kimliğini ve lisansını doğrula; kaynak modeli yedekle.
2. GLB/glTF dosyasına gelistirme model:inspect + model:validate çalıştır; kemik, skin, morph, animasyon, doku boyutu, eksen, scale ve üçgen raporunu oku.
3. Blender model:preview ile dört açı ve gerekli karelerde önizle; gerçekçi anatomi, materyal ve UV kontrolü. Yeni modelde LOD0/LOD1/LOD2 ve skeleton/morph koruma.
4. Ekipman socket/rig kontrolü: mevcut gövde üstüne giyilen zırhın iç kıyafeti kapatışı, el pivotu, normal ve binek animasyonunda clipping. Modeli sadece ayrı deneme çıktısında optimize et.
5. Oyun yükleyicisinin JSON/KDM, PBR, extension desteğine göre deneme; ASSET_LICENSES.json kaynak/atıf. Var olan gerçek oyunda yakın/uzak ekran ve FPS, test suite. Kullanıcı orijinali üstüne yazma.
6. Sonuç: kaynak, yeni dosya yolu, validator hataları/uyarıları, üçgen/doku/animasyon ölçüleri ve görsel kanıt. Sadece sentetik testse açıkça belirt.
