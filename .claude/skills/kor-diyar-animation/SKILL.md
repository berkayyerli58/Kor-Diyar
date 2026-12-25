---
name: kor-diyar-animation
description: Kor Diyar insan veya yaratık rig, yürüyüş, koşu, bekleme, silah tutuşu, kombo, binek ve beceri animasyonu.
---

# kor-diyar-animation

1. AGENTS.md, kaynak/docs/weapon-rig.md, game_weapon_rig.js, game_secondary_motion.js ve ilgili sınıf/pose/combat modülleri ve testleri oku.
2. Sorunu silahsız/silahlı ve idle/walk/run/attack/skill ayrı ayrı yeniden üret. Kullanıcının son sınıf kararını koru; Ninja hançer/yay, Ay Işığı çan.
3. Gerçek iskelette semantic bone map, bind pose, hand socket, el ekseni, elbow pole, foot contact ve ağırlık dağılımını ölç. Blender dört açı ve farklı karelerde kontrol; kemik yoksa uydurma, çözüm sınırını belirt.
4. Mevcut hasar zamanlaması ve hız kurallarından görsel hareketi ayır. Crossfade, üst/alt beden katmanı, hareket ederken saldırı, iptal/ölüm/weapon swap, binek ve IK temizliği.
5. Ses/nefes ve hit VFX yalnız doğru olayda, hasar yalnız bir defa. Frame rate bağımsızlık, kamuflaj donması, el/dirsek/bilek ve simetrik hançer parıltısına regresyon.
6. Gerçek modelle otomatik test, ekran/animasyon kaydı, derleme. Kullanıcının GPU/oyun testini yapmadan doğal animasyon veya FPS'yi kesin ilan etme.
