"""Official Kor Diyar Windows/local launcher, Python standard library only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from datetime import datetime
import json
import webbrowser
from guncelle import check_latest, version_of, UPDATER_VERSION, git_digest

ROOT=Path(__file__).resolve().parent
GAME=ROOT/'oyun'
LOG=ROOT/'GUNCELLEME_RAPORU.txt'
STATUS={}
def log(message):
    print(message,flush=True)
    with LOG.open('a',encoding='utf-8') as f:
        f.write(f'[{datetime.now().isoformat(timespec="seconds")}] {message}\n')

class GameHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-cache, no-store, must-revalidate')
        super().end_headers()
    def do_GET(self):
        if self.path.split('?',1)[0]=='/__kor_status__':
            body=json.dumps(STATUS,ensure_ascii=False,indent=2).encode()
            self.send_response(200)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        # Do not answer conditional requests from old browser cache entries.
        for key in ('If-Modified-Since','If-None-Match'):
            if key in self.headers:del self.headers[key]
        super().do_GET()

def main():
    LOG.write_text('',encoding='utf-8')
    log(f'KOR DIYAR - Guncelleme sistemi {UPDATER_VERSION}')
    log(f'Oyun klasoru: {GAME}')
    handler=partial(GameHandler,directory=str(GAME))
    try:
        server=ThreadingHTTPServer(('127.0.0.1',8000),handler)
    except OSError as exc:
        log(f'8000 portu kullanimda: {exc}. Eski oyun sunucusunu kapatin; yeni bir port acilmadi (kayitlar korunuyor).')
        return 1
    try:
        online=False
        try:
            log('GitHub ana surumu kontrol ediliyor...')
            check_latest(GAME,log=log)
            online=True
        except Exception as exc:
            log(f'GUNCELLEME BASARISIZ: {exc}')
            if not (GAME/'index.html').is_file():
                log('Oyun dosyasi yok; interneti kontrol edip yeniden deneyin.')
                return 1
            try:
                answer=input('Eski yerel surumu acmak icin E yazin; yeniden denemek icin Enter: ').strip().lower()
            except EOFError:
                answer=''
            if answer!='e':return 1
        try:
            version=version_of(GAME)
        except Exception as exc:
            log(f'Yerel surum gecersiz: {exc}')
            return 1
        marker=GAME/'.kor-build'
        identity=marker.read_text(encoding='utf-8').strip() if marker.is_file() else 'unknown'
        STATUS.update(updater=UPDATER_VERSION,version=version,commit=identity,verified_online=online,index_git_blob=git_digest(GAME/'index.html'))
        log(f'Surum: {version} | commit: {identity} | online: {online}')
        url='http://localhost:8000/?surum='+version+'&build='+identity
        log('Oyun: '+url)
        log('Durum: http://localhost:8000/__kor_status__')
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        return 0
    finally:
        server.server_close()

if __name__=='__main__':
    raise SystemExit(main())
