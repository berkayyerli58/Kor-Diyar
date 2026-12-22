package main

import "embed"

// İlk kurulumda oyun dosyaları inene kadar gösterilen sayfa. Sonraki açılışlarda oyunla birlikte
// güncellenen oyun/baslatici.html kullanılır. Klasör derlemeden önce hazirla.sh ile doldurulur.
//
//go:embed arayuz
var arayuz embed.FS
