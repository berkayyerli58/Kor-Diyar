# Sakura için Meshy AI model listesi

> 23 Aralık: Gülçan artık Sv. 20–30 bölgesi. Başlıklardaki sayılar yalnızca sıra numarasıdır; oyundaki seviye = 20 + (numara − 25) / 2. Promptlar ve dosya adları değişmedi.

Haritada bu yaratıkların av alanları hazır, modelleri gelene kadar boş durur. Toplam **25 model**: 19 canavar, 6 patron. Kızıl Tilki (26) ve Bambu Domuzu (28) için modelimiz var.

## Ortak ayarlar
- Mod: Text to 3D → Realistic. Elindeki bir görsel varsa Image to 3D daha iyi sonuç verir (düz arka plan, tam boy, önden).
- Poz: iki ayaklılarda **A-pose** açık. Topology: **Triangle**. Symmetry: Auto.
- Doku: PBR açık, **2K** (patronlarda 4K). Oyuna girerken ben küçültürüm.
- Animasyon: iki ayaklılarda Meshy Rigging → Idle, Walk, Run, Attack, Hit, Death. Dört ayaklı ve yılan gövdelileri riglenmemiş ver, iskeletini ayrıca ele alırım.
- Dışa aktarım: **GLB**, dosya adı tablodaki gibi. Başka oyunun karakterini referans görsel olarak yükleme.

## Canavarlar

### 25. Sakura Tilkisi
- Dosya: `sk_sakura_tilkisi.glb` · 4 ayak · hedef 12 bin üçgen
- Referans görünüm: Gerçek kızıl tilki referansı; krem-pembe kürk, omuzda kiraz çiçeği
- Prompt: `slender fox with pale cream fur and faint pink tint, cherry blossom petals caught in shoulder fur, alert ears, realistic animal, photorealistic fur, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

### 27. Kitsune Yavrusu
- Dosya: `sk_kitsune_yavru.glb` · 4 ayak · hedef 14 bin üçgen
- Referans görünüm: Genç beyaz tilki, iki kuyruk, alında kırmızı işaret
- Prompt: `young white fox spirit with two bushy tails, thin red facial markings, slightly oversized paws, realistic animal, photorealistic fur, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

### 29. Vahşi Panda
- Dosya: `sk_panda.glb` · 4 ayak · hedef 14 bin üçgen
- Referans görünüm: Gerçek dev panda, yara izli, kirli kürk
- Prompt: `large aggressive giant panda, muddy matted fur, scar over muzzle, heavy claws, realistic animal, photorealistic fur, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

### 30. Bambu Muhafızı
- Dosya: `sk_bambu_muhafiz.glb` · 2 ayak · hedef 18 bin üçgen
- Referans görünüm: Bambu zırhlı, hasır maskeli savaşçı, mızrak
- Prompt: `warrior in lacquered split-bamboo armor and woven straw mask, moss and leaves on shoulders, holding bamboo spear, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 31. Nehir Kappası
- Dosya: `sk_kappa.glb` · 2 ayak · hedef 14 bin üçgen
- Referans görünüm: Kaplumbağa kabuklu nehir yaratığı, kambur
- Prompt: `hunched river kappa, wet dark green amphibian skin, turtle shell, water dish on head, webbed clawed hands, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 32. Kappa Savaşçısı
- Dosya: `sk_kappa_savasci.glb` · 2 ayak · hedef 17 bin üçgen
- Referans görünüm: İri kappa, kemik ve halat zırh, zıpkın
- Prompt: `muscular kappa warrior, scarred shell, rope and bone armor, rusted harpoon, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 33. Kappa Reisi
- Dosya: `sk_kappa_reis.glb` · 2 ayak · hedef 20 bin üçgen
- Referans görünüm: Yaşlı dev kappa, yosun sakal, taş topuz
- Prompt: `old huge kappa chieftain, algae beard, barnacled shell, necklace of river stones, stone club, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 34. Dağ Haydudu
- Dosya: `sk_haydut.glb` · 2 ayak · hedef 15 bin üçgen
- Referans görünüm: Hırpani kumaş, deri kuşak, pala
- Prompt: `ragged mountain bandit, patched kimono, leather wraps, straw sandals, short curved blade, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 35. Haydut Okçusu
- Dosya: `sk_haydut_okcu.glb` · 2 ayak · hedef 16 bin üçgen
- Referans görünüm: Hasır şapka, uzun yay, sadak
- Prompt: `bandit archer, conical straw hat, long asymmetrical bow, quiver, face scarf, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 36. Haydut Komutanı
- Dosya: `sk_haydut_komutan.glb` · 2 ayak · hedef 20 bin üçgen
- Referans görünüm: İri adam, parça samuray zırhı, büyük kılıç
- Prompt: `burly bandit commander, mismatched stolen samurai armor, fur collar, oversized sword on back, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 37. Sis Ruhu
- Dosya: `sk_sis_ruhu.glb` · Yüzen · hedef 12 bin üçgen
- Referans görünüm: Yırtık kefen, uzun saç, bacaklar siste erir
- Prompt: `floating female ghost in torn white burial kimono, long black hair, lower body fading into ragged cloth, pale skin, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 38. Lanetli Rahip
- Dosya: `sk_lanetli_rahip.glb` · 2 ayak · hedef 16 bin üçgen
- Referans görünüm: Çürümüş keşiş cübbesi, tespih, asa
- Prompt: `cursed undead monk, decayed dark robe, large prayer beads, ringed staff, hollow eyes, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 39. Tapınak Muhafızı
- Dosya: `sk_tapinak_muhafiz.glb` · 2 ayak · hedef 20 bin üçgen
- Referans görünüm: Canlanmış ahşap Nio heykeli
- Prompt: `animated wooden temple guardian statue, cracked lacquered wood, muscular, flowing carved sash, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 40. Ölü Samuray
- Dosya: `sk_olu_samuray.glb` · 2 ayak · hedef 18 bin üçgen
- Referans görünüm: İskelet yüz, paslı zırh, kırık katana
- Prompt: `undead samurai skeleton, rusted lamellar armor, torn cloth, broken helmet, chipped katana, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 41. Kızıl Samuray
- Dosya: `sk_kizil_samuray.glb` · 2 ayak · hedef 20 bin üçgen
- Referans görünüm: Kan kırmızısı lake zırh, menpo maske
- Prompt: `samurai in deep crimson lacquered armor, demon face mask, horned helmet, katana, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 42. Gölge Ninjası
- Dosya: `sk_golge_ninja.glb` · 2 ayak · hedef 14 bin üçgen
- Referans görünüm: Koyu kumaş, çift kısa kılıç
- Prompt: `agile ninja in layered charcoal cloth, wrapped face, light chain armor, two short swords, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 43. Oni Savaşçısı
- Dosya: `sk_oni.glb` · 2 ayak · hedef 20 bin üçgen
- Referans görünüm: Kızıl derili boynuzlu dev, demirli sopa
- Prompt: `hulking oni demon, dark red weathered skin, two horns, tusks, tiger hide loincloth, iron studded club, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 44. Oni Komutanı
- Dosya: `sk_oni_komutan.glb` · 2 ayak · hedef 24 bin üçgen
- Referans görünüm: Kara zırhlı oni, dev balta
- Prompt: `armored oni commander, blackened iron samurai plates over red skin, broken horn, giant axe, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### 45. Ejderha Muhafızı
- Dosya: `sk_ejder_muhafiz.glb` · 2 ayak · hedef 24 bin üçgen
- Referans görünüm: Ejder pulu zırh, uzun naginata
- Prompt: `elite guardian in dragon scale armor, dragon-shaped helmet, long naginata, dark gold and black, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

## Patronlar

### Dokuz Kuyruklu Kitsune
- Dosya: `sk_boss_kitsune.glb` · 4 ayak · hedef 35 bin üçgen
- Prompt: `giant majestic white nine-tailed fox, gold eyes, red facial markings, tattered silk ribbons, realistic animal, photorealistic fur, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

### Bambu Ormanının Efendisi
- Dosya: `sk_boss_bambu.glb` · 4 ayak · hedef 35 bin üçgen
- Prompt: `colossal ancient panda beast, bamboo stalks and moss growing from back, one blind eye, stone charms on neck, realistic animal, photorealistic fur, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

### Nehir Ejderhası
- Dosya: `sk_boss_nehir_ejder.glb` · Yılan · hedef 40 bin üçgen
- Prompt: `long serpentine river dragon, teal wet scales, whiskers, antlers, four short clawed legs, straight extended body, realistic animal, photorealistic scales, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

### Lanetli Samuray Generali
- Dosya: `sk_boss_general.glb` · 2 ayak · hedef 35 bin üçgen
- Prompt: `towering undead samurai general, ornate rotten black and violet armor, huge crescent helmet crest, long odachi, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### Kızıl Oni
- Dosya: `sk_boss_oni.glb` · 2 ayak · hedef 35 bin üçgen
- Prompt: `gigantic crimson oni lord, four horns, chains around body, burning cracks in skin, massive spiked club, realistic dark fantasy, feudal Japan inspired, photorealistic PBR, natural proportions, worn materials, neutral A-pose, full body, single character, plain background, no base`

### Kara Ejderha
- Dosya: `sk_boss_kara_ejder.glb` · Yılan · hedef 45 bin üçgen
- Prompt: `ancient black eastern dragon, obsidian scales, scarred, long whiskers, horn crown, red glowing throat, straight extended body, realistic animal, photorealistic scales, natural anatomy, neutral standing pose on four legs, single animal, plain background, no base`

## Sıra önerisi
Önce 25, 27, 29, 30, 31 ve 34: oyuncunun Sakura'da ilk göreceği yaratıklar bunlar.
