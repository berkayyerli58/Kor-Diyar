---
name: kor-diyar-world-lighting
description: Kor Diyar köy, harita, nesne, zindan, bitki, mimari, PBR, ışık, gölge, su, arazi ve atmosfer.
---

# kor-diyar-world-lighting

1. AGENTS.md, GRAPHICS.md, gfx_options.js, game_gfx.js, game_hd.js ve ilgili harita modüllerini incele. Mevcut grafik ayar anahtarlarını koddan doğrula.
2. Yeni görseli önce küçük örnek bölgede üret. Özgün gerçekçi PBR: doğru renk uzayı, roughness/metallic/normal/AO, gerçekçi UV, HDRI/PMREM, tek uyumlu güneş, ölçülü bloom, doğal sis.
3. Mevcut çarpışma/yükseklik/zemin, portal, bridge, iskele, kıyı, yol ve NPC rotası bozulmasın. Canavar türleri ve seviyeleri bölgeli; rastgele düzensiz spawn yok.
4. Çimen/ağaç/model için chunk, instancing, LOD, gölgeler ve draw-call bütçesi. Postprocessing/N8AO yalnız izole karşılaştırmada: mevcut render hattını iki kez kullanma, shader ve VRAM etkisini incele.
5. Capture ile sabit kamera ve aynı ışıkta önce/sonra; uzak/yakın görünüm ve dört grafik profili, gerçek cihazda ölçüm turu. Gerçek sanat kalitesi değerlendirilemeyen placeholder'ı yayma.
6. Kaynak, lisans, yapılan değişiklik, ekran ve regresyon sonuçlarını kaydet.
