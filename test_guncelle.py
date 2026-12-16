import hashlib, io, json, tempfile, unittest, zipfile, threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from guncelle import check_latest, API, RAW, ARCHIVE, safe_name
from baslat import GameHandler, STATUS

def blob(data): return hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()

class TestUpdater(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name);self.game=self.root/'oyun';self.game.mkdir()
        (self.game/'index.html').write_bytes(b'old')
        (self.root/'launcher-note.txt').write_bytes(b'preserve')
        self.sha='1'*40;self.tree='2'*40
        self.payload={'index.html':b'<html>2026.12.16.5</html>','ui.css':b'body{}','version.json':b'{"version":"2026.12.16.5"}','assets/ui/menu.webp':b'image'}
        self.fail=False;self.api_fail=False;self.zip_fail=False;self.zip_bad=False;self.calls=[]
    def tearDown(self):self.temp.cleanup()
    def opener(self,url):
        self.calls.append(url)
        if url.startswith(API+'commits/main?'):
            if self.api_fail:raise OSError('API unavailable')
            data=json.dumps({'sha':self.sha,'commit':{'tree':{'sha':self.tree}}}).encode()
        elif url==API+'git/trees/'+self.tree+'?recursive=1':
            data=json.dumps({'truncated':False,'tree':[{'path':'oyun/'+n,'type':'blob','mode':'100644','size':len(b),'sha':blob(b)} for n,b in self.payload.items()]}).encode()
        elif url.startswith(ARCHIVE):
            if self.zip_fail:raise OSError('archive unavailable')
            f=io.BytesIO()
            with zipfile.ZipFile(f,'w') as z:
                z.comment=self.sha.encode()
                for n,b in self.payload.items():z.writestr('Kor-Diyar-main/oyun/'+n,b)
                if self.zip_bad:z.writestr('Kor-Diyar-main/oyun/../escape.txt',b'bad')
            return io.BytesIO(f.getvalue())
        else:
            n=url.split('/oyun/',1)[1]
            self.assertTrue(url.startswith(RAW+self.sha+'/'))
            data=self.payload[n]
            if self.fail and n=='ui.css':data=b'WRONG'
        return io.BytesIO(data)
    def update(self):return check_latest(self.game,lambda _:None,self.opener)
    def test_success_then_no_download(self):
        self.assertEqual(self.update(),4)
        self.assertEqual((self.game/'index.html').read_bytes(),self.payload['index.html'])
        self.assertEqual((self.game/'.kor-build').read_text(),self.sha)
        self.assertEqual((self.root/'launcher-note.txt').read_bytes(),b'preserve')
        self.assertEqual(len(list(self.root.glob('.kor-backup-*'))),1)
        self.calls=[];self.assertEqual(self.update(),0)
        self.assertEqual(len(self.calls),2)
    def test_same_marker_repairs_corruption_and_missing_file(self):
        self.update()
        (self.game/'index.html').write_bytes(b'X'*len(self.payload['index.html']))
        (self.game/'assets/ui/menu.webp').unlink()
        self.assertEqual(self.update(),2)
        self.assertEqual((self.game/'index.html').read_bytes(),self.payload['index.html'])
        self.assertTrue((self.game/'assets/ui/menu.webp').is_file())
    def test_stale_files_removed(self):
        self.update()
        (self.game/'old.js').write_text('stale')
        self.assertEqual(self.update(),0)
        self.assertFalse((self.game/'old.js').exists())
    def test_corrupt_raw_falls_back_to_pinned_zip(self):
        self.fail=True
        self.assertEqual(self.update(),4)
        self.assertIn(ARCHIVE+self.sha,self.calls)
    def test_api_failure_falls_back_to_main_zip(self):
        self.api_fail=True
        self.assertEqual(self.update(),4)
        self.assertIn(ARCHIVE+'refs/heads/main',self.calls)
    def test_both_channels_fail_preserves_existing(self):
        self.fail=True;self.zip_fail=True
        with self.assertRaises(RuntimeError):self.update()
        self.assertEqual((self.game/'index.html').read_bytes(),b'old')
        self.assertFalse((self.game/'.kor-build').exists())
    def test_malicious_zip_preserves_existing(self):
        self.api_fail=True;self.zip_bad=True
        with self.assertRaises(RuntimeError):self.update()
        self.assertFalse((self.root/'escape.txt').exists())
        self.assertEqual((self.game/'index.html').read_bytes(),b'old')
    def test_paths(self):
        for n in ['../outside','C:/bad','bad\\x','CON.txt','a/../x','/root','abc.']:
            self.assertFalse(safe_name(n))
        self.assertTrue(safe_name('assets/ui/login-cinematic.webp'))
    def test_http_status_and_no_stale_304(self):
        self.update()
        STATUS.update(updater='3.0',version='2026.12.16.5',commit=self.sha,verified_online=True)
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(GameHandler,directory=str(self.game)))
        t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
        try:
            url=f'http://127.0.0.1:{server.server_port}'
            with urlopen(url+'/__kor_status__') as r:
                self.assertEqual(json.load(r)['commit'],self.sha)
            with urlopen(Request(url+'/',headers={'If-Modified-Since':'Wed, 31 Dec 2099 00:00:00 GMT'})) as r:
                self.assertEqual(r.status,200)
                self.assertIn('no-store',r.headers['Cache-Control'])
                self.assertEqual(r.read(),self.payload['index.html'])
        finally:
            server.shutdown();server.server_close();t.join()
if __name__=='__main__':unittest.main()
