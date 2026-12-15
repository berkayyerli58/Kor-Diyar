"""Kor Diyar differential updater. Python standard library, no credentials needed."""
import hashlib
import json
import os
import shutil
import tempfile
import time
from pathlib import Path, PurePosixPath
from urllib.parse import quote
from urllib.request import Request, urlopen

BASE = 'https://raw.githubusercontent.com/berkayyerli58/Kor-Diyar/oyun-guncelleme/'
MAX_MANIFEST = 4 * 1024 * 1024
MAX_TOTAL = 2 * 1024**3

def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''):
            h.update(block)
    return h.hexdigest()

def open_url(url, timeout=8):
    return urlopen(Request(url+'?v='+str(time.time_ns()), headers={'User-Agent':'KorDiyarPatcher/1.0','Cache-Control':'no-cache'}), timeout=timeout)

def read_manifest(opener=open_url):
    with opener(BASE+'manifest.json') as r:
        data = r.read(MAX_MANIFEST+1)
    if len(data)>MAX_MANIFEST:
        raise ValueError('Güncelleme listesi çok büyük')
    result=json.loads(data)
    if result.get('schema')!=1 or not isinstance(result.get('files'),list):
        raise ValueError('Güncelleme listesi geçersiz')
    files={}
    total=0
    for entry in result['files']:
        name=entry['path']
        # Portable relative names only; reject traversal, absolute and Windows device paths.
        p=PurePosixPath(name)
        invalid=any(x in ('','.','..') or x.endswith(('.',' ')) or ':' in x or
                    x.split('.')[0].upper() in {'CON','PRN','AUX','NUL',*(f'COM{i}' for i in range(1,10)),*(f'LPT{i}' for i in range(1,10))}
                    for x in name.split('/'))
        if '\\' in name or p.is_absolute() or invalid or name!=p.as_posix() or name.casefold() in files:
            raise ValueError('Geçersiz dosya yolu')
        size=entry['size']; sha=entry['sha256']
        if type(size) is not int or size<0 or not isinstance(sha,str) or len(sha)!=64 or any(c not in '0123456789abcdef' for c in sha):
            raise ValueError('Geçersiz dosya bilgisi')
        total+=size
        if total>MAX_TOTAL:raise ValueError('Güncelleme boyutu sınırı aşıldı')
        files[name.casefold()]=(name,size,sha)
    if 'index.html' not in files or not files['index.html'][1]:
        raise ValueError('Oyun giriş dosyası eksik')
    return list(files.values())

def sync(game, opener=open_url, log=print):
    game=Path(game)
    if not game.exists():
        backups=sorted(game.parent.glob('.kor-backup-*'),key=lambda p:p.stat().st_mtime,reverse=True)
        if backups:backups[0].rename(game)
    files=read_manifest(opener)
    changed=[]
    for name,size,sha in files:
        old=game/name
        if not old.is_file() or old.stat().st_size!=size or digest(old)!=sha:
            changed.append(name)
    expected={name for name,_,_ in files}
    removed=any(p.is_file() and p.relative_to(game).as_posix() not in expected for p in game.rglob('*'))
    if not changed and not removed:
        log('Oyun güncel.')
        return 0
    changed=set(changed)
    log(f'{len(changed)} dosya güncelleniyor...')
    stage=Path(tempfile.mkdtemp(prefix='.kor-stage-',dir=game.parent))
    backup=Path(tempfile.mkdtemp(prefix='.kor-backup-',dir=game.parent))
    backup.rmdir()
    try:
        for i,(name,size,sha) in enumerate(files):
            old=game/name; dest=stage/name
            dest.parent.mkdir(parents=True,exist_ok=True)
            if name not in changed:
                try: os.link(old,dest)
                except OSError: shutil.copy2(old,dest)
            else:
                log(f'İndiriliyor: {name}')
                n=0;h=hashlib.sha256()
                with opener(BASE+'oyun/'+quote(name,safe='/')) as r, dest.open('wb') as f:
                    for block in iter(lambda:r.read(1024*1024),b''):
                        n+=len(block)
                        if n>size:raise ValueError('Dosya boyutu uyuşmuyor: '+name)
                        f.write(block);h.update(block)
                if n!=size or h.hexdigest()!=sha:
                    raise ValueError('Dosya doğrulaması başarısız: '+name)
        # Swap only after all downloads were verified. No active HTTP server during update.
        if game.exists(): game.rename(backup)
        try: stage.rename(game)
        except BaseException:
            if backup.exists():backup.rename(game)
            raise
        if backup.exists():shutil.rmtree(backup,ignore_errors=True)
        log('Güncelleme tamamlandı.')
        return len(changed)
    finally:
        if stage.exists():shutil.rmtree(stage,ignore_errors=True)

