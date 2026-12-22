# KorDiyar.exe

`KorDiyar.exe` oyunu ana daldan indirir, doğrular, `localhost:8000` adresinden açar ve oyun açıkken 20 saniyede bir yeni sürümü denetler.

```
GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -H windowsgui -X main.roomKey=ODA_ANAHTARI" -o ham.exe .
node simge.mjs ham.exe KorDiyar.exe      # npm i resedit pe-library
```

Oda anahtarı en az 16 karakter olmalı ve **bu depoya yazılmamalı** (depo herkese açık). Aynı anahtarla derlenen exe'ler aynı özel odada buluşur.

## 5.0
Derlemeden önce `sh hazirla.sh` çalıştır (ilk kurulum sayfasını kopyalar). Yönetici sürümü ayrıca `-X main.adminKey=<özel anahtar>` ile derlenir; bu dosya yalnız oyunun sahibinde kalır, anahtar depoya yazılmaz.
