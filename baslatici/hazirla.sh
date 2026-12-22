#!/bin/sh
# Başlatıcının ilk kurulum sayfasını oyun klasöründen kopyalar.
cd "$(dirname "$0")" && rm -rf arayuz && mkdir -p arayuz/assets/fonts arayuz/assets/ui
cp ../oyun/baslatici.html ../oyun/aktar.html ../oyun/grafik.js ../oyun/haberler.json arayuz/
cp ../oyun/assets/fonts/cinzel.woff2 ../oyun/assets/fonts/alegreya-400.woff2 ../oyun/assets/fonts/alegreya-700.woff2 arayuz/assets/fonts/
cp ../oyun/assets/ui/baslatici-*.webp ../oyun/assets/ui/btn.png ../oyun/assets/ui/btn_h.png ../oyun/assets/ui/frame.png ../oyun/assets/ui/stone.webp arayuz/assets/ui/
