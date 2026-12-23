# Karanlık Ağ Zindanı için Meshy AI model listesi

Örnek bölümdeki altı örümcek, kapı, sütun, mezar taşı, kumaş, zincir, meşale, ağ ve oluklar oyunda hazır; onları yapmana gerek yok. Aşağıdaki 20 model sonraki aşamalar içindir. Sırayla gönderebilirsin, hepsini beklemem.

## Ortak ayarlar
- Text to 3D → **Realistic**, en yeni model. Topology **Triangle**, Symmetry **Auto**.
- **PBR açık.** Doku boyutu tablodaki gibi. Dışa aktarım **GLB**, dosya adı başlıktaki gibi.
- Örümcek ve akreplerde Meshy rig kullanma: sekiz bacağın birbirinden ayrı durması yeterli, iskeleti ve hareketleri ben kuruyorum.
- Bacaklar gövdeye yapışmış ya da eksik çıkarsa o sonucu alma, yeniden üret. Yüz iki yanda aynı olmalı.
- Başka oyunun görselini referans olarak yükleme.

## Öncelik 1 — Patronlar (bunlar olmadan patron odaları açılmayacak)

### ARKHELYA, Karanlık Ağların Kraliçesi
- Dosya: `zn_arkhelya.glb` · Kullanım: III. Kat son patronu
- Üçgen: 60 bin · Doku: 4K, PBR açık · Rig: Hayır (iskeletini ben kuruyorum) · Animasyon: Ben üretiyorum · Oyundaki boy: gövde 6 m, bacaklarla 11 m
- Prompt: `colossal ancient spider queen, armored cracked black chitin with deep crimson veins, crown of long curved bone spikes on the carapace, huge swollen abdomen covered in egg sacs and scars, eight long thick jointed spiked legs spread wide in a symmetrical standing pose, large curved fangs, cluster of eight glowing red eyes, strands of torn web hanging from the body, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Zehir Kraliçesi
- Dosya: `zn_zehir_kralice.glb` · Kullanım: II. Kat patronu
- Üçgen: 40 bin · Doku: 4K, PBR açık · Rig: Hayır · Animasyon: Ben üretiyorum · Oyundaki boy: gövde 3,5 m, bacaklarla 7 m
- Prompt: `giant venom spider queen, glossy dark olive chitin, translucent swollen abdomen with glowing green venom sacs, dripping fangs, long thin sharp legs in a symmetrical standing pose, eight legs clearly separated, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Mahzen Muhafızı
- Dosya: `zn_mahzen_muhafiz.glb` · Kullanım: I. Kat patronu
- Üçgen: 35 bin · Doku: 4K, PBR açık · Rig: Hayır · Animasyon: Ben üretiyorum · Oyundaki boy: gövde 3 m, bacaklarla 6 m
- Prompt: `massive ancient crypt spider, thick stone-like grey armor plates overgrown with moss, broken rusted chains around the body, heavy crushing front legs, eight legs clearly separated, symmetrical standing pose, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

## Öncelik 2 — Akrepler ve farklı gövdeli yaratıklar

### Zehirli Akrep
- Dosya: `zn_akrep_zehir.glb` · Kullanım: I. Kat yaratığı
- Üçgen: 18 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Ben üretiyorum · Oyundaki boy: 1,8 m
- Prompt: `realistic giant scorpion, dark brown glossy chitin, raised segmented tail with green venom stinger, two large pincers open, eight legs clearly separated, symmetrical standing pose, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Zırhlı Akrep
- Dosya: `zn_akrep_zirhli.glb` · Kullanım: II. Kat yaratığı
- Üçgen: 20 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Ben üretiyorum · Oyundaki boy: 2,2 m
- Prompt: `heavily armored giant scorpion, thick black ridged plates, asymmetrical crusher claw, short thick tail with double stinger, eight legs clearly separated, standing pose, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Ölüm Akrebi
- Dosya: `zn_akrep_olum.glb` · Kullanım: III. Kat seçkini
- Üçgen: 22 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Ben üretiyorum · Oyundaki boy: 2,6 m
- Prompt: `giant pale bone colored scorpion, skull shaped carapace, exposed ribs like plates, long curved tail, purple black venom, eight legs clearly separated, standing pose, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Örümcek Savaşçısı
- Dosya: `zn_savasci.glb` · Kullanım: II. Kat seçkini
- Üçgen: 25 bin · Doku: 2K, PBR açık · Rig: Evet, Humanoid (4 kol hata verirse riglemeden gönder) · Animasyon: Idle, Walk, Run, 3 Attack, Hit, Death · Oyundaki boy: 2,2 m
- Prompt: `humanoid spider warrior, muscular torso with black chitin armor, spider head with eight eyes, four arms, two arms holding curved bone blades, two sturdy legs, A-pose, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Kemik Zırhlı Örümcek
- Dosya: `zn_kemik.glb` · Kullanım: III. Kat yaratığı
- Üçgen: 22 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Ben üretiyorum · Oyundaki boy: 2 m
- Prompt: `large spider wearing armor made of human bones and skulls bound with web, pale dusty chitin, eight legs clearly separated, symmetrical standing pose, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

## Öncelik 3 — Mekân parçaları (odaları zenginleştirir)

### Örümcek motifli kapı
- Dosya: `zn_kapi_kabartma.glb` · Kullanım: Kat geçişleri
- Üçgen: 12 bin · Doku: 4K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 6 × 7 m
- Prompt: `monumental ancient stone double door, carved spider relief across both leaves, worn cracked granite, moss in the grooves, iron studs, front view, flat back, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Taş lahit
- Dosya: `zn_lahit.glb` · Kullanım: Mezar odaları
- Üçgen: 8 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 2,6 m
- Prompt: `ancient stone sarcophagus with cracked lid slightly open, spider web carvings on the sides, worn grey stone, moss and dust, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Adak sunağı
- Dosya: `zn_sunak.glb` · Kullanım: Kızıl odalar
- Üçgen: 8 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 2,4 m
- Prompt: `dark stone sacrificial altar, dried stains, carved runes made of abstract web lines, melted candles, worn edges, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Oturan iskelet
- Dosya: `zn_iskelet_duvar.glb` · Kullanım: Duvar dibi
- Üçgen: 9 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 1,1 m
- Prompt: `realistic human skeleton sitting slumped against a wall, torn leather armor remains, dusty yellowed bones, cobwebs, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Yerde yatan iskelet
- Dosya: `zn_iskelet_yerde.glb` · Kullanım: Zemin
- Üçgen: 9 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 1,8 m
- Prompt: `realistic human skeleton lying on the ground, rusted sword nearby, dusty yellowed bones, scattered ribs, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Asılı kafes
- Dosya: `zn_kafes.glb` · Kullanım: Tavan
- Üçgen: 8 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 2,4 m
- Prompt: `rusty iron hanging gibbet cage with skeleton remains inside, thick chain on top, corroded metal, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Yumurta yuvası
- Dosya: `zn_yumurta_yuva.glb` · Kullanım: Kuluçka odası
- Üçgen: 14 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 2,2 m
- Prompt: `cluster of large translucent spider eggs with visible dark embryos, wrapped in thick sticky silk, wet organic surface, attached to rock, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Kırık yumurta
- Dosya: `zn_yumurta_kirik.glb` · Kullanım: Kuluçka odası
- Üçgen: 6 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 0,9 m
- Prompt: `hatched broken spider egg shells, torn wet membrane, sticky silk, organic, dark interior, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### İnsan kozası
- Dosya: `zn_koza_insan.glb` · Kullanım: Tavan ve duvar
- Üçgen: 7 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 2 m
- Prompt: `human sized cocoon wrapped in dense grey spider silk, faint outline of a trapped body, hanging, torn strands, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Mağara sütunu
- Dosya: `zn_kaya_sutun.glb` · Kullanım: III. Kat
- Üçgen: 8 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 6 m
- Prompt: `natural cave column where stalactite meets stalagmite, wet limestone, layered erosion, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Dikit kümesi
- Dosya: `zn_dikit.glb` · Kullanım: III. Kat
- Üçgen: 7 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 2 m
- Prompt: `cluster of sharp cave stalagmites, wet dark limestone, mineral deposits, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`

### Kırık heykel
- Dosya: `zn_heykel_kirik.glb` · Kullanım: I. Kat
- Üçgen: 12 bin · Doku: 2K, PBR açık · Rig: Hayır · Animasyon: Hayır · Oyundaki boy: 3 m
- Prompt: `broken ancient stone statue of a hooded guardian, missing head and one arm, cracked weathered granite, moss, game-ready realistic dark fantasy, photorealistic PBR, highly detailed sculpt, natural anatomy, dark muted colors, no cartoon, no stylized, no low poly, no text, no base, plain background`
