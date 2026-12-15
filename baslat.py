"""Kor Diyar local launcher, Python 3 standard library only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser

ROOT=Path(__file__).resolve().parent
GAME=ROOT/'oyun'
if not (GAME/'index.html').is_file():
    raise SystemExit('oyun/index.html bulunamadı. ZIP dosyasını tamamen çıkarın.')
handler=partial(SimpleHTTPRequestHandler,directory=str(GAME))
try:
    server=ThreadingHTTPServer(('127.0.0.1',8000),handler)
except OSError as exc:
    raise SystemExit(f'8000 numaralı port açılamadı: {exc}. Eski oyun penceresini kapatıp tekrar deneyin.')
url='http://localhost:8000/'
print('Kor Diyar: '+url+'\nOyunu kapatmak için bu pencereyi kapatın veya Ctrl+C basın.',flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
