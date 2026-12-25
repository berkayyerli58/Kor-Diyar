# Kor Diyar varlık kütüphanesi

Telifsiz ve açık lisanslı kaynaklar. **Bunlar henüz oyunda değil**; `oyun/` klasörüne ve derlemeye bağlı değildir.

Kaynak, sürüm ve lisans kaydı: [LISANSLAR.json](LISANSLAR.json)

## Bilinmesi gerekenler
- `silahlar`, `zirhlar`, `binekler`, `petler`, `npcler` klasörlerindeki Mint modelleri yapay zekâ ile üretilmiş, iskeletsiz modellerdir. Hareket etmeleri için iskelet bağlanmalıdır.
- Zırhlar tek parça modeldir; karaktere giydirilmeden önce gövdeye uydurulmalıdır.
- Animasyonlar oyunun kemik adlarını kullanmaz. Eşleme: [kemik_esleme.json](animasyonlar/insan/kemik_esleme.json). Aktarım henüz denenmedi.
- `three.quarks` 0.16.0 seçildi: 0.17 ve sonrası three.js 0.182 ister, oyun 0.170 kullanır.
- Eteru three.js 0.187 ile geliştirilmiştir; 0.170 ile çalıştığı denenmedi.
- Oyuna alınan her varlık iki `ASSET_LICENSES.json` dosyasına da yazılır ve FPS ölçülür.
- Kalkanlı modeller proje kuralı gereği alınmadı.

## Animasyonlar

**İnsan** (208): angry, attack-ground-pound, backflip, bow, bow-pull, bow-pull-hold, bow-release, cheer-one-arms, cheer-two-arms, chest-open, chop-tree, chop-wood, clapping, climb-ladder, climb-pipe, climb-wall, climbup-1m-rm, confused, consume, consume-powerup, crawl, crawl-rm, crouch-idle, crouch-walk, dagger-stab, death-a, death-b, death-c, death-d, death-spin-rm, dizzy, dodge-back, dodge-back-rm, dodge-left, dodge-left-rm, dodge-right, dodge-right-rm, drunk-walk, dual-wield-combo, dual-wield-cross-slash, farm-harvest, farm-plantseed, farm-watering, fighting-idle, fighting-left-jab, fighting-right-jab, fishing-cast, fishing-catch, fishing-reel, fixing-kneeling, flying-forward, flying-forward-super, freefall, glide, greeting, hammering, head-nod, help-one-arm, help-two-arms, hit-chest, hit-head, hit-knockback, hit-knockback-rm, idle-a, idle-foldarms, idle-hurt, idle-lantern, idle-listening, idle-shakeoff, idle-subtle, idle-sword, idle-talking, idle-torch, insult, interact, jog, jump-2, jump-2-rm, jump-air, jump-attack, jump-land, jump-running, jump-start, kick-breach, kick-front, kick-roundhouse, kick-side, kick-spin, kneel, knife-throw, knock, ladder-idle, land-three-point, laytoidle, ledge-climb-up, ledge-hang, levitate-entrance, levitate-idle, meditate, melee-hook, melee-hook-rec, mining, mount-idle, ninjajump-idle, ninjajump-land, ninjajump-start, one-hand-slash-combo, one-hand-weapon-idle, open-door, overhandthrow, pick-up, pickup-table, polearm-idle, polearm-run, power-burst, power-up, pray, punch-cross, punch-jab, push, reject, roll, roll-rm, rope-hang, rope-pull, rope-swing, run-anime, run-female, run-stealth, salute, shiver, shovel-dig, singing, sit-ground-crying, sit-ground-idle, sitting-enter, sitting-exit, sitting-idle, sitting-talking, sitting-writing, sleeping, slide, slide-exit, slide-start, spear-throw, spear-thrust, spell-simple-enter, spell-simple-exit, spell-simple-idle, spell-simple-shoot, sprint, staff-combo, staff-spin, strafe-left, strafe-right, swim-2, swim-fwd, swim-idle, sword-attack, sword-attack-air-vertical, sword-attack-rm, sword-block, sword-dash-rm, sword-regular-a, sword-regular-a-rec, sword-regular-b, sword-regular-b-rec, sword-regular-c, sword-regular-c-rm, sword-regular-combo, throw-ball, tightrope-walk, tired-hunched, tired-kneeling, tumbling, turn-left-180, turn-left-90, turn-right-180, turn-right-90, two-hand-blast, two-handed-horizontal-swing, two-handed-overhead-slam, victory, victory-fist-pump, walk, walk-backwards, walk-carry, walk-cautious, walk-female, walk-formal, walk-happy, walk-injured, walk-large, walk-relaxed, walk-stealth, wall-run, weapon-block, weapon-draw, yes, zombie-idle, zombie-idle-2, zombie-rise, zombie-run, zombie-scratch, zombie-walk, zombie-walk-2, zombie-walk-3, zombie-yell

**At** (13): death, eating, headbut, idle, kick, lay-to-idle, rear, run, sleep, trot, turn-left, turn-right, walk

**Dört ayaklı (kurt, kaplan, tilki)** (20): bark, bite, death, fall, fetch, flip, howl, idle, idle-alert, jump, play-bow, run, scratch-ear, shake-off, sit, sleep, sneak, swim, trot, walk

**Kuş** (8): death, flap, glide, hop, idle, land, take-off, walk

**Ejderha** (11): attack, death, fire-breath, fly-flap, fly-glide, hurt, idle, land, roar, take-off, walk

## Silahlar (15)
![Silahlar](onizleme/silahlar.jpg)

## Zırhlar (6)
![Zırhlar](onizleme/zirhlar.jpg)

## Binekler (13)
![Binekler](onizleme/binekler.jpg)

## Petler (12)
![Petler](onizleme/petler.jpg)

## NPC ve canavar adayları (16)
![NPC ve canavar adayları](onizleme/npcler.jpg)

## Poly Haven gerçekçi silah ve nesneler (12)
![Poly Haven gerçekçi silah ve nesneler](onizleme/polyhaven.jpg)

## Efektler
- `efektler/eteru`: three.js yetenek, büyü ve silah efektleri (Apache-2.0)
- `efektler/xsxb-slash`: kılıç izi ve çarpışma dokuları, gölgelendirici örnekleri (MIT)
- `efektler/three.quarks`: parçacık sistemi (MIT)
