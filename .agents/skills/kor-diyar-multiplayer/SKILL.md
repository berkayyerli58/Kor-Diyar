---
name: kor-diyar-multiplayer
description: Kor Diyar çevrimiçi oyun, Windows istemcisi, ortak dünya, sunucu yetkisi, oturum, kayıt, ticaret ve sohbet.
---

# kor-diyar-multiplayer

1. AGENTS.md ve güncel game_net.js, game_coop.js, game_hesap.js, game_social.js, game_rights.js, ticaret ve testleri oku. Mevcut sunucu/istemci ayrımını gerçekten doğrula.
2. Bağımsız iki test kullanıcısı ve izole sunucu: aynı dünya/harita, pozisyon ve oyuncu görünürlüğü, savaş/loot, ekipman/ticaret, chat ve yeniden bağlantı.
3. Sunucu yetkili hareket/hasar/cooldown/loot/eşya/rol; replay, rate limit, kimlik doğrulama, çakışan kayıt ve idempotent işlemler. Yerel GM ya da localStorage kimliğini güvenli yetki sayma.
4. Colyseus gibi adaylar sadece ayrı prototipte; mevcut protokol/migration, persistent data, deployment, gözlemleme, 50 oyuncu yük testi, yedek ve geri dönüş planı. iPhone istemcisi mevcut değildir diye baştan kontrol et; yeni platform ayrı kapsam.
5. Gerçek oyuncu hesabını/kaydını riske atma; test kopyasında regresyon. Canlıya alma ancak doğrulanmış güvenli güncelleme.
6. Rapor: test ortamı, iki istemcili kanıt, ağ ve yetki sınırları; sentetik test ile gerçek MMO kapasitesini karıştırma.
