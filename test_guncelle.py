import hashlib
import io
import json
import tempfile
import unittest
from unittest.mock import patch
from guncelle import check_latest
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

    def test_artifact_version_and_rollback(self):
        with tempfile.TemporaryDirectory() as tmp:
            game=Path(tmp)/'oyun';game.mkdir();(game/'index.html').write_bytes(b'old')
            sha='a'*40; calls=[]
            def run(exe,args,timeout=20):
                calls.append(args)
                if args[0]=='api' and '/runs?' in args[1]:
                    return json.dumps({'workflow_runs':[{'id':123,'head_sha':sha,'head_branch':'gelistirme/performans-grafik-v1','conclusion':'success'}]}).encode()
                if args[0]=='api':return b'{"artifacts":[{"name":"Kor-Diyar-test-surumu","expired":false}]}'
                root=Path(args[-1]);src=root/'oyun';src.mkdir()
                data={'index.html':b'new','.kor-build':sha.encode()}
                for k,v in data.items():(src/k).write_bytes(v)
                (root/'manifest.json').write_text(json.dumps({'schema':1,'files':[{'path':k,'size':len(v),'sha256':hashlib.sha256(v).hexdigest()} for k,v in data.items()]}))
                return b''
            with patch('guncelle.gh_path',return_value='fake-gh'),patch('guncelle.gh_run',side_effect=run):
                self.assertEqual(check_latest(game,lambda _:None),2)
                self.assertEqual((game/'index.html').read_bytes(),b'new')
                self.assertEqual(check_latest(game,lambda _:None),0)
                self.assertEqual(sum(x[0]=='run' for x in calls),1)
if __name__=='__main__':unittest.main()
