import hashlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from guncelle import BASE, sync

class PatchTests(unittest.TestCase):
    def test_diff_and_failed_download(self):
        with tempfile.TemporaryDirectory() as tmp:
            game=Path(tmp)/'oyun';game.mkdir();(game/'index.html').write_bytes(b'old');(game/'same.txt').write_bytes(b'same')
            data={'index.html':b'new','same.txt':b'same','assets/a.txt':b'a'}
            def manifest():return json.dumps({'schema':1,'files':[{'path':k,'size':len(v),'sha256':hashlib.sha256(v).hexdigest()} for k,v in data.items()]}).encode()
            requested=[]
            def fake(url):
                requested.append(url)
                return io.BytesIO(manifest() if url.endswith('manifest.json') else data[url.split('/oyun/',1)[1]])
            self.assertEqual(sync(game,fake,lambda _:None),2)
            self.assertNotIn(BASE+'oyun/same.txt',requested)
            self.assertEqual((game/'index.html').read_bytes(),b'new')
            self.assertEqual(sync(game,fake,lambda _:None),0)
            data['index.html']=b'bad'
            def broken(url):return io.BytesIO(manifest() if url.endswith('manifest.json') else b'xxx')
            with self.assertRaises(ValueError):sync(game,broken,lambda _:None)
            self.assertEqual((game/'index.html').read_bytes(),b'new')
            data['../evil.txt']=b'no'
            with self.assertRaises(ValueError):sync(game,fake,lambda _:None)
            self.assertFalse((Path(tmp)/'evil.txt').exists())
if __name__=='__main__':unittest.main()
