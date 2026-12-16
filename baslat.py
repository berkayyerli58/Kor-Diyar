"""Kor Diyar local launcher, Python 3 standard library only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import webbrowser
from guncelle import check_latest

ROOT=Path(__file__).resolve().parent
GAME=ROOT/'oyun'
class GameHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # The entry point and styles must always reflect the current build.
        self.send_header('Cache-Control','no-cache, no-store, must-revalidate')
        super().end_headers()
handler=partial(GameHandler,directory=str(GAME))
try:
    server=ThreadingHTTPServer(('127.0.0.1',8000),handler)
except OSError as exc:
    raise SystemExit(f'8000 numaralı port açılamadı: {exc}. Eski oyun penceresini kapatıp tekrar deneyin.')
try:
    print('Güncellemeler kontrol ediliyor...',flush=True)
    check_latest(GAME,log=lambda msg:print(msg,flush=True))
except Exception as exc:
    print('Güncelleme yapılamadı; mevcut sürüm kullanılacak. İnternet bağlantısını kontrol edip başlatıcıyı yeniden açın. '+str(exc),flush=True)
if not (GAME/'index.html').is_file():
    server.server_close()
    raise SystemExit('Oyun dosyaları bulunamadı. İlk kurulum ZIP dosyasını tamamen çıkarın.')
url='http://localhost:8000/'
try:
    import json
    version=json.loads((GAME/'version.json').read_text(encoding='utf-8'))['version']
    url+='?surum='+version
except (OSError,ValueError,KeyError):
    print('UYARI: Bu oyun dosyası eski sürüm; güncelleme tamamlanmadı.',flush=True)
print('Kor Diyar: '+url+'\nOyunu kapatmak için bu pencereyi kapatın veya Ctrl+C basın.',flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
