import hashlib, io, json, tempfile, unittest
from pathlib import Path
from guncelle import check_latest, API, RAW, REPO, safe_name

def blob(data): return hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
class TestUpdater(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name); self.game=self.root/'oyun';self.game.mkdir()
        (self.game/'index.html').write_bytes(b'old')
        (self.root/'launcher-note.txt').write_bytes(b'preserve')
        self.sha='1'*40;self.tree='2'*40
        self.payload={'index.html':b'<html>2026.12.16.5</html>','ui.css':b'body{}','version.json':b'{"version":"2026.12.16.5"}','assets/ui/menu.webp':b'image'}
        self.fail=False; self.calls=[]
    def tearDown(self):self.temp.cleanup()
    def opener(self,url):
        self.calls.append(url)
        if url.startswith(API+'commits/main?'): data=json.dumps({'sha':self.sha,'commit':{'tree':{'sha':self.tree}}}).encode()
        elif url==API+'git/trees/'+self.tree+'?recursive=1':
            data=json.dumps({'truncated':False,'tree':[{'path':'oyun/'+n,'type':'blob','mode':'100644','size':len(b),'sha':blob(b)} for n,b in self.payload.items()]}).encode()
        else:
            n=url.split('/oyun/',1)[1]
            self.assertTrue(url.startswith(RAW+self.sha+'/'))
            data=self.payload[n]
            if self.fail and n=='ui.css':data=b'WRONG'
        return io.BytesIO(data)
    def test_success_then_no_download(self):
        self.assertEqual(check_latest(self.game,lambda _:None,self.opener),4)
        self.assertEqual((self.game/'index.html').read_bytes(),self.payload['index.html'])
        self.assertEqual((self.game/'.kor-build').read_text(),self.sha)
        self.assertEqual((self.root/'launcher-note.txt').read_bytes(),b'preserve')
        self.assertEqual(len(list(self.root.glob('.kor-backup-*'))),1)
        self.calls=[];self.assertEqual(check_latest(self.game,lambda _:None,self.opener),0)
        self.assertEqual(len(self.calls),1)
    def test_corrupt_download_preserves_existing(self):
        self.fail=True
        with self.assertRaises(ValueError):check_latest(self.game,lambda _:None,self.opener)
        self.assertEqual((self.game/'index.html').read_bytes(),b'old')
        self.assertFalse((self.game/'.kor-build').exists())
    def test_paths(self):
        for n in ['../outside','C:/bad','bad\\x','CON.txt','a/../x','/root','abc.']:
            self.assertFalse(safe_name(n))
        self.assertTrue(safe_name('assets/ui/login-cinematic.webp'))
if __name__=='__main__':unittest.main()
