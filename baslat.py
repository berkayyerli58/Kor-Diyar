"""Kor Diyar local launcher, Python 3 standard library only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser
from guncelle import check_latest

ROOT=Path(__file__).resolve().parent
GAME=ROOT/'oyun'
handler=partial(SimpleHTTPRequestHandler,directory=str(GAME))
try:
    server=ThreadingHTTPServer(('127.0.0.1',8000),handler)
except OSError as exc:
    raise SystemExit(f'8000 numaralı port açılamadı: {exc}. Eski oyun penceresini kapatıp tekrar deneyin.')
try:
    print('Güncellemeler kontrol ediliyor...',flush=True)
    check_latest(GAME,log=lambda msg:print(msg,flush=True))
except Exception as exc:
    print('Güncelleme yapılamadı; mevcut sürüm kullanılacak. Gerekirse ILK_KURULUM.bat çalıştırın. '+str(exc),flush=True)
if not (GAME/'index.html').is_file():
    server.server_close()
    raise SystemExit('Oyun dosyaları bulunamadı. İlk kurulum ZIP dosyasını tamamen çıkarın.')
url='http://localhost:8000/'
print('Kor Diyar: '+url+'\nOyunu kapatmak için bu pencereyi kapatın veya Ctrl+C basın.',flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
