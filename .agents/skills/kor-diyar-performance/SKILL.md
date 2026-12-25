---
name: kor-diyar-performance
description: Three.js motoru, FPS, raycast, gölge, bellek, yüklenme ve görsel regresyon/test.
---

# kor-diyar-performance

1. AGENTS.md, GRAPHICS.md, game_perf.js, navigation.js ve mevcut test/benchmark mekanizmasını oku. Önce baseline: aynı sahne, donanım, grafik profili, çözünürlük, yakın/uzak oyuncular.
2. CPU, GPU, draw calls, üçgen, texture/VRAM, GC, network ve latency ayrımı. __perf, F9, __benchCam mevcutsa kullan; GPU test yoksa açıkça söyle.
3. BVH yalnız ilgili statik geometry/picking için; sentetik bench:bvh çarpışma eşitliği ve build maliyeti. Mevcut A*, kapsül, dinamik skinned mesh davranışını körlemesine değiştirme.
4. GPU instancing, LOD, culling, texture sıkıştırma, postprocessing ve nesne havuzunu ayrı benchmark. Gerçek oyun cihazında 1080p/60 hedefi, garanti değil.
5. Test: model doğrulama, mevcut node test suite, build2, node --check, yerel Playwright screenshot ve konsol, gerektiğinde iki istemci. Ekran veya FPS'yi testten önce “düzeldi” diye sunma.
6. Sonucu önce/sonra ölçü, test koşulu, değişiklik ve geri dönüş noktasıyla bildir.
