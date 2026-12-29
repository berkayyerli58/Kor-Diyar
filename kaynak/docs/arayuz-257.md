# Klasik arayüz (257)

- `kaynak/arayuz.css`: bütün görünüş. `oyun/ui.css`'ten sonra gelir ve önceliği yüksektir (`html:not(#a#b#c)` sarmalı). Eski dosyaya dokunulmadı; bu katman çıkarılırsa eski görünüm geri gelir.
- `kaynak/src/game_arayuz.js`: davranış. Ölçek, küçültme, pencere yerinin saklanması, ESC sırası, ana menü, ayarlar, harita yakınlığı, binek penceresi, sürükleme renkleri.
- `kaynak/tools/arayuz/uret.py` → `oyun/assets/ui/klasik/*.webp` (2 kat çözünürlük, toplam ~500 KB). `metal.py` ortak ışık ve metal boyacısıdır; yeni parça onunla çizilir.
- Beceri simgeleri: `kaynak/tools/ikon/yetenek.py`. Sesler: `kaynak/tools/ses_arayuz.py`.

## Yeni pencere
`<div class="win" id="..."><h3><span>Ad</span><button class="x" data-close></button></h3><div class="bd">…</div></div>` yeter. Oyun açılırken belgede varsa küçültme, taşıma ve ESC kendiliğinden bağlanır. Bölüm başlığı `h4`, düğme `.k-btn`, seçili `.on`, eşya gözü `.kd-tile`/`.slot`.

## Kurallar
- `:is(...)` içindeki en yüksek öncelik geçerlidir. Düğme kurallarında bu yüzden `#_` bulunur, silinmemeli.
- `border-image ... fill` arka planın üstüne çizilir; içine simge gerekiyorsa `::before` kullan.
- Ayarlarda İptal, kapatma düğmesi ve ESC değişikliği geri alır; Tamam ve Uygula saklar.
- Ses payı `kdSesPay(kategori)` ile `playSnd` içinde bir kez uygulanır; ağa giden sesin şiddetini değiştirmez.
- Oyunda ayrı kostüm sistemi yok; Kanat yuvası envanterdedir. Çalışmayan kostüm penceresi eklenmedi.
